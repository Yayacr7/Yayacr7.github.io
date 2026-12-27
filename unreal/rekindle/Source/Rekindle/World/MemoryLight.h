#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "MemoryLight.generated.h"

class UPointLightComponent;

/** A street lamp, shop or sign light. Off in the blackout; stutters on when the wave reaches it. */
UCLASS()
class REKINDLE_API AMemoryLight : public AActor
{
	GENERATED_BODY()

public:
	AMemoryLight();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaTime) override;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "World Memory")
	TObjectPtr<UPointLightComponent> Light;

	/** Brightness once remembered, in lumens. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "World Memory", meta = (ClampMin = "0"))
	float FullIntensity = 6000.f;

	/** Seconds of stutter before the light holds steady. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "World Memory", meta = (ClampMin = "0"))
	float FlickerTime = 0.7f;

private:
	float LitTime = -1.f;
	float FlickerSeed = 0.f;
	bool bLooked = false;
};
