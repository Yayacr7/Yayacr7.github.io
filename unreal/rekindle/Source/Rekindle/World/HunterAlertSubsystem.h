#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "Core/WorldMemoryMath.h"
#include "HunterAlertSubsystem.generated.h"

UENUM(BlueprintType)
enum class EHunterAlertStage : uint8
{
	Unaware,
	Curious,
	Searching,
	Hunting
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnAlertStageChanged, EHunterAlertStage, NewStage, FVector, LastSurgeOrigin);

/** Listens to World Memory and turns what the city remembers into how close the Hunter is. */
UCLASS()
class REKINDLE_API UHunterAlertSubsystem : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	virtual void Initialize(FSubsystemCollectionBase& SubsystemCollection) override;
	virtual void Tick(float DeltaTime) override;
	virtual TStatId GetStatId() const override;

	/** 0 to 100. */
	UFUNCTION(BlueprintPure, Category = "Hunter Alert")
	float GetAlertLevel() const { return Alert.Level; }

	UFUNCTION(BlueprintPure, Category = "Hunter Alert")
	EHunterAlertStage GetStage() const { return Stage; }

	/** Where the Hunter would go and look. */
	UFUNCTION(BlueprintPure, Category = "Hunter Alert")
	FVector GetLastSurgeOrigin() const { return LastSurgeOrigin; }

	/** Lets the pressure drop, after a capture or a story beat. */
	void Calm(float ToLevel) { Alert.Level = FMath::Min(Alert.Level, ToLevel); }

	/** Fires whenever the stage changes; the Hunter reads GetStage() himself. */
	UPROPERTY(BlueprintAssignable, Category = "Hunter Alert")
	FOnAlertStageChanged OnStageChanged;

protected:
	virtual bool DoesSupportWorldType(const EWorldType::Type WorldType) const override;

private:
	UFUNCTION()
	void HandleSurge(FVector Origin, float Radius);

	UFUNCTION()
	void HandleRestored(float RestoredShare, float NewlyRestored);

	WorldMemory::FAlert Alert;
	EHunterAlertStage Stage = EHunterAlertStage::Unaware;
	FVector LastSurgeOrigin = FVector::ZeroVector;
	float KnownRestoredShare = 0.f;
};
