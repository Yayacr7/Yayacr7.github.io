// Lets animatic.py draw the game's own motion art. Build: g++ -std=c++20 -O2 -shared -fPIC -I Source/Rekindle -o art.so Tools/Story/art_dump.cpp
// Uses Core/MotionArt.h, the same file the game compiles, so what the animatic shows is what the game draws.
#include "Core/MotionArt.h"
#include <string>
using namespace MotionArt;

typedef float (*FMeasure)(int Words, int Extra, int First, int Count, float Size); // width of part of a text
static FList Out;

extern "C"
{
	const char* boot(int I) { return BootLine(I); }
	int boot_count() { return BootCount; }

	// in: time, length, r, g, b, x, y, seed, panels, main, sub, number, power. Returns how many items were made.
	int art(const char* Type, const char* Mode, const char* Spaces, const float* In, const float* TagRows, int TagCount, FMeasure Measure)
	{
		Out.Items.clear();
		FInput I;
		I.Time = In[0]; I.Length = In[1]; I.Accent = { In[2], In[3], In[4], 1.f }; I.X = In[5]; I.Y = In[6]; I.Seed = int(In[7]);
		I.Panels = int(In[8]); I.MainCount = int(In[9]); I.SubCount = int(In[10]); I.NumberCount = int(In[11]);
		const std::string T = Type, M = Mode;
		const auto Wide = [&](EWords W, int F, int C, float S) { return Measure(int(W), 0, F, C, S); };
		const auto Space = [&](int K) { return Spaces[K] == ' '; };
		if (T == "title") { Title(Out, I, Wide, Space); }
		else if (T == "freeze") { Freeze(Out, I, Wide, Space); }
		else if (T == "split") { Split(Out, I); }
		else if (T == "burst") { Burst(Out, I, In[12]); }
		else if (T == "wipe") { Wipe(Out, In[0], M == "slash", I.Accent, I.Seed); }
		else if (T == "word") { Word(Out, I, M == "pulse" ? EWordMode::Pulse : M == "drift" ? EWordMode::Drift : EWordMode::Stamp, Wide, Space); }
		else if (T == "hud")
		{
			std::vector<FTag> Tags;
			for (int K = 0; K < TagCount; ++K) { const float* R = TagRows + K * 5; Tags.push_back({ R[0], R[1], R[2], int(R[3]), int(R[4]) }); }
			Hud(Out, I, Tags, [&](int E, int C, float S) { return Measure(3, E, 0, C, S); });
		}
		return int(Out.Items.size());
	}

	// 25 numbers for each item: kind, r, g, b, a, x3, y3, u3, v3, panel, words, extra, first, count, size, angle, scale (heavy in the sign of size)
	void items(float* To)
	{
		for (const FItem& I : Out.Items)
		{
			const float R[25] = { float(I.Kind), I.Color.R, I.Color.G, I.Color.B, I.Color.A, I.X[0], I.X[1], I.X[2], I.Y[0], I.Y[1], I.Y[2],
				I.U[0], I.U[1], I.U[2], I.V[0], I.V[1], I.V[2], float(I.Panel), float(I.Words), float(I.Extra), float(I.First), float(I.Count), I.bHeavy ? I.Size : -I.Size, I.Angle, I.Scale };
			for (float V : R) { *To++ = V; }
		}
	}
}
