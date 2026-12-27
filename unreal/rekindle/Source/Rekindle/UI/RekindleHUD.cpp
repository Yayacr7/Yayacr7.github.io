#include "UI/RekindleHUD.h"
#include "UI/MotionArtPainter.h"
#include "Hunter/HunterCharacter.h"
#include "Player/RekindleCharacter.h"
#include "Story/StorySubsystem.h"
#include "World/HunterAlertSubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "Engine/Canvas.h"
#include "Engine/World.h"
#include "HAL/IConsoleManager.h"

void ARekindleHUD::DrawMeter(FMotionArtPainter& Paint, const FString& Label, float Share, const FLinearColor& Color, float X, float Y)
{
	constexpr float Width = 300.f;
	Paint.Text(Label, X + Paint.Width(Label, 21.f, false) * 0.5f, Y, 21.f, FLinearColor(0.9f, 0.93f, 1.f), false);
	Paint.Box(X, Y + 18.f, Width, 8.f, FLinearColor(0.f, 0.f, 0.f, 0.55f));
	Paint.Box(X, Y + 18.f, Width * FMath::Clamp(Share, 0.f, 1.f), 8.f, Color);
}

void ARekindleHUD::DrawHUD()
{
	Super::DrawHUD();
	const UStorySubsystem* Story = GetWorld() ? GetWorld()->GetSubsystem<UStorySubsystem>() : nullptr;
	if (!Canvas || !Story)
	{
		return;
	}
	FMotionArtPainter Paint(*Canvas);
	if (!Story->GetProblem().IsEmpty())
	{
		Paint.Text(TEXT("STORY FILE PROBLEM: ") + Story->GetProblem(), 960.f, 60.f, 24.f, FLinearColor(1.f, 0.35f, 0.3f), false);
	}
	if (!Story->IsInScene())
	{
		DrawPlay(Paint);
	}
	static const IConsoleVariable* Calm = IConsoleManager::Get().FindConsoleVariable(TEXT("rk.ReduceFlashes"));
	Paint.DrawStory(*Story, Calm && Calm->GetInt() != 0);
}

void ARekindleHUD::DrawPlay(FMotionArtPainter& Paint)
{
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	const UHunterAlertSubsystem* Alert = GetWorld()->GetSubsystem<UHunterAlertSubsystem>();
	const UStorySubsystem* Story = GetWorld()->GetSubsystem<UStorySubsystem>();
	const ARekindleCharacter* Hero = Cast<ARekindleCharacter>(GetOwningPawn());
	if (!Memory || !Alert || !Hero)
	{
		return;
	}
	static const TCHAR* StageNames[] = { TEXT("UNAWARE"), TEXT("CURIOUS"), TEXT("SEARCHING"), TEXT("HUNTING YOU") };
	const float Left = 60.f, Top = 890.f;
	DrawMeter(Paint, TEXT("SURGE  [F / RB]"), Hero->GetSurgeShare(), FLinearColor(0.25f, 0.75f, 1.f), Left, Top);
	DrawMeter(Paint, FString::Printf(TEXT("BLOCK REMEMBERED  %d%%"), FMath::RoundToInt32(Memory->GetRestoredShare() * 100.f)),
		Memory->GetRestoredShare(), FLinearColor(1.f, 0.78f, 0.4f), Left, Top + 48.f);
	const AHunterCharacter* Hunter = Story->GetHunter();
	const bool bSeen = Hunter && Hunter->SeesPlayer();
	DrawMeter(Paint, FString::Printf(TEXT("HUNTER  %s"), bSeen ? TEXT("SEES YOU") : StageNames[int32(Alert->GetStage())]),
		Alert->GetAlertLevel() / 100.f, FLinearColor(1.f, 0.2f, 0.16f), Left, Top + 96.f);

	if (Hunter && Hunter->IsActive() && (Hero->GetGuardShare() < 1.f || FVector::Dist(Hunter->GetActorLocation(), Hero->GetActorLocation()) < 900.0))
	{
		const float Guard = Hero->GetGuardShare();
		DrawMeter(Paint, TEXT("GUARD"), Guard, Guard > 0.4f ? FLinearColor(0.9f, 0.9f, 0.95f) : FLinearColor(1.f, 0.45f, 0.2f), Left, Top - 48.f);
		const Combat::FCrane& Fight = Hunter->GetFight();
		const FVector Head = Project(Hunter->GetActorLocation() + FVector(0.0, 0.0, 125.0), false);
		if (Head.Z > 0.0 && Canvas->ClipX > 0.f)
		{
			const float X = float(Head.X), Y = float(Head.Y);
			if (Fight.State == Combat::ECrane::Windup)
			{
				// Closes in on him as the blow comes. Dodge when the lines meet.
				const float Open = 46.f * (1.f - Fight.InState / Fight.T.Windup) + 5.f;
				DrawRect(FLinearColor(1.f, 0.2f, 0.16f), X - Open - 14.f, Y - 2.f, 14.f, 5.f);
				DrawRect(FLinearColor(1.f, 0.2f, 0.16f), X + Open, Y - 2.f, 14.f, 5.f);
			}
			else if (Fight.IsDown())
			{
				DrawRect(FLinearColor(0.f, 0.f, 0.f, 0.5f), X - 40.f, Y, 80.f, 5.f);
				DrawRect(FLinearColor(0.6f, 0.9f, 0.7f), X - 40.f, Y, 80.f * (1.f - Fight.InState / Fight.T.DownTime), 5.f);
			}
			else
			{
				DrawRect(FLinearColor(0.f, 0.f, 0.f, 0.5f), X - 40.f, Y, 80.f, 5.f);
				DrawRect(FLinearColor(1.f, 0.78f, 0.4f), X - 40.f, Y, 80.f * FMath::Clamp(Fight.Poise / Fight.Most, 0.f, 1.f), 5.f);
			}
		}
	}
	if (Hero->GetCharge() > 0.f)
	{
		Paint.Box(885.f, 700.f, 150.f, 6.f, FLinearColor(0.f, 0.f, 0.f, 0.5f));
		Paint.Box(885.f, 700.f, 150.f * Hero->GetCharge(), 6.f, FLinearColor::White);
	}
	if (Hero->IsHiddenFromHunter())
	{
		Paint.Text(TEXT("HIDDEN"), 960.f, 660.f, 28.f, FLinearColor(0.6f, 0.9f, 0.7f), true);
	}

	const FString Goal = Story->GetObjective();
	if (Goal.IsEmpty())
	{
		return;
	}
	const float W = Paint.Width(Goal, 30.f, false);
	Paint.Box(960.f - W * 0.5f - 24.f, 46.f, W + 48.f, 50.f, FLinearColor(0.f, 0.f, 0.f, 0.5f));
	Paint.Text(Goal, 960.f, 70.f, 30.f, FLinearColor::White, false);
	const float Share = Story->GetObjectiveShare();
	if (Share > 0.f)
	{
		Paint.Box(960.f - W * 0.5f - 24.f, 96.f, (W + 48.f) * FMath::Min(1.f, Share), 4.f, FLinearColor(1.f, 0.78f, 0.4f));
	}

	FVector Place;
	if (Story->GetObjectivePlace(Place))
	{
		const FVector Screen = Project(Place, false);
		if (Screen.Z > 0.0) // In front of the camera.
		{
			const float X = FMath::Clamp(float(Screen.X), 60.f, Canvas->ClipX - 60.f);
			const float Y = FMath::Clamp(float(Screen.Y), 130.f, Canvas->ClipY - 260.f);
			DrawRect(FLinearColor(1.f, 0.78f, 0.4f, 0.9f), X - 5.f, Y - 5.f, 10.f, 10.f);
			DrawText(FString::Printf(TEXT("%d m"), FMath::RoundToInt32(FVector::Dist(Place, Hero->GetActorLocation()) / 100.0)),
				FLinearColor::White, X + 12.f, Y - 9.f);
		}
	}
}
