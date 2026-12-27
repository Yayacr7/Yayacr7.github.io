// Runs without Unreal:  g++ -std=c++20 -Wall -Wextra -o /tmp/wmt Tests/world_memory_test.cpp && /tmp/wmt
// 1. Checks the rules in Core/WorldMemoryMath.h.
// 2. Compiles the two shader files as C++ and checks the picture agrees with the rules.
#include "../Source/Rekindle/Core/WorldMemoryMath.h"
#include <algorithm>
#include <cstdio>
#include <random>
using namespace WorldMemory;

static int Checks = 0, Fails = 0;
#define CHECK(C) do { ++Checks; if (!(C)) { ++Fails; printf("FAIL line %d: %s\n", __LINE__, #C); } } while (0)

namespace Shader
{
	struct float3 { float x, y, z; };
	struct float4 { union { float3 xyz; struct { float x, y, z; }; }; float w; };
	static const float4 Off{ { { 0, 0, 0 } }, 0 };
	static float distance(float3 A, float3 B) { return Dist(A.x, A.y, A.z, B.x, B.y, B.z); }
	static float saturate(double V) { return Clamp01(float(V)); }
	static float max(double A, double B) { return float(A > B ? A : B); }
	using std::sin; using std::exp;
	static float Mask(float3 WorldPos, float4 Mem0, float4 Mem1, float4 Mem2, float4 Mem3, float4 Mem4, float4 Mem5, float4 Mem6, float4 Mem7, float Softness, float EdgeNoise,
		float4 RoomMin0 = Off, float4 RoomMax0 = Off, float4 RoomWave0 = Off, float4 RoomMin1 = Off, float4 RoomMax1 = Off, float4 RoomWave1 = Off,
		float4 RoomMin2 = Off, float4 RoomMax2 = Off, float4 RoomWave2 = Off, float4 RoomMin3 = Off, float4 RoomMax3 = Off, float4 RoomWave3 = Off)
	{
#include "../Shaders/WorldMemoryMask.hlsl"
	}
	static float Ring(float3 WorldPos, float4 Pulse, float Intensity, float Width)
	{
#include "../Shaders/WorldMemoryPulse.hlsl"
	}
}

static float ShaderSample(const FField& F, float X, float Y, float Z, float Soft, float Noise)
{
	Shader::float4 M[8];
	for (int I = 0; I < 8; ++I) { const FSphere& S = F.Spheres[I]; M[I] = { { { S.X, S.Y, S.Z } }, I < F.Num ? S.Radius : 0.f }; }
	return Shader::Mask({ X, Y, Z }, M[0], M[1], M[2], M[3], M[4], M[5], M[6], M[7], Soft, Noise);
}

int main()
{
	std::mt19937 R(7);
	auto U = [&](float A, float B) { return std::uniform_real_distribution<float>(A, B)(R); };

	{ FField F; CHECK(F.Sample(0, 0, 0, 450) == 0.f); CHECK(ShaderSample(F, 0, 0, 0, 450, 60) == 0.f); }

	// One surge: grows at the set speed, stops at its radius, centre full, outside dark.
	{
		FField F; F.AddSurge(100, 200, 0, 3800);
		F.Advance(0.5f, 2600); CHECK(std::fabs(F.Spheres[0].Radius - 1300) < 1);
		for (int I = 0; I < 300; ++I) { F.Advance(1.f / 60, 2600); }
		CHECK(F.Spheres[0].Radius == 3800); CHECK(!F.Advance(1.f / 60, 2600));
		CHECK(F.Sample(100, 200, 0, 450) == 1.f); CHECK(F.Sample(100 + 3801, 200, 0, 450) == 0.f);
	}

	// Surging again on the same spot does not use up a slot.
	{ FField F; for (int I = 0; I < 20; ++I) { F.AddSurge(0, 0, 0, 3800); } CHECK(F.Num == 1); }

	// 40 random surges into 8 slots: nothing is ever forgotten, every surge ends up covered.
	for (int Run = 0; Run < 50; ++Run)
	{
		FField F; float Prev[60], P[60][3];
		for (int I = 0; I < 60; ++I) { Prev[I] = 0; P[I][0] = U(-6000, 6000); P[I][1] = U(-4000, 4000); P[I][2] = U(0, 3000); }
		bool Kept = true, Covered = true, Agree = true, Near = true;
		for (int S = 0; S < 40; ++S)
		{
			const float X = U(-6000, 6000), Y = U(-4000, 4000);
			const int Slot = F.AddSurge(X, Y, 0, 1500);
			if (Slot < 0 || Slot >= MaxSpheres || F.Num > MaxSpheres) { Kept = false; }
			for (int T = 0; T < 600; ++T) { if (!F.Advance(1.f / 30, 2600)) { break; } }
			if (F.Sample(X, Y, 0, 450) < 0.999f) { Covered = false; }
			for (int I = 0; I < 60; ++I)
			{
				const float M = F.Sample(P[I][0], P[I][1], P[I][2], 450);
				if (M < Prev[I] - 1e-4f) { Kept = false; }
				Prev[I] = M;
				if (std::fabs(M - ShaderSample(F, P[I][0], P[I][1], P[I][2], 450, 0)) > 2e-3f) { Agree = false; }
				// Ragged edge moves the border by at most EdgeNoise centimetres.
				const float N = ShaderSample(F, P[I][0], P[I][1], P[I][2], 450, 60);
				if (std::fabs(N - M) > 60.f / 450 * 1.5f + 2e-3f) { Near = false; }
			}
		}
		CHECK(Kept); CHECK(Covered); CHECK(Agree); CHECK(Near);
	}

	// Pulse: starts bright, fades to nothing, brightest on the ring.
	{
		FPulse P; CHECK(P.Intensity() == 0); P.Start(0, 0, 0, 3800); CHECK(P.Intensity() == 1);
		P.Advance(0.5f, 2600); const float I = P.Intensity(); CHECK(I > 0 && I < 1);
		const Shader::float4 V{ { 0, 0, 0 }, P.Radius };
		const float On = Shader::Ring({ P.Radius, 0, 0 }, V, I, 180);
		CHECK(std::fabs(On - I) < 1e-4f);
		CHECK(Shader::Ring({ P.Radius + 400, 0, 0 }, V, I, 180) < 0.001f);
		CHECK(Shader::Ring({ P.Radius - 150, 0, 0 }, V, I, 180) < On);
		CHECK(Shader::Ring({ P.Radius, 0, 0 }, V, 0, 180) == 0);
		P.Advance(9, 2600); CHECK(!P.bActive && P.Intensity() == 0 && P.Radius == 3800);
	}

	// Alert: stays 0-100, stages in order, waits before cooling, never cools below the floor.
	{
		FAlert A; CHECK(A.Stage() == EAlertStage::Unaware);
		A.OnSurge(12); A.OnRestored(0.2f, 60); CHECK(std::fabs(A.Level - 24) < 1e-3f); CHECK(A.Stage() == EAlertStage::Curious);
		A.Cool(3.9f, 4, 5, 0.2f, 30); CHECK(std::fabs(A.Level - 24) < 1e-3f);
		for (int I = 0; I < 2000; ++I) { A.Cool(1.f / 60, 4, 5, 0.2f, 30); }
		CHECK(std::fabs(A.Level - 6) < 1e-3f);
		A.Cool(1, 4, 5, 1.f, 30); CHECK(A.Level <= 6.001f); // the floor never raises the meter
		for (int I = 0; I < 50; ++I) { A.OnSurge(12); } CHECK(A.Level == 100 && A.Stage() == EAlertStage::Hunting);
	}

	// The loop with the default numbers: a player who surges whenever there is energy (40 of 100,
	// 6 back per second) from the darkest reachable street spot. The Hunter must arrive before
	// the block is finished, but not on the first surge.
	{
		FField F; FAlert A; float Energy = 100, Time = 0, Share = 0, HuntAt = -1, HuntShare = 0, AlertAfterFirst = 0; int Surges = 0;
		const auto Measure = [&] { float Sum = 0; int N = 0; for (float X = -4350; X < 4600; X += 500) for (float Y = -1250; Y < 1500; Y += 500) { Sum += F.Sample(X, Y, 0, 300); ++N; } return Sum / N; };
		while (Share < 0.95f && Time < 300)
		{
			if (Energy >= 40)
			{
				float BX = 0, BY = 0, Low = 2;
				for (float X = -4000; X <= 4000; X += 400) for (float Y = -600; Y <= 600; Y += 600) { const float M = F.Sample(X, Y, 92, 300) + std::fabs(X) * 1e-6f; if (M < Low) { Low = M; BX = X; BY = Y; } }
				F.AddSurge(BX, BY, 92, 1500); A.OnSurge(8); Energy -= 40; ++Surges;
			}
			for (int I = 0; I < 180; ++I) // 3 seconds between decisions
			{
				const float Dt = 1.f / 60; Time += Dt; Energy = MinF(100, Energy + 6 * Dt);
				if (F.Advance(Dt, 1800)) { const float New = Measure(); A.OnRestored(New - Share, 70); Share = New; }
				A.Cool(Dt, 4, 3, Share, 40);
				if (HuntAt < 0 && A.Stage() == EAlertStage::Hunting) { HuntAt = Time; HuntShare = Share; }
			}
			if (Surges == 1 && AlertAfterFirst == 0) { AlertAfterFirst = A.Level; }
		}
		printf("Loop: %d surges, %.0f s, block %.0f%%; alert after first surge %.0f; hunting at %.0f s with %.0f%% restored\n", Surges, Time, Share * 100, AlertAfterFirst, HuntAt, HuntShare * 100);
		CHECK(Share >= 0.95f); CHECK(Surges >= 4 && Surges <= 12); CHECK(AlertAfterFirst < 75); CHECK(HuntAt > 0 && HuntShare < 0.9f);
	}

	printf("%d checks, %d failed\n", Checks, Fails);
	return Fails ? 1 : 0;
}
