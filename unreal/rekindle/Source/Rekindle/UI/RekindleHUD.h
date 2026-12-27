#pragma once

#include "CoreMinimal.h"
#include "GameFramework/HUD.h"
#include "RekindleHUD.generated.h"

/** Plain test HUD drawn in code: surge energy, block restored, Hunter alert. */
UCLASS()
class REKINDLE_API ARekindleHUD : public AHUD
{
	GENERATED_BODY()

public:
	virtual void DrawHUD() override;

private:
	void DrawMeter(const FString& Label, float Share, const FLinearColor& Color, float X, float Y);
};
