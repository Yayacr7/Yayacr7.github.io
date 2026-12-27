#include "Hunter/HideSpot.h"
#include "Components/SceneComponent.h"
#include "EngineUtils.h"

AHideSpot::AHideSpot()
{
	PrimaryActorTick.bCanEverTick = false;
	SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Root")));
}

bool AHideSpot::IsHidingPlace(const UWorld* World, const FVector& Location)
{
	for (TActorIterator<AHideSpot> It(World); It; ++It)
	{
		const FVector D = Location - It->GetActorLocation();
		if (FMath::Abs(D.Z) < 220.0 && D.SizeSquared2D() < FMath::Square(double(It->Radius)))
		{
			return true;
		}
	}
	return false;
}
