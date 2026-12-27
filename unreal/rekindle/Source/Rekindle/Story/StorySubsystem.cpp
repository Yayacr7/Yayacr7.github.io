#include "Story/StorySubsystem.h"
#include "Story/StoryActor.h"
#include "Hunter/HunterCharacter.h"
#include "Player/RekindleCharacter.h"
#include "World/HunterAlertSubsystem.h"
#include "World/WorldMemorySubsystem.h"
#include "Rekindle.h"
#include "CineCameraActor.h"
#include "CineCameraComponent.h"
#include "Components/AudioComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/RectLightComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Engine/DirectionalLight.h"
#include "Engine/RectLight.h"
#include "Engine/SceneCapture2D.h"
#include "Engine/SpotLight.h"
#include "Engine/StaticMesh.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "HAL/IConsoleManager.h"
#include "Kismet/GameplayStatics.h"
#include "LevelSequence.h"
#include "LevelSequenceActor.h"
#include "LevelSequencePlayer.h"
#include "Misc/PackageName.h"
#include "Sound/SoundBase.h"

static TAutoConsoleVariable<int32> CVarStyle(TEXT("rk.Style"), 2, TEXT("Drawn style. 0 = off, 1 = subtle, 2 = full."));
static TAutoConsoleVariable<int32> CVarStepped(TEXT("rk.SteppedFrames"), 1, TEXT("1 = body poses change 12 times a second when the style is strong. Faces stay smooth."));
static TAutoConsoleVariable<int32> CVarCalm(TEXT("rk.ReduceFlashes"), 0, TEXT("1 = softer bursts and no slamming words."));

static FAutoConsoleCommandWithWorldAndArgs StepCommand(TEXT("rk.Step"), TEXT("Jump to a story step by number, 0 = start again."),
	FConsoleCommandWithWorldAndArgsDelegate::CreateStatic([](const TArray<FString>& Args, UWorld* World)
	{
		if (UStorySubsystem* StoryNow = World ? World->GetSubsystem<UStorySubsystem>() : nullptr)
		{
			StoryNow->JumpToStep(Args.Num() > 0 ? FCString::Atoi(*Args[0]) : 0);
		}
	}));

// ------------------------------------------------------------------ start
bool UStorySubsystem::DoesSupportWorldType(const EWorldType::Type WorldType) const
{
	return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
}

TStatId UStorySubsystem::GetStatId() const
{
	RETURN_QUICK_DECLARE_CYCLE_STAT(UStorySubsystem, STATGROUP_Tickables);
}

UObject* UStorySubsystem::FindAsset(const FString& Path)
{
	// Checked first, so a sound or animation nobody has made yet is not an error.
	if (!FPackageName::DoesPackageExist(Path))
	{
		return nullptr;
	}
	return StaticLoadObject(UObject::StaticClass(), nullptr, *(Path + TEXT(".") + FPackageName::GetShortName(Path)));
}

UStaticMesh* UStorySubsystem::FindStandIn(const FString& Who, const FString& Pose)
{
	UObject* Found = FindAsset(FString::Printf(TEXT("/Game/People/SM_%s_%s"), *Who, *Pose));
	return Cast<UStaticMesh>(Found ? Found : FindAsset(FString::Printf(TEXT("/Game/People/SM_%s_stand"), *Who)));
}

void UStorySubsystem::OnWorldBeginPlay(UWorld& InWorld)
{
	Super::OnWorldBeginPlay(InWorld);
	if (!Data.Load(Problem))
	{
		UE_LOG(LogRekindle, Error, TEXT("Story: %s"), *Problem);
		return;
	}
	if (UWorldMemorySubsystem* Memory = InWorld.GetSubsystem<UWorldMemorySubsystem>())
	{
		Memory->OnSurgeStarted.AddDynamic(this, &UStorySubsystem::HandleSurge);
	}
	for (TActorIterator<AStoryActor> It(&InWorld); It; ++It)
	{
		People.Add(It->Who, *It);
	}
	for (const TPair<FName, FStoryCharacter>& C : Data.Characters)
	{
		if (!People.Contains(C.Key))
		{
			AStoryActor* Person = InWorld.SpawnActorDeferred<AStoryActor>(AStoryActor::StaticClass(), FTransform::Identity);
			Person->Who = C.Key;
			Person->FinishSpawning(FTransform::Identity);
			People.Add(C.Key, Person);
		}
		People[C.Key]->HeightCm = C.Value.Height * 100.f;
		People[C.Key]->SetActorHiddenInGame(true);
	}
}

void UStorySubsystem::MakeTools()
{
	UWorld* World = GetWorld();
	FActorSpawnParameters Params;
	Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	Hunter = World->SpawnActor<AHunterCharacter>(FVector(600.0, -200.0, 100.0), FRotator::ZeroRotator, Params);

	SceneCamera = World->SpawnActor<ACineCameraActor>(FVector::ZeroVector, FRotator::ZeroRotator, Params);
	UCineCameraComponent* Lens = SceneCamera->GetCineCameraComponent();
	Lens->bConstrainAspectRatio = false;
	Lens->FocusSettings.FocusMethod = ECameraFocusMethod::Manual;

	// A soft key and a coloured rim follow every shot, like a film crew's lamps. Weak on purpose.
	const auto Lamp = [&](float Lumens, float Size)
	{
		ARectLight* L = World->SpawnActor<ARectLight>(FVector::ZeroVector, FRotator::ZeroRotator, Params);
		L->SetMobility(EComponentMobility::Movable);
		URectLightComponent* C = CastChecked<URectLightComponent>(L->GetLightComponent());
		C->SetIntensityUnits(ELightUnits::Lumens);
		C->SetIntensity(Lumens);
		C->SetSourceWidth(Size);
		C->SetSourceHeight(Size);
		C->SetAttenuationRadius(500.f);
		L->SetActorHiddenInGame(true);
		return L;
	};
	KeyLight = Lamp(90.f, 80.f);
	RimLight = Lamp(130.f, 30.f);

	SunBeam = World->SpawnActor<ASpotLight>(FVector(-2700.0, 600.0, 1900.0), FRotator::ZeroRotator, Params);
	SunBeam->SetMobility(EComponentMobility::Movable);
	SunBeam->SetActorRotation((FVector(-3240.0, -1630.0, 840.0) - SunBeam->GetActorLocation()).Rotation());
	USpotLightComponent* Beam = CastChecked<USpotLightComponent>(SunBeam->GetLightComponent());
	Beam->SetIntensityUnits(ELightUnits::Candelas);
	Beam->SetIntensity(12000.f);
	Beam->SetInnerConeAngle(11.f);
	Beam->SetOuterConeAngle(13.f);
	Beam->SetAttenuationRadius(4500.f);
	Beam->SetLightColor(FLinearColor(1.f, 0.56f, 0.24f));
	Beam->SetVolumetricScatteringIntensity(5.f); // the dust in the light
	SunBeam->SetActorHiddenInGame(true);

	for (int32 I = 0; I < 3; ++I)
	{
		UTextureRenderTarget2D* Picture = NewObject<UTextureRenderTarget2D>(this);
		Picture->InitCustomFormat(1280, 720, PF_B8G8R8A8, false);
		Picture->UpdateResourceImmediate(true);
		ASceneCapture2D* Camera = World->SpawnActor<ASceneCapture2D>(FVector::ZeroVector, FRotator::ZeroRotator, Params);
		USceneCaptureComponent2D* C = Camera->GetCaptureComponent2D();
		C->TextureTarget = Picture;
		C->CaptureSource = ESceneCaptureSource::SCS_FinalColorLDR;
		C->bCaptureEveryFrame = false;
		C->bCaptureOnMovement = false;
		C->bAlwaysPersistRenderingState = true;
		C->FOVAngle = 26.f;
		PanelPictures.Add(Picture);
		PanelCameras.Add(Camera);
	}
}

ARekindleCharacter* UStorySubsystem::GetHero() const
{
	return Cast<ARekindleCharacter>(UGameplayStatics::GetPlayerPawn(GetWorld(), 0));
}

AStoryActor* UStorySubsystem::FindActor(FName Who) const
{
	const TObjectPtr<AStoryActor>* Found = People.Find(Who);
	return Found ? Found->Get() : nullptr;
}

FLinearColor UStorySubsystem::ColorOf(FName Who) const
{
	const FStoryCharacter* C = Data.Characters.Find(Who);
	return C ? C->Color : FLinearColor(0.85f, 0.85f, 0.85f);
}

// ------------------------------------------------------------------ steps
void UStorySubsystem::JumpToStep(int32 Index)
{
	if (Data.Steps.IsEmpty() || !GetHero())
	{
		return;
	}
	if (Scene)
	{
		EndScene();
	}
	StartStep(FMath::Clamp(Index, 0, Data.Steps.Num() - 1));
}

void UStorySubsystem::StartStep(int32 Index)
{
	StepIndex = Index;
	if (!Data.Steps.IsValidIndex(Index))
	{
		return; // The chapter is over; the city stays open to play in.
	}
	const FStoryStep& S = Data.Steps[Index];
	Rule = Story::FStep();
	Rule.Need = S.Need;
	Rule.Type = S.Type == TEXT("cutscene") ? Story::EStep::Cutscene : S.Type == TEXT("surge") ? Story::EStep::Surge
		: S.Type == TEXT("restore") ? Story::EStep::Restore : S.Type == TEXT("hide") ? Story::EStep::Hide
		: S.Type == TEXT("escape") ? Story::EStep::Escape : Story::EStep::Goto;
	NewSurges = 0;
	if (const ARekindleCharacter* Hero = GetHero())
	{
		Checkpoint = Hero->GetActorTransform();
	}
	UE_LOG(LogRekindle, Log, TEXT("Story step %d: %s"), Index, *S.Id);

	if (Rule.Type == Story::EStep::Cutscene)
	{
		if (S.bRestoreAll)
		{
			SetMorning();
		}
		if (const FStoryScene* Next = Data.FindScene(S.Scene))
		{
			StartScene(*Next);
		}
		else
		{
			UE_LOG(LogRekindle, Error, TEXT("Story: no scene called %s"), *S.Scene);
			StartStep(Index + 1);
		}
		return;
	}
	Radio(S.Bark);
}

void UStorySubsystem::Radio(const FString& Text)
{
	if (Text.IsEmpty())
	{
		return;
	}
	FString Name, Rest;
	if (!Text.Split(TEXT(": "), &Name, &Rest))
	{
		Name = TEXT("Micah");
		Rest = Text;
	}
	BarkNow = { Name.ToUpper(), Rest, ColorOf(FName(*Name.ToUpper())), 1.6f + 0.065f * Rest.Len() };
	BarkRest = BarkNow.Left + 2.f;
}

void UStorySubsystem::Bark(const FString& Kind, const FString& Who, const FVector& From, float Range)
{
	const TArray<FString>* Lines = Data.Barks.Find(Kind);
	const ARekindleCharacter* Hero = GetHero();
	if (Scene || BarkRest > 0.f || !Lines || Lines->IsEmpty() || !Hero || FVector::Dist(From, Hero->GetActorLocation()) > Range)
	{
		return;
	}
	const FString& Text = (*Lines)[FMath::RandRange(0, Lines->Num() - 1)];
	BarkNow = { Who, Text, Who.IsEmpty() ? FLinearColor(0.75f, 0.78f, 0.82f) : ColorOf(FName(*Who)), 1.4f + 0.06f * Text.Len() };
	BarkRest = BarkNow.Left + 5.f;
	PlaySfx(TEXT("bark_") + Kind, From);
}

void UStorySubsystem::HandleSurge(FVector Origin, float /*Radius*/)
{
	++NewSurges;
	Look.OnSurge();
	FLiveArt& Burst = LiveArt.AddDefaulted_GetRef();
	Burst.Art.Type = TEXT("burst");
	Burst.Art.End = 0.9f;
	Burst.Seed = ++ArtSeed;
	Burst.Accent = ColorOf(TEXT("MICAH"));
	Burst.Origin = Origin;
	Burst.Power = Scene ? 1.f : 0.8f;
	PlaySfx(TEXT("surge"), Origin);
}

void UStorySubsystem::ShowWord(const FString& Text, float Seconds)
{
	FLiveArt& W = LiveArt.AddDefaulted_GetRef();
	W.Art.Type = TEXT("word");
	W.Art.Text = Text;
	W.Art.Sub = TEXT("stamp");
	W.Art.End = Seconds;
	W.Seed = ++ArtSeed;
	W.Accent = ColorOf(TEXT("CRANE"));
}

void UStorySubsystem::PlaySfx(const FString& Name, const FVector& Where)
{
	if (USoundBase* Sound = Cast<USoundBase>(FindAsset(TEXT("/Game/Audio/SFX/") + Name)))
	{
		UGameplayStatics::PlaySoundAtLocation(this, Sound, Where);
	}
}

void UStorySubsystem::OnPlayerCaught()
{
	ARekindleCharacter* Hero = GetHero();
	if (!Hero || Scene)
	{
		return;
	}
	ShowWord(TEXT("HE HAS YOU"), 1.4f);
	Cover = 1.f;
	bSlashCover = true;
	Rule.Done = 0.f;
	Hero->ResetTo(Checkpoint);
	if (UHunterAlertSubsystem* Alert = GetWorld()->GetSubsystem<UHunterAlertSubsystem>())
	{
		Alert->Calm(50.f);
	}
}

FString UStorySubsystem::GetObjective() const
{
	return !Scene && Data.Steps.IsValidIndex(StepIndex) ? Data.Steps[StepIndex].Text : FString();
}

bool UStorySubsystem::GetObjectivePlace(FVector& Out) const
{
	if (Scene || !Data.Steps.IsValidIndex(StepIndex))
	{
		return false;
	}
	const FStoryPlace* P = Data.Places.Find(Data.Steps[StepIndex].Place);
	Out = P ? P->Pos + FVector(0.0, 0.0, 110.0) : FVector::ZeroVector;
	return P != nullptr;
}

bool UStorySubsystem::GetSubtitle(FString& OutWho, FString& OutText, FLinearColor& OutColor) const
{
	if (Scene)
	{
		for (const FStoryLine& L : Scene->Lines)
		{
			// Subtitles linger a moment after the voice stops.
			if (SceneTime >= L.Start && SceneTime < L.End + 0.15f)
			{
				OutWho = L.Who.ToString();
				OutText = L.Text;
				OutColor = ColorOf(L.Who);
				return true;
			}
		}
		return false;
	}
	OutWho = BarkNow.Who;
	OutText = BarkNow.Text;
	OutColor = BarkNow.Color;
	return BarkNow.Left > 0.f;
}

void UStorySubsystem::HoldSkip(float DeltaTime)
{
	if (Scene && !bSkipping)
	{
		SkipHeld += DeltaTime * 2.f; // Tick takes one share back, so letting go cancels.
		bSkipping = SkipHeld >= SkipTime;
	}
}

// ------------------------------------------------------------------ every frame
void UStorySubsystem::Tick(float DeltaTime)
{
	Super::Tick(DeltaTime);
	ARekindleCharacter* Hero = GetHero();
	if (!Hero || Data.Steps.IsEmpty())
	{
		return;
	}
	if (StepIndex < 0)
	{
		MakeTools();
		StartStep(0);
		return;
	}

	SkipHeld = FMath::Max(0.f, SkipHeld - DeltaTime);
	BarkNow.Left -= DeltaTime;
	BarkRest -= DeltaTime;
	for (int32 I = LiveArt.Num() - 1; I >= 0; --I)
	{
		LiveArt[I].Time += DeltaTime;
		if (LiveArt[I].Time > LiveArt[I].Art.End - LiveArt[I].Art.Start)
		{
			if (LiveArt[I].Art.Type == TEXT("split")) { StopPanels(); }
			LiveArt.RemoveAt(I);
		}
	}
	// The ink always wants to run off the page again, except while a scene is closing.
	Cover = FMath::Max(0.f, Cover - DeltaTime / 0.6f);
	Bars = FMath::FInterpTo(Bars, Scene ? 1.f : 0.f, DeltaTime, 5.f);

	if (Scene)
	{
		PlayScene(DeltaTime);
	}
	else if (Data.Steps.IsValidIndex(StepIndex))
	{
		const FStoryStep& S = Data.Steps[StepIndex];
		Story::FStep::FFacts F;
		F.Dt = DeltaTime;
		F.NewSurges = NewSurges;
		NewSurges = 0;
		if (const FStoryPlace* P = Data.Places.Find(S.Place))
		{
			const FVector Feet = Hero->GetActorLocation() - FVector(0.0, 0.0, 92.0);
			F.bAtPlace = FMath::Abs(Feet.Z - P->Pos.Z) < 180.0 && FVector::Dist2D(Feet, P->Pos) < P->Radius;
		}
		F.RestoredShare = GetWorld()->GetSubsystem<UWorldMemorySubsystem>()->GetRestoredShare();
		F.bHidden = Hero->IsHiddenFromHunter();
		if (Hunter && Hunter->IsActive())
		{
			F.bSeen = Hunter->SeesPlayer();
			F.HunterDistance = float(FVector::Dist(Hunter->GetActorLocation(), Hero->GetActorLocation()));
		}
		if (Rule.Advance(F))
		{
			StartStep(StepIndex + 1);
		}
	}
	UpdateLook(DeltaTime);
}

void UStorySubsystem::UpdateLook(float DeltaTime)
{
	const UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	const ARekindleCharacter* Hero = GetHero();
	const bool bFreeze = LiveArt.ContainsByPredicate([](const FLiveArt& A) { return A.Art.Type == TEXT("freeze"); });
	const FVector At = Hero->GetActorLocation();
	const bool bNear = Hunter && Hunter->IsActive() && FVector::Dist(Hunter->GetActorLocation(), At) < 1800.0;
	Look.Advance(DeltaTime, Memory->GetMemoryAt(At), float(Hero->GetVelocity().Size()), bNear && !Scene, Memory->GetRoomAt(At) >= 0,
		Scene != nullptr, Scene ? Scene->Look : 0.f, bFreeze);

	const int32 Choice = CVarStyle.GetValueOnGameThread();
	const float Scale = Choice <= 0 ? 0.f : (Choice == 1 ? 0.5f : 1.f);
	// A freeze is cut in, never faded: two frames in, and out with the art.
	FreezeAmount = FMath::FInterpConstantTo(FreezeAmount, bFreeze && Choice > 0 ? 1.f : 0.f, DeltaTime, 25.f);
	Memory->SetScalar(TEXT("StyleStrength"), Look.Value * Scale);
	Memory->SetScalar(TEXT("StyleFreeze"), FreezeAmount);
	FLinearColor Accent = ColorOf(bNear && !Scene ? TEXT("CRANE") : TEXT("MICAH"));
	for (const FLiveArt& A : LiveArt)
	{
		if (A.Art.Type == TEXT("freeze")) { Accent = A.Accent; }
	}
	Memory->SetVector(TEXT("StyleAccent"), Accent);

	const float Steps = CVarStepped.GetValueOnGameThread() && Look.Value * Scale > 0.35f ? 12.f : 0.f;
	for (const TPair<FName, TObjectPtr<AStoryActor>>& P : People)
	{
		P.Value->SetSteppedFrames(Steps);
	}
}

void UStorySubsystem::SetDusk(bool bDusk)
{
	if (bDusk == bDuskNow)
	{
		return;
	}
	bDuskNow = bDusk;
	SunBeam->SetActorHiddenInGame(!bDusk);
	for (TActorIterator<ADirectionalLight> It(GetWorld()); It; ++It)
	{
		ULightComponent* L = It->GetLightComponent();
		if (bDusk)
		{
			NightAngle = It->GetActorRotation();
			NightColor = L->GetLightColor();
			NightLux = L->Intensity;
		}
		It->SetActorRotation(bDusk ? FRotator(-7.0, 8.0, 0.0) : NightAngle);
		L->SetLightColor(bDusk ? FLinearColor(1.f, 0.52f, 0.26f) : NightColor);
		L->SetIntensity(bDusk ? 14.f : NightLux);
		break; // The level has one.
	}
}

void UStorySubsystem::SetMorning()
{
	SetDusk(false);
	if (UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>())
	{
		Memory->SetCityPower(true);
	}
	// The moon becomes a low sun at the end of the avenue.
	for (TActorIterator<ADirectionalLight> It(GetWorld()); It; ++It)
	{
		It->SetActorRotation(FRotator(-9.0, 172.0, 0.0));
		It->GetLightComponent()->SetIntensity(22.f);
		It->GetLightComponent()->SetLightColor(FLinearColor(1.f, 0.70f, 0.44f));
	}
}

// ------------------------------------------------------------------ cutscenes
void UStorySubsystem::StartScene(const FStoryScene& NewScene)
{
	Scene = &NewScene;
	SceneTime = 0.f;
	SkipHeld = 0.f;
	bSkipping = false;
	LiveArt.Reset();
	StopPanels();
	BarkNow.Left = 0.f;
	Cover = 1.f; // Opens out of ink.

	UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	SetDusk(NewScene.Sky == TEXT("dusk"));
	if (bDuskNow || NewScene.Events.ContainsByPredicate([](const FStoryEvent& E) { return E.Type == TEXT("blackout"); }))
	{
		Memory->SetCityPower(true); // The last minutes with the lights on.
	}
	if (Hunter)
	{
		Hunter->SetPaused(true);
	}
	GetHero()->SetInScene(true);
	for (const TPair<FName, TObjectPtr<AStoryActor>>& P : People)
	{
		P.Value->SetActorHiddenInGame(true);
	}
	for (const FStoryMark& M : NewScene.Cast)
	{
		if (AStoryActor* A = FindActor(M.Who))
		{
			A->SetActorHiddenInGame(false);
			A->SetActorLocationAndRotation(M.Pos, FRotator(0.0, M.Yaw, 0.0));
			A->SetPose(M.Pose);
		}
	}

	APlayerController* PC = GetWorld()->GetFirstPlayerController();
	if (ULevelSequence* Asset = Cast<ULevelSequence>(FindAsset(TEXT("/Game/Cinematics/LS_") + NewScene.Id)))
	{
		ALevelSequenceActor* Made = nullptr;
		Sequence = ULevelSequencePlayer::CreateLevelSequencePlayer(GetWorld(), Asset, FMovieSceneSequencePlaybackSettings(), Made);
		SequenceActor = Made;
		if (Sequence)
		{
			Sequence->Play();
		}
	}
	else if (PC)
	{
		PC->SetViewTarget(SceneCamera);
	}
	KeyLight->SetActorHiddenInGame(false);
	RimLight->SetActorHiddenInGame(false);
	FramePeople(0.f, true);
	FrameShot(0.f);
}

void UStorySubsystem::PlayScene(float DeltaTime)
{
	const float Before = SceneTime;
	// Sequencer owns the clock when there is a sequence, so a hitch never splits picture and words.
	SceneTime = Sequence && Sequence->IsPlaying() ? FMath::Max(Before, float(Sequence->GetCurrentTime().AsSeconds())) : Before + DeltaTime;
	if (bSkipping)
	{
		RunEvents(Before, Scene->Duration + 1.f); // Skipping must still do what the scene did to the world.
		SceneTime = Scene->Duration;
	}
	else
	{
		RunEvents(Before, SceneTime);
	}
	if (!Sequence)
	{
		FramePeople(SceneTime);
	}
	FrameShot(SceneTime);

	for (const FStoryArt& A : Scene->Art)
	{
		if (A.Type == TEXT("wipe") && SceneTime >= A.Start)
		{
			bSlashCover = A.Text == TEXT("slash");
			Cover = FMath::Clamp((SceneTime - A.Start) / FMath::Max(A.End - A.Start - 0.1f, 0.1f), 0.f, 1.f);
		}
	}
	if (SceneTime >= Scene->Duration)
	{
		EndScene();
		StartStep(StepIndex + 1);
	}
}

void UStorySubsystem::RunEvents(float From, float To)
{
	// (From, To], and the very first frame includes 0.
	const auto Now = [From, To](float T) { return (T > From || (From <= 0.f && T <= 0.f)) && T <= To; };
	const AStoryActor* Micah = FindActor(TEXT("MICAH"));
	UWorldMemorySubsystem* Memory = GetWorld()->GetSubsystem<UWorldMemorySubsystem>();
	for (const FStoryPose& P : Scene->Poses)
	{
		if (Now(P.Time))
		{
			if (AStoryActor* A = FindActor(P.Who)) { A->SetPose(P.Pose); }
		}
	}
	for (const FStoryEvent& E : Scene->Events)
	{
		if (!Now(E.Time)) { continue; }
		if (E.Type == TEXT("surge") && Micah) { Memory->TriggerSurge(Micah->GetActorLocation() + FVector(0.0, 0.0, 100.0)); }
		if (E.Type == TEXT("blackout")) { Memory->SetCityPower(false); }
		if (E.Type == TEXT("sfx") && !bSkipping) { PlaySfx(E.Name, SceneCamera->GetActorLocation()); }
	}
	if (bSkipping)
	{
		return;
	}
	for (const FStoryLine& L : Scene->Lines)
	{
		if (!Now(L.Start)) { continue; }
		if (AStoryActor* A = FindActor(L.Who)) { A->Speak(L.Id, L.Text, L.Mood, L.End - L.Start); }
		if (USoundBase* Take = Cast<USoundBase>(FindAsset(TEXT("/Game/Audio/VO/") + L.Id)))
		{
			Voice = UGameplayStatics::SpawnSound2D(this, Take);
		}
	}
	for (const FStoryArt& A : Scene->Art)
	{
		// Bursts come from the surge itself and wipes from the clock.
		if (!Now(A.Start) || A.Type == TEXT("burst") || A.Type == TEXT("wipe")) { continue; }
		FLiveArt& Live = LiveArt.AddDefaulted_GetRef();
		Live.Art = A;
		Live.Seed = ++ArtSeed;
		Live.Accent = ColorOf(A.Who.Num() ? A.Who[0] : FName(TEXT("MICAH")));
		if (A.Type == TEXT("split")) { StartPanels(A); }
	}
}

void UStorySubsystem::FramePeople(float Time, bool bSnap)
{
	for (const FStoryMark& M : Scene->Cast)
	{
		AStoryActor* A = FindActor(M.Who);
		if (!A) { continue; }
		FVector Pos = M.Pos;
		double Yaw = M.Yaw;
		for (const FStoryMove& V : Scene->Moves)
		{
			if (V.Who != M.Who || Time < V.Start) { continue; }
			const float K = WorldMemory::SmoothStep01((Time - V.Start) / FMath::Max(V.End - V.Start, 0.01f));
			const FVector Way = V.Pos - Pos;
			Yaw = K < 1.f ? Way.Rotation().Yaw : double(V.Yaw);
			Pos += Way * K;
		}
		const FRotator Want(0.0, Yaw, 0.0);
		A->SetActorLocationAndRotation(Pos, bSnap ? Want : FMath::RInterpTo(A->GetActorRotation(), Want, GetWorld()->GetDeltaSeconds(), 7.f));
	}
}

void UStorySubsystem::FrameShot(float Time)
{
	const FStoryShot* Shot = nullptr;
	for (const FStoryShot& S : Scene->Shots)
	{
		if (Time >= S.Start || !Shot) { Shot = &S; }
	}
	if (!Shot)
	{
		return;
	}
	const FLiveArt* Freeze = LiveArt.FindByPredicate([](const FLiveArt& A) { return A.Art.Type == TEXT("freeze"); });
	for (const TPair<FName, TObjectPtr<AStoryActor>>& P : People)
	{
		P.Value->SetFrozen(Freeze != nullptr);
		P.Value->SetFeatured(Freeze && Freeze->Art.Who.Contains(P.Key));
	}

	// The move runs over the whole shot. A whip snaps in at the start and then holds.
	FVector Cam, Aim;
	Shot->CameraAt(Time, Cam, Aim);
	FRotator Rot = (Aim - Cam).Rotation();
	if (Shot->Move == TEXT("whip"))
	{
		Rot.Yaw += 55.0 * FMath::Square(1.0 - FMath::Clamp(double(Time - Shot->Start) / 0.28, 0.0, 1.0));
	}
	// Through his own eyes there is no head in the way.
	if (AStoryActor* Micah = FindActor(TEXT("MICAH")))
	{
		if (Scene->Cast.ContainsByPredicate([](const FStoryMark& M) { return M.Who == TEXT("MICAH"); }))
		{
			Micah->SetActorHiddenInGame(Shot->IsThroughLens());
		}
	}
	// Nobody holds a camera perfectly still.
	const float Shake = Shot->Move == TEXT("hand") ? 0.7f : 0.16f;
	Rot.Pitch += Shake * FMath::PerlinNoise1D(Time * 0.9f);
	Rot.Yaw += Shake * FMath::PerlinNoise1D(Time * 0.8f + 40.f);

	const AStoryActor* Star = FindActor(Shot->Focus);
	const FVector Face = Star ? Star->GetEyes() : Aim;
	SceneCamera->SetActorLocationAndRotation(Cam, Rot);
	UCineCameraComponent* Lens = SceneCamera->GetCineCameraComponent();
	Lens->SetCurrentFocalLength(Shot->Lens);
	Lens->SetCurrentAperture(Shot->FStop);
	Lens->FocusSettings.ManualFocusDistance = float(FVector::Dist(Cam, Face));

	// Things are lit by the room itself; only faces get the film lamps.
	KeyLight->SetActorHiddenInGame(!Star);
	RimLight->SetActorHiddenInGame(!Star);

	// Key from one side of the lens, rim from behind on the other side, in that person's colour.
	const FVector ToCam = (Cam - Face).GetSafeNormal2D();
	const FVector Side = FVector::CrossProduct(FVector::UpVector, ToCam);
	const FVector KeyAt = Face + ToCam * 110.0 + Side * 120.0 + FVector(0.0, 0.0, 65.0);
	const FVector RimAt = Face - ToCam * 95.0 - Side * 85.0 + FVector(0.0, 0.0, 45.0);
	KeyLight->SetActorLocationAndRotation(KeyAt, (Face - KeyAt).Rotation());
	RimLight->SetActorLocationAndRotation(RimAt, (Face - RimAt).Rotation());
	const float Warm = GetWorld()->GetSubsystem<UWorldMemorySubsystem>()->GetMemoryAt(Face);
	KeyLight->GetLightComponent()->SetLightColor(FMath::Lerp(FLinearColor(0.55f, 0.70f, 1.f), FLinearColor(1.f, 0.80f, 0.60f), Warm));
	KeyLight->GetLightComponent()->SetIntensity(FMath::Lerp(45.f, 90.f, Warm));
	RimLight->GetLightComponent()->SetLightColor(bDuskNow ? FLinearColor(1.f, 0.55f, 0.25f) : ColorOf(Shot->Focus));
}

void UStorySubsystem::StartPanels(const FStoryArt& Art)
{
	for (int32 I = 0; I < Art.Who.Num() && I < PanelCameras.Num(); ++I)
	{
		AStoryActor* A = FindActor(Art.Who[I]);
		if (!A) { continue; }
		if (!Scene->Cast.ContainsByPredicate([&](const FStoryMark& M) { return M.Who == Art.Who[I]; }))
		{
			// Somebody elsewhere in the city: they wait at the last mark they stood on, or on the avenue.
			if (A->GetActorLocation().IsNearlyZero()) { A->SetActorLocationAndRotation(FVector(600.0, -200.0, 0.0), FRotator(0.0, 180.0, 0.0)); }
			A->SetActorHiddenInGame(false);
		}
		const FVector Eyes = A->GetEyes();
		const double Turn = I % 2 ? -24.0 : 24.0;
		const FVector Way = FRotator(0.0, A->GetActorRotation().Yaw + Turn, 0.0).Vector();
		const FVector From = Eyes + Way * 150.0 + FVector(0.0, 0.0, 6.0);
		PanelCameras[I]->SetActorLocationAndRotation(From, (Eyes - FVector(0.0, 0.0, 7.0) - From).Rotation());
		PanelCameras[I]->GetCaptureComponent2D()->bCaptureEveryFrame = true;
	}
}

void UStorySubsystem::StopPanels()
{
	for (ASceneCapture2D* C : PanelCameras)
	{
		C->GetCaptureComponent2D()->bCaptureEveryFrame = false;
	}
	if (Scene)
	{
		for (const TPair<FName, TObjectPtr<AStoryActor>>& P : People)
		{
			if (!Scene->Cast.ContainsByPredicate([&](const FStoryMark& M) { return M.Who == P.Key; }))
			{
				P.Value->SetActorHiddenInGame(true);
			}
		}
	}
}

UTextureRenderTarget2D* UStorySubsystem::GetPanel(int32 Index) const
{
	return PanelPictures.IsValidIndex(Index) ? PanelPictures[Index].Get() : nullptr;
}

void UStorySubsystem::EndScene()
{
	const FStoryStep& S = Data.Steps[StepIndex];
	if (Voice)
	{
		Voice->Stop();
		Voice = nullptr;
	}
	LiveArt.Reset();
	StopPanels();
	ARekindleCharacter* Hero = GetHero();
	const AStoryActor* Micah = FindActor(TEXT("MICAH"));
	const AStoryActor* Crane = FindActor(TEXT("CRANE"));
	const bool bMicahHere = Scene->Cast.ContainsByPredicate([](const FStoryMark& M) { return M.Who == TEXT("MICAH"); });

	if (Sequence)
	{
		Sequence->Stop();
		Sequence = nullptr;
	}
	if (SequenceActor)
	{
		SequenceActor->Destroy();
		SequenceActor = nullptr;
	}
	KeyLight->SetActorHiddenInGame(true);
	RimLight->SetActorHiddenInGame(true);
	// After Stop: a sequence may put its people back where they began.
	FramePeople(Scene->Duration + 1.f, true);

	// Control comes back where the scene left him: no loading, no cut to somewhere else.
	if (bMicahHere && Micah)
	{
		Hero->ResetTo(FTransform(Micah->GetActorRotation(), Micah->GetActorLocation() + FVector(0.0, 0.0, 96.0)));
	}
	Hero->SetInScene(false);
	if (Hunter)
	{
		if (S.bHunterArrives && Crane)
		{
			Hunter->SetHunt(true, Crane->GetActorLocation() + FVector(0.0, 0.0, 96.0), S.Scene == TEXT("S6"));
		}
		if (S.bEndsHunt)
		{
			Hunter->SetHunt(false, FVector::ZeroVector, false);
		}
		Hunter->SetPaused(false);
	}
	for (const TPair<FName, TObjectPtr<AStoryActor>>& P : People)
	{
		P.Value->SetFrozen(false);
		P.Value->SetFeatured(false);
		P.Value->SetActorHiddenInGame(true);
	}
	if (APlayerController* PC = GetWorld()->GetFirstPlayerController())
	{
		PC->SetViewTargetWithBlend(Hero, Cover > 0.5f ? 0.f : 0.8f, VTBlend_Cubic);
	}
	Scene = nullptr;
	bSkipping = false;
	NewSurges = 0;
	Cover = FMath::Max(Cover, 0.99f);
}
