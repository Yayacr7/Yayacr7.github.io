#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "HideSpot.generated.h"

/** Crouch inside this circle and the Hunter cannot see you unless he is within 3 m. */
UCLASS()
class REKINDLE_API AHideSpot : public AActor
{
	GENERATED_BODY()

public:
	AHideSpot();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Hiding", meta = (ClampMin = "50"))
	float Radius = 140.f;

	static bool IsHidingPlace(const UWorld* World, const FVector& Location);
};
