#include "Player/RekindleCharacter.h"
#include "World/WorldMemorySubsystem.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/LocalPlayer.h"
#include "Engine/StaticMesh.h"
#include "Engine/World.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/SpringArmComponent.h"
#include "InputAction.h"
#include "InputActionValue.h"
#include "InputCoreTypes.h"
#include "InputMappingContext.h"
#include "InputModifiers.h"
#include "UObject/ConstructorHelpers.h"

ARekindleCharacter::ARekindleCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(38.f, 92.f);

	bUseControllerRotationYaw = false;
	UCharacterMovementComponent* Move = GetCharacterMovement();
	Move->bOrientRotationToMovement = true;
	Move->RotationRate = FRotator(0.0, 540.0, 0.0);
	Move->MaxWalkSpeed = 520.f;
	Move->MaxAcceleration = 2200.f;
	Move->BrakingDecelerationWalking = 1800.f;
	Move->JumpZVelocity = 620.f;
	Move->AirControl = 0.35f;
	Move->GravityScale = 1.4f;

	CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
	CameraBoom->SetupAttachment(RootComponent);
	CameraBoom->TargetArmLength = 380.f;
	CameraBoom->SocketOffset = FVector(0.0, 55.0, 60.0);
	CameraBoom->bUsePawnControlRotation = true;
	CameraBoom->bEnableCameraLag = true;
	CameraBoom->CameraLagSpeed = 12.f;

	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
	Camera->SetFieldOfView(BaseFov);

	StandInBody = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("StandInBody"));
	StandInBody->SetupAttachment(RootComponent);
	StandInBody->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	StandInBody->SetRelativeScale3D(FVector(0.55, 0.4, 1.8));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cylinder(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
	if (Cylinder.Succeeded())
	{
		StandInBody->SetStaticMesh(Cylinder.Object);
	}
}

void ARekindleCharacter::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	SurgeEnergy = FMath::Min(MaxSurgeEnergy, SurgeEnergy + SurgeRegenPerSecond * DeltaTime);
	FovKick = FMath::FInterpTo(FovKick, 0.f, DeltaTime, 3.5f);
	Camera->SetFieldOfView(BaseFov + FovKick);
}

bool ARekindleCharacter::TrySurge()
{
	UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	if (!Memory || SurgeEnergy < SurgeCost)
	{
		return false;
	}
	SurgeEnergy -= SurgeCost;
	FovKick = SurgeFovKick;
	Memory->TriggerSurge(GetActorLocation());
	return true;
}

void ARekindleCharacter::BuildInput()
{
	if (InputMap)
	{
		return;
	}
	InputMap = NewObject<UInputMappingContext>(this);
	MoveAction = NewObject<UInputAction>(this);
	MoveAction->ValueType = EInputActionValueType::Axis2D;
	LookAction = NewObject<UInputAction>(this);
	LookAction->ValueType = EInputActionValueType::Axis2D;
	JumpAction = NewObject<UInputAction>(this);
	SurgeAction = NewObject<UInputAction>(this);

	// Keys give X = 1. Swizzle turns that into Y (forward); Negate flips it.
	const auto MapKey = [this](UInputAction* Action, const FKey& Key, bool bSwizzle, bool bNegate)
	{
		FEnhancedActionKeyMapping& Mapping = InputMap->MapKey(Action, Key);
		if (bNegate)
		{
			Mapping.Modifiers.Add(NewObject<UInputModifierNegate>(InputMap));
		}
		if (bSwizzle)
		{
			Mapping.Modifiers.Add(NewObject<UInputModifierSwizzleAxis>(InputMap));
		}
	};
	MapKey(MoveAction, EKeys::W, true, false);
	MapKey(MoveAction, EKeys::S, true, true);
	MapKey(MoveAction, EKeys::D, false, false);
	MapKey(MoveAction, EKeys::A, false, true);
	InputMap->MapKey(MoveAction, EKeys::Gamepad_Left2D).Modifiers.Add(NewObject<UInputModifierDeadZone>(InputMap));

	// Mouse up should look up, and the pitch input is upside down, so only Y is flipped.
	UInputModifierNegate* FlipY = NewObject<UInputModifierNegate>(InputMap);
	FlipY->bX = false;
	FlipY->bZ = false;
	InputMap->MapKey(LookAction, EKeys::Mouse2D).Modifiers.Add(FlipY);

	UInputModifierNegate* FlipStickY = NewObject<UInputModifierNegate>(InputMap);
	FlipStickY->bX = false;
	FlipStickY->bZ = false;
	FEnhancedActionKeyMapping& Stick = InputMap->MapKey(LookAction, EKeys::Gamepad_Right2D);
	Stick.Modifiers.Add(NewObject<UInputModifierDeadZone>(InputMap));
	Stick.Modifiers.Add(FlipStickY);
	// The mouse reports distance moved, a stick reports a held position, so the stick needs a
	// speed and the frame time. About 180 degrees a second sideways, 110 up and down.
	UInputModifierScalar* StickSpeed = NewObject<UInputModifierScalar>(InputMap);
	StickSpeed->Scalar = FVector(72.0, 44.0, 1.0);
	Stick.Modifiers.Add(StickSpeed);
	Stick.Modifiers.Add(NewObject<UInputModifierScaleByDeltaTime>(InputMap));

	InputMap->MapKey(JumpAction, EKeys::SpaceBar);
	InputMap->MapKey(JumpAction, EKeys::Gamepad_FaceButton_Bottom);
	InputMap->MapKey(SurgeAction, EKeys::F);
	InputMap->MapKey(SurgeAction, EKeys::Gamepad_RightShoulder);
}

void ARekindleCharacter::PawnClientRestart()
{
	BuildInput();
	Super::PawnClientRestart(); // Calls SetupPlayerInputComponent, which needs the actions.

	if (const APlayerController* PC = Cast<APlayerController>(GetController()))
	{
		if (UEnhancedInputLocalPlayerSubsystem* Input = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
		{
			Input->ClearAllMappings();
			Input->AddMappingContext(InputMap, 0);
		}
	}
}

void ARekindleCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
	BuildInput();
	if (UEnhancedInputComponent* Input = Cast<UEnhancedInputComponent>(PlayerInputComponent))
	{
		Input->BindAction(MoveAction, ETriggerEvent::Triggered, this, &ARekindleCharacter::OnMove);
		Input->BindAction(LookAction, ETriggerEvent::Triggered, this, &ARekindleCharacter::OnLook);
		Input->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
		Input->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
		Input->BindAction(SurgeAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnSurge);
	}
}

void ARekindleCharacter::OnMove(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	const FRotator Yaw(0.0, GetControlRotation().Yaw, 0.0);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X), float(Axis.Y));
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::Y), float(Axis.X));
}

void ARekindleCharacter::OnLook(const FInputActionValue& Value)
{
	const FVector2D Axis = Value.Get<FVector2D>();
	AddControllerYawInput(float(Axis.X));
	AddControllerPitchInput(float(Axis.Y));
}

void ARekindleCharacter::OnSurge()
{
	TrySurge();
}
