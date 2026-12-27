#pragma once

// The fight with the Hunter, as plain rules. Tests/fight_and_speech_test.cpp plays it thousands of times.
//
// You cannot beat Ansel Crane; the story still needs him. You can knock him down for a few seconds and get away.
// Three-hit combo, a dodge, and the surge as the big hit, which costs you light and so tells him where you are.

#include "Core/WorldMemoryMath.h"

namespace Combat
{
	using WorldMemory::Clamp01;
	using WorldMemory::MaxF;
	using WorldMemory::MinF;

	struct FTuning
	{
		// Hero
		float Guard = 100.f, GuardPerSecond = 16.f, GuardWait = 4.f;
		float HitAt[3] = { .13f, .14f, .26f };       // when the blow lands
		float HitEnd[3] = { .40f, .42f, .74f };      // when he can move again
		float HitPower[3] = { 6.f, 7.f, 15.f };
		float Chain = .45f;                          // time after a blow in which the next one follows on
		float DodgeTime = .42f, DodgeSafe = .30f, DodgePerfect = .16f, DodgeRest = .25f;
		float PerfectEnergy = 25.f, SlowTime = .7f, SlowScale = .35f;
		float Reach = 210.f, Lunge = 480.f;
		float SurgeReach = 750.f, SurgePower = 40.f;
		// Crane
		float Poise = 100.f, PoisePerSecond = 5.f, PoiseWait = 3.f;
		float Windup = .62f, Recover = .85f, BreakShare = .35f, CraneReach = 230.f, CranePower = 36.f;
		float DownTime = 6.f, PoiseGrowth = 1.2f, PoiseMost = 175.f;
	};

	enum class EBlow : unsigned char { Missed, Dodged, Perfect, Hit, Broken };

	struct FHero
	{
		FTuning T;
		float Guard = 100.f, SinceHurt = 99.f;
		int Step = -1;               // 0, 1 or 2 while a blow is being thrown
		float InStep = 0.f, SinceStep = 99.f;
		int Next = 0;
		bool bQueued = false, bLanded = false;
		float InDodge = 99.f;

		bool IsDodging() const { return InDodge < T.DodgeTime; }
		bool IsBusy() const { return Step >= 0 || IsDodging(); }

		// True when a blow starts now. Pressed a little early it is kept and follows on.
		bool Attack()
		{
			if (IsDodging()) { return false; }
			if (Step >= 0) { bQueued = InStep > T.HitAt[Step] * .5f; return false; }
			Begin();
			return true;
		}

		bool Dodge()
		{
			if (InDodge < T.DodgeTime + T.DodgeRest) { return false; }
			Step = -1; bQueued = false; InDodge = 0.f; Next = 0;
			return true;
		}

		// Returns 1, 2 or 3 at the moment that blow of the combo lands, otherwise 0.
		int Advance(float Dt)
		{
			InDodge += Dt; SinceHurt += Dt; SinceStep += Dt;
			if (SinceHurt > T.GuardWait) { Guard = MinF(T.Guard, Guard + T.GuardPerSecond * Dt); }
			if (Step < 0) { return 0; }
			InStep += Dt;
			int Out = 0;
			if (!bLanded && InStep >= T.HitAt[Step]) { bLanded = true; Out = Step + 1; }
			if (InStep >= T.HitEnd[Step])
			{
				Next = (Step + 1) % 3; Step = -1; SinceStep = 0.f;
				if (bQueued) { Begin(); }
			}
			return Out;
		}

		EBlow Receive(float Power)
		{
			if (InDodge < T.DodgePerfect) { return EBlow::Perfect; }
			if (InDodge < T.DodgeSafe) { return EBlow::Dodged; }
			Step = -1; bQueued = false; SinceHurt = 0.f;
			Guard = MaxF(0.f, Guard - Power);
			return Guard <= 0.f ? EBlow::Broken : EBlow::Hit;
		}

		void Refill() { Guard = T.Guard; Step = -1; bQueued = false; InDodge = 99.f; }

	private:
		void Begin()
		{
			Step = SinceStep <= T.Chain ? Next : 0;
			InStep = 0.f; bLanded = false; bQueued = false;
		}
	};

	enum class ECrane : unsigned char { Ready, Windup, Recover, Down };

	struct FCrane
	{
		FTuning T;
		ECrane State = ECrane::Ready;
		float InState = 0.f, Poise = 100.f, Most = 100.f, SinceHurt = 99.f;

		void Go(ECrane S) { State = S; InState = 0.f; }
		bool IsDown() const { return State == ECrane::Down; }

		// True at the moment his blow arrives. The caller checks whether you are still in reach.
		bool Advance(float Dt, float Distance, bool bCanStrike)
		{
			InState += Dt; SinceHurt += Dt;
			if (SinceHurt > T.PoiseWait && State != ECrane::Down) { Poise = MinF(Most, Poise + T.PoisePerSecond * Dt); }
			switch (State)
			{
			case ECrane::Ready: if (bCanStrike && Distance < T.CraneReach * .85f) { Go(ECrane::Windup); } break;
			case ECrane::Windup: if (InState >= T.Windup) { Go(ECrane::Recover); return true; } break;
			case ECrane::Recover: if (InState >= T.Recover) { Go(ECrane::Ready); } break;
			case ECrane::Down: if (InState >= T.DownTime) { Go(ECrane::Ready); Poise = Most; } break;
			}
			return false;
		}

		// True when this one puts him down. Each time he gets up he is harder to put down again.
		bool Receive(float Power, bool bHeavy)
		{
			if (State == ECrane::Down) { return false; }
			Poise -= Power; SinceHurt = 0.f;
			if (Poise <= 0.f)
			{
				Most = MinF(T.PoiseMost, Most * T.PoiseGrowth);
				Go(ECrane::Down);
				return true;
			}
			if (bHeavy && State == ECrane::Windup && InState < T.Windup * T.BreakShare) { Go(ECrane::Recover); } // only an early third blow breaks his swing
			return false;
		}
	};
}
