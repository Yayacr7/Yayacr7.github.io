#pragma once

#include "CoreMinimal.h"
#include "Engine/DeveloperSettings.h"
#include "GameFramework/Actor.h"
#include "RekindleSettings.generated.h"

class UMaterialParameterCollection;


/** Every tuning number for World Memory and the alert. Project Settings > Game > Rekindle. */
UCLASS(Config = Game, DefaultConfig, meta = (DisplayName = "Rekindle"))
class REKINDLE_API URekindleSettings : public UDeveloperSettings
{
	GENERATED_BODY()

public:
	virtual FName GetCategoryName() const override { return FName(TEXT("Game")); }

	UPROPERTY(Config, EditAnywhere, Category = "World Memory", meta = (AllowedClasses = "/Script/Engine.MaterialParameterCollection"))
	FSoftObjectPath MemoryCollection = FSoftObjectPath(TEXT("/Game/Materials/MPC_WorldMemory.MPC_WorldMemory"));

	/** How far one surge reaches (cm). */
	UPROPERTY(Config, EditAnywhere, Category = "World Memory", meta = (ClampMin = "100"))
	float SurgeRadius = 1500.f;

	/** How fast the wave travels (cm per second). */
	UPROPERTY(Config, EditAnywhere, Category = "World Memory", meta = (ClampMin = "100"))
	float SurgeSpeed = 1800.f;

	/** Width of the border between dark and remembered (cm). */
	UPROPERTY(Config, EditAnywhere, Category = "World Memory", meta = (ClampMin = "1"))
	float EdgeSoftness = 300.f;

	/** Alert added by every surge, even one that restores nothing. */
	UPROPERTY(Config, EditAnywhere, Category = "Hunter Alert", meta = (ClampMin = "0", ClampMax = "100"))
	float AlertPerSurge = 8.f;

	/** Alert added in total by restoring the whole block. */
	UPROPERTY(Config, EditAnywhere, Category = "Hunter Alert", meta = (ClampMin = "0"))
	float AlertForWholeBlock = 70.f;

	/** Quiet seconds before the alert starts to cool. */
	UPROPERTY(Config, EditAnywhere, Category = "Hunter Alert", meta = (ClampMin = "0"))
	float CoolDelay = 4.f;

	UPROPERTY(Config, EditAnywhere, Category = "Hunter Alert", meta = (ClampMin = "0"))
	float CoolPerSecond = 3.f;

	/** The alert cannot cool below this once the block is fully restored. */
	UPROPERTY(Config, EditAnywhere, Category = "Hunter Alert", meta = (ClampMin = "0", ClampMax = "100"))
	float AlertFloorWhenRestored = 40.f;

	/** Real people. Key = MICAH, POSY, NADIA, CRANE, THEO, HAMID. Value = a MetaHuman (or any) Blueprint.
	 *  Until one is set, that person is a clothed stand-in from Blender. */
	UPROPERTY(Config, EditAnywhere, Category = "Cast")
	TMap<FName, TSoftClassPtr<AActor>> CastBlueprints;

	/** Optional Niagara burst for a surge. See README: "Surge burst in Niagara". */
	UPROPERTY(Config, EditAnywhere, Category = "World Memory", meta = (AllowedClasses = "/Script/Niagara.NiagaraSystem"))
	FSoftObjectPath SurgeBurst = FSoftObjectPath(TEXT("/Game/FX/NS_SurgeBurst.NS_SurgeBurst"));
};
