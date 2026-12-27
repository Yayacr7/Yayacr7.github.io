#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MemoryBlockVolume.generated.h"

class UBoxComponent;

/** The area the player has to restore: the street and the building fronts, not the backs nobody can reach. */
UCLASS()
class REKINDLE_API AMemoryBlockVolume : public AActor
{
	GENERATED_BODY()

public:
	AMemoryBlockVolume();

	/** Evenly spaced points at street height, used to measure how much of the block is restored. */
	void GetSamplePoints(TArray<FVector>& OutPoints) const;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "World Memory")
	TObjectPtr<UBoxComponent> Bounds;

	/** Gap between sample points (cm). They lie on the street; rooms count through AMemoryRoom. */
	UPROPERTY(EditAnywhere, Category = "World Memory", meta = (ClampMin = "100"))
	float SampleSpacing = 500.f;
};
