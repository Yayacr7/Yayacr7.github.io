#pragma once

#include "CoreMinimal.h"
#include "Core/StoryRules.h"

/** Content/Story/story.json, read once. Made by Tools/Story/compile_story.py. */
struct FStoryCharacter { FName Id; FString Name; FLinearColor Color = FLinearColor::White; float Height = 1.75f; };
struct FStoryLine { FString Id; FName Who; FString Feel; FString Mood; FString Text; float Start = 0.f; float End = 0.f; };
/** A label the Keepsake lens pins to a place in the world, between At and Until. */
struct FStoryTag { float At = 0.f; float Until = 0.f; FVector Pos = FVector::ZeroVector; FString Text; FString Sub; };
struct FStoryArt { FString Type; float Start = 0.f; float End = 0.f; int32 Number = 0; FString Text; FString Sub; TArray<FName> Who; TArray<FStoryTag> Tags; };
struct FStoryEvent { float Time = 0.f; FString Type; FString Name; };
struct FStoryPose { float Time = 0.f; FName Who; FString Pose; };
struct FStoryMark { FName Who; FVector Pos = FVector::ZeroVector; float Yaw = 0.f; FString Pose; };
struct FStoryMove { FName Who; FVector Pos = FVector::ZeroVector; float Yaw = 0.f; float Start = 0.f; float End = 0.f; };

struct FStoryShot
{
	float Start = 0.f, End = 0.f, Lens = 50.f, FStop = 2.f;
	FString Size, Move;
	FName Focus;
	FVector Cam = FVector::ZeroVector, CamEnd = FVector::ZeroVector, Aim = FVector::ZeroVector, AimEnd = FVector::ZeroVector;
	/** Shots of things: the stops the camera glides through, camera then aim for each. Empty for shots of people. */
	TArray<FVector> Path;

	/** Camera and aim, Time seconds into the scene. */
	void CameraAt(float Time, FVector& OutCam, FVector& OutAim) const;
	bool IsThroughLens() const { return Size == TEXT("POV"); }
};

struct FStoryScene
{
	FString Id, Title;
	FString Sky; // "dusk", or empty for the night of the blackout
	float Look = 0.1f, Duration = 0.f;
	TArray<FStoryLine> Lines;
	TArray<FStoryArt> Art;
	TArray<FStoryEvent> Events;
	TArray<FStoryPose> Poses;
	TArray<FStoryMark> Cast;
	TArray<FStoryMove> Moves;
	TArray<FStoryShot> Shots;
};

struct FStoryStep
{
	FString Id, Type, Scene, Place, Text, Bark;
	float Need = 0.f;
	bool bHunterArrives = false, bEndsHunt = false, bRestoreAll = false;
};

struct FStoryPlace { FVector Pos = FVector::ZeroVector; float Radius = 200.f; };

struct FStoryData
{
	TMap<FName, FStoryCharacter> Characters;
	TArray<FStoryScene> Scenes;
	TArray<FStoryStep> Steps;
	TMap<FString, FStoryPlace> Places;
	TMap<FString, TArray<FString>> Barks;

	/** False, with the reason in OutError, when the file is missing or damaged. */
	bool Load(FString& OutError);
	const FStoryScene* FindScene(const FString& Id) const;
};
