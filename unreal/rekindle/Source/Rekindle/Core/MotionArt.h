#pragma once

// The drawn layer of the cutscenes: title cards, split panels, freeze-frame name strips, kinetic
// words, ink wipes and surge bursts. This file only does geometry, with no Unreal types:
//   UI/MotionArtPainter draws the result on Unreal's canvas,
//   Tools/Story/art_dump.cpp draws the very same result for the animatic.
// The page is always 1920 x 1080; the painter scales it to the real screen.

#include "Core/WorldMemoryMath.h"
#include <cmath>
#include <vector>

namespace MotionArt
{
	using WorldMemory::Clamp01;
	using WorldMemory::MaxF;
	using WorldMemory::MinF;
	using WorldMemory::SmoothStep01;

	constexpr float PageW = 1920.f, PageH = 1080.f, Pi = 3.14159265f;

	struct FColor { float R = 0.f, G = 0.f, B = 0.f, A = 1.f; };
	inline FColor Fade(FColor C, float K) { C.A *= Clamp01(K); return C; }

	enum class EKind : unsigned char { Triangle, Text, Panel };
	enum class EWords : unsigned char { Main, Sub, Number };

	struct FItem
	{
		EKind Kind = EKind::Triangle;
		FColor Color;
		// Triangle and Panel. U, V are 0-1 inside a live picture and only used by Panel.
		float X[3] = {}, Y[3] = {}, U[3] = {}, V[3] = {};
		int Panel = 0;
		// Text: letters First..First+Count of the chosen words, centred on X[0], Y[0].
		EWords Words = EWords::Main;
		int First = 0, Count = 0;
		float Size = 0.f, Angle = 0.f, Scale = 1.f;
		bool bHeavy = true;
	};

	struct FList
	{
		std::vector<FItem> Items;

		void Tri(float AX, float AY, float BX, float BY, float CX, float CY, FColor C)
		{
			if (C.A <= 0.003f) { return; }
			FItem I; I.Color = C;
			I.X[0] = AX; I.Y[0] = AY; I.X[1] = BX; I.Y[1] = BY; I.X[2] = CX; I.Y[2] = CY;
			Items.push_back(I);
		}
		void Quad(float AX, float AY, float BX, float BY, float CX, float CY, float DX, float DY, FColor C)
		{
			Tri(AX, AY, BX, BY, CX, CY, C); Tri(AX, AY, CX, CY, DX, DY, C);
		}
		// A strip from X0 to X1 whose ends lean: the shape everything in this game is built from.
		void Slab(float X0, float X1, float Y0, float Y1, float Lean, FColor C)
		{
			if (X1 > X0) { Quad(X0 + Lean, Y0, X1 + Lean, Y0, X1, Y1, X0, Y1, C); }
		}
		void Dot(float X, float Y, float R, FColor C)
		{
			if (R < 0.6f) { return; }
			for (int K = 0; K < 8; ++K)
			{
				const float A = K * Pi / 4.f, B = (K + 1) * Pi / 4.f;
				Tri(X, Y, X + std::cos(A) * R, Y + std::sin(A) * R, X + std::cos(B) * R, Y + std::sin(B) * R, C);
			}
		}
		void Text(EWords Words, int First, int Count, float X, float Y, float Size, float Angle, float Scale, FColor C, bool bHeavy = true)
		{
			if (Count <= 0 || C.A <= 0.003f || Scale <= 0.01f) { return; }
			FItem I; I.Kind = EKind::Text; I.Color = C; I.X[0] = X; I.Y[0] = Y;
			I.Words = Words; I.First = First; I.Count = Count; I.Size = Size; I.Angle = Angle; I.Scale = Scale; I.bHeavy = bHeavy;
			Items.push_back(I);
		}
	};

	// Snaps past the target and settles. 0 at T = 0, 1 at T = 1.
	inline float Snap(float T)
	{
		T = Clamp01(T) - 1.f;
		return T * T * (2.9f * T + 1.9f) + 1.f;
	}
	inline float EaseOut(float T) { T = 1.f - Clamp01(T); return 1.f - T * T * T; }
	inline float Hash(int N) { const float S = std::sin(N * 12.9898f + 4.1414f) * 43758.547f; return S - std::floor(S); }

	const FColor Ink{ 0.012f, 0.010f, 0.020f, 1.f }, Paper{ 0.93f, 0.89f, 0.80f, 1.f }, Hot{ 0.95f, 0.05f, 0.18f, 1.f };

	struct FInput
	{
		float Time = 0.f;      // seconds since this piece started
		float Length = 1.f;    // seconds it lasts
		FColor Accent{ 0.1f, 0.6f, 1.f, 1.f };
		float X = 960.f, Y = 540.f; // where a burst starts
		int Seed = 0;
		int Panels = 0;
		int MainCount = 0, SubCount = 0, NumberCount = 0; // letters in each text
		bool bCalm = false;    // Reduce flashes
	};

	// A band of halftone dots that thins out along X, as in cheap colour printing.
	inline void Halftone(FList& L, float X0, float X1, float Y0, float Y1, float Lean, float Step, FColor C, float Phase = 0.f)
	{
		int Row = 0;
		for (float Y = Y0 + Step * .5f; Y < Y1; Y += Step, ++Row)
		{
			const float K = (Y1 - Y) / MaxF(Y1 - Y0, 1.f);
			for (float X = X0 + (Row % 2) * Step * .5f; X < X1; X += Step)
			{
				const float T = (X - X0) / MaxF(X1 - X0, 1.f);
				L.Dot(X + Lean * K, Y, Step * .62f * Clamp01(1.f - T + .12f * std::sin(Phase + X * .01f)), C);
			}
		}
	}

	// Calls Do(First, Count, CentreX) for each word of a line, laid out around X = 0.
	// Measure(First, Count) gives a width at the wanted size; IsSpace(I) finds the gaps.
	template <class TMeasure, class TIsSpace, class TDo>
	inline float EachWord(int Count, const TMeasure& Measure, const TIsSpace& IsSpace, const TDo& Do)
	{
		const float Total = Measure(0, Count);
		int I = 0, Word = 0;
		while (I < Count)
		{
			while (I < Count && IsSpace(I)) { ++I; }
			const int First = I;
			while (I < Count && !IsSpace(I)) { ++I; }
			if (I > First) { Do(Word++, First, I - First, -Total * .5f + Measure(0, First) + Measure(First, I - First) * .5f); }
		}
		return Total;
	}

	template <class TMeasure, class TIsSpace>
	inline void Title(FList& L, const FInput& In, const TMeasure& Measure, const TIsSpace& IsSpace)
	{
		const float T = In.Time, Out = EaseOut((T - (In.Length - .42f)) / .42f);
		const float In1 = EaseOut(T / .30f), In2 = EaseOut((T - .07f) / .32f), In3 = EaseOut((T - .16f) / .34f);
		const float Shove = Out * 2500.f, Lean = 120.f;
		// Three printed slabs, each a beat behind the last.
		L.Slab(-300.f + Shove, -300.f + 2150.f * In1 + Shove, 690.f, 930.f, Lean, Ink);
		L.Slab(-300.f + Shove * 1.12f, -300.f + 1990.f * In2 + Shove * 1.12f, 664.f, 900.f, Lean, In.Accent);
		Halftone(L, 1000.f + Shove * 1.12f, 1000.f + 690.f * In2 + Shove * 1.12f, 670.f, 896.f, Lean, 26.f, Ink, T);
		L.Slab(-300.f + Shove * 1.3f, -300.f + 760.f * In3 + Shove * 1.3f, 912.f, 972.f, 40.f, Paper);
		// The chapter number, huge, printed twice slightly out of register.
		const float N = Snap((T - .10f) / .26f);
		const FColor Num = Fade(Paper, 1.f - Out);
		L.Text(EWords::Number, 0, In.NumberCount, 1640.f + 16.f, 560.f + 12.f, 520.f, -7.f, N, Fade(Hot, (1.f - Out) * .9f));
		L.Text(EWords::Number, 0, In.NumberCount, 1640.f, 560.f, 520.f, -7.f, N, Num);
		const float Size = 150.f, Fit = MinF(1.f, 1420.f / MaxF(Measure(EWords::Main, 0, In.MainCount, Size), 1.f));
		EachWord(In.MainCount, [&](int F, int C) { return Measure(EWords::Main, F, C, Size); }, IsSpace,
			[&](int W, int F, int C, float X)
			{
				const float K = Snap((T - .20f - W * .11f) / .20f);
				const float CX = 850.f + X * Fit + (1.f - K) * 420.f + Shove * 1.12f;
				L.Text(EWords::Main, F, C, CX + 7.f, 789.f, Size, -3.f, K * Fit, Fade(Paper, K));
				L.Text(EWords::Main, F, C, CX, 782.f, Size, -3.f, K * Fit, Fade(Ink, K));
			});
		const int Typed = int(Clamp01((T - .45f) / .5f) * In.SubCount + .5f);
		L.Text(EWords::Sub, 0, Typed, 235.f + Shove * 1.3f, 942.f, 34.f, 0.f, 1.f, Ink, false);
	}

	template <class TMeasure, class TIsSpace>
	inline void Freeze(FList& L, const FInput& In, const TMeasure& Measure, const TIsSpace& IsSpace)
	{
		const float T = In.Time, Out = EaseOut((T - (In.Length - .22f)) / .22f), A = 1.f - Out;
		// Ink strokes rush in from the edges and stop short of the face.
		for (int K = 0; K < 26; ++K)
		{
			const float Ang = (K + Hash(K + In.Seed) * .8f) / 26.f * 2.f * Pi;
			const float R0 = 1200.f, R1 = 690.f + 190.f * Hash(K * 3 + In.Seed) + (1.f - EaseOut(T / .16f)) * 500.f + Out * 500.f;
			const float W = .010f + .030f * Hash(K * 7 + In.Seed);
			L.Tri(960.f + std::cos(Ang) * R1, 540.f + std::sin(Ang) * R1 * .72f, 960.f + std::cos(Ang - W) * R0, 540.f + std::sin(Ang - W) * R0,
				960.f + std::cos(Ang + W) * R0, 540.f + std::sin(Ang + W) * R0, K % 5 == 0 ? In.Accent : Ink);
		}
		const float K1 = EaseOut(T / .14f), K2 = EaseOut((T - .06f) / .16f);
		const float Size = 118.f, Wide = Measure(EWords::Main, 0, In.MainCount, Size), Fit = MinF(1.f, 1450.f / MaxF(Wide, 1.f));
		const float W = Wide * Fit + 190.f, X0 = -80.f - Out * 1900.f;
		L.Slab(X0, X0 + (W + 60.f) * K1, 792.f, 938.f, 70.f, Ink);
		L.Slab(X0, X0 + W * K2, 776.f, 918.f, 70.f, Paper);
		L.Slab(X0, X0 + 90.f * K2, 776.f, 918.f, 70.f, In.Accent);
		Halftone(L, X0 + W * .62f, X0 + W * K2, 780.f, 916.f, 70.f, 20.f, Fade(In.Accent, .55f), 2.f);
		const float S = Snap((T - .10f) / .16f);
		(void)IsSpace;
		L.Text(EWords::Main, 0, In.MainCount, X0 + 160.f + Wide * Fit * .5f, 850.f, Size, 0.f, Fit * (1.35f - .35f * S), Fade(Ink, S * A));
		const float SubW = Measure(EWords::Sub, 0, In.SubCount, 40.f) + 110.f;
		const float K3 = EaseOut((T - .20f) / .18f);
		L.Slab(X0 + 120.f, X0 + 120.f + SubW * K3, 930.f, 992.f, 30.f, In.Accent);
		L.Text(EWords::Sub, 0, In.SubCount, X0 + 135.f + SubW * .5f, 961.f, 40.f, 0.f, 1.f, Fade(Ink, (K3 * 2.f - 1.f) * A), false);
	}

	enum class EWordMode : unsigned char { Stamp, Pulse, Drift };

	template <class TMeasure, class TIsSpace>
	inline void Word(FList& L, const FInput& In, EWordMode Mode, const TMeasure& Measure, const TIsSpace& IsSpace)
	{
		const float T = In.Time, Out = SmoothStep01((T - (In.Length - .25f)) / .25f), A = 1.f - Out;
		if (Mode == EWordMode::Drift)
		{
			// Words that hang in the air, each on its own depth.
			const float Size = 96.f, Fit = MinF(1.f, 1500.f / MaxF(Measure(EWords::Main, 0, In.MainCount, Size), 1.f));
			EachWord(In.MainCount, [&](int F, int C) { return Measure(EWords::Main, F, C, Size); }, IsSpace,
				[&](int W, int F, int C, float X)
				{
					const float K = SmoothStep01((T - W * .16f) / .5f), Z = 1.f + .10f * Hash(W + In.Seed);
					const float CX = 960.f + X * Fit * 1.12f + (T - 1.3f) * (14.f + 22.f * Hash(W * 5 + In.Seed)), CY = 190.f + 46.f * (Hash(W * 3 + In.Seed) - .5f) - K * 16.f;
					L.Text(EWords::Main, F, C, CX + 5.f, CY + 5.f, Size, 0.f, Fit * Z, Fade(In.Accent, K * A * .8f));
					L.Text(EWords::Main, F, C, CX, CY, Size, 0.f, Fit * Z, Fade(Paper, K * A));
				});
			return;
		}
		if (Mode == EWordMode::Pulse)
		{
			// Three beats, half a second apart: slow enough to be safe for light-sensitive eyes.
			for (int B = 0; B < 3; ++B)
			{
				const float P = T - B * .5f;
				if (P < 0.f) { continue; }
				const float K = EaseOut(P / .5f), R = 70.f + 330.f * K;
				const float X = 1500.f, Y = 330.f;
				for (int S = 0; S < 40; ++S)
				{
					const float A0 = S * Pi / 20.f, A1 = (S + .72f) * Pi / 20.f, Th = 14.f * (1.f - K) + 1.f;
					L.Quad(X + std::cos(A0) * R, Y + std::sin(A0) * R, X + std::cos(A1) * R, Y + std::sin(A1) * R, X + std::cos(A1) * (R + Th), Y + std::sin(A1) * (R + Th),
						X + std::cos(A0) * (R + Th), Y + std::sin(A0) * (R + Th), Fade(Hot, (1.f - K) * A));
				}
				L.Text(EWords::Main, 0, In.MainCount, X, Y - B * 6.f, 92.f, -6.f, In.bCalm ? 1.f : 1.35f - .35f * K, Fade(Paper, (1.f - K * .8f) * A));
			}
			return;
		}
		// Stamp: slams down with an ink splat behind it.
		const float Size = 128.f, Wide = Measure(EWords::Main, 0, In.MainCount, Size), Fit = MinF(1.f, 1250.f / MaxF(Wide, 1.f));
		const float X = In.Seed % 2 ? 1300.f - MaxF(0.f, Wide * Fit * .5f - 480.f) : 620.f + MaxF(0.f, Wide * Fit * .5f - 480.f), Y = 250.f;
		const float K = Clamp01(T / .13f), S = In.bCalm ? 1.f : 2.3f - 1.3f * Snap(K), Hit = EaseOut((T - .10f) / .12f);
		const float HW = Wide * Fit * .5f + 90.f;
		const int Spikes = 22;
		for (int I = 0; I < Spikes; ++I)
		{
			const float A0 = I * 2.f * Pi / Spikes, A1 = (I + 1) * 2.f * Pi / Spikes, AM = (A0 + A1) * .5f;
			const float Reach = (1.12f + .26f * Hash(I + In.Seed * 31)) * Hit;
			L.Tri(X, Y, X + std::cos(A0) * HW * .98f * Hit, Y + std::sin(A0) * 104.f * Hit, X + std::cos(AM) * HW * Reach, Y + std::sin(AM) * 122.f * Reach, Fade(Ink, A));
			L.Tri(X, Y, X + std::cos(AM) * HW * Reach, Y + std::sin(AM) * 122.f * Reach, X + std::cos(A1) * HW * .98f * Hit, Y + std::sin(A1) * 104.f * Hit, Fade(Ink, A));
		}
		L.Text(EWords::Main, 0, In.MainCount, X + 8.f, Y + 7.f, Size, -5.f, Fit * S, Fade(In.Accent, K * A));
		L.Text(EWords::Main, 0, In.MainCount, X, Y, Size, -5.f, Fit * S, Fade(Paper, K * A));
	}

	// Slanted live pictures, side by side, with ink between them.
	inline void Split(FList& L, const FInput& In)
	{
		const int N = In.Panels < 1 ? 1 : In.Panels;
		const float Out = SmoothStep01((In.Time - (In.Length - .30f)) / .30f), Lean = 150.f, Gap = 20.f;
		const FColor Shade = Fade(Ink, SmoothStep01(In.Time / .12f) * (1.f - Out));
		L.Quad(0, 0, PageW, 0, PageW, PageH, 0, PageH, Shade);
		const float W = (PageW + Lean) / N;
		for (int P = 0; P < N; ++P)
		{
			const float K = Snap((In.Time - P * .13f) / .30f), From = P % 2 ? -1.f : 1.f;
			const float DY = (1.f - K) * From * 1250.f - Out * From * 1250.f;
			const float X0 = -Lean + P * W + Gap * .5f, X1 = X0 + W - Gap;
			// A coloured lip on the left edge of every panel.
			L.Quad(X0 + Lean - 16.f, DY, X0 + Lean, DY, X0, PageH + DY, X0 - 16.f, PageH + DY, P == 0 ? In.Accent : (P == 1 ? Hot : Paper));
			// The picture keeps its own shape: the middle of the live view fills the panel, drifting slowly.
			const float Span = MinF(1.f, (W - Gap + Lean) / PageW), Mid = .5f + (P % 2 ? -1.f : 1.f) * .012f * (In.Time - 1.f);
			const auto U = [&](float X) { return Mid + ((X - X0) / (W - Gap + Lean) - .5f) * Span; };
			const float PX[4] = { X0 + Lean, X1 + Lean, X1, X0 }, PY[4] = { 0.f, 0.f, PageH, PageH };
			const int Tris[2][3] = { { 0, 1, 2 }, { 0, 2, 3 } };
			for (const auto& Tr : Tris)
			{
				FItem I; I.Kind = EKind::Panel; I.Panel = P; I.Color = FColor{ 1, 1, 1, 1 };
				for (int V = 0; V < 3; ++V) { I.X[V] = PX[Tr[V]]; I.Y[V] = PY[Tr[V]] + DY; I.U[V] = U(PX[Tr[V]]); I.V[V] = PY[Tr[V]] / PageH; }
				L.Items.push_back(I);
			}
		}
	}

	// Cover goes 0 to 1 as the page closes, and is run backwards to open the next scene.
	inline void Wipe(FList& L, float Cover, bool bSlash, FColor Accent, int Seed)
	{
		Cover = Clamp01(Cover);
		if (Cover <= 0.f) { return; }
		if (bSlash)
		{
			const float K = EaseOut(Cover), Lean = 420.f;
			L.Slab(-Lean - 200.f, -Lean - 200.f + (PageW + Lean * 2.f + 400.f) * EaseOut(Cover * 1.25f), 0.f, PageH * .52f, Lean, Accent);
			const float Far = PageW + 200.f;
			L.Slab(Far - (PageW + Lean + 400.f) * K, Far, PageH * .50f, PageH, Lean * .5f, Ink);
			L.Slab(-Lean - 200.f, -Lean - 200.f + (PageW + Lean * 2.f + 400.f) * K, 0.f, PageH * .51f, Lean, Ink);
			return;
		}
		// Ink runs down the page in uneven tongues, a line of colour at its lip.
		const int Runs = 32;
		for (int Pass = 0; Pass < 2; ++Pass)
		{
			for (int I = 0; I < Runs; ++I)
			{
				const float X0 = PageW * I / Runs - 1.f, X1 = PageW * (I + 1) / Runs + 1.f, XM = (X0 + X1) * .5f;
				const auto Deep = [&](int J) { return (Cover * 1.75f - .55f * Hash(J + Seed * 17) - .16f * (1.f + std::sin(J * .9f + Seed))) * (PageH + 90.f) + (Pass ? 0.f : 26.f); };
				const float A = Deep(I), B = Deep(I + 1), M = (A + B) * .5f + 46.f * Hash(I * 3 + Seed);
				const FColor C = Pass ? Ink : Accent;
				if (MaxF(A, B) > 0.f) { L.Quad(X0, 0, XM, 0, XM, MaxF(0.f, M), X0, MaxF(0.f, A), C); L.Quad(XM, 0, X1, 0, X1, MaxF(0.f, B), XM, MaxF(0.f, M), C); }
			}
		}
		if (Cover >= 1.f) { L.Quad(0, 0, PageW, 0, PageW, PageH, 0, PageH, Ink); }
	}

	// The drawn part of a surge. Colour first, ink behind it, gone in under a second.
	inline void Burst(FList& L, const FInput& In, float Power)
	{
		const float K = Clamp01(In.Time / MaxF(In.Length, .01f)), Go = EaseOut(K * 1.25f), A = (1.f - SmoothStep01((K - .35f) / .65f)) * (In.bCalm ? .35f : 1.f);
		const int Step = int(In.Time * 12.f); // redrawn twelve times a second, like animation drawn by hand
		for (int Ring = 0; Ring < 3; ++Ring)
		{
			const int N = 30 - Ring * 6;
			const FColor C = Ring == 0 ? Ink : (Ring == 1 ? In.Accent : Paper);
			for (int I = 0; I < N; ++I)
			{
				const int H = I * 13 + Ring * 101 + Step * 7 + In.Seed;
				const float Ang = (I + .7f * Hash(H)) / N * 2.f * Pi, W = (.016f + .030f * Hash(H + 1)) * (1.f - Ring * .22f);
				const float R0 = (150.f + 950.f * Go * (.75f + .5f * Hash(H + 2))) * Power * (1.f - Ring * .13f);
				const float R1 = R0 + (240.f + 620.f * Hash(H + 3)) * (1.f - K * .6f) * Power;
				L.Tri(In.X + std::cos(Ang) * R0, In.Y + std::sin(Ang) * R0, In.X + std::cos(Ang - W) * R1, In.Y + std::sin(Ang - W) * R1,
					In.X + std::cos(Ang + W) * R1, In.Y + std::sin(Ang + W) * R1, Fade(C, A));
			}
		}
		for (int I = 0; I < 44; ++I)
		{
			const float Ang = I * 2.39996f, R = (90.f + 760.f * Go * std::sqrt((I + 1) / 44.f)) * Power;
			L.Dot(In.X + std::cos(Ang) * R, In.Y + std::sin(Ang) * R, 20.f * (1.f - K) * (.4f + Hash(I + In.Seed)) * Power, Fade(I % 3 ? In.Accent : Paper, A));
		}
	}
}
