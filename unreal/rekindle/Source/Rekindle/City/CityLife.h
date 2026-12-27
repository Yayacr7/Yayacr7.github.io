#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "CityLife.generated.h"

class UStaticMeshComponent;

/** Somebody on the pavement. Stands lost in the dark, reacts to a surge, then gets on with their night. */
UCLASS()
class REKINDLE_API ACivilian : public AActor
{
	GENERATED_BODY()

public:
	ACivilian();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaTime) override;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "City")
	TObjectPtr<UStaticMeshComponent> Body;

	/** How far along the pavement they walk once their piece of street is remembered (cm). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "City")
	float WalkLength = 1800.f;

private:
	UFUNCTION()
	void HandleSurge(FVector Origin, float Radius);

	FVector Home = FVector::ZeroVector;
	double HomeYaw = 0.0;
	FVector LookAt = FVector::ZeroVector;
	float Startled = 0.f;
	float Walked = 0.f;
	float NextBark = 0.f;
	float Pace = 120.f;
	bool bForward = true;
};

/** A cab, car or bus that died in the blackout. It drives again once its stretch of road is remembered. */
UCLASS()
class REKINDLE_API ATrafficCar : public AActor
{
	GENERATED_BODY()

public:
	ATrafficCar();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaTime) override;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "City")
	TObjectPtr<UStaticMeshComponent> Body;

	/** Which way it drives: 1 = toward +X, -1 = toward -X. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "City")
	float Direction = 1.f;

	/** It leaves the block here and comes back from the other end (cm from the middle). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "City")
	float LoopHalf = 11000.f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "City")
	float CruiseSpeed = 900.f;

private:
	float Speed = 0.f;
	float WakeDelay = 0.f;
};

/** Steam, wind-blown paper, a siren far away: names of loops in /Game/Audio/SFX, started at a spot. */
UCLASS()
class REKINDLE_API ACitySound : public AActor
{
	GENERATED_BODY()

public:
	ACitySound();
	virtual void BeginPlay() override;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "City")
	FString Sound = TEXT("city_dark");
};
