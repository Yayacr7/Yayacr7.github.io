#include "World/WorldMemorySubsystem.h"
#include "Core/RekindleSettings.h"
#include "World/MemoryBlockVolume.h"
#include "Rekindle.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Materials/MaterialParameterCollection.h"
#include "Materials/MaterialParameterCollectionInstance.h"

bool UWorldMemorySubsystem::DoesSupportWorldType(const EWorldType::Type WorldType) const
{
	return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
}

TStatId UWorldMemorySubsystem::GetStatId() const
{
	RETURN_QUICK_DECLARE_CYCLE_STAT(UWorldMemorySubsystem, STATGROUP_Tickables);
}

void UWorldMemorySubsystem::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);

	Collection = Cast<UMaterialParameterCollection>(GetDefault<URekindleSettings>()->MemoryCollection.TryLoad());
	if (!Collection)
	{
		UE_LOG(LogRekindle, Error, TEXT("MPC_WorldMemory is missing. Run Content/Python/rekindle_setup.py once in the editor."));
	}

	SamplePoints.Reset();
	for (TActorIterator<AMemoryBlockVolume> It(&InWorld); It; ++It)
	{
		TArray<FVector> Points;
		It->GetSamplePoints(Points);
		SamplePoints.Append(Points);
	}
	if (SamplePoints.IsEmpty())
	{
		UE_LOG(LogRekindle, Warning, TEXT("No MemoryBlockVolume in the level: restored share will stay at 0."));
	}
	PushToMaterials();
}

void UWorldMemorySubsystem::TriggerSurge(FVector Origin, float RadiusScale)
{
	const float Radius = GetDefault<URekindleSettings>()->SurgeRadius * FMath::Max(RadiusScale, 0.1f);
	Field.AddSurge(float(Origin.X), float(Origin.Y), float(Origin.Z), Radius);
	Pulse.Start(float(Origin.X), float(Origin.Y), float(Origin.Z), Radius);
	OnSurgeStarted.Broadcast(Origin, Radius);
}

void UWorldMemorySubsystem::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	const float Speed = GetDefault<URekindleSettings>()->SurgeSpeed;
	const bool bPulseWasActive = Pulse.bActive;
	const bool bGrew = Field.Advance(DeltaTime, Speed);
	Pulse.Advance(DeltaTime, Speed);

	// Nothing moving means nothing to update.
	if (bGrew || bPulseWasActive)
	{
		UpdateRestoredShare();
		PushToMaterials();
	}
}

float UWorldMemorySubsystem::GetMemoryAt(FVector Location) const
{
	return Field.Sample(float(Location.X), float(Location.Y), float(Location.Z), GetDefault<URekindleSettings>()->EdgeSoftness);
}

void UWorldMemorySubsystem::UpdateRestoredShare()
{
	if (SamplePoints.IsEmpty())
	{
		return;
	}
	float Sum = 0.f;
	for (const FVector& Point : SamplePoints)
	{
		Sum += GetMemoryAt(Point);
	}
	const float NewShare = Sum / float(SamplePoints.Num());
	const float Gained = NewShare - RestoredShare;
	RestoredShare = NewShare;
	if (Gained > 0.f)
	{
		OnBlockRestored.Broadcast(RestoredShare, Gained);
	}
}

void UWorldMemorySubsystem::PushToMaterials() const
{
	UWorld* World = GetWorld();
	UMaterialParameterCollectionInstance* Instance = (World && Collection) ? World->GetParameterCollectionInstance(Collection) : nullptr;
	if (!Instance)
	{
		return;
	}

	static const FName MemNames[WorldMemory::MaxSpheres] = {
		TEXT("Mem0"), TEXT("Mem1"), TEXT("Mem2"), TEXT("Mem3"), TEXT("Mem4"), TEXT("Mem5"), TEXT("Mem6"), TEXT("Mem7") };
	for (int32 I = 0; I < WorldMemory::MaxSpheres; ++I)
	{
		const WorldMemory::FSphere& S = Field.Spheres[I];
		Instance->SetVectorParameterValue(MemNames[I], FLinearColor(S.X, S.Y, S.Z, S.Radius));
	}
	Instance->SetVectorParameterValue(TEXT("Pulse"), FLinearColor(Pulse.X, Pulse.Y, Pulse.Z, Pulse.Radius));
	Instance->SetScalarParameterValue(TEXT("PulseIntensity"), Pulse.Intensity());
	Instance->SetScalarParameterValue(TEXT("EdgeSoftness"), GetDefault<URekindleSettings>()->EdgeSoftness);
	Instance->SetScalarParameterValue(TEXT("RestoredShare"), RestoredShare);
}
