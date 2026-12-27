#pragma once

// The rules of World Memory and the Hunter alert, with no Unreal types.
// Tests/world_memory_test.cpp compiles this exact file with a normal C++ compiler,
// so the rules can be checked without opening the editor.
// All lengths are centimetres, all times are seconds.

#include <cmath>

namespace WorldMemory
{
	// Must match the Mem0..Mem7 parameters in MPC_WorldMemory.
	constexpr int MaxSpheres = 8;

	inline float Clamp01(float V) { return V < 0.f ? 0.f : (V > 1.f ? 1.f : V); }
	inline float MaxF(float A, float B) { return A > B ? A : B; }
	inline float MinF(float A, float B) { return A < B ? A : B; }
	inline float SmoothStep01(float T) { T = Clamp01(T); return T * T * (3.f - 2.f * T); }

	inline float Dist(float AX, float AY, float AZ, float BX, float BY, float BZ)
	{
		const float X = AX - BX, Y = AY - BY, Z = AZ - BZ;
		return std::sqrt(X * X + Y * Y + Z * Z);
	}

	// One remembered area. Radius grows to TargetRadius and never shrinks.
	struct FSphere
	{
		float X = 0.f, Y = 0.f, Z = 0.f;
		float Radius = 0.f;
		float TargetRadius = 0.f;
	};

	// How strongly one sphere makes a point remembered: 0 = blackout, 1 = fully re-rendered.
	inline float SphereMask(float Distance, float Radius, float Softness)
	{
		if (Radius <= 0.f) { return 0.f; }
		return SmoothStep01((Radius - Distance) / MaxF(Softness, 1.f));
	}

	struct FField
	{
		FSphere Spheres[MaxSpheres];
		int Num = 0;

		// Starts a surge and returns the slot it uses.
		// When every slot is taken the nearest sphere grows to cover the new surge,
		// so a place that was remembered is never forgotten.
		int AddSurge(float X, float Y, float Z, float SurgeRadius)
		{
			// Already inside a remembered area: no slot needed.
			for (int I = 0; I < Num; ++I)
			{
				const FSphere& S = Spheres[I];
				if (Dist(X, Y, Z, S.X, S.Y, S.Z) + SurgeRadius <= S.TargetRadius + 1.f) { return I; }
			}
			if (Num < MaxSpheres)
			{
				FSphere& S = Spheres[Num];
				S = FSphere();
				S.X = X; S.Y = Y; S.Z = Z;
				S.TargetRadius = SurgeRadius;
				return Num++;
			}
			int Best = 0;
			float BestDist = 1e30f;
			for (int I = 0; I < Num; ++I)
			{
				const float D = Dist(X, Y, Z, Spheres[I].X, Spheres[I].Y, Spheres[I].Z);
				if (D < BestDist) { BestDist = D; Best = I; }
			}
			Spheres[Best].TargetRadius = MaxF(Spheres[Best].TargetRadius, BestDist + SurgeRadius);
			return Best;
		}

		// Returns true while any sphere is still growing.
		bool Advance(float Dt, float Speed)
		{
			bool bGrowing = false;
			for (int I = 0; I < Num; ++I)
			{
				FSphere& S = Spheres[I];
				if (S.Radius < S.TargetRadius)
				{
					S.Radius = MinF(S.TargetRadius, S.Radius + Speed * Dt);
					bGrowing = true;
				}
			}
			return bGrowing;
		}

		float Sample(float X, float Y, float Z, float Softness) const
		{
			float M = 0.f;
			for (int I = 0; I < Num; ++I)
			{
				const FSphere& S = Spheres[I];
				M = MaxF(M, SphereMask(Dist(X, Y, Z, S.X, S.Y, S.Z), S.Radius, Softness));
			}
			return M;
		}
	};

	// The bright ring that races outward. Kept apart from the spheres so it always
	// starts at the player, even when a full field grows an older sphere.
	struct FPulse
	{
		float X = 0.f, Y = 0.f, Z = 0.f;
		float Radius = 0.f;
		float MaxRadius = 0.f;
		bool bActive = false;

		void Start(float InX, float InY, float InZ, float InMaxRadius)
		{
			X = InX; Y = InY; Z = InZ; Radius = 0.f; MaxRadius = InMaxRadius; bActive = true;
		}
		void Advance(float Dt, float Speed)
		{
			if (!bActive) { return; }
			Radius += Speed * Dt;
			if (Radius >= MaxRadius) { Radius = MaxRadius; bActive = false; }
		}
		// Bright at the start, gone when the ring reaches its edge.
		float Intensity() const
		{
			return (bActive && MaxRadius > 0.f) ? 1.f - SmoothStep01(Radius / MaxRadius) : 0.f;
		}
	};

	enum class EAlertStage : unsigned char { Unaware, Curious, Searching, Hunting };

	// 0-100 meter. A surge is loud, and it is louder the more of the block it restores.
	struct FAlert
	{
		float Level = 0.f;
		float QuietTime = 0.f;

		void OnSurge(float BaseCost) { Level = MinF(100.f, Level + BaseCost); QuietTime = 0.f; }

		// NewlyRestored is the share of the block (0-1) that came back this frame.
		void OnRestored(float NewlyRestored, float CostForWholeBlock)
		{
			if (NewlyRestored > 0.f)
			{
				Level = MinF(100.f, Level + NewlyRestored * CostForWholeBlock);
				QuietTime = 0.f;
			}
		}

		// Cools only after a quiet spell, and never below the floor set by the restored share:
		// a restored block stays easy to notice.
		void Cool(float Dt, float Delay, float PerSecond, float RestoredShare, float FloorAtFull)
		{
			QuietTime += Dt;
			const float Floor = MinF(Level, Clamp01(RestoredShare) * FloorAtFull);
			if (QuietTime >= Delay) { Level = MaxF(Floor, Level - PerSecond * Dt); }
		}

		EAlertStage Stage() const
		{
			if (Level >= 75.f) { return EAlertStage::Hunting; }
			if (Level >= 45.f) { return EAlertStage::Searching; }
			if (Level >= 15.f) { return EAlertStage::Curious; }
			return EAlertStage::Unaware;
		}
	};
}
