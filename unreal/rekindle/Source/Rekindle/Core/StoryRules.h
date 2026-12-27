#pragma once

// Rules of the story and the Hunter, with no Unreal types, so they can be tested without the editor.

#include "Core/WorldMemoryMath.h"

namespace Story
{
	using WorldMemory::Clamp01;
	using WorldMemory::EAlertStage;
	using WorldMemory::MaxF;
	using WorldMemory::MinF;

	enum class EStep : unsigned char { Cutscene, Goto, Surge, Restore, Hide, Escape };

	// One line of missions.json while it is being played.
	struct FStep
	{
		EStep Type = EStep::Goto;
		float Need = 0.f; // surges, share 0-1, or seconds
		float Done = 0.f;

		struct FFacts
		{
			float Dt = 0.f;
			bool bAtPlace = false;
			int NewSurges = 0;
			float RestoredShare = 0.f;
			bool bHidden = false;  // in a hiding place, out of his sight
			bool bSeen = false;    // the Hunter sees the player right now
			float HunterDistance = 1e9f;
			bool bSceneOver = false;
		};

		// Returns true when the step is finished.
		bool Advance(const FFacts& F)
		{
			switch (Type)
			{
			case EStep::Cutscene: Done = F.bSceneOver ? 1.f : 0.f; return F.bSceneOver;
			case EStep::Goto: Done = F.bAtPlace ? 1.f : 0.f; return F.bAtPlace;
			case EStep::Surge: Done += float(F.NewSurges); return Done >= Need;
			case EStep::Restore: Done = F.RestoredShare; return Done >= Need;
			case EStep::Hide:
				if (F.bSeen) { Done = 0.f; } else if (F.bHidden) { Done += F.Dt; }
				return Done >= Need;
			case EStep::Escape:
				if (F.bSeen || F.HunterDistance < 1200.f) { Done = MaxF(0.f, Done - F.Dt); } else { Done += F.Dt; }
				return Done >= Need;
			}
			return false;
		}
		float Share() const { return Need > 0.f ? Clamp01(Done / Need) : Done; }
	};

	// How strongly the picture is drawn instead of filmed. 0 = pure Unreal, 1 = full ink.
	struct FLook
	{
		float Value = 0.1f;
		float Peak = 0.f;

		void OnSurge() { Peak = 1.f; }
		void Advance(float Dt, float Memory, float Speed, bool bHunterNear, bool bIndoors, bool bScene, float SceneLook, bool bFreeze)
		{
			float Want = 0.10f + 0.20f * Clamp01(Memory);
			Want = MaxF(Want, 0.40f * WorldMemory::SmoothStep01((Speed - 900.f) / 1200.f));
			if (bIndoors) { Want = MinF(Want, 0.20f); }
			if (bHunterNear) { Want = MaxF(Want, 0.60f); }
			if (bScene) { Want = SceneLook; }
			Peak = MaxF(0.f, Peak - Dt * 2.f); // half a second
			Want = MaxF(Want, Peak);
			if (bFreeze) { Want = 1.f; }
			const float Rate = Want > Value ? 14.f : 3.f;
			Value += (Want - Value) * MinF(1.f, Rate * Dt);
		}
	};

	enum class EHunter : unsigned char { Away, Investigate, Search, Chase, Ambush, Caught };

	// What the Hunter wants to do. The actor only carries it out.
	struct FHunterBrain
	{
		EHunter State = EHunter::Away;
		float InState = 0.f;
		float Suspicion = 0.f;   // 0-1: fills while he can see you, faster when you are close
		float LostFor = 0.f;
		float SinceAmbush = 999.f;
		bool bAllowed = false;   // the story keeps him away until his first scene

		struct FSenses
		{
			float Dt = 0.f;
			EAlertStage Stage = EAlertStage::Unaware;
			bool bSeesPlayer = false;
			bool bPlayerHidden = false;
			bool bPlayerIndoors = false;
			bool bNewSurge = false;
			float Distance = 1e9f;
			float ToGoal = 1e9f;    // distance left to the place he is checking
			bool bGuardBroken = true; // false while the player can still fight him off (Core/CombatRules.h)
		};

		void Go(EHunter S) { if (State != S) { State = S; InState = 0.f; } }

		void Advance(const FSenses& S)
		{
			InState += S.Dt; SinceAmbush += S.Dt;
			if (!bAllowed) { Go(EHunter::Away); Suspicion = 0.f; return; }

			const bool bSees = S.bSeesPlayer && !(S.bPlayerHidden && S.Distance > 300.f);
			Suspicion = Clamp01(Suspicion + S.Dt * (bSees ? (S.Distance < 900.f ? 2.2f : 0.9f) : -0.25f));

			switch (State)
			{
			case EHunter::Away:
				if (S.Stage >= EAlertStage::Curious) { Go(EHunter::Investigate); }
				break;
			case EHunter::Investigate:
				if (Suspicion >= 1.f) { Go(EHunter::Chase); LostFor = 0.f; }
				else if (S.ToGoal < 250.f) { Go(EHunter::Search); }
				break;
			case EHunter::Search:
				if (Suspicion >= 1.f) { Go(EHunter::Chase); LostFor = 0.f; }
				else if (S.bNewSurge) { Go(EHunter::Investigate); }
				else if (InState > 14.f && S.Stage <= EAlertStage::Unaware) { Go(EHunter::Away); }
				break;
			case EHunter::Chase:
				LostFor = bSees ? 0.f : LostFor + S.Dt;
				if (S.Distance < 170.f && bSees && S.bGuardBroken) { Go(EHunter::Caught); }
				else if (LostFor > 4.5f) { Go(EHunter::Search); Suspicion = 0.3f; }
				break;
			case EHunter::Ambush: // 0.9 s of warning before he lands
				if (InState > 0.9f) { Go(EHunter::Chase); LostFor = 0.f; Suspicion = 1.f; }
				break;
			case EHunter::Caught:
				if (InState > 2.f) { Go(EHunter::Search); Suspicion = 0.f; }
				break;
			}
			// A surge while he is hunting: he already knows the street, so he cuts you off.
			// Never indoors, and never twice within 25 seconds.
			if (S.bNewSurge && S.Stage == EAlertStage::Hunting && !S.bPlayerIndoors && SinceAmbush > 25.f
				&& State != EHunter::Caught && State != EHunter::Ambush && S.Distance > 1200.f)
			{
				Go(EHunter::Ambush); SinceAmbush = 0.f;
			}
		}
	};
}
