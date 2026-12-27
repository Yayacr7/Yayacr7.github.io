#pragma once

// Turns written words into mouth shapes, and gives a face its blinks and glances. No Unreal types: Tests/fight_and_speech_test.cpp
// runs it on every line of the script. It is a stand-in for a performance, not a replacement: when a recorded face animation
// for a line exists (/Game/Animation/Faces/<line id>), that is used instead.

#include <cmath>
#include "Core/WorldMemoryMath.h"

namespace Speech
{
	using WorldMemory::Clamp01;
	using WorldMemory::SmoothStep01;

	enum EShape { Jaw, Pucker, Funnel, Stretch, Press, LowerDown, UpperUp, ShapeCount };

	struct FMouth { float V[ShapeCount] = {}; };

	struct FSound { float Length; FMouth Mouth; };

	// Spelling is not sound, but at speaking speed the eye reads open, round, wide and shut, and spelling gives those.
	inline FSound SoundOf(int C)
	{
		if (C >= 'A' && C <= 'Z') { C += 'a' - 'A'; }
		//                          len    jaw   puck  funn  strt  press lower upper
		switch (C)
		{
		case 'a': return { 1.10f, {{ .62f, 0.f, 0.f, .12f, 0.f, .30f, .10f }} };
		case 'e': return { 0.80f, {{ .34f, 0.f, 0.f, .46f, 0.f, .25f, .15f }} };
		case 'i': case 'y': return { 0.90f, {{ .26f, 0.f, 0.f, .62f, 0.f, .20f, .25f }} };
		case 'o': return { 1.05f, {{ .44f, .25f, .62f, 0.f, 0.f, .15f, 0.f }} };
		case 'u': case 'w': return { 0.90f, {{ .18f, .85f, .10f, 0.f, 0.f, 0.f, 0.f }} };
		case 'm': case 'b': case 'p': return { 0.75f, {{ 0.f, .05f, 0.f, 0.f, 1.f, 0.f, 0.f }} };
		case 'f': case 'v': return { 0.70f, {{ .07f, 0.f, 0.f, 0.f, .25f, 0.f, .55f }} };
		case 'r': case 'q': return { 0.60f, {{ .16f, .45f, .15f, 0.f, 0.f, 0.f, 0.f }} };
		case ' ': return { 0.25f, {{ .10f, 0.f, 0.f, 0.f, 0.f, 0.f, 0.f }} };
		case ',': case ';': case ':': case '-': return { 2.6f, {} };
		case '.': case '?': case '!': return { 4.0f, {} };
		default:
			if ((C >= 'a' && C <= 'z') || (C >= '0' && C <= '9')) { return { 0.55f, {{ .17f, 0.f, 0.f, .15f, 0.f, .12f, .18f }} }; }
			return { 0.f, {} };
		}
	}

	// The mouth at Share (0-1) of the line. Text is not copied. Mouth shapes run into each other the way speech does.
	template <typename CharT>
	FMouth MouthAt(const CharT* Text, int Count, float Share)
	{
		FMouth Out;
		while (Count > 0 && SoundOf(int(Text[Count - 1])).Length >= 2.f) { --Count; } // no waiting on the last full stop
		float Total = 0.f;
		for (int I = 0; I < Count; ++I) { Total += SoundOf(int(Text[I])).Length; }
		if (Total <= 0.f || Share <= 0.f || Share >= 1.f) { return Out; }
		const float At = Share * Total, Reach = 1.15f;
		float From = 0.f, Sum = 0.f;
		for (int I = 0; I < Count; ++I)
		{
			const FSound S = SoundOf(int(Text[I]));
			const float To = From + S.Length;
			const float Lap = WorldMemory::MinF(To, At + Reach) - WorldMemory::MaxF(From, At - Reach);
			if (Lap > 0.f)
			{
				const float D = ((From + To) * .5f - At) / Reach;
				const float W = Lap / (1.f + 2.f * D * D);
				Sum += W;
				for (int K = 0; K < ShapeCount; ++K) { Out.V[K] += S.Mouth.V[K] * W; }
			}
			From = To;
			if (From > At + Reach) { break; }
		}
		// Eases in at the first sound and out after the last.
		const float Edge = SmoothStep01(WorldMemory::MinF(At, Total - At) / .8f);
		for (float& V : Out.V) { V = Sum > 0.f ? V / Sum * Edge : 0.f; }
		// Shut lips win over an open jaw, or an m never closes.
		Out.V[Jaw] *= 1.f - .75f * Clamp01(Out.V[Press]);
		return Out;
	}

	inline float Hash(int N) { const float S = std::sin(float(N) * 127.1f + 11.7f) * 43758.547f; return S - std::floor(S); }

	// 0 open, 1 shut. Every 2 to 5.5 seconds, quick down and slower up. Seed: each person blinks on their own time.
	inline float BlinkAt(float Time, int Seed)
	{
		const float Slot = 5.5f;
		const int N = int(std::floor(Time / Slot));
		float Out = 0.f;
		for (int K = 0; K < 2; ++K)
		{
			const float Start = (float(N) + .5f * float(K) + Hash(N * 2 + K + Seed * 31) * .36f) * Slot;
			const float T = Time - Start;
			if (T > 0.f && T < .24f) { Out = WorldMemory::MaxF(Out, T < .08f ? SmoothStep01(T / .08f) : 1.f - SmoothStep01((T - .10f) / .14f)); }
		}
		return Out;
	}

	// Small quick jumps of the eyes: nobody stares perfectly still. -1 to 1.
	inline void GlanceAt(float Time, int Seed, float& Side, float& Up)
	{
		const float Slot = 1.3f;
		const int N = int(std::floor(Time / Slot));
		const float K = SmoothStep01((Time / Slot - float(N)) * Slot / .05f);
		const float A = Hash(N + Seed * 17) * 2.f - 1.f, B = Hash(N - 1 + Seed * 17) * 2.f - 1.f;
		const float C = Hash(N + Seed * 53) * 2.f - 1.f, D = Hash(N - 1 + Seed * 53) * 2.f - 1.f;
		Side = (B + (A - B) * K) * .22f;
		Up = (D + (C - D) * K) * .14f;
	}

	enum class EMood : unsigned char { Calm, Warm, Hurt, Hard, Shout };
	struct FBrow { float InnerUp = 0.f, Down = 0.f, OuterUp = 0.f, Smile = 0.f, Frown = 0.f, Cheek = 0.f, Squint = 0.f, Sneer = 0.f; };

	inline FBrow BrowOf(EMood M)
	{
		FBrow B;
		switch (M)
		{
		case EMood::Calm: break;
		case EMood::Warm: B.Smile = .55f; B.Cheek = .40f; B.Squint = .30f; B.OuterUp = .10f; break;
		case EMood::Hurt: B.InnerUp = .85f; B.Frown = .45f; B.Squint = .35f; break;
		case EMood::Hard: B.Down = .75f; B.Squint = .45f; B.Sneer = .20f; break;
		case EMood::Shout: B.Down = .60f; B.InnerUp = .25f; B.Sneer = .60f; B.Cheek = .25f; break;
		}
		return B;
	}
}
