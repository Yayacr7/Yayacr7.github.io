#pragma once

#include "CoreMinimal.h"
#include "Core/MotionArt.h"

class UCanvas;
class UStorySubsystem;
struct FLiveArt;

/** Paints Core/MotionArt.h on the screen, plus subtitles and film bars. Used by the HUD. */
class FMotionArtPainter
{
public:
	explicit FMotionArtPainter(UCanvas& InCanvas);

	void DrawStory(const UStorySubsystem& Story, bool bCalm);

	/** Size is in 1080p pixels, X and Y are the middle of the text. */
	void Text(const FString& Words, float X, float Y, float Size, const FLinearColor& Color, bool bHeavy, float Angle = 0.f, float Scale = 1.f);
	float Width(const FString& Words, float Size, bool bHeavy) const;
	void Box(float X, float Y, float W, float H, const FLinearColor& Color);

private:
	void Paint(const MotionArt::FList& List, const FString& Main, const FString& Sub, const FString& Number, const UStorySubsystem& Story, const TArray<FString>& Extra = {});
	void PaintOne(const FLiveArt& Art, const UStorySubsystem& Story, bool bCalm);

	UCanvas& Canvas;
	float Unit = 1.f; // screen pixels per page pixel
	FVector2D Shift = FVector2D::ZeroVector;
};
