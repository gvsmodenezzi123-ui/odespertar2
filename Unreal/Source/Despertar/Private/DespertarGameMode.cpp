#include "DespertarGameMode.h"
#include "DespertarAudio.h"
#include "Stage/SchoolPixels.h"
#include "Components/InputComponent.h"
#include "Engine/Canvas.h"
#include "Engine/Texture2D.h"
#include "ImageCore.h"
#include "ImageUtils.h"
#include "Misc/Paths.h"
#include "RHI.h"

struct FDespertarSession
{
    Mensageiro::Game Game;
    Mensageiro::TouchPad Pad;
};

struct FDespertarDisplay
{
    struct FUpload { Mensageiro::Frame Pixels; };
    TArray<Mensageiro::Color> Atlas;
    Mensageiro::Pixels Raster;
    TSharedPtr<FUpload,ESPMode::ThreadSafe> Buffers[3];

    bool Load()
    {
        const FString Path=FPaths::Combine(FPaths::ProjectContentDir(),TEXT("Pixel/School.png"));
        FImage Image;
        if (!FImageUtils::LoadImage(*Path,Image) ||
            Image.SizeX!=Mensageiro::AtlasW || Image.SizeY!=Mensageiro::AtlasH ||
            Image.Format!=ERawImageFormat::BGRA8 || Image.NumSlices!=1)
        {
            UE_LOG(LogTemp,Error,TEXT("Atlas ausente ou incorreto: %s"),*Path);
            return false;
        }
        Atlas.SetNumUninitialized(Image.SizeX*Image.SizeY);
        FMemory::Memcpy(Atlas.GetData(),Image.RawData.GetData(),Atlas.Num()*sizeof(Mensageiro::Color));
        for (auto& Buffer : Buffers) Buffer=MakeShared<FUpload,ESPMode::ThreadSafe>();
        return true;
    }

    void Upload(const FDespertarSession& Run,UTexture2D* Texture)
    {
        // A tarefa do render mantém uma referência até terminar a cópia.
        // Nunca escrevemos num buffer ainda em uso pela GPU.
        static const FUpdateTextureRegion2D Region(0,0,0,0,Mensageiro::Width,Mensageiro::Height);
        for (auto& Buffer : Buffers)
        {
            if (!Buffer.IsUnique()) continue;
            Raster.draw(Run.Game,Run.Pad,Atlas.GetData(),Buffer->Pixels);
            Texture->UpdateTextureRegions(0,1,&Region,Mensageiro::Width*4,4,
                reinterpret_cast<uint8*>(Buffer->Pixels.data()),
                [KeepAlive=Buffer](uint8*,const FUpdateTextureRegion2D*){ (void)KeepAlive; });
            return;
        }
    }
};

ADespertarGameMode::ADespertarGameMode()
{
    DefaultPawnClass=nullptr;
    PlayerControllerClass=ADespertarController::StaticClass();
    HUDClass=ADespertarHUD::StaticClass();
}

ADespertarController::ADespertarController()
{
    Synth=CreateDefaultSubobject<UDespertarAudio>(TEXT("SomDoColegio"));
    Synth->SetupAttachment(GetRootComponent());
    bShowMouseCursor=true;
    bEnableTouchEvents=true;
}

void ADespertarController::BeginPlay()
{
    Super::BeginPlay();
    if (!IsLocalController()) return;
    Session=MakeShared<FDespertarSession>();
#if PLATFORM_IOS || PLATFORM_ANDROID
    Session->Pad.visible=true;
#endif
    SetInputMode(FInputModeGameOnly());
    Synth->Start();
    PublishRoom();
}

void ADespertarController::EndPlay(const EEndPlayReason::Type Reason)
{
    Synth->Stop();
    Session.Reset();
    Super::EndPlay(Reason);
}

FName ADespertarController::GetSchoolRoom() const
{
    return Session.IsValid() ? FName(UTF8_TO_TCHAR(Session->Game.room().key)) : NAME_None;
}
int32 ADespertarController::GetShinHP() const { return Session.IsValid()?Session->Game.player.hp:0; }
int32 ADespertarController::GetSchoolLevel() const { return Session.IsValid()?Session->Game.player.level:0; }
void ADespertarController::PublishRoom()
{
    OnSchoolRoomChanged(GetSchoolRoom(),FName(UTF8_TO_TCHAR(Session->Game.room().zone)));
}

void ADespertarController::SetupInputComponent()
{
    Super::SetupInputComponent();
    InputComponent->BindTouch(IE_Pressed,this,&ADespertarController::FingerPressed);
    InputComponent->BindTouch(IE_Repeat,this,&ADespertarController::FingerMoved);
    InputComponent->BindTouch(IE_Released,this,&ADespertarController::FingerReleased);
}
void ADespertarController::FingerEvent(ETouchIndex::Type Finger,FVector Position,bool bDown)
{
    if (!Session.IsValid()) return;
    int32 W=0,H=0;
    GetViewportSize(W,H);
    const auto Layout=Mensageiro::Layout::fit(W,H);
    Session->Pad.finger(Session->Game.input,static_cast<int>(Finger),
        Layout.project({Position.X,Position.Y}),bDown);
}
void ADespertarController::FingerPressed(ETouchIndex::Type Finger,FVector Pos) { FingerEvent(Finger,Pos,true); }
void ADespertarController::FingerMoved(ETouchIndex::Type Finger,FVector Pos) { FingerEvent(Finger,Pos,true); }
void ADespertarController::FingerReleased(ETouchIndex::Type Finger,FVector Pos) { FingerEvent(Finger,Pos,false); }

void ADespertarController::PlayerTick(float DeltaTime)
{
    Super::PlayerTick(DeltaTime);
    if (!Session.IsValid()) return;
    using Mensageiro::Action;
    auto& Run=*Session;
    auto& Model=Run.Game;
    auto& Controls=Model.input;
    const auto Tap=[this](const FKey& Key) { return WasInputKeyJustPressed(Key); };
    const auto Held=[this,&Tap](const FKey& Key) { return IsInputKeyDown(Key) || Tap(Key); };
    const double X=int(Held(EKeys::D)||Held(EKeys::Right))-int(Held(EKeys::A)||Held(EKeys::Left));
    const double Y=int(Held(EKeys::S)||Held(EKeys::Down))-int(Held(EKeys::W)||Held(EKeys::Up));
    const auto Stick=Mensageiro::Input::analog({GetInputAnalogKeyState(EKeys::Gamepad_LeftX),
                                             -GetInputAnalogKeyState(EKeys::Gamepad_LeftY)});
    Controls.axis=Run.Pad.owner>=0 ? Run.Pad.thumb :
        Stick.length()>0 ? Stick : Mensageiro::V{X,Y};

    if (Tap(EKeys::J)||Tap(EKeys::Z)||Tap(EKeys::X)||Tap(EKeys::LeftMouseButton)||
        Tap(EKeys::Gamepad_FaceButton_Bottom)) Controls.press(Action::Attack);
    if (Tap(EKeys::K)||Tap(EKeys::C)||Tap(EKeys::LeftShift)||Tap(EKeys::RightShift)||
        Tap(EKeys::Gamepad_FaceButton_Right)) Controls.press(Action::Dash);
    if (Tap(EKeys::R)) Controls.press(Action::Retry);
    if (Tap(EKeys::F3)||Tap(EKeys::Tab)) Controls.press(Action::Debug);
    if (Tap(EKeys::H)) Controls.press(Action::Boxes);
    if (Tap(EKeys::G)) Controls.press(Action::Grid);
    if (Tap(EKeys::Three)) Controls.press(Action::Pulse3);
    if (Tap(EKeys::Four)) Controls.press(Action::Pulse4);
    if (Tap(EKeys::Five)) Controls.press(Action::Pulse5);
    if (Tap(EKeys::Six)) Controls.press(Action::Pulse6);
    const int Visits=Model.visits;
    Model.advance(DeltaTime);
    for (int i=0;i<Model.soundCount;++i) Synth->Emit(Model.sounds[i]);
    if (Visits!=Model.visits) PublishRoom();
}

void ADespertarHUD::BeginPlay()
{
    Super::BeginPlay();
    Display=MakeShared<FDespertarDisplay>();
    if (!Display->Load()) return;
    Surface=UTexture2D::CreateTransient(Mensageiro::Width,Mensageiro::Height,PF_B8G8R8A8);
    if (!Surface) return;
    Surface->Filter=TF_Nearest;
    Surface->AddressX=TA_Clamp;
    Surface->AddressY=TA_Clamp;
    Surface->NeverStream=true;
    Surface->SRGB=true;
    Surface->UpdateResource();
}

void ADespertarHUD::DrawHUD()
{
    Super::DrawHUD();
    const auto* PC=Cast<ADespertarController>(PlayerOwner.Get());
    if (!Canvas || !PC || !PC->Session.IsValid()) return;
    DrawRect(FLinearColor::Black,0,0,Canvas->SizeX,Canvas->SizeY);
    if (!Surface || !Display.IsValid())
    {
        DrawText(TEXT("Erro ao carregar Content/Pixel/School.png"),FLinearColor::White,20,24);
        return;
    }
    Display->Upload(*PC->Session,Surface);
    const auto View=Mensageiro::Layout::fit(Canvas->SizeX,Canvas->SizeY);
    DrawTexture(Surface,float(View.x),float(View.y),
        float(View.scale*Mensageiro::Width),float(View.scale*Mensageiro::Height),
        0,0,1,1,FLinearColor::White,BLEND_Opaque);
}
