#include "World/MemoryLight.h"
#include "World/WorldMemorySubsystem.h"
#include "Components/PointLightComponent.h"
#include "Engine/World.h"

AMemoryLight::AMemoryLight()
{
	PrimaryActorTick.bCanEverTick = true;
	Light = CreateDefaultSubobject<UPointLightComponent>(TEXT("Light"));
	SetRootComponent(Light);
	Light->SetMobility(EComponentMobility::Movable);
	Light->SetIntensityUnits(ELightUnits::Lumens);
	Light->SetIntensity(FullIntensity);
	Light->SetAttenuationRadius(1800.f);
}

void AMemoryLight::BeginPlay()
{
	Super::BeginPlay();
	// From the location, so every light stutters differently but the same way each run.
	const FVector L = GetActorLocation();
	FlickerSeed = float(FMath::Frac(FMath::Abs(L.X * 0.0137 + L.Y * 0.0271))) * 50.f;
	Light->SetIntensity(0.f);
	Light->SetVisibility(false);
}

void AMemoryLight::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	if (LitTime < 0.f)
	{
		const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
		if (!Memory || Memory->GetMemoryAt(GetActorLocation()) < 0.5f)
		{
			return;
		}
		LitTime = 0.f;
		Light->SetVisibility(true);
	}

	LitTime += DeltaTime;
	if (LitTime >= FlickerTime)
	{
		Light->SetIntensity(FullIntensity);
		SetActorTickEnabled(false); // Memory never fades, so the light is done.
		return;
	}
	const float Noise = FMath::PerlinNoise1D(FlickerSeed + LitTime * 14.f);
	const float Rise = LitTime / FMath::Max(FlickerTime, 0.01f);
	Light->SetIntensity(Noise > 0.25f - Rise ? FullIntensity * (0.4f + 0.6f * Rise) : 0.f);
}
