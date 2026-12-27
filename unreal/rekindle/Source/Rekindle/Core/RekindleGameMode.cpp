#include "Core/RekindleGameMode.h"
#include "Player/RekindleCharacter.h"
#include "UI/RekindleHUD.h"

ARekindleGameMode::ARekindleGameMode()
{
	DefaultPawnClass = ARekindleCharacter::StaticClass();
	HUDClass = ARekindleHUD::StaticClass();
}
