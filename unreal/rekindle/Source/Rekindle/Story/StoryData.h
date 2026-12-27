#pragma once

#include "CoreMinimal.h"
#include "Core/StoryRules.h"

/** Content/Story/story.json, read once. Made by Tools/Story/compile_story.py. */
struct FStoryCharacter { FName Id; FString Name; FLinearColor Color = FLinearColor::White; float Height = 1.75f; };
struct FStoryLine { FString Id; FName Who; FString Feel; FString Text; float Start = 0.f; float End = 0.f; };
struct FStoryArt { FString Type; float Start = 0.f; float End = 0.f; int32 Number = 0; FString Text; FString Sub; TArray<FName> Who; };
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
};

struct FStoryScene
{
	FString Id, Title;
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
