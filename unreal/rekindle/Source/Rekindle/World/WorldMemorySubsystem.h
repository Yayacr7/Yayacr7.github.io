#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "Core/WorldMemoryMath.h"
#include "WorldMemorySubsystem.generated.h"

class UMaterialParameterCollection;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnSurgeStarted, FVector, Origin, float, Radius);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnBlockRestored, float, RestoredShare, float, NewlyRestored);

/**
 * Owns what the city remembers. Grows the surge waves, writes them to MPC_WorldMemory for
 * the materials, and answers "is this spot remembered?" for lights, gameplay and AI.
 */
UCLASS()
class REKINDLE_API UWorldMemorySubsystem : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual void OnWorldBeginPlay(UWorld& InWorld) override;
	virtual void Tick(float DeltaTime) override;
	virtual TStatId GetStatId() const override;

	/** Sends one wave out from Origin. RadiusScale lets a charged surge reach further. */
	UFUNCTION(BlueprintCallable, Category = "World Memory")
	void TriggerSurge(FVector Origin, float RadiusScale = 1.f);

	/** 0 = blackout, 1 = fully remembered. */
	UFUNCTION(BlueprintPure, Category = "World Memory")
	float GetMemoryAt(FVector Location) const;

	/** Share of the block that is restored, 0 to 1. */
	UFUNCTION(BlueprintPure, Category = "World Memory")
	float GetRestoredShare() const { return RestoredShare; }

	UPROPERTY(BlueprintAssignable, Category = "World Memory")
	FOnSurgeStarted OnSurgeStarted;

	UPROPERTY(BlueprintAssignable, Category = "World Memory")
	FOnBlockRestored OnBlockRestored;

protected:
	virtual bool DoesSupportWorldType(const EWorldType::Type WorldType) const override;

private:
	void UpdateRestoredShare();
	void PushToMaterials() const;

	UPROPERTY(Transient)
	TObjectPtr<UMaterialParameterCollection> Collection;

	WorldMemory::FField Field;
	WorldMemory::FPulse Pulse;
	TArray<FVector> SamplePoints;
	float RestoredShare = 0.f;
};
