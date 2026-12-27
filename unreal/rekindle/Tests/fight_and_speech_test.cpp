// g++ -std=c++20 -Wall -Wextra -ISource/Rekindle -o fight Tests/fight_and_speech_test.cpp && ./fight Content/Story/story.json
#include <cstdio>
#include <cstring>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>
#include "Core/CombatRules.h"
#include "Core/SpeechRules.h"

static int Checks = 0, Fails = 0;
#define CHECK(X) do { ++Checks; if (!(X)) { ++Fails; std::printf("FAILED line %d: %s\n", __LINE__, #X); } } while (0)

// One bout. Style 0 stands still, 1 only attacks, 2 dodges when Crane winds up, 3 the same with late and missed dodges.
struct FBout { bool bWon = false; float Time = 0.f, Guard = 0.f; int Perfect = 0; };
static FBout Fight(int Style, int Seed, float Dt)
{
	using namespace Combat;
	FHero H; FCrane C; FBout Out;
	float Plan = -1.f; int Tell = 0;
	while (Out.Time < 60.f)
	{
		Out.Time += Dt;
		if (Style >= 1 && !H.IsBusy() && C.State != ECrane::Windup) { H.Attack(); }
		if (Style == 1) { H.Attack(); }
		if (Style >= 2 && C.State == ECrane::Windup)
		{
			if (Plan < 0.f) { Plan = Style == 2 ? .52f : .20f + .48f * Speech::Hash(Tell++ + Seed * 77); }
			if (C.InState >= Plan) { H.Dodge(); }
		}
		else { Plan = -1.f; }
		if (const int Blow = H.Advance(Dt)) { if (C.Receive(H.T.HitPower[Blow - 1], Blow == 3)) { Out.bWon = true; break; } }
		if (C.Advance(Dt, 120.f, true))
		{
			const EBlow B = H.Receive(C.T.CranePower);
			Out.Perfect += B == EBlow::Perfect;
			if (B == EBlow::Broken) { break; }
		}
	}
	Out.Guard = H.Guard;
	return Out;
}

int main(int Argc, char** Argv)
{
	using namespace Combat;
	{ // the combo: three different blows, each lands once, then it starts over
		FHero H; std::vector<int> Got; H.Attack();
		for (float Time = 0; Time < 3.f; Time += .01f) { if (const int B = H.Advance(.01f)) { Got.push_back(B); } H.Attack(); }
		CHECK(Got.size() >= 5 && Got[0] == 1 && Got[1] == 2 && Got[2] == 3 && Got[3] == 1);
		FHero S; S.Attack(); for (int I = 0; I < 60; ++I) { S.Advance(.01f); } for (int I = 0; I < 60; ++I) { S.Advance(.01f); } S.Attack(); CHECK(S.Step == 0); // waited too long
	}
	{ // dodge: early part perfect, then safe, then not
		FTuning T;
		for (const auto& [At, Want] : std::vector<std::pair<float, EBlow>>{ { .05f, EBlow::Perfect }, { .22f, EBlow::Dodged }, { .36f, EBlow::Hit } })
		{ FHero H; CHECK(H.Dodge()); H.Advance(At); CHECK(H.Receive(10) == Want); CHECK(H.Guard == (Want == EBlow::Hit ? 90.f : 100.f)); }
		FHero H; H.Dodge(); H.Advance(T.DodgeTime); CHECK(!H.Dodge()); H.Advance(T.DodgeRest); CHECK(H.Dodge()); // no endless rolling
		FHero A; A.Attack(); CHECK(A.Dodge()); CHECK(A.Step < 0); // a dodge cancels a blow
	}
	{ // guard comes back, but not at once; three blows and he has you
		FHero H; CHECK(H.Receive(36) == EBlow::Hit); H.Advance(3.f); CHECK(H.Guard == 64.f); H.Advance(2.f); CHECK(H.Guard > 64.f); H.Refill();
		CHECK(H.Receive(36) == EBlow::Hit && H.Receive(36) == EBlow::Hit && H.Receive(36) == EBlow::Broken);
	}
	{ // Crane: always warns, goes down, gets up, and is tougher each time without ever becoming impossible
		FCrane C; float Warn = 0.f; while (!C.Advance(.01f, 100.f, true) && Warn < 5.f) { Warn += .01f; } CHECK(Warn > .55f && Warn < .75f);
		FCrane Far; for (int I = 0; I < 500; ++I) { CHECK(!Far.Advance(.01f, 900.f, true)); }
		FCrane D; int Hits[6] = {}; for (int& N : Hits) { while (!D.Receive(22, true)) { ++N; } CHECK(D.IsDown()); CHECK(!D.Receive(50, true)); for (int I = 0; I < 700 && D.IsDown(); ++I) { CHECK(!D.Advance(.01f, 50, true)); } CHECK(!D.IsDown()); }
		CHECK(Hits[1] > Hits[0] && Hits[5] == Hits[4] && Hits[5] < 14);
		FCrane W; W.Advance(.01f, 50, true); CHECK(W.State == ECrane::Windup); W.Receive(9, false); CHECK(W.State == ECrane::Windup); W.Receive(22, true); CHECK(W.State == ECrane::Recover);
		CHECK(FTuning().SurgePower * 3 > FTuning().Poise && FTuning().SurgePower * 2 < FTuning().Poise);
	}
	// Is it fair? Standing still loses, watching him wins, and frame rate does not change who wins.
	for (const float Dt : { 1.f / 30, 1.f / 60, 1.f / 120 })
	{
		const FBout Still = Fight(0, 0, Dt), Watch = Fight(2, 0, Dt);
		CHECK(!Still.bWon && Still.Time > 3.5f && Still.Time < 8.f);
		CHECK(Watch.bWon && Watch.Time > 4.f && Watch.Time < 20.f && Watch.Guard == 100.f);
		int Wins = 0; for (int S = 0; S < 400; ++S) { Wins += Fight(3, S, Dt).bWon; } CHECK(Wins > 150 && Wins < 396); CHECK(!Fight(1, 0, Dt).bWon); // mashing without watching him loses
		
		std::printf("%3.0f fps: standing still caught in %.1f s; watching him wins in %.1f s; sloppy dodging wins %d of 400; mashing %s\n", 1 / Dt, Still.Time, Watch.Time, Wins, Fight(1, 0, Dt).bWon ? "wins" : "loses");
	}

	// ---- Speech
	using namespace Speech;
	const auto At = [](const char* S, float Share) { return MouthAt(S, int(std::strlen(S)), Share); };
	CHECK(At("mmmm", .5f).V[Press] > .8f && At("mmmm", .5f).V[Jaw] < .05f);
	CHECK(At("aaaa", .5f).V[Jaw] > .55f && At("aaaa", .5f).V[Press] < .05f);
	CHECK(At("oooo", .5f).V[Funnel] > .5f && At("wwww", .5f).V[Pucker] > .7f && At("iiii", .5f).V[Stretch] > .5f);
	CHECK(At("", .5f).V[Jaw] == 0.f && At("...", .5f).V[Jaw] == 0.f && At("hello", 0.f).V[Jaw] == 0.f && At("hello", 1.f).V[Jaw] == 0.f);
	{ float Low = 1.f; for (float S = .3f; S < .7f; S += .01f) { Low = WorldMemory::MinF(Low, At("aaaa. aaaa", S).V[Jaw]); } CHECK(Low < .1f); } // shuts at a full stop
	int Lines = 0; std::ifstream In(Argc > 1 ? Argv[1] : "Content/Story/story.json"); std::stringstream All; All << In.rdbuf(); const std::string J = All.str();
	const size_t EndOfScenes = J.find("\"steps\"");
	for (size_t P = 0; (P = J.find("\"feel\"", P)) != std::string::npos && P < EndOfScenes; ++P)
	{
		size_t A = J.find("\"text\"", P); A = J.find('"', A + 6) + 1; size_t B = A; while (J[B] != '"' || J[B - 1] == '\\') { ++B; }
		const std::string L = J.substr(A, B - A); ++Lines;
		float Most = 0.f, Least = 1.f; FMouth Was;
		for (int I = 0; I <= 400; ++I)
		{
			const FMouth M = MouthAt(L.c_str(), int(L.size()), I / 400.f);
			for (int K = 0; K < ShapeCount; ++K) { CHECK(M.V[K] >= 0.f && M.V[K] <= 1.f && std::fabs(M.V[K] - Was.V[K]) < .5f); }
			Most = WorldMemory::MaxF(Most, M.V[Jaw]); if (I > 40 && I < 360) { Least = WorldMemory::MinF(Least, M.V[Jaw]); } Was = M;
		}
		CHECK(Most > .2f && Most - Least > .08f); // every line moves the mouth
	}
	CHECK(Lines > 100);
	for (int Seed = 0; Seed < 6; ++Seed)
	{
		int Blinks = 0; float Shut = 0.f, Was = 0.f, Last = -9.f, Gap = 0.f;
		for (float T = 0; T < 120.f; T += 1 / 120.f) { const float B = BlinkAt(T, Seed); CHECK(B >= 0.f && B <= 1.f); if (B > .5f && Was <= .5f) { ++Blinks; if (Last > 0) { Gap = WorldMemory::MaxF(Gap, T - Last); } Last = T; } Shut += B > .5f; Was = B; float X, Y; GlanceAt(T, Seed, X, Y); CHECK(std::fabs(X) <= .23f && std::fabs(Y) <= .15f); }
		CHECK(Blinks > 30 && Blinks < 50 && Gap < 7.f && Shut / (120 * 120) < .08f);
	}
	std::printf("%d lines spoken. %d checks, %d failed\n", Lines, Checks, Fails);
	return Fails ? 1 : 0;
}
