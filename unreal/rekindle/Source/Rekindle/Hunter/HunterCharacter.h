#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "Core/CombatRules.h"
#include "Core/StoryRules.h"
#include "HunterCharacter.generated.h"

class UStaticMeshComponent;

/** Ansel Crane in play. All decisions come from Story::FHunterBrain; this class walks, looks and grabs. */
UCLASS()
class REKINDLE_API AHunterCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AHunterCharacter();
	virtual void BeginPlay() override;
	virtual void Tick(float DeltaTime) override;

	/** The story lets him in or sends him away. When he starts, he stands at Location. */
	void SetHunt(bool bOn, const FVector& Location, bool bChaseNow);

	/** Hidden and frozen while a cutscene uses its own Crane. */
	void SetPaused(bool bInPaused);

	bool IsActive() const { return !bPaused && Brain.State != Story::EHunter::Away; }
	bool SeesPlayer() const { return bSees; }
	Story::EHunter GetState() const { return Brain.State; }

	/** One of your blows, or a surge at close range. Returns true when it puts him down for a few seconds. */
	bool ReceiveHit(float Power, bool bHeavy, const FVector& From);

	const Combat::FCrane& GetFight() const { return Fight; }
	bool IsDown() const { return Fight.IsDown(); }

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Hunter")
	float SearchSpeed = 330.f;

	/** Slower than your sprint, faster than your walk. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Hunter")
	float ChaseSpeed = 860.f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Hunter")
	float SightRange = 2800.f;

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Hunter", meta = (ClampMin = "10", ClampMax = "180"))
	float SightHalfAngle = 62.f;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Hunter")
	TObjectPtr<UStaticMeshComponent> StandInBody;

private:
	UFUNCTION()
	void HandleSurge(FVector Origin, float Radius);

	bool CheckSight(const APawn& Player) const;
	void MoveToward(const FVector& Where, float Speed);
	void Say(const TCHAR* Kind);
	void Strike(class ARekindleCharacter& Player);
	void TickBody(float DeltaTime);

	Story::FHunterBrain Brain;
	Combat::FCrane Fight;
	float HitLean = 0.f;
	Story::EHunter LastState = Story::EHunter::Away;
	FVector Goal = FVector::ZeroVector;
	FVector LastSeen = FVector::ZeroVector;
	bool bNewSurge = false;
	bool bSees = false;
	bool bPaused = true;
	float NextMove = 0.f;
	float NextSearch = 0.f;
};
