#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "StoryActor.generated.h"

class UChildActorComponent;
class UStaticMeshComponent;

/**
 * One person in the cutscenes. The Level Sequences move these actors.
 * Set a MetaHuman Blueprint for them in Project Settings > Rekindle > Cast Blueprints and it replaces the stand-in.
 * Animations are picked up by name when they exist:
 *   /Game/Animation/Poses/MICAH_stand   loops while they hold a pose
 *   /Game/Animation/Lines/S1_01_POSY    body performance of one line
 *   /Game/Animation/Faces/S1_01_POSY    face performance of one line
 */
UCLASS()
class REKINDLE_API AStoryActor : public AActor
{
	GENERATED_BODY()

public:
	AStoryActor();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaTime) override;

	/** MICAH, POSY, NADIA, CRANE, THEO or HAMID. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Story")
	FName Who;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Story")
	TObjectPtr<UStaticMeshComponent> StandInBody;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Story")
	TObjectPtr<UChildActorComponent> RealBody;

	void SetPose(const FString& Pose);
	void Speak(const FString& LineId, float Seconds);

	/** Freeze-frames mark the person so the shader can keep them filmed while the world turns to print. */
	void SetFeatured(bool bOn);

	/** Hold still inside a freeze-frame. */
	void SetFrozen(bool bOn);

	/** 0 = smooth, otherwise poses change this many times a second. */
	void SetSteppedFrames(float PerSecond);

	/** Top of the head minus a little: where cameras focus. */
	FVector GetEyes() const;

	float HeightCm = 175.f;

private:
	class USkeletalMeshComponent* FindSkeletal(const TCHAR* Name) const;
	void PlayByName(const FString& Path, const TCHAR* Component, bool bLoop);

	FString CurrentPose;
	float SpeakLeft = 0.f;
	float Clock = 0.f;
	bool bFrozen = false;
};
