#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "Core/StoryRules.h"
#include "Story/StoryData.h"
#include "StorySubsystem.generated.h"

class ACineCameraActor;
class AHunterCharacter;
class ALevelSequenceActor;
class ARectLight;
class ASpotLight;
class ADirectionalLight;
class ARekindleCharacter;
class ASceneCapture2D;
class AStoryActor;
class UAudioComponent;
class ULevelSequencePlayer;
class UStaticMesh;
class UTextureRenderTarget2D;

/** One piece of drawn art that is on screen now. The HUD paints it with Core/MotionArt.h. */
struct FLiveArt
{
	FStoryArt Art;
	float Time = 0.f;
	int32 Seed = 0;
	FLinearColor Accent = FLinearColor::White;
	FVector Origin = FVector::ZeroVector; // bursts start here, in the world
	float Power = 1.f;
};

/**
 * Runs Story Mode: plays the cutscenes, hands control back, sets the next objective, lets the Hunter in.
 *
 * A cutscene uses the Level Sequence /Game/Cinematics/LS_<scene> when it exists, so everything you
 * polish in Sequencer (cameras, animation, lights) wins. Without it, the same shots are played straight
 * from story.json. Dialogue, sound names, events and motion art always follow story.json, on the same clock.
 *
 * Console:  rk.Step 12   jump to a step      rk.Style 0|1|2   drawn style off, subtle, full
 *           rk.SteppedFrames 0|1             rk.ReduceFlashes 0|1
 */
UCLASS()
class REKINDLE_API UStorySubsystem : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;
	virtual void Tick(float DeltaTime) override;
	virtual TStatId GetStatId() const override;

	void JumpToStep(int32 Index);
	void OnPlayerCaught();

	/** Hold to skip: call every frame while the button is down. */
	void HoldSkip(float DeltaTime);

	/** One short line from a list in missions.json, heard only by a player this close. */
	void Bark(const FString& Kind, const FString& Who, const FVector& From, float Range);

	/** A kinetic word on screen. */
	void ShowWord(const FString& Text, float Seconds);

	/** Plays /Game/Audio/SFX/<Name> when that sound exists. Silent, without a warning, when it does not. */
	void PlaySfx(const FString& Name, const FVector& Where);

	bool IsInScene() const { return Scene != nullptr; }
	float GetSkipShare() const { return SkipHeld / SkipTime; }
	FString GetObjective() const;
	float GetObjectiveShare() const { return Rule.Share(); }
	bool GetObjectivePlace(FVector& Out) const;
	bool GetSubtitle(FString& OutWho, FString& OutText, FLinearColor& OutColor) const;
	const TArray<FLiveArt>& GetArt() const { return LiveArt; }
	UTextureRenderTarget2D* GetPanel(int32 Index) const;
	/** 1 = the page is fully covered in ink. */
	float GetCover() const { return Cover; }
	bool IsCoverSlash() const { return bSlashCover; }
	float GetBars() const { return Bars; }
	const AHunterCharacter* GetHunter() const { return Hunter; }
	AHunterCharacter* GetHunterToFight() { return Hunter; }
	const FString& GetProblem() const { return Problem; }

	/** Quiet lookups: null when the asset has not been made yet. */
	static UObject* FindAsset(const FString& Path);
	static UStaticMesh* FindStandIn(const FString& Who, const FString& Pose);

protected:
	virtual bool DoesSupportWorldType(const EWorldType::Type WorldType) const override;

private:
	UFUNCTION()
	void HandleSurge(FVector Origin, float Radius);

	void StartStep(int32 Index);
	void StartScene(const FStoryScene& NewScene);
	void PlayScene(float DeltaTime);
	void EndScene();
	void FramePeople(float Time, bool bSnap = false);
	void FrameShot(float Time);
	void RunEvents(float From, float To);
	void StartPanels(const FStoryArt& Art);
	void StopPanels();
	void UpdateLook(float DeltaTime);
	void SetMorning();
	/** Dusk is the hour before the blackout: a low sun thrown back into the flat by the glass tower. */
	void SetDusk(bool bDusk);
	void MakeTools();
	void Radio(const FString& Text);
	AStoryActor* FindActor(FName Who) const;
	FLinearColor ColorOf(FName Who) const;
	ARekindleCharacter* GetHero() const;

	FStoryData Data;
	FString Problem;
	const FStoryScene* Scene = nullptr;
	int32 StepIndex = -1;
	Story::FStep Rule;
	Story::FLook Look;
	float SceneTime = 0.f;
	float SkipHeld = 0.f;
	static constexpr float SkipTime = 1.f;
	float Cover = 0.f;
	float Bars = 0.f;
	bool bSlashCover = false;
	bool bSkipping = false;
	int32 NewSurges = 0;
	int32 ArtSeed = 0;
	float FreezeAmount = 0.f;
	FTransform Checkpoint;
	TArray<FLiveArt> LiveArt;

	struct FBarkNow { FString Who; FString Text; FLinearColor Color; float Left = 0.f; };
	FBarkNow BarkNow;
	float BarkRest = 0.f;

	UPROPERTY(Transient)
	TMap<FName, TObjectPtr<AStoryActor>> People;

	UPROPERTY(Transient)
	TObjectPtr<AHunterCharacter> Hunter;

	UPROPERTY(Transient)
	TObjectPtr<ACineCameraActor> SceneCamera;

	UPROPERTY(Transient)
	TObjectPtr<ARectLight> KeyLight;

	UPROPERTY(Transient)
	TObjectPtr<ARectLight> RimLight;

	UPROPERTY(Transient)
	TObjectPtr<ASpotLight> SunBeam;

	/** The moon as the level was built, so dusk can be put back to night. */
	FRotator NightAngle = FRotator::ZeroRotator;
	FLinearColor NightColor = FLinearColor::White;
	float NightLux = 0.f;
	bool bDuskNow = false;

	UPROPERTY(Transient)
	TArray<TObjectPtr<ASceneCapture2D>> PanelCameras;

	UPROPERTY(Transient)
	TArray<TObjectPtr<UTextureRenderTarget2D>> PanelPictures;

	UPROPERTY(Transient)
	TObjectPtr<ULevelSequencePlayer> Sequence;

	UPROPERTY(Transient)
	TObjectPtr<ALevelSequenceActor> SequenceActor;

	UPROPERTY(Transient)
	TObjectPtr<UAudioComponent> Voice;
};
