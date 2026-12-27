#include "Story/StoryData.h"
#include "Dom/JsonObject.h"
#include "Dom/JsonValue.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"

namespace
{
	using FObj = TSharedPtr<FJsonObject>;

	FString Str(const FObj& O, const TCHAR* Key)
	{
		FString V;
		O->TryGetStringField(Key, V);
		return V;
	}

	float Num(const FObj& O, const TCHAR* Key, float Default = 0.f)
	{
		double V = Default;
		O->TryGetNumberField(Key, V);
		return float(V);
	}

	bool Flag(const FObj& O, const TCHAR* Key)
	{
		bool V = false;
		O->TryGetBoolField(Key, V);
		return V;
	}

	FVector Vec(const FObj& O, const TCHAR* Key)
	{
		const TArray<TSharedPtr<FJsonValue>>* A = nullptr;
		if (O->TryGetArrayField(Key, A) && A->Num() == 3)
		{
			return FVector((*A)[0]->AsNumber(), (*A)[1]->AsNumber(), (*A)[2]->AsNumber());
		}
		return FVector::ZeroVector;
	}

	template <class TFunc>
	void Each(const FObj& O, const TCHAR* Key, const TFunc& Do)
	{
		const TArray<TSharedPtr<FJsonValue>>* A = nullptr;
		if (O->TryGetArrayField(Key, A))
		{
			for (const TSharedPtr<FJsonValue>& V : *A)
			{
				const FObj Child = V.IsValid() ? V->AsObject() : FObj();
				if (Child.IsValid())
				{
					Do(Child);
				}
			}
		}
	}

	TArray<FString> Strings(const FObj& O, const TCHAR* Key)
	{
		TArray<FString> Out;
		O->TryGetStringArrayField(Key, Out);
		return Out;
	}
}

void FStoryShot::CameraAt(float Time, FVector& OutCam, FVector& OutAim) const
{
	// The same curve as camera_at() in Tools/Story/compile_story.py, which checks every framing.
	const float T = FMath::Clamp((Time - Start) / FMath::Max(End - Start, 0.1f), 0.f, 1.f);
	const float Soft = WorldMemory::SmoothStep01(T);
	const float K = Move == TEXT("even") ? 0.85f * T + 0.15f * Soft : Soft;
	const int32 Last = Path.Num() / 2 - 1;
	if (Last < 1)
	{
		OutCam = FMath::Lerp(Cam, CamEnd, double(K));
		OutAim = FMath::Lerp(Aim, AimEnd, double(K));
		return;
	}
	const int32 I = FMath::Min(int32(K * Last), Last - 1);
	const double F = double(K * Last - I);
	const auto Curve = [&](int32 Which)
	{
		const auto P = [&](int32 J) { return Path[FMath::Clamp(I + J, 0, Last) * 2 + Which]; };
		const FVector A = P(-1), B = P(0), C = P(1), D = P(2);
		return (B * 2.0 + (C - A) * F + (A * 2.0 - B * 5.0 + C * 4.0 - D) * F * F + (B * 3.0 - A - C * 3.0 + D) * F * F * F) * 0.5;
	};
	OutCam = Curve(0);
	OutAim = Curve(1);
}

bool FStoryData::Load(FString& OutError)
{
	const FString Path = FPaths::ProjectContentDir() / TEXT("Story/story.json");
	FString Text;
	if (!FFileHelper::LoadFileToString(Text, *Path))
	{
		OutError = FString::Printf(TEXT("Cannot read %s. Run Tools/Story/compile_story.py."), *Path);
		return false;
	}
	FObj Root;
	const TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Text);
	if (!FJsonSerializer::Deserialize(Reader, Root) || !Root.IsValid())
	{
		OutError = FString::Printf(TEXT("%s is not valid JSON: %s"), *Path, *Reader->GetErrorMessage());
		return false;
	}

	Each(Root, TEXT("characters"), [this](const FObj& O)
	{
		FStoryCharacter C;
		C.Id = FName(*Str(O, TEXT("id")));
		C.Name = Str(O, TEXT("name"));
		C.Color = FLinearColor(FColor::FromHex(Str(O, TEXT("color"))));
		C.Height = Num(O, TEXT("height"), 1.75f);
		Characters.Add(C.Id, C);
	});
	Each(Root, TEXT("scenes"), [this](const FObj& O)
	{
		FStoryScene& S = Scenes.AddDefaulted_GetRef();
		S.Id = Str(O, TEXT("id"));
		S.Title = Str(O, TEXT("title"));
		S.Sky = Str(O, TEXT("sky"));
		S.Look = Num(O, TEXT("look"));
		S.Duration = Num(O, TEXT("duration"));
		Each(O, TEXT("lines"), [&S](const FObj& L)
		{
			FStoryLine& N = S.Lines.AddDefaulted_GetRef();
			N.Id = Str(L, TEXT("id")); N.Who = FName(*Str(L, TEXT("who"))); N.Feel = Str(L, TEXT("feel")); N.Mood = Str(L, TEXT("mood")); N.Text = Str(L, TEXT("text"));
			N.Start = Num(L, TEXT("start")); N.End = Num(L, TEXT("end"));
		});
		Each(O, TEXT("art"), [&S](const FObj& L)
		{
			FStoryArt& N = S.Art.AddDefaulted_GetRef();
			N.Type = Str(L, TEXT("type")); N.Start = Num(L, TEXT("start")); N.End = Num(L, TEXT("end"));
			N.Number = int32(Num(L, TEXT("number"))); N.Text = Str(L, TEXT("text")); N.Sub = Str(L, TEXT("sub"));
			for (const FString& W : Strings(L, TEXT("who"))) { N.Who.Add(FName(*W)); }
			Each(L, TEXT("tags"), [&N](const FObj& G)
			{
				N.Tags.Add({ Num(G, TEXT("at")), Num(G, TEXT("until")), Vec(G, TEXT("pos")), Str(G, TEXT("text")), Str(G, TEXT("sub")) });
			});
		});
		Each(O, TEXT("events"), [&S](const FObj& L)
		{
			S.Events.Add({ Num(L, TEXT("t")), Str(L, TEXT("type")), Str(L, TEXT("name")) });
		});
		Each(O, TEXT("poses"), [&S](const FObj& L)
		{
			S.Poses.Add({ Num(L, TEXT("t")), FName(*Str(L, TEXT("who"))), Str(L, TEXT("pose")) });
		});
		Each(O, TEXT("cast"), [&S](const FObj& L)
		{
			S.Cast.Add({ FName(*Str(L, TEXT("who"))), Vec(L, TEXT("pos")), Num(L, TEXT("yaw")), Str(L, TEXT("pose")) });
		});
		Each(O, TEXT("moves"), [&S](const FObj& L)
		{
			S.Moves.Add({ FName(*Str(L, TEXT("who"))), Vec(L, TEXT("pos")), Num(L, TEXT("yaw")), Num(L, TEXT("start")), Num(L, TEXT("end")) });
		});
		Each(O, TEXT("shots"), [&S](const FObj& L)
		{
			FStoryShot& N = S.Shots.AddDefaulted_GetRef();
			N.Start = Num(L, TEXT("start")); N.End = Num(L, TEXT("end")); N.Lens = Num(L, TEXT("lens"), 50.f); N.FStop = Num(L, TEXT("fstop"), 2.f);
			N.Size = Str(L, TEXT("size")); N.Move = Str(L, TEXT("move")); N.Focus = FName(*Str(L, TEXT("focus")));
			N.Cam = Vec(L, TEXT("cam")); N.CamEnd = Vec(L, TEXT("cam_end")); N.Aim = Vec(L, TEXT("aim")); N.AimEnd = Vec(L, TEXT("aim_end"));
			const TArray<TSharedPtr<FJsonValue>>* Stops = nullptr;
			if (L->TryGetArrayField(TEXT("path"), Stops))
			{
				for (const TSharedPtr<FJsonValue>& V : *Stops)
				{
					const TArray<TSharedPtr<FJsonValue>>& P = V->AsArray();
					if (P.Num() == 3) { N.Path.Add(FVector(P[0]->AsNumber(), P[1]->AsNumber(), P[2]->AsNumber())); }
				}
			}
		});
	});
	Each(Root, TEXT("steps"), [this](const FObj& O)
	{
		FStoryStep& S = Steps.AddDefaulted_GetRef();
		S.Id = Str(O, TEXT("id")); S.Type = Str(O, TEXT("type")); S.Scene = Str(O, TEXT("scene")); S.Place = Str(O, TEXT("place"));
		S.Text = Str(O, TEXT("text")); S.Bark = Str(O, TEXT("bark"));
		S.Need = Num(O, TEXT("count")) + Num(O, TEXT("share")) + Num(O, TEXT("seconds"));
		S.bHunterArrives = Flag(O, TEXT("arrive")); S.bEndsHunt = Flag(O, TEXT("ends_hunt")); S.bRestoreAll = Flag(O, TEXT("restore_all"));
	});
	Each(Root, TEXT("places"), [this](const FObj& O)
	{
		Places.Add(Str(O, TEXT("id")), { Vec(O, TEXT("pos")), Num(O, TEXT("radius"), 200.f) });
	});
	Each(Root, TEXT("barks"), [this](const FObj& O)
	{
		Barks.Add(Str(O, TEXT("kind")), Strings(O, TEXT("lines")));
	});
	if (Scenes.IsEmpty() || Steps.IsEmpty())
	{
		OutError = TEXT("story.json has no scenes or no steps.");
		return false;
	}
	return true;
}

const FStoryScene* FStoryData::FindScene(const FString& Id) const
{
	return Scenes.FindByPredicate([&Id](const FStoryScene& S) { return S.Id == Id; });
}
