#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Core/SpeechRules.h"
#include "StoryActor.generated.h"

class UChildActorComponent;
class USkeletalMeshComponent;
class UStaticMeshComponent;

/**
 * One person in the cutscenes. The Level Sequences move these actors.
 * Set a MetaHuman Blueprint for them in Project Settings > Rekindle > Cast Blueprints and it replaces the stand-in.
 * Animations are picked up by name when they exist:
 *   /Game/Animation/Poses/MICAH_stand   loops while they hold a pose
 *   /Game/Animation/Lines/S1_01_POSY    body performance of one line
 *   /Game/Animation/Faces/S1_01_POSY    face performance of one line
 * Without a MetaHuman the stand-in still acts a little: its mouth is driven from the words of the line, and it blinks,
 * glances and frowns (Core/SpeechRules.h) through the shape keys of /Game/People/SK_<WHO>_Face.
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
	TObjectPtr<USkeletalMeshComponent> StandInFace;

	/** Where the head sits on the stand-in body, per pose. The setup script fills this in from Art/faces.json. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Story")
	TMap<FString, FVector> FaceAt;

	/** How far the importer turned the head. The setup script measures it. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Story")
	float FaceYaw = 0.f;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Story")
	TObjectPtr<UChildActorComponent> RealBody;

	void SetPose(const FString& Pose);
	void Speak(const FString& LineId, const FString& Text, const FString& Mood, float Seconds);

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
	USkeletalMeshComponent* FindSkeletal(const TCHAR* Name) const;
	void PlayByName(const FString& Path, const TCHAR* Component, bool bLoop);

	FString CurrentPose;
	void TickFace(float DeltaTime);

	FString LineText;
	float LineTime = 0.f;
	float LineLength = 0.f;
	Speech::EMood Mood = Speech::EMood::Calm;
	Speech::FBrow Brow;
	bool bHasFace = false;
	float SpeakLeft = 0.f;
	float Clock = 0.f;
	bool bFrozen = false;
};
