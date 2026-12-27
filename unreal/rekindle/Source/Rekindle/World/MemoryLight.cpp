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
	FlickerSeed = float(FMath::Frac(FMath::Abs(L.X * 0.0137 + L.Y * 0.0271 + L.Z * 0.0193))) * 50.f;
	Light->SetIntensity(0.f);
	Light->SetVisibility(false);
}

void AMemoryLight::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	const bool bPowered = Memory && Memory->GetMemoryAt(GetActorLocation()) >= 0.5f;
	const bool bFirstLook = !bLooked;
	bLooked = true;
	if (!bPowered)
	{
		if (LitTime >= 0.f) // The blackout: gone at once.
		{
			LitTime = -1.f;
			Light->SetIntensity(0.f);
			Light->SetVisibility(false);
		}
		return;
	}
	if (LitTime < 0.f)
	{
		// Streamed into a place that is already remembered: simply on, no replayed flicker.
		LitTime = bFirstLook ? FlickerTime : 0.f;
		Light->SetVisibility(true);
	}
	else if (LitTime > FlickerTime)
	{
		return;
	}

	LitTime += DeltaTime;
	if (LitTime >= FlickerTime)
	{
		LitTime = FlickerTime + 1.f;
		Light->SetIntensity(FullIntensity);
		return;
	}
	const float Noise = FMath::PerlinNoise1D(FlickerSeed + LitTime * 14.f);
	const float Rise = LitTime / FMath::Max(FlickerTime, 0.01f);
	Light->SetIntensity(Noise > 0.25f - Rise ? FullIntensity * (0.4f + 0.6f * Rise) : 0.f);
}
