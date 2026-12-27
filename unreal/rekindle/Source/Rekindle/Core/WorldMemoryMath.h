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

	// Rooms remember on their own. A room is a box: a street surge only wakes the rooms it truly
	// reaches, and an indoor surge only shows outside as much as the windows let through.
	constexpr int MaxRooms = 32;
	constexpr int RoomSlots = 4; // rooms nearest the camera that the shader knows about

	struct FRoom
	{
		float Min[3] = {}, Max[3] = {};
		float Leak = 1.f;              // 1 = like outdoors, 0.3 = a stairwell with no windows
		float From[3] = {};            // where the surge that woke it started
		float Radius = 0.f;            // how far the light has run through the room
		bool bAwake = false;

		bool Contains(float X, float Y, float Z, float Pad = 0.f) const
		{
			return X >= Min[0] - Pad && X <= Max[0] + Pad && Y >= Min[1] - Pad && Y <= Max[1] + Pad && Z >= Min[2] - Pad && Z <= Max[2] + Pad;
		}
		float DistTo(float X, float Y, float Z) const
		{
			const float P[3] = { X, Y, Z };
			float Q[3];
			for (int I = 0; I < 3; ++I) { Q[I] = MaxF(Min[I], MinF(Max[I], P[I])); }
			return Dist(X, Y, Z, Q[0], Q[1], Q[2]);
		}
		float FarCorner(float X, float Y, float Z) const
		{
			const float P[3] = { X, Y, Z };
			float Q[3];
			for (int I = 0; I < 3; ++I) { Q[I] = P[I] - Min[I] > Max[I] - P[I] ? Min[I] : Max[I]; }
			return Dist(X, Y, Z, Q[0], Q[1], Q[2]);
		}
		float Sample(float X, float Y, float Z, float Softness) const
		{
			return bAwake ? SphereMask(Dist(X, Y, Z, From[0], From[1], From[2]), Radius, Softness) : 0.f;
		}
	};

	struct FRooms
	{
		FRoom Rooms[MaxRooms];
		int Num = 0;

		int At(float X, float Y, float Z) const
		{
			for (int I = 0; I < Num; ++I) { if (Rooms[I].Contains(X, Y, Z)) { return I; } }
			return -1;
		}
		// Wakes the room you stand in, and any room most of the way inside the wave.
		// Returns how loud the surge is outside: 1 in the street, less behind walls.
		float OnSurge(float X, float Y, float Z, float SurgeRadius)
		{
			const int In = At(X, Y, Z);
			for (int I = 0; I < Num; ++I)
			{
				FRoom& R = Rooms[I];
				if (!R.bAwake && (I == In || R.DistTo(X, Y, Z) < SurgeRadius * (In >= 0 ? 0.35f : 0.6f)))
				{
					R.bAwake = true; R.Radius = 0.f; R.From[0] = X; R.From[1] = Y; R.From[2] = Z;
				}
			}
			return In >= 0 ? Rooms[In].Leak : 1.f;
		}
		bool Advance(float Dt, float Speed, float Softness)
		{
			bool bGrowing = false;
			for (int I = 0; I < Num; ++I)
			{
				FRoom& R = Rooms[I];
				const float Full = R.FarCorner(R.From[0], R.From[1], R.From[2]) + Softness;
				if (R.bAwake && R.Radius < Full) { R.Radius = MinF(Full, R.Radius + Speed * Dt); bGrowing = true; }
			}
			return bGrowing;
		}
		float ShareAwake() const
		{
			int Awake = 0;
			for (int I = 0; I < Num; ++I) { Awake += Rooms[I].bAwake ? 1 : 0; }
			return Num ? float(Awake) / Num : 0.f;
		}
		// The rooms nearest a point, for the shader. Out holds RoomSlots indices, -1 when unused.
		void Nearest(float X, float Y, float Z, int* Out) const
		{
			float D[RoomSlots];
			for (int S = 0; S < RoomSlots; ++S) { Out[S] = -1; D[S] = 1e30f; }
			for (int I = 0; I < Num; ++I)
			{
				float DI = Rooms[I].DistTo(X, Y, Z);
				int Id = I;
				for (int S = 0; S < RoomSlots; ++S)
				{
					if (DI < D[S]) { const float TD = D[S]; const int TI = Out[S]; D[S] = DI; Out[S] = Id; DI = TD; Id = TI; }
				}
			}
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

		void OnSurge(float BaseCost, float Loudness = 1.f) { Level = MinF(100.f, Level + BaseCost * Loudness); QuietTime = 0.f; }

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
