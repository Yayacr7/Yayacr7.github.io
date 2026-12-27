#include "World/MemoryRoom.h"
#include "Components/BoxComponent.h"

AMemoryRoom::AMemoryRoom()
{
	PrimaryActorTick.bCanEverTick = false;
	Bounds = CreateDefaultSubobject<UBoxComponent>(TEXT("Bounds"));
	Bounds->SetBoxExtent(FVector(300.0, 300.0, 150.0));
	Bounds->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	SetRootComponent(Bounds);
}

void AMemoryRoom::Describe(WorldMemory::FRoom& Out) const
{
	const FVector C = GetActorLocation(), E = Bounds->GetScaledBoxExtent();
	const FVector Lo = C - E, Hi = C + E;
	Out = WorldMemory::FRoom();
	Out.Min[0] = float(Lo.X); Out.Min[1] = float(Lo.Y); Out.Min[2] = float(Lo.Z);
	Out.Max[0] = float(Hi.X); Out.Max[1] = float(Hi.Y); Out.Max[2] = float(Hi.Z);
	Out.Leak = StreetLeak;
}
