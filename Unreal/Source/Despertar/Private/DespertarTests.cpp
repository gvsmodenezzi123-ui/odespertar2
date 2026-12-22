#include "CoreMinimal.h"

#if WITH_DEV_AUTOMATION_TESTS
#include "DespertarGameMode.h"
#include "ImageCore.h"
#include "ImageUtils.h"
#include "Misc/AutomationTest.h"
#include "Misc/Paths.h"
#include "Stage/SchoolPixels.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FDespertarContentTest, "Despertar.Etapa2.Conteudo",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FDespertarContentTest::RunTest(const FString&)
{
    const auto* Mode = GetDefault<ADespertarGameMode>();
    TestTrue(TEXT("Controlador local"), Mode->PlayerControllerClass == ADespertarController::StaticClass());
    TestTrue(TEXT("HUD de pixels"), Mode->HUDClass == ADespertarHUD::StaticClass());
    const FString File = FPaths::Combine(FPaths::ProjectContentDir(), TEXT("Pixel/School.png"));
    FImage Sheet;
    if (!TestTrue(TEXT("Leitura do atlas pela Unreal"), FImageUtils::LoadImage(*File, Sheet))) return false;
    TestTrue(TEXT("Formato do atlas"), Sheet.Format == ERawImageFormat::BGRA8 && Sheet.NumSlices == 1);
    TestTrue(TEXT("Dimensões do atlas"), Sheet.SizeX == Mensageiro::AtlasW && Sheet.SizeY == Mensageiro::AtlasH);
    return true;
}

IMPLEMENT_SIMPLE_AUTOMATION_TEST(FDespertarSchoolTest, "Despertar.Etapa2.Travessia",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::EngineFilter)

bool FDespertarSchoolTest::RunTest(const FString&)
{
    Mensageiro::Game Model;
    TestTrue(TEXT("Quarto seguro"), Model.roomIndex == 0 && Model.mobs.activeCount == 0);
    Model.input.axis = {1,0};
    for (int32 N = 0; N < 1850; ++N) Model.advance(Mensageiro::Step);
    TestEqual(TEXT("Pátio interno"), Model.roomIndex, 2);
    TestEqual(TEXT("HP do percurso de referência"), Model.player.hp, 102);
    TestEqual(TEXT("Falhas de alocação"), Model.poolMisses(), 0);
    TestFalse(TEXT("Passagem do ginásio"), Model.tryPass(1.0));
    return true;
}
#endif
