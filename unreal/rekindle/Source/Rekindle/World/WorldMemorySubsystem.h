#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "Core/WorldMemoryMath.h"
#include "WorldMemorySubsystem.generated.h"

class UMaterialParameterCollection;
class UMaterialParameterCollectionInstance;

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

	/** The whole city with power, before the blackout and on the last morning. */
	UFUNCTION(BlueprintCallable, Category = "World Memory")
	void SetCityPower(bool bOn);

	/** The room this spot is in, or -1 outdoors. */
	int32 GetRoomAt(FVector Location) const;

	/** How loudly the last surge showed outside: 1 in the street, less indoors. */
	float GetLastLoudness() const { return LastLoudness; }

	/** For the story and the drawn style: the only place that writes to MPC_WorldMemory. */
	void SetScalar(FName Name, float Value) const;
	void SetVector(FName Name, const FLinearColor& Value) const;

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
	void PushRooms();
	UMaterialParameterCollectionInstance* GetMaterialInstance() const;

	UPROPERTY(Transient)
	TObjectPtr<UMaterialParameterCollection> Collection;

	WorldMemory::FField Field;
	WorldMemory::FRooms Rooms;
	int32 ShownRooms[WorldMemory::RoomSlots] = { -1, -1, -1, -1 };
	bool bCityPower = false;
	float LastLoudness = 1.f;
	WorldMemory::FPulse Pulse;
	TArray<FVector> SamplePoints;
	float RestoredShare = 0.f;
};
