#include "World/HunterAlertSubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "Core/RekindleSettings.h"
#include "Rekindle.h"
#include "Engine/World.h"

bool UHunterAlertSubsystem::DoesSupportWorldType(const EWorldType::Type WorldType) const
{
	return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
}

TStatId UHunterAlertSubsystem::GetStatId() const
{
	RETURN_QUICK_DECLARE_CYCLE_STAT(UHunterAlertSubsystem, STATGROUP_Tickables);
}

void UHunterAlertSubsystem::Initialize(FSubsystemCollectionBase& SubsystemCollection)
{
	Super::Initialize(SubsystemCollection);
	if (UWorldMemorySubsystem* Memory = SubsystemCollection.InitializeDependency<UWorldMemorySubsystem>())
	{
		Memory->OnSurgeStarted.AddDynamic(this, &UHunterAlertSubsystem::HandleSurge);
		Memory->OnBlockRestored.AddDynamic(this, &UHunterAlertSubsystem::HandleRestored);
	}
}

void UHunterAlertSubsystem::HandleSurge(FVector Origin, float /*Radius*/)
{
	LastSurgeOrigin = Origin;
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	Alert.OnSurge(GetDefault<URekindleSettings>()->AlertPerSurge, Memory ? Memory->GetLastLoudness() : 1.f);
}

void UHunterAlertSubsystem::HandleRestored(float RestoredShare, float NewlyRestored)
{
	KnownRestoredShare = RestoredShare;
	Alert.OnRestored(NewlyRestored, GetDefault<URekindleSettings>()->AlertForWholeBlock);
}

void UHunterAlertSubsystem::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);

	const URekindleSettings* Settings = GetDefault<URekindleSettings>();
	Alert.Cool(DeltaTime, Settings->CoolDelay, Settings->CoolPerSecond, KnownRestoredShare, Settings->AlertFloorWhenRestored);

	const EHunterAlertStage NewStage = static_cast<EHunterAlertStage>(Alert.Stage());
	if (NewStage != Stage)
	{
		Stage = NewStage;
		UE_LOG(LogRekindle, Log, TEXT("Hunter alert stage %d, level %.0f"), int32(Stage), Alert.Level);
		OnStageChanged.Broadcast(Stage, LastSurgeOrigin);
	}
}
