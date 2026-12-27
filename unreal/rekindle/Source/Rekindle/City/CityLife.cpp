#include "City/CityLife.h"
#include "Story/StorySubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "Components/SceneComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/World.h"

ACivilian::ACivilian()
{
	PrimaryActorTick.bCanEverTick = true;
	PrimaryActorTick.TickInterval = 1.f / 30.f;
	Body = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Body"));
	SetRootComponent(Body);
	Body->SetMobility(EComponentMobility::Movable);
	Body->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}

void ACivilian::BeginPlay()
{
	Super::BeginPlay();
	Home = GetActorLocation();
	HomeYaw = GetActorRotation().Yaw;
	Pace = FMath::FRandRange(95.f, 150.f);
	NextBark = FMath::FRandRange(4.f, 25.f);
	if (UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>())
	{
		Memory->OnSurgeStarted.AddDynamic(this, &ACivilian::HandleSurge);
	}
}

void ACivilian::HandleSurge(FVector Origin, float Radius)
{
	if (FVector::Dist(Origin, GetActorLocation()) < Radius * 1.6)
	{
		Startled = FMath::FRandRange(1.8f, 3.2f);
		LookAt = Origin;
		if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
		{
			StoryNow->Bark(TEXT("civilian_surge"), TEXT(""), GetActorLocation(), 1400.f);
		}
	}
}

void ACivilian::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	if (!Memory)
	{
		return;
	}
	const float Time = GetWorld()->GetTimeSeconds();
	double WantYaw = HomeYaw;
	FVector Where = Home;
	if (Startled > 0.f)
	{
		Startled -= DeltaTime;
		WantYaw = (LookAt - GetActorLocation()).Rotation().Yaw;
		Where = GetActorLocation();
	}
	else if (Memory->GetMemoryAt(Home) > 0.5f)
	{
		// The street is itself again, so they walk it.
		Walked += (bForward ? 1.f : -1.f) * Pace * DeltaTime;
		if (Walked > WalkLength) { bForward = false; }
		if (Walked < 0.f) { bForward = true; }
		Where = Home + FVector(Walked, 0.0, 0.0);
		Where.Z = Home.Z + 2.2 * FMath::Abs(FMath::Sin(Time * 5.5f));
		WantYaw = bForward ? 0.0 : 180.0;
	}
	else
	{
		WantYaw = HomeYaw + 24.0 * FMath::Sin(Time * 0.5f + Pace);
		NextBark -= DeltaTime;
		if (NextBark <= 0.f)
		{
			NextBark = FMath::FRandRange(25.f, 60.f);
			if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
			{
				StoryNow->Bark(TEXT("civilian_dark"), TEXT(""), GetActorLocation(), 900.f);
			}
		}
	}
	const FRotator Turn = FMath::RInterpTo(GetActorRotation(), FRotator(0.0, WantYaw, 0.0), DeltaTime, 5.f);
	SetActorLocationAndRotation(Where, Turn);
}

ATrafficCar::ATrafficCar()
{
	PrimaryActorTick.bCanEverTick = true;
	Body = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Body"));
	SetRootComponent(Body);
	Body->SetMobility(EComponentMobility::Movable);
}

void ATrafficCar::BeginPlay()
{
	Super::BeginPlay();
	WakeDelay = FMath::FRandRange(0.6f, 3.f);
}

void ATrafficCar::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	const FVector Here = GetActorLocation();
	// Outside the block nothing is stored, so a car that is already moving keeps moving.
	const bool bAwake = Memory && (Memory->GetMemoryAt(Here) > 0.5f || (Speed > 1.f && FMath::Abs(Here.X) > 4600.0));
	float Want = 0.f;
	if (bAwake)
	{
		WakeDelay -= DeltaTime;
		if (WakeDelay <= 0.f)
		{
			Want = CruiseSpeed;
			// Brake for anything in the lane: other cars, people, you.
			FHitResult Hit;
			FCollisionQueryParams Params(FName(TEXT("Traffic")), false, this);
			const FVector Way(Direction, 0.0, 0.0);
			const FVector From = Here + FVector(0.0, 0.0, 70.0) + Way * 240.0;
			const double Look = 250.0 + Speed * 1.1;
			if (GetWorld()->SweepSingleByChannel(Hit, From, From + Way * Look, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(60.f), Params))
			{
				Want = Hit.Distance < 200.f ? 0.f : CruiseSpeed * 0.4f * float(Hit.Distance / Look);
			}
		}
	}
	Speed = FMath::FInterpConstantTo(Speed, Want, DeltaTime, Want < Speed ? 1100.f : 260.f);
	if (Speed > 0.5f)
	{
		FVector Next = Here + FVector(Direction * Speed * DeltaTime, 0.0, 0.0);
		if (Next.X * Direction > LoopHalf)
		{
			Next.X = -Direction * LoopHalf;
		}
		SetActorLocation(Next);
	}
}

ACitySound::ACitySound()
{
	PrimaryActorTick.bCanEverTick = false;
	SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Root")));
}

void ACitySound::BeginPlay()
{
	Super::BeginPlay();
	if (UStorySubsystem* StoryNow = GetWorld()->GetSubsystem<UStorySubsystem>())
	{
		StoryNow->PlaySfx(Sound, GetActorLocation());
	}
}
