// Runs without Unreal:  g++ -std=c++20 -Wall -Wextra -ISource/Rekindle -o story_test Tests/story_rules_test.cpp && ./story_test
// Rooms, traversal, story steps, the Hunter, the drawn style, motion art, and the two new shaders.
#include "Core/MotionArt.h"
#include "Core/StoryRules.h"
#include "Core/TraversalRules.h"
#include <cstdio>
#include <random>
#include <string>
using namespace WorldMemory;

static int Checks = 0, Fails = 0;
#define CHECK(C) do { ++Checks; if (!(C)) { ++Fails; printf("FAIL line %d: %s\n", __LINE__, #C); } } while (0)

namespace Shader
{
	struct float2 { float x, y; float2(double X, double Y) : x(float(X)), y(float(Y)) {} float2 operator/(double K) const { return { x / K, y / K }; } };
	struct float3
	{
		float x, y, z;
		float3(double X = 0, double Y = 0, double Z = 0) : x(float(X)), y(float(Y)), z(float(Z)) {}
		float3 operator*(double K) const { return { x * K, y * K, z * K }; }
		float3 operator*(float3 B) const { return { x * B.x, y * B.y, z * B.z }; }
		float3 operator+(float3 B) const { return { x + B.x, y + B.y, z + B.z }; }
		float3 operator-(float3 B) const { return { x - B.x, y - B.y, z - B.z }; }
	};
	struct Col { float3 rgb; };
	struct float4 { float3 xyz; float w = 0; float x = xyz.x, y = xyz.y, z = xyz.z; };
	static float saturate(double V) { return Clamp01(float(V)); }
	static float max(double A, double B) { return float(A > B ? A : B); }
	static float3 max(float3 A, float3 B) { return { max(A.x, B.x), max(A.y, B.y), max(A.z, B.z) }; }
	static float abs(double V) { return float(std::fabs(V)); }
	static float frac(double V) { return float(V - std::floor(V)); }
	static float floor(double V) { return float(std::floor(V)); }
	static float sqrt(double V) { return float(std::sqrt(V)); }
	static float dot(float3 A, float3 B) { return A.x * B.x + A.y * B.y + A.z * B.z; }
	static float3 lerp(float3 A, float3 B, double T) { return A * (1 - T) + B * T; }
	static float distance(float3 A, float3 B) { return Dist(A.x, A.y, A.z, B.x, B.y, B.z); }
	using std::sin;
	struct In { float D0 = 300, DL = 300, DR = 300, DU = 300, DD = 300; float3 NL{ 0, 0, 1 }, NR{ 0, 0, 1 }, NU{ 0, 0, 1 }, ND{ 0, 0, 1 }; float S0 = 0, SL = 0, SR = 0, SU = 0, SD = 0; float Style = 0, Freeze = 0; };
	static float3 Drawn(Col Scene, float2 Pixel, In I)
	{
		const auto [D0, DL, DR, DU, DD, NL, NR, NU, ND, S0, SL, SR, SU, SD, Style, Freeze] = I;
		const Col Accent{ { .1, .6, 1 } }; const float2 LightSide(1, 0);
#include "../Shaders/DrawnStyle.hlsl"
	}
	static float Windows(float3 WorldPos, float3 Centre, float3 Normal, float Share)
	{
#include "../Shaders/SkylineWindows.hlsl"
	}
	static float Mask(float3 WorldPos, const FField& F, const FRooms& Rs, const int* Slots, float Softness, float EdgeNoise)
	{
		float4 Ms[8], Lo[4], Hi[4], Wv[4];
		for (int I = 0; I < 8; ++I) { const FSphere& S = F.Spheres[I]; Ms[I] = { { S.X, S.Y, S.Z }, I < F.Num ? S.Radius : 0.f }; }
		for (int I = 0; I < 4; ++I)
		{
			Lo[I] = Hi[I] = Wv[I] = { { 0, 0, 0 }, 0 };
			if (Slots[I] < 0) { continue; }
			const FRoom& R = Rs.Rooms[Slots[I]];
			Lo[I] = { { R.Min[0], R.Min[1], R.Min[2] }, 1 }; Hi[I] = { { R.Max[0], R.Max[1], R.Max[2] }, 1 };
			Wv[I] = { { R.From[0], R.From[1], R.From[2] }, R.bAwake ? R.Radius : 0.f };
		}
		const float4 &Mem0 = Ms[0], &Mem1 = Ms[1], &Mem2 = Ms[2], &Mem3 = Ms[3], &Mem4 = Ms[4], &Mem5 = Ms[5], &Mem6 = Ms[6], &Mem7 = Ms[7];
		const float4 &RoomMin0 = Lo[0], &RoomMin1 = Lo[1], &RoomMin2 = Lo[2], &RoomMin3 = Lo[3];
		const float4 &RoomMax0 = Hi[0], &RoomMax1 = Hi[1], &RoomMax2 = Hi[2], &RoomMax3 = Hi[3];
		const float4 &RoomWave0 = Wv[0], &RoomWave1 = Wv[1], &RoomWave2 = Wv[2], &RoomWave3 = Wv[3];
#include "../Shaders/WorldMemoryMask.hlsl"
	}
}

static FRoom Box(float X0, float Y0, float Z0, float X1, float Y1, float Z1, float Leak)
{
	FRoom R; R.Min[0] = X0; R.Min[1] = Y0; R.Min[2] = Z0; R.Max[0] = X1; R.Max[1] = Y1; R.Max[2] = Z1; R.Leak = Leak; return R;
}

int main()
{
	std::mt19937 Gen(11);
	const auto U = [&](float A, float B) { return std::uniform_real_distribution<float>(A, B)(Gen); };

	// ---- Rooms
	{
		FRooms Rs; Rs.Rooms[0] = Box(0, 0, 0, 800, 700, 300, .7f); Rs.Rooms[1] = Box(0, 0, 340, 800, 700, 640, .7f); Rs.Rooms[2] = Box(6000, 0, 0, 6800, 700, 300, .3f); Rs.Num = 3;
		FField F;
		CHECK(Rs.At(400, 300, 100) == 0 && Rs.At(400, 300, 500) == 1 && Rs.At(-100, 0, 0) == -1);
		// Indoors: only this room wakes; the street hears it less.
		const float Loud = Rs.OnSurge(400, 300, 100, 1500);
		CHECK(Loud == .7f && Rs.Rooms[0].bAwake && !Rs.Rooms[2].bAwake);
		for (int I = 0; I < 200; ++I) { if (!Rs.Advance(1 / 60.f, 1800, 300)) { break; } }
		CHECK(Rs.Rooms[0].Sample(799, 699, 299, 300) > .999f); CHECK(Rs.Rooms[0].Sample(1, 1, 1, 300) > .999f);
		CHECK(Rs.OnSurge(-5000, 0, 0, 1500) == 1.f && !Rs.Rooms[2].bAwake);
		CHECK(Rs.OnSurge(5500, 0, 0, 1500) == 1.f && Rs.Rooms[2].bAwake); // close by in the street
		// Shader and rules agree, in and out of rooms, even with a street surge right through a dark room.
		F.AddSurge(400, -400, 0, 1500); for (int I = 0; I < 200; ++I) { F.Advance(1 / 60.f, 1800); }
		Rs.Rooms[1].bAwake = false;
		int Slots[4]; Rs.Nearest(400, 300, 100, Slots);
		CHECK(Slots[0] == 0 && Slots[1] == 1 && Slots[2] == 2 && Slots[3] == -1);
		bool Same = true;
		for (int I = 0; I < 4000; ++I)
		{
			const float X = U(-500, 7000), Y = U(-1500, 900), Z = U(1, 700); const int R = Rs.At(X, Y, Z);
			const float Rule = R >= 0 ? Rs.Rooms[R].Sample(X, Y, Z, 300) : F.Sample(X, Y, Z, 300);
			Same = Same && std::fabs(Rule - Shader::Mask({ X, Y, Z }, F, Rs, Slots, 300, 0)) < .02f;
		}
		CHECK(Same); CHECK(Shader::Mask({ 400, 300, 500 }, F, Rs, Slots, 300, 0) == 0.f);
		FAlert In, Out; In.OnSurge(8, .3f); Out.OnSurge(8); CHECK(In.Level < Out.Level);
	}

	// ---- Traversal: each move flown in small steps, not just formulas
	{
		const Traversal::FTuning T; const float Dt = 1 / 240.f;
		float V = Traversal::LeapUp(T, 1.f), Z = 0, Top = 0;
		for (float t = 0; t < 4; t += Dt) { V -= T.Gravity * Dt; Z += V * Dt; Top = MaxF(Top, Z); }
		CHECK(std::fabs(Top - Traversal::Apex(T, T.LeapSpeed)) < 10);
		float Climb = 0; for (float t = 0; t < T.WallClimbTime; t += Dt) { Climb += Traversal::ClimbSpeedAt(T, t) * Dt; }
		CHECK(std::fabs(Climb - Traversal::ClimbHeight(T)) < 10);
		const float Reach = Top + Climb;
		printf("Traversal: tap jump %.1f m, full leap %.1f m, leap + wall climb %.1f m, sprint leap crosses %.1f m on the flat\n",
			Traversal::Apex(T, T.JumpSpeed) / 100, Top / 100, Reach / 100, (T.SprintSpeed + T.LeapForward * .6f) * Traversal::AirTime(T, T.LeapSpeed, 0) / 100);
		CHECK(Reach > 1700 + 150);        // street to the brick building's roof (17 m)
		CHECK(Reach > 2360 - 1700 + 150); // brick roof to the terrace (23.6 m)
		CHECK(Reach > 2000);              // the 20 m filler roof on the way is one leap and climb
		CHECK(Reach < 6320);              // but nobody walks up the 63 m tower: the block keeps its edges
		CHECK(Traversal::LeapUp(T, 0) == T.JumpSpeed && Traversal::LeapUp(T, .2f) > T.JumpSpeed && Traversal::LeapUp(T, .2f) < T.LeapSpeed);
		CHECK(Traversal::CameraFov(78, 0, 0) == 78 && Traversal::CameraFov(78, 5000, 0) == 100);
	}

	// ---- Story steps
	{
		using namespace Story; FStep::FFacts F; F.Dt = .1f;
		FStep S; S.Type = EStep::Surge; S.Need = 2; CHECK(!S.Advance(F)); F.NewSurges = 1; CHECK(!S.Advance(F)); CHECK(S.Advance(F));
		FStep H; H.Type = EStep::Hide; H.Need = 1; F = {}; F.Dt = .1f; F.bHidden = true;
		for (int I = 0; I < 8; ++I) { CHECK(!H.Advance(F)); } F.bSeen = true; H.Advance(F); CHECK(H.Done == 0);
		F.bSeen = false; bool Done = false; for (int I = 0; I < 12; ++I) { Done = H.Advance(F); } CHECK(Done);
		FStep E; E.Type = EStep::Escape; E.Need = 1; F = {}; F.Dt = .1f; F.HunterDistance = 500; for (int I = 0; I < 30; ++I) { CHECK(!E.Advance(F)); }
		F.HunterDistance = 3000; Done = false; for (int I = 0; I < 12; ++I) { Done = E.Advance(F); } CHECK(Done);
	}

	// ---- The Hunter
	{
		using namespace Story; FHunterBrain B; FHunterBrain::FSenses S; S.Dt = .1f; S.Stage = EAlertStage::Hunting; S.bNewSurge = true; S.Distance = 3000;
		for (int I = 0; I < 50; ++I) { B.Advance(S); } CHECK(B.State == EHunter::Away); // never before the story lets him in
		B = {}; B.bAllowed = true; S = {}; S.Dt = .1f; S.Stage = EAlertStage::Curious; B.Advance(S); CHECK(B.State == EHunter::Investigate);
		S.ToGoal = 100; B.Advance(S); CHECK(B.State == EHunter::Search);
		S.bSeesPlayer = true; S.bPlayerHidden = true; S.Distance = 800; for (int I = 0; I < 40; ++I) { B.Advance(S); } CHECK(B.State == EHunter::Search); // hiding works
		S.bPlayerHidden = false; int Ticks = 0; while (B.State != EHunter::Chase && Ticks < 100) { B.Advance(S); ++Ticks; } CHECK(Ticks >= 3 && Ticks < 10); // a moment to react
		S.Distance = 100; B.Advance(S); CHECK(B.State == EHunter::Caught); S.bSeesPlayer = false; for (int I = 0; I < 25; ++I) { B.Advance(S); } CHECK(B.State == EHunter::Search);
		B.Go(EHunter::Chase); B.LostFor = 0; for (int I = 0; I < 50; ++I) { B.Advance(S); } CHECK(B.State == EHunter::Search); // loses you after about 4.5 s
		// Ambush: only outdoors, only when hunting, only once in 25 s, with a warning first.
		S = {}; S.Dt = .1f; S.Stage = EAlertStage::Hunting; S.bNewSurge = true; S.Distance = 3000; S.bPlayerIndoors = true; B = {}; B.bAllowed = true;
		B.Advance(S); CHECK(B.State != EHunter::Ambush); S.bPlayerIndoors = false; B.Advance(S); CHECK(B.State == EHunter::Ambush);
		S.bNewSurge = false; for (int I = 0; I < 7; ++I) { B.Advance(S); CHECK(B.State == EHunter::Ambush); } for (int I = 0; I < 4; ++I) { B.Advance(S); } CHECK(B.State == EHunter::Chase);
		S.bNewSurge = true; B.Advance(S); CHECK(B.State != EHunter::Ambush);
		// 200 random nights: he never gets stuck in one state for good while you keep moving.
		for (int Run = 0; Run < 200; ++Run)
		{
			B = {}; B.bAllowed = true; int Changes = 0; EHunter Was = B.State;
			for (int I = 0; I < 3000; ++I)
			{
				S.Stage = EAlertStage(int(U(0, 3.99f))); S.bSeesPlayer = U(0, 1) < .3f; S.bPlayerHidden = U(0, 1) < .3f; S.bPlayerIndoors = U(0, 1) < .3f; S.bNewSurge = U(0, 1) < .01f; S.Distance = U(80, 4000); S.ToGoal = U(0, 3000);
				B.Advance(S); if (B.State != Was) { ++Changes; Was = B.State; }
			}
			CHECK(Changes > 10);
		}
	}

	// ---- How strongly things are drawn
	{
		using namespace Story; FLook L; const auto Run = [&](float Sec, float Mem, float Speed, bool Near, bool In, bool Scene, float SL, bool Fr) { for (int I = 0; I < int(Sec * 60); ++I) { L.Advance(1 / 60.f, Mem, Speed, Near, In, Scene, SL, Fr); CHECK(L.Value >= 0 && L.Value <= 1); } };
		Run(4, 0, 0, false, false, false, 0, false); CHECK(std::fabs(L.Value - .1f) < .02f);
		Run(4, 1, 0, false, false, false, 0, false); CHECK(std::fabs(L.Value - .3f) < .02f);
		L.OnSurge(); Run(.1f, 1, 0, false, false, false, 0, false); CHECK(L.Value > .6f); Run(3, 1, 0, false, false, false, 0, false); CHECK(L.Value < .32f);
		Run(4, 0, 0, true, true, false, 0, false); CHECK(L.Value > .55f); Run(4, 0, 0, true, false, true, .15f, false); CHECK(std::fabs(L.Value - .15f) < .02f);
	}

	// ---- Shaders
	{
		using namespace Shader; bool Clean = true, Finite = true;
		for (int I = 0; I < 20000; ++I)
		{
			const Col C{ { U(0, 1), U(0, 1), U(0, 1) } }; In A; A.D0 = U(50, 90000);
			A.DL = A.DR = A.DU = A.DD = A.D0; const float2 P(U(0, 1920), U(0, 1080));
			const float3 Off = Drawn(C, P, A); Clean = Clean && std::fabs(Off.x - C.rgb.x) + std::fabs(Off.y - C.rgb.y) + std::fabs(Off.z - C.rgb.z) < 1e-4f; // style 0 = untouched picture
			A.Style = U(0, 1); A.Freeze = U(0, 1); A.DL = U(50, 90000); A.S0 = float(I % 2); A.SR = float(I % 3 == 0);
			const float3 On = Drawn(C, P, A); Finite = Finite && On.x >= 0 && On.x < 3 && On.y >= 0 && On.y < 3 && On.z >= 0 && On.z < 3;
		}
		CHECK(Clean); CHECK(Finite);
		In Fr; Fr.Freeze = 1; Fr.S0 = Fr.SL = Fr.SR = Fr.SU = Fr.SD = 1; const float3 Hero = Drawn({ { .5, .4, .3 } }, float2(10, 10), Fr); CHECK(std::fabs(Hero.x - .5f) < 1e-4f); // the person stays filmed
		// Near shadows get dots, far ones do not, bright areas never do.
		const auto Spread = [&](float Luma, float Depth) { float Lo = 9, Hi = -9; In A; A.Style = 1; A.D0 = A.DL = A.DR = A.DU = A.DD = Depth; for (int X = 0; X < 40; ++X) { const float V = Drawn({ { Luma, Luma, Luma } }, float2(X, X * 3), A).x; Lo = MinF(Lo, V); Hi = MaxF(Hi, V); } return Hi - Lo; };
		CHECK(Spread(.12f, 400) > .03f); CHECK(Spread(.12f, 60000) < .001f); CHECK(Spread(.7f, 400) < .001f);
		// The skyline: dark at the start, more towers with every bit restored, never flickering back off.
		const auto Lit = [&](float Share) { int N = 0; for (int I = 0; I < 6000; ++I) { const float3 C(std::floor(I / 20) * 3100.f, (I % 7) * 5200.f, 0); N += Windows({ C.x + 900, C.y + (I * 37) % 3000, float((I * 211) % 20000) }, C, { 1, 0, 0 }, Share) > .05f; } return N; };
		int Last = Lit(0); CHECK(Last == 0); for (float S = .1f; S <= 1.01f; S += .1f) { const int Now = Lit(S); CHECK(Now >= Last); Last = Now; } CHECK(Last > 600);
		printf("Skyline: %d of 6000 sampled wall spots lit at the end\n", Last);
	}

	// ---- Motion art: every piece, every moment, stays drawable
	{
		using namespace MotionArt;
		const std::string Words = "THE BOX WAS LIGHT";
		const auto Measure = [&](EWords, int, int Count, float Size) { return Count * Size * .62f; };
		const auto Space = [&](int I) { return Words[size_t(I)] == ' '; };
		size_t Most = 0;
		for (int Kind = 0; Kind < 9; ++Kind) for (int Calm = 0; Calm < 2; ++Calm) for (float T = 0; T <= 2.8f; T += .02f)
		{
			FList L; FInput In; In.Time = T; In.Length = 2.8f; In.MainCount = int(Words.size()); In.SubCount = 9; In.NumberCount = 1; In.Panels = 3; In.Seed = Kind * 5 + 1; In.bCalm = Calm;
			if (Kind == 0) { Title(L, In, Measure, Space); } if (Kind == 1) { Freeze(L, In, Measure, Space); } if (Kind == 2) { Split(L, In); }
			if (Kind >= 3 && Kind < 6) { Word(L, In, EWordMode(Kind - 3), Measure, Space); } if (Kind == 6) { Burst(L, In, 1); } if (Kind > 6) { Wipe(L, T / 2.8f, Kind == 7, In.Accent, 3); }
			Most = L.Items.size() > Most ? L.Items.size() : Most; bool Fine = true;
			for (const FItem& I : L.Items)
			{
				for (int V = 0; V < 3; ++V) { Fine = Fine && std::isfinite(I.X[V]) && std::isfinite(I.Y[V]) && std::fabs(I.X[V]) < 9000 && std::fabs(I.Y[V]) < 9000; }
				if (I.Kind == EKind::Text) { const int Limit = I.Words == EWords::Main ? In.MainCount : I.Words == EWords::Sub ? In.SubCount : In.NumberCount; Fine = Fine && I.First >= 0 && I.First + I.Count <= Limit && I.Scale < 4; }
				if (I.Kind == EKind::Panel) { for (int V = 0; V < 3; ++V) { Fine = Fine && I.U[V] >= -.05f && I.U[V] <= 1.05f; } }
			}
			CHECK(Fine);
		}
		// A closed wipe hides every corner of the page.
		for (int Slash = 0; Slash < 2; ++Slash)
		{
			FList L; Wipe(L, 1, Slash, {}, 3);
			for (float X = 5; X < 1920; X += 119) for (float Y = 5; Y < 1080; Y += 107)
			{
				bool In = false;
				for (const FItem& I : L.Items) { const auto E = [&](int A, int B) { return (I.X[B] - I.X[A]) * (Y - I.Y[A]) - (I.Y[B] - I.Y[A]) * (X - I.X[A]); }; const float A = E(0, 1), B = E(1, 2), C = E(2, 0); In = In || (A >= 0 && B >= 0 && C >= 0) || (A <= 0 && B <= 0 && C <= 0); }
				CHECK(In);
			}
		}
		// The view through the lens: labels stay on the page, words never run past their letters, the lids close fully.
		{
			std::vector<FTag> Tags = { { 300, 300, 0, 13, 24 }, { 1700, 980, 0, 21, 22 }, { 960, 60, 0, 10, 11 }, { 5000, -300, 0, 10, 11 } };
			const auto Wide = [](int, int Count, float Size) { return Count * Size * .62f; };
			for (int Accent = 0; Accent < 2; ++Accent) for (float T = 0; T <= 14.f; T += .05f)
			{
				FList L; FInput In; In.Time = T; In.Length = 14.f; for (FTag& G : Tags) { G.Age = T - 5.f; }
				Hud(L, In, Tags, Wide); bool Fine = true; Most = L.Items.size() > Most ? L.Items.size() : Most;
				for (const FItem& I : L.Items)
				{
					for (int V = 0; V < 3; ++V) { Fine = Fine && std::isfinite(I.X[V]) && std::isfinite(I.Y[V]) && std::fabs(I.X[V]) < 9000; }
					if (I.Kind != EKind::Text) { continue; }
					const int E = I.Extra - BootCount, Limit = E < 0 ? int(std::string(BootLine(I.Extra)).size()) : E % 2 ? Tags[size_t(E / 2)].SubCount : Tags[size_t(E / 2)].TextCount;
					const float Half = Wide(0, I.Count, I.Size) * .5f;
					Fine = Fine && I.Words == EWords::Extra && I.Count <= Limit && I.X[0] - Half > 0 && I.X[0] + Half < PageW && I.Y[0] > 30 && I.Y[0] < 900 && E < 6;
				}
				CHECK(Fine);
			}
			FList Shut; FInput In; In.Time = 0; In.Length = 14; Hud(Shut, In, {}, Wide);
			float Top = 0; for (const FItem& I : Shut.Items) { if (I.Color.A == 1.f && I.Y[0] == 0.f) { for (int V = 0; V < 3; ++V) { Top = MaxF(Top, I.Y[V]); } } }
			CHECK(Top >= PageH * .5f);
		}
		printf("Motion art: at most %zu shapes at once\n", Most);
	}
	printf("%d checks, %d failed\n", Checks, Fails);
	return Fails ? 1 : 0;
}
