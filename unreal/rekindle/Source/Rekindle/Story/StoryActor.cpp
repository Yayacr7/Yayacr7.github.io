#include "Story/StoryActor.h"
#include "Core/RekindleSettings.h"
#include "Story/StorySubsystem.h"
#include "Animation/AnimationAsset.h"
#include "Components/ChildActorComponent.h"
#include "Components/SceneComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/SkeletalMesh.h"
#include "Engine/StaticMesh.h"

AStoryActor::AStoryActor()
{
	PrimaryActorTick.bCanEverTick = true;
	SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Root")));
	RootComponent->SetMobility(EComponentMobility::Movable);
	StandInBody = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("StandInBody"));
	StandInBody->SetupAttachment(RootComponent);
	StandInBody->SetMobility(EComponentMobility::Movable);
	StandInBody->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	StandInFace = CreateDefaultSubobject<USkeletalMeshComponent>(TEXT("StandInFace"));
	StandInFace->SetupAttachment(StandInBody);
	StandInFace->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	RealBody = CreateDefaultSubobject<UChildActorComponent>(TEXT("RealBody"));
	RealBody->SetupAttachment(RootComponent);
}

void AStoryActor::BeginPlay()
{
	Super::BeginPlay();
	if (const TSoftClassPtr<AActor>* Real = GetDefault<URekindleSettings>()->CastBlueprints.Find(Who))
	{
		if (UClass* Loaded = Real->LoadSynchronous())
		{
			RealBody->SetChildActorClass(Loaded);
			StandInBody->SetVisibility(false, true);
		}
	}
	SetPose(TEXT("stand"));
}

USkeletalMeshComponent* AStoryActor::FindSkeletal(const TCHAR* Name) const
{
	const AActor* Real = RealBody->GetChildActor();
	if (!Real)
	{
		return nullptr;
	}
	TInlineComponentArray<USkeletalMeshComponent*> Found(Real);
	for (USkeletalMeshComponent* C : Found)
	{
		if (C->GetName().Equals(Name, ESearchCase::IgnoreCase))
		{
			return C;
		}
	}
	return nullptr;
}

void AStoryActor::PlayByName(const FString& Path, const TCHAR* Component, bool bLoop)
{
	if (USkeletalMeshComponent* Mesh = FindSkeletal(Component))
	{
		if (UAnimationAsset* Anim = Cast<UAnimationAsset>(UStorySubsystem::FindAsset(Path)))
		{
			Mesh->PlayAnimation(Anim, bLoop);
		}
	}
}

void AStoryActor::SetPose(const FString& Pose)
{
	if (Pose == CurrentPose)
	{
		return;
	}
	CurrentPose = Pose;
	// Best: a body without a head, and a head that can act. Otherwise the still figure in one piece.
	UStaticMesh* Headless = UStorySubsystem::FindStandIn(Who.ToString(), Pose + TEXT("_Body"));
	USkeletalMesh* Head = Cast<USkeletalMesh>(UStorySubsystem::FindAsset(FString::Printf(TEXT("/Game/People/SK_%s_Face"), *Who.ToString())));
	const FVector* Eyes = FaceAt.Find(Pose);
	bHasFace = Headless && Head && Eyes;
	if (bHasFace)
	{
		StandInBody->SetStaticMesh(Headless);
		StandInFace->SetSkeletalMesh(Head);
		StandInFace->SetRelativeLocation(*Eyes);
		StandInFace->SetRelativeRotation(FRotator(0.0, FaceYaw, 0.0));
	}
	else
	{
		StandInFace->SetSkeletalMesh(nullptr);
		if (UStaticMesh* Body = UStorySubsystem::FindStandIn(Who.ToString(), Pose))
		{
			StandInBody->SetStaticMesh(Body);
		}
	}
	PlayByName(FString::Printf(TEXT("/Game/Animation/Poses/%s_%s"), *Who.ToString(), *Pose), TEXT("Body"), true);
}

void AStoryActor::Speak(const FString& LineId, const FString& Text, const FString& MoodName, float Seconds)
{
	LineText = Text;
	LineTime = 0.f;
	LineLength = Seconds;
	Mood = MoodName == TEXT("warm") ? Speech::EMood::Warm : MoodName == TEXT("hurt") ? Speech::EMood::Hurt
		: MoodName == TEXT("hard") ? Speech::EMood::Hard : MoodName == TEXT("shout") ? Speech::EMood::Shout : Speech::EMood::Calm;
	SpeakLeft = Seconds;
	PlayByName(TEXT("/Game/Animation/Lines/") + LineId, TEXT("Body"), false);
	PlayByName(TEXT("/Game/Animation/Faces/") + LineId, TEXT("Face"), false);
}

void AStoryActor::TickFace(float DeltaTime)
{
	if (!bHasFace)
	{
		return;
	}
	const auto Set = [this](const TCHAR* Name, float V) { StandInFace->SetMorphTarget(FName(Name), FMath::Clamp(V, 0.f, 1.f)); };
	const auto Both = [&Set](const TCHAR* Name, float L, float R)
	{
		Set(*(FString(Name) + TEXT("Left")), L);
		Set(*(FString(Name) + TEXT("Right")), R);
	};
	const int32 Seed = GetTypeHash(Who.ToString()) % 97;
	LineTime += DeltaTime;
	const float Share = LineLength > 0.f ? LineTime / LineLength : 1.f;
	const Speech::FMouth M = Speech::MouthAt(*LineText, LineText.Len(), Share);

	// The feeling stays on the face after the line, and the forehead follows the voice a little.
	const Speech::FBrow Want = Speech::BrowOf(Mood);
	const float K = FMath::Min(1.f, DeltaTime * 4.f);
	Brow.InnerUp += (Want.InnerUp - Brow.InnerUp) * K; Brow.Down += (Want.Down - Brow.Down) * K; Brow.OuterUp += (Want.OuterUp - Brow.OuterUp) * K;
	Brow.Smile += (Want.Smile - Brow.Smile) * K; Brow.Frown += (Want.Frown - Brow.Frown) * K; Brow.Cheek += (Want.Cheek - Brow.Cheek) * K;
	Brow.Squint += (Want.Squint - Brow.Squint) * K; Brow.Sneer += (Want.Sneer - Brow.Sneer) * K;
	const float Beat = M.V[Speech::Jaw] * 0.25f;

	Set(TEXT("jawOpen"), M.V[Speech::Jaw] * (Mood == Speech::EMood::Shout ? 1.35f : 0.9f));
	Set(TEXT("mouthPucker"), M.V[Speech::Pucker]);
	Set(TEXT("mouthFunnel"), M.V[Speech::Funnel]);
	Set(TEXT("browInnerUp"), Brow.InnerUp + Beat * 0.6f);
	Both(TEXT("mouthStretch"), M.V[Speech::Stretch], M.V[Speech::Stretch] * 0.9f);
	Both(TEXT("mouthPress"), M.V[Speech::Press], M.V[Speech::Press]);
	Both(TEXT("mouthLowerDown"), M.V[Speech::LowerDown], M.V[Speech::LowerDown]);
	Both(TEXT("mouthUpperUp"), M.V[Speech::UpperUp], M.V[Speech::UpperUp] * 0.85f);
	Both(TEXT("mouthSmile"), Brow.Smile, Brow.Smile * 0.82f); // no face is perfectly even
	Both(TEXT("mouthFrown"), Brow.Frown * 0.9f, Brow.Frown);
	Both(TEXT("browDown"), Brow.Down, Brow.Down * 0.9f);
	Both(TEXT("browOuterUp"), Brow.OuterUp + Beat * 0.5f, Brow.OuterUp + Beat * 0.8f);
	Both(TEXT("cheekSquint"), Brow.Cheek, Brow.Cheek);
	Both(TEXT("eyeSquint"), Brow.Squint, Brow.Squint);
	Both(TEXT("noseSneer"), Brow.Sneer, Brow.Sneer * 0.8f);
	const float Blink = Speech::BlinkAt(Clock, Seed);
	Both(TEXT("eyeBlink"), Blink, Blink);
	float Side = 0.f, Up = 0.f;
	Speech::GlanceAt(Clock, Seed, Side, Up);
	Set(TEXT("gazeLeft"), Side); Set(TEXT("gazeRight"), -Side);
	Set(TEXT("gazeUp"), Up); Set(TEXT("gazeDown"), -Up);
}

void AStoryActor::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	if (bFrozen || !StandInBody->IsVisible())
	{
		return;
	}
	// The stand-in cannot act, so it only breathes, and leans into its own lines.
	Clock += DeltaTime;
	TickFace(DeltaTime);
	SpeakLeft = FMath::Max(0.f, SpeakLeft - DeltaTime);
	const float Talk = SpeakLeft > 0.f ? (bHasFace ? 0.35f : 1.f) : 0.f;
	const FRotator Want(-0.4 * FMath::Sin(Clock * 1.7f) - Talk * (1.6 + 1.1 * FMath::Sin(Clock * 6.1f)), Talk * 1.6 * FMath::Sin(Clock * 2.7f), 0.5 * FMath::Sin(Clock * 0.9f));
	StandInBody->SetRelativeRotation(FMath::RInterpTo(StandInBody->GetRelativeRotation(), Want, DeltaTime, 6.f));
}

void AStoryActor::SetFeatured(bool bOn)
{
	TArray<UPrimitiveComponent*> Parts;
	GetComponents<UPrimitiveComponent>(Parts);
	if (const AActor* Real = RealBody->GetChildActor())
	{
		TArray<UPrimitiveComponent*> More;
		Real->GetComponents<UPrimitiveComponent>(More);
		Parts.Append(More);
	}
	for (UPrimitiveComponent* P : Parts)
	{
		P->SetRenderCustomDepth(bOn);
		P->SetCustomDepthStencilValue(bOn ? 1 : 0);
	}
}

void AStoryActor::SetFrozen(bool bOn)
{
	bFrozen = bOn;
	if (AActor* Real = RealBody->GetChildActor())
	{
		Real->CustomTimeDilation = bOn ? 0.f : 1.f;
	}
}

void AStoryActor::SetSteppedFrames(float PerSecond)
{
	if (const AActor* Real = RealBody->GetChildActor())
	{
		TInlineComponentArray<USkeletalMeshComponent*> Meshes(Real);
		for (USkeletalMeshComponent* M : Meshes)
		{
			// The face stays smooth: it is where the acting is.
			if (!M->GetName().Contains(TEXT("Face")))
			{
				M->SetComponentTickInterval(PerSecond > 0.f ? 1.f / PerSecond : 0.f);
			}
		}
	}
}

FVector AStoryActor::GetEyes() const
{
	const float Drop = CurrentPose == TEXT("sit") ? 44.f : (CurrentPose == TEXT("kneel") ? 50.f : 0.f);
	return GetActorLocation() + FVector(0.0, 0.0, HeightCm * 0.93f - Drop);
}
