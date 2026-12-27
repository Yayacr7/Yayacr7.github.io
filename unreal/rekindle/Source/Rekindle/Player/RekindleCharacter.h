#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "RekindleCharacter.generated.h"

class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class USpringArmComponent;
class UStaticMeshComponent;
struct FInputActionValue;

/** Phase 1 hero: walk, look, jump, surge. Sprint, boosted leap and air dash arrive in Phase 2. */
UCLASS()
class REKINDLE_API ARekindleCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	ARekindleCharacter();
	virtual void Tick(float DeltaTime) override;
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
	virtual void PawnClientRestart() override;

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

	/** Stand-in body. Hide it once the Blender hero is on the Mesh component (Phase 4). */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Body")
	TObjectPtr<UStaticMeshComponent> StandInBody;

private:
	void BuildInput();
	void OnMove(const FInputActionValue& Value);
	void OnLook(const FInputActionValue& Value);
	void OnSurge();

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

	float SurgeEnergy = 100.f;
	float FovKick = 0.f;
	float BaseFov = 78.f;
};
