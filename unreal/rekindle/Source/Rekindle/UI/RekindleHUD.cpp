#include "UI/RekindleHUD.h"
#include "Player/RekindleCharacter.h"
#include "World/HunterAlertSubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "Engine/Canvas.h"
#include "Engine/World.h"

void ARekindleHUD::DrawMeter(const FString& Label, float Share, const FLinearColor& Color, float X, float Y)
{
	constexpr float Width = 260.f;
	constexpr float Height = 8.f;
	DrawText(Label, FLinearColor(0.9f, 0.93f, 1.f), X, Y);
	DrawRect(FLinearColor(0.f, 0.f, 0.f, 0.55f), X, Y + 20.f, Width, Height);
	DrawRect(Color, X, Y + 20.f, Width * FMath::Clamp(Share, 0.f, 1.f), Height);
}

void ARekindleHUD::DrawHUD()
{
	Super::DrawHUD();
	const UWorld* World = GetWorld();
	const UWorldMemorySubsystem* Memory = World ? World->GetSubsystem<UWorldMemorySubsystem>() : nullptr;
	const UHunterAlertSubsystem* Alert = World ? World->GetSubsystem<UHunterAlertSubsystem>() : nullptr;
	const ARekindleCharacter* Hero = Cast<ARekindleCharacter>(GetOwningPawn());
	if (!Canvas || !Memory || !Alert || !Hero)
	{
		return;
	}

	static const TCHAR* StageNames[] = { TEXT("UNAWARE"), TEXT("CURIOUS"), TEXT("SEARCHING"), TEXT("HUNTING YOU") };
	const float Left = 40.f;
	const float Bottom = Canvas->ClipY - 150.f;
	DrawMeter(TEXT("SURGE  [F / RB]"), Hero->GetSurgeShare(), FLinearColor(0.25f, 0.75f, 1.f), Left, Bottom);
	DrawMeter(FString::Printf(TEXT("BLOCK REMEMBERED  %d%%"), FMath::RoundToInt32(Memory->GetRestoredShare() * 100.f)),
		Memory->GetRestoredShare(), FLinearColor(1.f, 0.78f, 0.4f), Left, Bottom + 42.f);
	DrawMeter(FString::Printf(TEXT("HUNTER  %s"), StageNames[int32(Alert->GetStage())]),
		Alert->GetAlertLevel() / 100.f, FLinearColor(1.f, 0.2f, 0.16f), Left, Bottom + 84.f);
}
