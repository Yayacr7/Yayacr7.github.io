using UnrealBuildTool;

public class Rekindle : ModuleRules
{
	public Rekindle(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

		// Lets every file include "Core/...", "World/..." from the module root.
		PublicIncludePaths.Add(ModuleDirectory);

		PublicDependencyModuleNames.AddRange(new string[]
		{
			"Core", "CoreUObject", "Engine", "InputCore", "EnhancedInput", "DeveloperSettings",
			"AIModule", "NavigationSystem", "Niagara",
			"CinematicCamera", "LevelSequence", "MovieScene",
			"Json", "RenderCore", "RHI", "Slate", "SlateCore"
		});
	}
}
