#include "Player/RekindleCharacter.h"
#include "Hunter/HideSpot.h"
#include "Hunter/HunterCharacter.h"
#include "Story/StorySubsystem.h"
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
#include "Kismet/GameplayStatics.h"
#include "UObject/ConstructorHelpers.h"

ARekindleCharacter::ARekindleCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(38.f, 92.f);

	bUseControllerRotationYaw = false;
	UCharacterMovementComponent* Move = GetCharacterMovement();
	Move->bOrientRotationToMovement = true;
	Move->RotationRate = FRotator(0.0, 540.0, 0.0);
	Move->MaxWalkSpeed = Tune.WalkSpeed;
	Move->MaxWalkSpeedCrouched = Tune.CrouchSpeed;
	Move->SetCrouchedHalfHeight(58.f);
	Move->GetNavAgentPropertiesRef().bCanCrouch = true;
	Move->MaxAcceleration = 2200.f;
	Move->BrakingDecelerationWalking = 1800.f;
	Move->JumpZVelocity = Tune.JumpSpeed;
	Move->AirControl = 0.55f;
	Move->GravityScale = Tune.Gravity / 980.f;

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
	if (GetMesh()->GetSkeletalMeshAsset())
	{
		StandInBody->SetVisibility(false);
	}
	else if (!bBodyFound)
	{
		bBodyFound = true;
		if (UStaticMesh* Body = UStorySubsystem::FindStandIn(TEXT("MICAH"), TEXT("stand")))
		{
			StandInBody->SetStaticMesh(Body);
			StandInBody->SetRelativeScale3D(FVector::OneVector);
			bStandInFeet = true;
		}
	}
	if (bStandInFeet)
	{
		// The capsule shrinks when he crouches; the feet stay on the floor.
		StandInBody->SetRelativeLocation(FVector(0.0, 0.0, -GetCapsuleComponent()->GetUnscaledCapsuleHalfHeight()));
		StandInBody->SetRelativeScale3D(FVector(1.0, 1.0, IsCrouched() ? 0.68 : 1.0));
	}
	if (bInScene)
	{
		return;
	}

	SurgeEnergy = FMath::Min(MaxSurgeEnergy, SurgeEnergy + SurgeRegenPerSecond * DeltaTime);
	BoostLeft = FMath::Max(0.f, BoostLeft - DeltaTime);
	WallRest = FMath::Max(0.f, WallRest - DeltaTime);
	if (ChargeHeld >= 0.f)
	{
		ChargeHeld += DeltaTime;
	}

	TickFight(DeltaTime);

	UCharacterMovementComponent* Move = GetCharacterMovement();
	const float Boost = BoostLeft > 0.f ? Tune.BoostScale : 1.f;
	Move->MaxWalkSpeed = (bSprint ? Tune.SprintSpeed : Tune.WalkSpeed) * Boost;

	if (DashLeft > 0.f)
	{
		DashLeft -= DeltaTime;
		Move->Velocity = DashWay * Tune.DashSpeed;
		if (DashLeft <= 0.f)
		{
			// Keep running speed out of a dash, not the whole dash.
			Move->Velocity = DashWay * Tune.SprintSpeed * 1.15f * Boost;
			Move->GravityScale = Tune.Gravity / 980.f;
		}
	}
	else
	{
		TickWalls(DeltaTime);
	}
	TickCamera(DeltaTime);
}

// ------------------------------------------------------------------ walls
bool ARekindleCharacter::FindWall(const FVector& Way, float Reach, float Height, FHitResult& Out) const
{
	FCollisionQueryParams Params(FName(TEXT("Walls")), false, this);
	const FVector From = GetActorLocation() + FVector(0.0, 0.0, Height);
	return GetWorld()->SweepSingleByChannel(Out, From, From + Way * Reach, FQuat::Identity, ECC_Visibility, FCollisionShape::MakeSphere(12.f), Params)
		&& FMath::Abs(Out.ImpactNormal.Z) < 0.25;
}

void ARekindleCharacter::LeaveWall()
{
	if (Wall != EWall::None)
	{
		Wall = EWall::None;
		WallRest = 0.25f;
		GetCharacterMovement()->GravityScale = Tune.Gravity / 980.f;
		GetCharacterMovement()->bOrientRotationToMovement = true;
	}
}

void ARekindleCharacter::TickWalls(float DeltaTime)
{
	UCharacterMovementComponent* Move = GetCharacterMovement();
	if (!Move->IsFalling())
	{
		LeaveWall();
		return;
	}
	const FVector Push = GetLastMovementInputVector().GetSafeNormal2D();
	FHitResult Hit;

	if (Wall == EWall::None)
	{
		if (WallRest > 0.f || Push.IsNearlyZero())
		{
			return;
		}
		if (ClimbLeft > 0.f && FindWall(Push, 75.f, 0.f, Hit) && FVector::DotProduct(Push, Hit.ImpactNormal) < -0.75)
		{
			Wall = EWall::Climb;
			WallTime = Tune.WallClimbTime - ClimbLeft;
			WallNormal = Hit.ImpactNormal.GetSafeNormal2D();
		}
		else if (Move->Velocity.Size2D() > Tune.WallRunMinSpeed)
		{
			const FVector Along = Move->Velocity.GetSafeNormal2D();
			const FVector Side = FVector::CrossProduct(FVector::UpVector, Along);
			if (FindWall(Side, 90.f, 0.f, Hit) || FindWall(-Side, 90.f, 0.f, Hit))
			{
				Wall = EWall::Run;
				WallTime = 0.f;
				WallNormal = Hit.ImpactNormal.GetSafeNormal2D();
				WallWay = FVector::CrossProduct(FVector::UpVector, WallNormal);
				if (FVector::DotProduct(WallWay, Along) < 0.0)
				{
					WallWay = -WallWay;
				}
			}
		}
		if (Wall == EWall::None)
		{
			return;
		}
		Move->GravityScale = 0.f;
		Move->bOrientRotationToMovement = false;
	}

	WallTime += DeltaTime;
	if (Wall == EWall::Climb)
	{
		ClimbLeft -= DeltaTime;
		const bool bLetGo = FVector::DotProduct(Push, WallNormal) > -0.2;
		if (bLetGo || ClimbLeft <= 0.f)
		{
			LeaveWall();
			return;
		}
		SetActorRotation((-WallNormal).Rotation());
		// Nothing in front of his head: that is the top, so he goes over it.
		if (!FindWall(-WallNormal, 90.f, 78.f, Hit))
		{
			LeaveWall();
			ClimbLeft = 0.f;
			Move->Velocity = -WallNormal * Tune.MantleForward + FVector(0.0, 0.0, Tune.MantleUp);
			return;
		}
		Move->Velocity = -WallNormal * 60.0 + FVector(0.0, 0.0, Traversal::ClimbSpeedAt(Tune, WallTime));
		return;
	}
	if (WallTime > Tune.WallRunTime || Push.IsNearlyZero() || !FindWall(-WallNormal, 110.f, 0.f, Hit))
	{
		LeaveWall();
		return;
	}
	SetActorRotation(WallWay.Rotation());
	const float Boost = BoostLeft > 0.f ? Tune.BoostScale : 1.f;
	const double Rise = 170.0 * (1.0 - 1.6 * WallTime / Tune.WallRunTime);
	Move->Velocity = WallWay * Tune.WallRunSpeed * Boost - WallNormal * 80.0 + FVector(0.0, 0.0, Rise);
}

// ------------------------------------------------------------------ fight
void ARekindleCharacter::SetSlow(float Seconds)
{
	SlowLeft = Seconds;
	UGameplayStatics::SetGlobalTimeDilation(this, Seconds > 0.f ? Fight.T.SlowScale : 1.f);
}

void ARekindleCharacter::OnAttack()
{
	if (bInScene || Wall != EWall::None || IsCrouched() || !Fight.Attack())
	{
		return;
	}
	// A small step into the blow, turned toward Crane when he is anywhere near.
	FVector Way = GetLastMovementInputVector().GetSafeNormal2D();
	double Step = 260.0;
	const UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>();
	const AHunterCharacter* Crane = StoryNow ? StoryNow->GetHunter() : nullptr;
	if (Crane && Crane->IsActive())
	{
		const FVector To = Crane->GetActorLocation() - GetActorLocation();
		if (To.Size() < Fight.T.Lunge)
		{
			Way = To.GetSafeNormal2D();
			Step = FMath::Clamp((To.Size2D() - 120.0) / Fight.T.HitAt[Fight.Step], 0.0, 1500.0);
		}
	}
	if (Way.IsNearlyZero())
	{
		Way = GetActorForwardVector();
	}
	SetActorRotation(FRotator(0.0, Way.Rotation().Yaw, 0.0));
	if (!GetCharacterMovement()->IsFalling())
	{
		LaunchCharacter(Way * Step, true, false);
	}
}

void ARekindleCharacter::ReceiveBlow(float Power, const FVector& From)
{
	if (bInScene)
	{
		return;
	}
	UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>();
	const auto Sound = [&](const TCHAR* Name) { if (StoryNow) { StoryNow->PlaySfx(Name, GetActorLocation()); } };
	switch (Fight.Receive(Power))
	{
	case Combat::EBlow::Perfect:
		SurgeEnergy = FMath::Min(MaxSurgeEnergy, SurgeEnergy + Fight.T.PerfectEnergy);
		SetSlow(Fight.T.SlowTime);
		FovKick = FMath::Max(FovKick, 8.f);
		Sound(TEXT("fight_perfect"));
		break;
	case Combat::EBlow::Dodged: Sound(TEXT("fight_miss")); break;
	case Combat::EBlow::Hit:
	case Combat::EBlow::Broken:
		LaunchCharacter((GetActorLocation() - From).GetSafeNormal2D() * 620.0 + FVector(0.0, 0.0, 120.0), true, true);
		BodyLean = 22.f;
		LandKick = 30.f;
		Sound(TEXT("fight_hurt"));
		break;
	case Combat::EBlow::Missed: break;
	}
}

void ARekindleCharacter::TickFight(float DeltaTime)
{
	if (SlowLeft > 0.f)
	{
		SlowLeft -= DeltaTime / Fight.T.SlowScale; // counts real seconds, not slowed ones
		if (SlowLeft <= 0.f)
		{
			SetSlow(0.f);
		}
	}
	const int32 Blow = Fight.Advance(DeltaTime);
	if (Blow > 0)
	{
		UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>();
		AHunterCharacter* Crane = StoryNow ? StoryNow->GetHunterToFight() : nullptr;
		const FVector To = Crane ? Crane->GetActorLocation() - GetActorLocation() : FVector::ZeroVector;
		if (Crane && Crane->IsActive() && To.Size() < Fight.T.Reach && FVector::DotProduct(To.GetSafeNormal2D(), GetActorForwardVector()) > 0.2)
		{
			const bool bDown = Crane->ReceiveHit(Fight.T.HitPower[Blow - 1], Blow == 3, GetActorLocation());
			FovKick = FMath::Max(FovKick, bDown ? 11.f : (Blow == 3 ? 6.f : 2.5f));
			if (bDown)
			{
				SetSlow(Fight.T.SlowTime);
			}
		}
		else if (StoryNow)
		{
			StoryNow->PlaySfx(TEXT("fight_swing"), GetActorLocation());
		}
	}
	// Until there is a real body with real animation, the stand-in at least puts its weight into things.
	const float Want = Fight.Step >= 0 ? (Fight.InStep < Fight.T.HitAt[Fight.Step] ? 9.f : -(12.f + 6.f * Fight.Step)) : (Fight.IsDodging() ? -20.f : 0.f);
	BodyLean = FMath::FInterpTo(BodyLean, Want, DeltaTime, 18.f);
	StandInBody->SetRelativeRotation(FRotator(BodyLean, 0.0, 0.0));
}

// ------------------------------------------------------------------ camera
void ARekindleCharacter::TickCamera(float DeltaTime)
{
	const float Speed = float(GetVelocity().Size());
	FovKick = FMath::FInterpTo(FovKick, 0.f, DeltaTime, 3.5f);
	LandKick = FMath::FInterpTo(LandKick, 0.f, DeltaTime, 7.f);
	Camera->SetFieldOfView(FMath::FInterpTo(Camera->FieldOfView, Traversal::CameraFov(BaseFov, Speed, FovKick), DeltaTime, 7.f));
	CameraBoom->TargetArmLength = FMath::FInterpTo(CameraBoom->TargetArmLength, Traversal::CameraArm(380.f, Speed), DeltaTime, 4.f);
	CameraBoom->TargetOffset.Z = -LandKick;
	// Leans away from the wall you run on.
	float Roll = 0.f;
	if (Wall == EWall::Run && Controller)
	{
		const FVector Right = FRotationMatrix(GetControlRotation()).GetUnitAxis(EAxis::Y);
		Roll = FVector::DotProduct(Right, WallNormal) > 0.0 ? 7.f : -7.f;
	}
	const FRotator Now = Camera->GetRelativeRotation();
	Camera->SetRelativeRotation(FRotator(Now.Pitch, Now.Yaw, FMath::FInterpTo(float(Now.Roll), Roll, DeltaTime, 6.f)));
}

void ARekindleCharacter::Landed(const FHitResult& Hit)
{
	Super::Landed(Hit);
	const float Fall = float(-GetCharacterMovement()->Velocity.Z);
	LandKick = 38.f * FMath::Clamp(Fall / Tune.HeavyLandingSpeed, 0.f, 1.f);
	bCanDash = true;
	ClimbLeft = Tune.WallClimbTime;
	if (Fall > Tune.HeavyLandingSpeed)
	{
		if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
		{
			StoryNow->PlaySfx(TEXT("land_heavy"), GetActorLocation());
		}
	}
}

// ------------------------------------------------------------------ story
void ARekindleCharacter::SetInScene(bool bIn)
{
	bInScene = bIn;
	if (SlowLeft > 0.f)
	{
		SetSlow(0.f);
	}
	Fight.Refill();
	ChargeHeld = -1.f;
	DashLeft = 0.f;
	LeaveWall();
	SetActorHiddenInGame(bIn);
	SetActorEnableCollision(!bIn);
	GetCharacterMovement()->StopMovementImmediately();
	GetCharacterMovement()->GravityScale = Tune.Gravity / 980.f;
	GetCharacterMovement()->SetMovementMode(bIn ? MOVE_None : MOVE_Walking);
}

void ARekindleCharacter::ResetTo(const FTransform& Where)
{
	const FRotator Facing(0.0, Where.Rotator().Yaw, 0.0);
	LeaveWall();
	Fight.Refill();
	if (SlowLeft > 0.f)
	{
		SetSlow(0.f);
	}
	DashLeft = 0.f;
	ClimbLeft = Tune.WallClimbTime;
	GetCharacterMovement()->StopMovementImmediately();
	SetActorLocationAndRotation(Where.GetLocation(), Facing, false, nullptr, ETeleportType::TeleportPhysics);
	if (Controller)
	{
		Controller->SetControlRotation(FRotator(-8.0, Facing.Yaw, 0.0));
	}
}

bool ARekindleCharacter::IsHiddenFromHunter() const
{
	return IsCrouched() && AHideSpot::IsHidingPlace(GetWorld(), GetActorLocation());
}

float ARekindleCharacter::GetCharge() const
{
	return ChargeHeld < 0.12f ? 0.f : FMath::Clamp(ChargeHeld / Tune.ChargeTime, 0.f, 1.f);
}

// ------------------------------------------------------------------ surge

bool ARekindleCharacter::TrySurge()
{
	UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	if (!Memory || bInScene || SurgeEnergy < SurgeCost)
	{
		return false;
	}
	SurgeEnergy -= SurgeCost;
	FovKick = SurgeFovKick;
	BoostLeft = Tune.BoostTime;
	bCanDash = true;
	ClimbLeft = Tune.WallClimbTime;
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
	SprintAction = NewObject<UInputAction>(this);
	DashAction = NewObject<UInputAction>(this);
	AttackAction = NewObject<UInputAction>(this);
	CrouchAction = NewObject<UInputAction>(this);
	SkipAction = NewObject<UInputAction>(this);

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
	InputMap->MapKey(SprintAction, EKeys::LeftShift);
	InputMap->MapKey(SprintAction, EKeys::Gamepad_RightTrigger);
	InputMap->MapKey(DashAction, EKeys::E);
	InputMap->MapKey(DashAction, EKeys::Gamepad_LeftShoulder);
	InputMap->MapKey(AttackAction, EKeys::LeftMouseButton);
	InputMap->MapKey(AttackAction, EKeys::Gamepad_FaceButton_Left);
	InputMap->MapKey(CrouchAction, EKeys::C);
	InputMap->MapKey(CrouchAction, EKeys::Gamepad_FaceButton_Right);
	InputMap->MapKey(SkipAction, EKeys::Tab);
	InputMap->MapKey(SkipAction, EKeys::Gamepad_FaceButton_Top);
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
		Input->BindAction(JumpAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnJumpPressed);
		Input->BindAction(JumpAction, ETriggerEvent::Completed, this, &ARekindleCharacter::OnJumpReleased);
		Input->BindAction(SprintAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnSprint);
		Input->BindAction(SprintAction, ETriggerEvent::Completed, this, &ARekindleCharacter::OnSprint);
		Input->BindAction(DashAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnDash);
		Input->BindAction(AttackAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnAttack);
		Input->BindAction(CrouchAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnCrouch);
		Input->BindAction(SkipAction, ETriggerEvent::Triggered, this, &ARekindleCharacter::OnSkip);
		Input->BindAction(SurgeAction, ETriggerEvent::Started, this, &ARekindleCharacter::OnSurge);
	}
}

void ARekindleCharacter::OnMove(const FInputActionValue& Value)
{
	if (bInScene)
	{
		return;
	}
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

void ARekindleCharacter::OnSprint(const FInputActionValue& Value)
{
	bSprint = Value.Get<bool>();
	if (bSprint && IsCrouched())
	{
		UnCrouch();
	}
}

void ARekindleCharacter::OnJumpPressed()
{
	if (bInScene)
	{
		return;
	}
	if (Wall != EWall::None)
	{
		// Off the wall, up, and mostly the way he was already going.
		const FVector Way = Wall == EWall::Run ? WallWay * Tune.WallRunSpeed * 0.8 : FVector::ZeroVector;
		const FVector Out = WallNormal * Tune.WallJumpOut;
		LeaveWall();
		LaunchCharacter(Way + Out + FVector(0.0, 0.0, Tune.WallJumpUp), true, true);
		bCanDash = true;
		return;
	}
	if (GetCharacterMovement()->IsMovingOnGround())
	{
		ChargeHeld = 0.f;
	}
}

void ARekindleCharacter::OnJumpReleased()
{
	const float Held = ChargeHeld;
	ChargeHeld = -1.f;
	if (bInScene || Held < 0.f || !GetCharacterMovement()->IsMovingOnGround())
	{
		return;
	}
	if (IsCrouched())
	{
		UnCrouch();
	}
	const float K = FMath::Clamp(Held / Tune.ChargeTime, 0.f, 1.f);
	const FVector Way = GetLastMovementInputVector().GetSafeNormal2D();
	const FVector Ground(GetVelocity().X, GetVelocity().Y, 0.0);
	ClimbLeft = Tune.WallClimbTime;
	LaunchCharacter(Ground + Way * Tune.LeapForward * K * 0.6 + FVector(0.0, 0.0, Traversal::LeapUp(Tune, Held)), true, true);
	if (K > 0.6f)
	{
		FovKick = FMath::Max(FovKick, 7.f);
		if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
		{
			StoryNow->PlaySfx(TEXT("leap"), GetActorLocation());
		}
	}
}

void ARekindleCharacter::OnDash()
{
	if (bInScene)
	{
		return;
	}
	if (!GetCharacterMovement()->IsFalling())
	{
		// The same button on the ground is the dodge.
		if (!IsCrouched() && Fight.Dodge())
		{
			const FVector Side = GetLastMovementInputVector().GetSafeNormal2D();
			LaunchCharacter((Side.IsNearlyZero() ? -GetActorForwardVector() : Side) * 1150.0, true, false);
			if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
			{
				StoryNow->PlaySfx(TEXT("dodge"), GetActorLocation());
			}
		}
		return;
	}
	if (!bCanDash)
	{
		return;
	}
	LeaveWall();
	bCanDash = false;
	const FVector Push = GetLastMovementInputVector().GetSafeNormal2D();
	DashWay = Push.IsNearlyZero() ? GetActorForwardVector() : Push;
	DashLeft = Tune.DashTime;
	GetCharacterMovement()->GravityScale = 0.f;
	FovKick = FMath::Max(FovKick, 9.f);
	if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
	{
		StoryNow->PlaySfx(TEXT("dash"), GetActorLocation());
	}
}

void ARekindleCharacter::OnCrouch()
{
	if (bInScene)
	{
		return;
	}
	if (IsCrouched())
	{
		UnCrouch();
	}
	else
	{
		Crouch();
	}
}

void ARekindleCharacter::OnSkip()
{
	if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
	{
		StoryNow->HoldSkip(GetWorld()->GetDeltaSeconds());
	}
}
