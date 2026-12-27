#include "UI/MotionArtPainter.h"
#include "Story/StorySubsystem.h"
#include "CanvasItem.h"
#include "CanvasTypes.h"
#include "Engine/Canvas.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Fonts/FontMeasure.h"
#include "Fonts/SlateFontInfo.h"
#include "Framework/Application/SlateApplication.h"
#include "GameFramework/PlayerController.h"
#include "RenderingThread.h"
#include "Styling/CoreStyle.h"
#include "TextureResource.h"

namespace
{
	FLinearColor ToLinear(const MotionArt::FColor& C) { return FLinearColor(C.R, C.G, C.B, C.A); }

	// Page pixels to font points: Slate sets type at 96 dots per inch.
	FSlateFontInfo Font(float Pixels, bool bHeavy)
	{
		return FCoreStyle::GetDefaultFontStyle(bHeavy ? "Black" : "Bold", FMath::Max(1.f, Pixels * 0.75f));
	}
}

FMotionArtPainter::FMotionArtPainter(UCanvas& InCanvas) : Canvas(InCanvas)
{
	// Fill the screen, keep the shapes: the page is cropped a little on screens that are not 16:9.
	Unit = FMath::Max(Canvas.ClipX / MotionArt::PageW, Canvas.ClipY / MotionArt::PageH);
	Shift = FVector2D((Canvas.ClipX - MotionArt::PageW * Unit) * 0.5, (Canvas.ClipY - MotionArt::PageH * Unit) * 0.5);
}

float FMotionArtPainter::Width(const FString& Words, float Size, bool bHeavy) const
{
	if (!FSlateApplication::IsInitialized() || Words.IsEmpty())
	{
		return 0.f;
	}
	return float(FSlateApplication::Get().GetRenderer()->GetFontMeasureService()->Measure(Words, Font(Size, bHeavy)).X);
}

void FMotionArtPainter::Box(float X, float Y, float W, float H, const FLinearColor& Color)
{
	FCanvasTileItem Tile(FVector2D(X, Y) * Unit + Shift, FVector2D(W, H) * Unit, Color);
	Tile.BlendMode = SE_BLEND_Translucent;
	Canvas.DrawItem(Tile);
}

void FMotionArtPainter::Text(const FString& Words, float X, float Y, float Size, const FLinearColor& Color, bool bHeavy, float Angle, float Scale)
{
	if (Words.IsEmpty() || !Canvas.Canvas)
	{
		return;
	}
	const float Pixels = Size * Scale * Unit;
	const FVector2D Middle = FVector2D(X, Y) * Unit + Shift;
	const FMatrix Turn = FTranslationMatrix(FVector(-Middle.X, -Middle.Y, 0.0)) * FRotationMatrix(FRotator(0.0, Angle, 0.0))
		* FTranslationMatrix(FVector(Middle.X, Middle.Y, 0.0));
	Canvas.Canvas->PushRelativeTransform(Turn);
	FCanvasTextItem Item(FVector2D(Middle.X, Middle.Y), FText::FromString(Words), Font(Pixels, bHeavy), Color);
	Item.bCentreX = true;
	Item.bCentreY = true;
	Item.BlendMode = SE_BLEND_Translucent;
	Canvas.DrawItem(Item);
	Canvas.Canvas->PopTransform();
}

void FMotionArtPainter::Paint(const MotionArt::FList& List, const FString& Main, const FString& Sub, const FString& Number, const UStorySubsystem& Story, const TArray<FString>& Extra)
{
	TArray<FCanvasUVTri> Batch;
	int32 BatchPanel = -1;
	const auto Flush = [&]()
	{
		if (Batch.IsEmpty())
		{
			return;
		}
		const FTexture* Picture = GWhiteTexture;
		if (UTextureRenderTarget2D* Panel = BatchPanel >= 0 ? Story.GetPanel(BatchPanel) : nullptr)
		{
			Picture = Panel->GetResource();
		}
		if (Picture)
		{
			FCanvasTriangleItem Item(Batch, Picture);
			Item.BlendMode = BatchPanel >= 0 ? SE_BLEND_Opaque : SE_BLEND_Translucent;
			Canvas.DrawItem(Item);
		}
		Batch.Reset();
	};

	for (const MotionArt::FItem& I : List.Items)
	{
		if (I.Kind == MotionArt::EKind::Text)
		{
			Flush();
			if (I.Words == MotionArt::EWords::Extra && !Extra.IsValidIndex(I.Extra)) { continue; }
			const FString& Source = I.Words == MotionArt::EWords::Extra ? Extra[I.Extra] : I.Words == MotionArt::EWords::Main ? Main : (I.Words == MotionArt::EWords::Sub ? Sub : Number);
			Text(Source.Mid(I.First, I.Count), I.X[0], I.Y[0], I.Size, ToLinear(I.Color), I.bHeavy, I.Angle, I.Scale);
			continue;
		}
		const int32 Panel = I.Kind == MotionArt::EKind::Panel ? I.Panel : -1;
		if (Panel != BatchPanel)
		{
			Flush();
			BatchPanel = Panel;
		}
		FCanvasUVTri T;
		T.V0_Pos = FVector2D(I.X[0], I.Y[0]) * Unit + Shift;
		T.V1_Pos = FVector2D(I.X[1], I.Y[1]) * Unit + Shift;
		T.V2_Pos = FVector2D(I.X[2], I.Y[2]) * Unit + Shift;
		T.V0_UV = FVector2D(I.U[0], I.V[0]);
		T.V1_UV = FVector2D(I.U[1], I.V[1]);
		T.V2_UV = FVector2D(I.U[2], I.V[2]);
		T.V0_Color = T.V1_Color = T.V2_Color = ToLinear(I.Color);
		Batch.Add(T);
	}
	Flush();
}

void FMotionArtPainter::PaintOne(const FLiveArt& Live, const UStorySubsystem& Story, bool bCalm)
{
	const FString Main = Live.Art.Text.ToUpper(), Sub = Live.Art.Type == TEXT("word") ? FString() : Live.Art.Sub.ToUpper();
	const FString Number = FString::FromInt(Live.Art.Number);
	MotionArt::FInput In;
	In.Time = Live.Time;
	In.Length = FMath::Max(Live.Art.End - Live.Art.Start, 0.1f);
	In.Accent = { Live.Accent.R, Live.Accent.G, Live.Accent.B, 1.f };
	In.Seed = Live.Seed;
	In.MainCount = Main.Len();
	In.SubCount = Sub.Len();
	In.NumberCount = Number.Len();
	In.Panels = Live.Art.Who.Num();
	In.bCalm = bCalm;

	const auto Measure = [&](MotionArt::EWords Which, int First, int Count, float Size)
	{
		const FString& Source = Which == MotionArt::EWords::Main ? Main : (Which == MotionArt::EWords::Sub ? Sub : Number);
		return Width(Source.Mid(First, Count), Size, Which != MotionArt::EWords::Sub);
	};
	const auto IsSpace = [&Main](int I) { return FChar::IsWhitespace(Main[I]); };

	MotionArt::FList List;
	TArray<FString> Extra;
	const FString& Type = Live.Art.Type;
	if (Type == TEXT("title")) { MotionArt::Title(List, In, Measure, IsSpace); }
	else if (Type == TEXT("freeze")) { MotionArt::Freeze(List, In, Measure, IsSpace); }
	else if (Type == TEXT("split")) { MotionArt::Split(List, In); }
	else if (Type == TEXT("word"))
	{
		const MotionArt::EWordMode Mode = Live.Art.Sub == TEXT("pulse") ? MotionArt::EWordMode::Pulse
			: Live.Art.Sub == TEXT("drift") ? MotionArt::EWordMode::Drift : MotionArt::EWordMode::Stamp;
		MotionArt::Word(List, In, Mode, Measure, IsSpace);
	}
	else if (Type == TEXT("burst"))
	{
		const APlayerController* PC = Canvas.GetWorld() ? Canvas.GetWorld()->GetFirstPlayerController() : nullptr;
		FVector2D Screen;
		if (!PC || !PC->ProjectWorldLocationToScreen(Live.Origin, Screen))
		{
			return; // Behind the camera.
		}
		In.X = float((Screen.X - Shift.X) / Unit);
		In.Y = float((Screen.Y - Shift.Y) / Unit);
		MotionArt::Burst(List, In, Live.Power);
	}
	else if (Type == TEXT("hud"))
	{
		for (int32 I = 0; I < MotionArt::BootCount; ++I) { Extra.Add(ANSI_TO_TCHAR(MotionArt::BootLine(I))); }
		std::vector<MotionArt::FTag> Tags;
		const APlayerController* PC = Canvas.GetWorld() ? Canvas.GetWorld()->GetFirstPlayerController() : nullptr;
		const float Now = Live.Art.Start + Live.Time;
		for (const FStoryTag& G : Live.Art.Tags)
		{
			Extra.Add(G.Text);
			Extra.Add(G.Sub);
			MotionArt::FTag Tag;
			FVector2D Screen;
			if (Now >= G.At && Now < G.Until && PC && PC->ProjectWorldLocationToScreen(G.Pos, Screen))
			{
				Tag.X = float((Screen.X - Shift.X) / Unit);
				Tag.Y = float((Screen.Y - Shift.Y) / Unit);
				Tag.Age = Now - G.At;
			}
			Tag.TextCount = G.Text.Len();
			Tag.SubCount = G.Sub.Len();
			Tags.push_back(Tag);
		}
		MotionArt::Hud(List, In, Tags, [&](int I, int Count, float Size) { return Width(Extra[I].Left(Count), Size, I >= MotionArt::BootCount && (I - MotionArt::BootCount) % 2 == 0); });
	}
	Paint(List, Main, Sub, Number, Story, Extra);
}

void FMotionArtPainter::DrawStory(const UStorySubsystem& Story, bool bCalm)
{
	// Film bars slide in for scenes. Slanted like everything else that is drawn.
	const float Bar = 74.f * Story.GetBars();
	if (Bar > 0.5f)
	{
		Box(0.f, 0.f, MotionArt::PageW, Bar, FLinearColor::Black);
		Box(0.f, MotionArt::PageH - Bar, MotionArt::PageW, Bar, FLinearColor::Black);
	}
	// Pictures first, then shapes, then words.
	for (int32 Pass = 0; Pass < 2; ++Pass)
	{
		for (const FLiveArt& A : Story.GetArt())
		{
			if ((A.Art.Type == TEXT("split") || A.Art.Type == TEXT("hud") || A.Art.Type == TEXT("burst")) == (Pass == 0))
			{
				PaintOne(A, Story, bCalm);
			}
		}
	}
	if (Story.GetCover() > 0.f)
	{
		MotionArt::FList Ink;
		MotionArt::Wipe(Ink, Story.GetCover(), Story.IsCoverSlash(), { 0.10f, 0.55f, 0.95f, 1.f }, 3);
		Paint(Ink, FString(), FString(), FString(), Story);
	}

	FString Who, Said;
	FLinearColor Color;
	if (Story.GetSubtitle(Who, Said, Color))
	{
		// At most 46 letters to a line, so the eye never travels far from the face.
		TArray<FString> Words, Rows;
		Said.ParseIntoArray(Words, TEXT(" "));
		Rows.AddDefaulted();
		for (const FString& W : Words)
		{
			if (Rows.Last().Len() + W.Len() > 46 && !Rows.Last().IsEmpty()) { Rows.AddDefaulted(); }
			Rows.Last() += (Rows.Last().IsEmpty() ? TEXT("") : TEXT(" ")) + W;
		}
		float Y = 985.f - 50.f * (Rows.Num() - 1);
		float Widest = 0.f;
		for (const FString& R : Rows) { Widest = FMath::Max(Widest, Width(R, 38.f, false)); }
		Box(960.f - Widest * 0.5f - 26.f, Y - 32.f, Widest + 52.f, 50.f * Rows.Num() + 14.f, FLinearColor(0.f, 0.f, 0.f, 0.62f));
		if (!Who.IsEmpty())
		{
			Text(Who, 960.f, Y - 52.f, 26.f, Color, true);
		}
		for (const FString& R : Rows)
		{
			Text(R, 960.f, Y, 38.f, FLinearColor::White, false);
			Y += 50.f;
		}
	}
	if (Story.IsInScene() && Story.GetSkipShare() > 0.02f)
	{
		Text(TEXT("HOLD TO SKIP"), 1730.f, 60.f, 22.f, FLinearColor::White, true);
		Box(1640.f, 80.f, 180.f * FMath::Min(1.f, Story.GetSkipShare()), 5.f, FLinearColor::White);
	}
}
