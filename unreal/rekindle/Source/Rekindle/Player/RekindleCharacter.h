#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "Core/CombatRules.h"
#include "Core/TraversalRules.h"
#include "RekindleCharacter.generated.h"

class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class USpringArmComponent;
class UStaticMeshComponent;
struct FInputActionValue;

/**
 * Micah in play. Sprint, hold-to-charge leap, wall run, wall climb, air dash, crouch to hide, and the surge.
 * All numbers are in Core/TraversalRules.h, where a test proves the rooftops can be reached with them.
 */
UCLASS()
class REKINDLE_API ARekindleCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	ARekindleCharacter();
	virtual void Tick(float DeltaTime) override;
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
	virtual void PawnClientRestart() override;
	virtual void Landed(const FHitResult& Hit) override;

	/** While a cutscene plays he is hidden and cannot be steered; the scene has its own Micah. */
	void SetInScene(bool bIn);

	/** Stands him somewhere, still, facing that way. Used after cutscenes and captures. */
	void ResetTo(const FTransform& Where);

	/** Crouched inside a hiding place. */
	bool IsHiddenFromHunter() const;

	/** One of Crane's blows. Dodging early slows the world and gives energy back. */
	void ReceiveBlow(float Power, const FVector& From);

	/** True once his guard is gone: the next time Crane reaches him, he is caught. */
	bool IsGuardBroken() const { return Fight.Guard <= 0.f; }
	float GetGuardShare() const { return Fight.Guard / Fight.T.Guard; }

	/** 0 to 1 while a leap is being charged. */
	float GetCharge() const;

	/** Spends energy and sends out a wave. Returns false when there is not enough energy. */
	UFUNCTION(BlueprintCallable, Category = "Surge")
	bool TrySurge();

	/** 0 to 1, for the meter. */
	UFUNCTION(BlueprintPure, Category = "Surge")
	float GetSurgeShare() const { return SurgeEnergy / MaxSurgeEnergy; }

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Surge", meta = (ClampMin = "1"))
	float MaxSurgeEnergy = 100.f;

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Surge", meta = (ClampMin = "0"))
	float SurgeCost = 40.f;

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Surge", meta = (ClampMin = "0"))
	float SurgeRegenPerSecond = 6.f;

	/** Extra field of view at the moment of a surge; it eases back by itself. */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Camera", meta = (ClampMin = "0", ClampMax = "40"))
	float SurgeFovKick = 14.f;

protected:
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
	TObjectPtr<USpringArmComponent> CameraBoom;

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
	TObjectPtr<UCameraComponent> Camera;

	/** Clothed stand-in from Blender. Hidden by itself once the Mesh component has a real body. */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Body")
	TObjectPtr<UStaticMeshComponent> StandInBody;

private:
	void BuildInput();
	void OnMove(const FInputActionValue& Value);
	void OnLook(const FInputActionValue& Value);
	void OnSurge();
	void OnJumpPressed();
	void OnJumpReleased();
	void OnDash();
	void OnAttack();
	void TickFight(float DeltaTime);
	void SetSlow(float Seconds);
	void OnCrouch();
	void OnSprint(const FInputActionValue& Value);
	void OnSkip();

	enum class EWall : uint8 { None, Climb, Run };
	void TickWalls(float DeltaTime);
	void LeaveWall();
	bool FindWall(const FVector& Way, float Reach, float Height, FHitResult& Out) const;
	void TickCamera(float DeltaTime);

	Traversal::FTuning Tune;
	Combat::FHero Fight;
	float SlowLeft = 0.f;
	float BodyLean = 0.f;
	EWall Wall = EWall::None;
	FVector WallNormal = FVector::ZeroVector;
	FVector WallWay = FVector::ZeroVector;
	float WallTime = 0.f;
	float WallRest = 0.f;
	float ClimbLeft = 1.5f; // refilled on landing, on a surge, and on every leap
	float ChargeHeld = -1.f;
	float DashLeft = 0.f;
	FVector DashWay = FVector::ZeroVector;
	float BoostLeft = 0.f;
	float LandKick = 0.f;
	bool bCanDash = true;
	bool bSprint = false;
	bool bInScene = false;
	bool bBodyFound = false;
	bool bStandInFeet = false;

	// Made in code, so Phase 1 needs no input assets. Set in Blueprint later for rebinding menus.
	UPROPERTY(Transient)
	TObjectPtr<UInputMappingContext> InputMap;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> MoveAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> LookAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> JumpAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> SurgeAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> SprintAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> DashAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> AttackAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> CrouchAction;

	UPROPERTY(Transient)
	TObjectPtr<UInputAction> SkipAction;

	float SurgeEnergy = 100.f;
	float FovKick = 0.f;
	float BaseFov = 78.f;
};
