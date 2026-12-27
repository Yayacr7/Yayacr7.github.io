#include "World/WorldMemorySubsystem.h"
#include "Core/RekindleSettings.h"
#include "World/MemoryBlockVolume.h"
#include "World/MemoryRoom.h"
#include "Rekindle.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "Camera/PlayerCameraManager.h"
#include "NiagaraFunctionLibrary.h"
#include "NiagaraComponent.h"
#include "NiagaraSystem.h"
#include "Misc/PackageName.h"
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
	for (TActorIterator<AMemoryRoom> It(&InWorld); It && Rooms.Num < WorldMemory::MaxRooms; ++It)
	{
		It->Describe(Rooms.Rooms[Rooms.Num++]);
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
	const float X = float(Origin.X), Y = float(Origin.Y), Z = float(Origin.Z);
	LastLoudness = Rooms.OnSurge(X, Y, Z, Radius);
	Field.AddSurge(X, Y, Z, Radius * LastLoudness);
	Pulse.Start(X, Y, Z, Radius);
	OnSurgeStarted.Broadcast(Origin, Radius);

	// Looked up first, so the effect being missing is not an error.
	const FSoftObjectPath& BurstPath = GetDefault<URekindleSettings>()->SurgeBurst;
	const bool bHasBurst = BurstPath.IsValid() && FPackageName::DoesPackageExist(BurstPath.GetLongPackageName());
	if (UNiagaraSystem* Burst = bHasBurst ? Cast<UNiagaraSystem>(BurstPath.TryLoad()) : nullptr)
	{
		if (UNiagaraComponent* Fx = UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), Burst, Origin))
		{
			Fx->SetVariableFloat(TEXT("Radius"), Radius);
			Fx->SetVariableFloat(TEXT("Speed"), GetDefault<URekindleSettings>()->SurgeSpeed);
		}
	}
}

void UWorldMemorySubsystem::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	const float Speed = GetDefault<URekindleSettings>()->SurgeSpeed;
	const bool bPulseWasActive = Pulse.bActive;
	const bool bRoomsGrew = Rooms.Advance(DeltaTime, Speed, GetDefault<URekindleSettings>()->EdgeSoftness);
	const bool bGrew = Field.Advance(DeltaTime, Speed) || bRoomsGrew;
	Pulse.Advance(DeltaTime, Speed);

	// Nothing moving means nothing to update.
	if (bGrew || bPulseWasActive)
	{
		UpdateRestoredShare();
		PushToMaterials();
	}
	PushRooms();
}

void UWorldMemorySubsystem::SetCityPower(bool bOn)
{
	bCityPower = bOn;
	SetScalar(TEXT("PreviewAll"), bOn ? 1.f : 0.f);
}

int32 UWorldMemorySubsystem::GetRoomAt(FVector Location) const
{
	return Rooms.At(float(Location.X), float(Location.Y), float(Location.Z));
}

float UWorldMemorySubsystem::GetMemoryAt(FVector Location) const
{
	if (bCityPower)
	{
		return 1.f;
	}
	const float X = float(Location.X), Y = float(Location.Y), Z = float(Location.Z);
	const float Softness = GetDefault<URekindleSettings>()->EdgeSoftness;
	const int32 Room = Rooms.At(X, Y, Z);
	return Room >= 0 ? Rooms.Rooms[Room].Sample(X, Y, Z, Softness) : Field.Sample(X, Y, Z, Softness);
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
	// The street is worth four fifths of the block, the rooms one fifth.
	const float Street = Sum / float(SamplePoints.Num());
	const float NewShare = Rooms.Num > 0 ? 0.8f * Street + 0.2f * Rooms.ShareAwake() : Street;
	const float Gained = NewShare - RestoredShare;
	RestoredShare = NewShare;
	if (Gained > 0.f)
	{
		OnBlockRestored.Broadcast(RestoredShare, Gained);
	}
}

UMaterialParameterCollectionInstance* UWorldMemorySubsystem::GetMaterialInstance() const
{
	UWorld* World = GetWorld();
	return (World && Collection) ? World->GetParameterCollectionInstance(Collection) : nullptr;
}

void UWorldMemorySubsystem::SetScalar(FName Name, float Value) const
{
	if (UMaterialParameterCollectionInstance* Instance = GetMaterialInstance())
	{
		Instance->SetScalarParameterValue(Name, Value);
	}
}

void UWorldMemorySubsystem::SetVector(FName Name, const FLinearColor& Value) const
{
	if (UMaterialParameterCollectionInstance* Instance = GetMaterialInstance())
	{
		Instance->SetVectorParameterValue(Name, Value);
	}
}

void UWorldMemorySubsystem::PushRooms()
{
	const APlayerController* PC = GetWorld()->GetFirstPlayerController();
	UMaterialParameterCollectionInstance* Instance = GetMaterialInstance();
	if (!PC || !PC->PlayerCameraManager || !Instance)
	{
		return;
	}
	const FVector Eye = PC->PlayerCameraManager->GetCameraLocation();
	Rooms.Nearest(float(Eye.X), float(Eye.Y), float(Eye.Z), ShownRooms);

	static const FName MinNames[] = { TEXT("RoomMin0"), TEXT("RoomMin1"), TEXT("RoomMin2"), TEXT("RoomMin3") };
	static const FName MaxNames[] = { TEXT("RoomMax0"), TEXT("RoomMax1"), TEXT("RoomMax2"), TEXT("RoomMax3") };
	static const FName WaveNames[] = { TEXT("RoomWave0"), TEXT("RoomWave1"), TEXT("RoomWave2"), TEXT("RoomWave3") };
	static_assert(UE_ARRAY_COUNT(MinNames) == WorldMemory::RoomSlots, "The shader has one set of parameters per slot");
	for (int32 S = 0; S < WorldMemory::RoomSlots; ++S)
	{
		if (ShownRooms[S] < 0)
		{
			Instance->SetVectorParameterValue(MinNames[S], FLinearColor(0.f, 0.f, 0.f, 0.f));
			continue;
		}
		const WorldMemory::FRoom& R = Rooms.Rooms[ShownRooms[S]];
		// 25 cm bigger than the air in the room, so its own walls belong to it.
		Instance->SetVectorParameterValue(MinNames[S], FLinearColor(R.Min[0] - 25.f, R.Min[1] - 25.f, R.Min[2] - 25.f, 1.f));
		Instance->SetVectorParameterValue(MaxNames[S], FLinearColor(R.Max[0] + 25.f, R.Max[1] + 25.f, R.Max[2] + 25.f, 1.f));
		Instance->SetVectorParameterValue(WaveNames[S], FLinearColor(R.From[0], R.From[1], R.From[2], R.bAwake ? R.Radius : 0.f));
	}
}

void UWorldMemorySubsystem::PushToMaterials() const
{
	UMaterialParameterCollectionInstance* Instance = GetMaterialInstance();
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
