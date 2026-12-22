using UnrealBuildTool;

public class Despertar : ModuleRules
{
    public Despertar(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        CppStandard = CppStandardVersion.Cpp20;
        PrivateDependencyModuleNames.AddRange(new string[] {
            "Core", "CoreUObject", "Engine", "InputCore", "RHI", "RenderCore",
            "ImageCore", "ImageWrapper", "AudioMixer"
        });
    }
}
