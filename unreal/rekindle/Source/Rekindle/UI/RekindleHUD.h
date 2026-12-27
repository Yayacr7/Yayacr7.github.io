#pragma once

#include "CoreMinimal.h"
#include "GameFramework/HUD.h"
#include "RekindleHUD.generated.h"

class FMotionArtPainter;

/** Meters, objective and marker while you play; cutscene art and subtitles always. Drawn in code. */
UCLASS()
class REKINDLE_API ARekindleHUD : public AHUD
{
	GENERATED_BODY()

public:
	virtual void DrawHUD() override;

private:
	void DrawPlay(FMotionArtPainter& Paint);
	static void DrawMeter(FMotionArtPainter& Paint, const FString& Label, float Share, const FLinearColor& Color, float X, float Y);
};
