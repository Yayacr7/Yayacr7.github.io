#include "World/MemoryBlockVolume.h"
#include "Components/BoxComponent.h"

AMemoryBlockVolume::AMemoryBlockVolume()
{
	PrimaryActorTick.bCanEverTick = false;
	Bounds = CreateDefaultSubobject<UBoxComponent>(TEXT("Bounds"));
	Bounds->SetBoxExtent(FVector(4600.f, 1500.f, 1000.f));
	Bounds->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	SetRootComponent(Bounds);
}

void AMemoryBlockVolume::GetSamplePoints(TArray<FVector>& OutPoints) const
{
	OutPoints.Reset();
	const FVector Extent = Bounds->GetUnscaledBoxExtent();
	const int32 CountX = FMath::Max(1, FMath::RoundToInt32(2.0 * Extent.X / SampleSpacing));
	const int32 CountY = FMath::Max(1, FMath::RoundToInt32(2.0 * Extent.Y / SampleSpacing));
	const FTransform ToWorld = Bounds->GetComponentTransform();
	for (int32 IX = 0; IX < CountX; ++IX)
	{
		for (int32 IY = 0; IY < CountY; ++IY)
		{
			const double X = -Extent.X + (IX + 0.5) * 2.0 * Extent.X / CountX;
			const double Y = -Extent.Y + (IY + 0.5) * 2.0 * Extent.Y / CountY;
			FVector Point = ToWorld.TransformPosition(FVector(X, Y, 0.0));
			Point.Z = GetActorLocation().Z;
			OutPoints.Add(Point);
		}
	}
}
