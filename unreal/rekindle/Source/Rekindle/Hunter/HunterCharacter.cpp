#include "Hunter/HunterCharacter.h"
#include "Player/RekindleCharacter.h"
#include "Story/StorySubsystem.h"
#include "World/HunterAlertSubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "AIController.h"
#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/World.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "Kismet/GameplayStatics.h"
#include "NavigationSystem.h"

AHunterCharacter::AHunterCharacter()
{
	PrimaryActorTick.bCanEverTick = true;
	GetCapsuleComponent()->InitCapsuleSize(40.f, 94.f);
	AIControllerClass = AAIController::StaticClass();
	AutoPossessAI = EAutoPossessAI::PlacedInWorldOrSpawned;
	bUseControllerRotationYaw = false;
	GetCharacterMovement()->bOrientRotationToMovement = true;
	GetCharacterMovement()->RotationRate = FRotator(0.0, 420.0, 0.0);
	GetCharacterMovement()->GravityScale = 1.4f;

	StandInBody = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("StandInBody"));
	StandInBody->SetupAttachment(RootComponent);
	StandInBody->SetRelativeLocation(FVector(0.0, 0.0, -94.0));
	StandInBody->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}

void AHunterCharacter::BeginPlay()
{
	Super::BeginPlay();
	if (UStaticMesh* Body = UStorySubsystem::FindStandIn(TEXT("CRANE"), TEXT("stand")))
	{
		StandInBody->SetStaticMesh(Body);
	}
	if (UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>())
	{
		Memory->OnSurgeStarted.AddDynamic(this, &AHunterCharacter::HandleSurge);
	}
	SetPaused(true);
}

void AHunterCharacter::HandleSurge(FVector Origin, float /*Radius*/)
{
	bNewSurge = true;
	if (!bSees)
	{
		Goal = Origin;
	}
}

void AHunterCharacter::SetHunt(bool bOn, const FVector& Location, bool bChaseNow)
{
	Brain = Story::FHunterBrain();
	Brain.bAllowed = bOn;
	if (bOn)
	{
		SetActorLocation(Location, false, nullptr, ETeleportType::TeleportPhysics);
		Goal = LastSeen = Location;
		Brain.Go(bChaseNow ? Story::EHunter::Chase : Story::EHunter::Search);
		Brain.Suspicion = bChaseNow ? 1.f : 0.f;
	}
	LastState = Brain.State;
}

void AHunterCharacter::SetPaused(bool bInPaused)
{
	bPaused = bInPaused;
	const bool bShow = !bPaused && Brain.State != Story::EHunter::Away;
	SetActorHiddenInGame(!bShow);
	SetActorEnableCollision(bShow);
	GetCharacterMovement()->SetMovementMode(bShow ? MOVE_Walking : MOVE_None);
}

bool AHunterCharacter::CheckSight(const APawn& Player) const
{
	const FVector Eye = GetActorLocation() + FVector(0.0, 0.0, 70.0);
	const FVector To = Player.GetActorLocation() + FVector(0.0, 0.0, 40.0) - Eye;
	const double Distance = To.Size();
	if (Distance > SightRange)
	{
		return false;
	}
	const double Facing = FVector::DotProduct(GetActorForwardVector().GetSafeNormal2D(), To.GetSafeNormal2D());
	if (Distance > 250.0 && Facing < FMath::Cos(FMath::DegreesToRadians(SightHalfAngle)))
	{
		return false;
	}
	FCollisionQueryParams Params(FName(TEXT("HunterSight")), true, this);
	Params.AddIgnoredActor(&Player);
	FHitResult Hit;
	return !GetWorld()->LineTraceSingleByChannel(Hit, Eye, Eye + To, ECC_Visibility, Params);
}

void AHunterCharacter::MoveToward(const FVector& Where, float Speed)
{
	GetCharacterMovement()->MaxWalkSpeed = Speed;
	const float Now = GetWorld()->GetTimeSeconds();
	AAIController* AI = Cast<AAIController>(GetController());
	if (AI && Now >= NextMove)
	{
		NextMove = Now + 0.35f;
		const EPathFollowingRequestResult::Type Result = AI->MoveToLocation(Where, 60.f, true, true, true);
		if (Result == EPathFollowingRequestResult::Failed)
		{
			// No path (a roof, or navigation not built): walk straight at it instead of standing still.
			AddMovementInput((Where - GetActorLocation()).GetSafeNormal2D(), 1.f);
			NextMove = 0.f;
		}
	}
}

void AHunterCharacter::Say(const TCHAR* Kind)
{
	if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
	{
		StoryNow->Bark(Kind, TEXT("CRANE"), GetActorLocation(), 3500.f);
	}
}

void AHunterCharacter::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	ARekindleCharacter* Player = Cast<ARekindleCharacter>(UGameplayStatics::GetPlayerPawn(this, 0));
	const UHunterAlertSubsystem* Alert = GetWorld()->GetSubsystem<UHunterAlertSubsystem>();
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	if (bPaused || !Player || !Alert || !Memory)
	{
		bNewSurge = false;
		return;
	}

	bSees = Brain.State != Story::EHunter::Away && CheckSight(*Player);
	Story::FHunterBrain::FSenses S;
	S.Dt = DeltaTime;
	S.Stage = static_cast<WorldMemory::EAlertStage>(Alert->GetStage());
	S.bSeesPlayer = bSees;
	S.bPlayerHidden = Player->IsHiddenFromHunter();
	S.bPlayerIndoors = Memory->GetRoomAt(Player->GetActorLocation()) >= 0;
	S.bNewSurge = bNewSurge;
	S.Distance = float(FVector::Dist(GetActorLocation(), Player->GetActorLocation()));
	S.ToGoal = float(FVector::Dist2D(GetActorLocation(), Goal));
	bNewSurge = false;
	bSees = bSees && !(S.bPlayerHidden && S.Distance > 300.f);
	Brain.Advance(S);
	if (bSees)
	{
		LastSeen = Player->GetActorLocation();
	}

	const bool bEntered = Brain.State != LastState;
	const Story::EHunter Before = LastState;
	LastState = Brain.State;
	switch (Brain.State)
	{
	case Story::EHunter::Away:
		if (bEntered) { SetPaused(false); }
		break;

	case Story::EHunter::Investigate:
		if (bEntered)
		{
			SetPaused(false);
			Goal = Alert->GetLastSurgeOrigin();
			Say(TEXT("hunter_curious"));
		}
		MoveToward(Goal, SearchSpeed * 1.4f);
		break;

	case Story::EHunter::Search:
		if (bEntered)
		{
			SetPaused(false);
			Say(Before == Story::EHunter::Chase ? TEXT("hunter_lost") : TEXT("hunter_search"));
			NextSearch = 0.f;
		}
		// A new spot near the last place he saw you, every few seconds.
		NextSearch -= DeltaTime;
		if (NextSearch <= 0.f)
		{
			NextSearch = 3.5f;
			FNavLocation Spot;
			const UNavigationSystemV1* Nav = FNavigationSystem::GetCurrent<UNavigationSystemV1>(GetWorld());
			const FVector Around = LastSeen.IsZero() ? GetActorLocation() : LastSeen;
			if (Nav && Nav->GetRandomReachablePointInRadius(Around, 1200.f, Spot))
			{
				Goal = Spot.Location;
			}
		}
		MoveToward(Goal, SearchSpeed);
		break;

	case Story::EHunter::Chase:
		if (bEntered) { SetPaused(false); Say(TEXT("hunter_chase")); }
		MoveToward(bSees ? Player->GetActorLocation() : LastSeen, ChaseSpeed);
		break;

	case Story::EHunter::Ambush:
		if (bEntered)
		{
			// Drops in ahead of where you are running, from above, with a warning drawn on screen.
			const FVector Run = Player->GetVelocity().GetSafeNormal2D();
			const FVector Ahead = Player->GetActorLocation() + (Run.IsNearlyZero() ? Player->GetActorForwardVector() : Run) * 1300.0;
			FHitResult Ground;
			FVector Land = Ahead;
			if (GetWorld()->LineTraceSingleByChannel(Ground, Ahead + FVector(0.0, 0.0, 900.0), Ahead - FVector(0.0, 0.0, 3000.0), ECC_Visibility))
			{
				Land = Ground.ImpactPoint;
			}
			SetPaused(false);
			SetActorLocation(Land + FVector(0.0, 0.0, 700.0), false, nullptr, ETeleportType::TeleportPhysics);
			GetCharacterMovement()->SetMovementMode(MOVE_Falling);
			LastSeen = Player->GetActorLocation();
			if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
			{
				StoryNow->ShowWord(TEXT("ABOVE YOU"), 0.9f);
				StoryNow->PlaySfx(TEXT("hunter_drop"), Land);
			}
		}
		break;

	case Story::EHunter::Caught:
		if (bEntered)
		{
			GetCharacterMovement()->StopMovementImmediately();
			if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
			{
				StoryNow->OnPlayerCaught();
			}
		}
		break;
	}
}
