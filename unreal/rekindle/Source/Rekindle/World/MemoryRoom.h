#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Core/WorldMemoryMath.h"
#include "MemoryRoom.generated.h"

class UBoxComponent;

/** One enterable room. It remembers by itself, and leaks only part of a surge into the street. */
UCLASS()
class REKINDLE_API AMemoryRoom : public AActor
{
	GENERATED_BODY()

public:
	AMemoryRoom();
	void Describe(WorldMemory::FRoom& Out) const;

	/** The air inside the room, wall to wall. Keep it unrotated. */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "World Memory")
	TObjectPtr<UBoxComponent> Bounds;

	/** 1 = as loud as the street. About 0.7 with windows, 0.3 in a stairwell. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "World Memory", meta = (ClampMin = "0.1", ClampMax = "1"))
	float StreetLeak = 0.7f;
};
