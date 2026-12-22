#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"
#include "DespertarGameMode.generated.h"

class UDespertarAudio;
class UTexture2D;
struct FDespertarSession;
struct FDespertarDisplay;

UCLASS()
class ADespertarGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ADespertarGameMode();
};

UCLASS()
class ADespertarController : public APlayerController
{
    GENERATED_BODY()
public:
    ADespertarController();

    UFUNCTION(BlueprintPure, Category="Despertar")
    FName GetSchoolRoom() const;
    UFUNCTION(BlueprintPure, Category="Despertar")
    int32 GetShinHP() const;
    UFUNCTION(BlueprintPure, Category="Despertar")
    int32 GetSchoolLevel() const;
    UFUNCTION(BlueprintImplementableEvent, Category="Despertar")
    void OnSchoolRoomChanged(FName RoomKey, FName Zone);

protected:
    virtual void BeginPlay() override;
    virtual void PlayerTick(float DeltaTime) override;
    virtual void SetupInputComponent() override;
    virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;
private:
    friend class ADespertarHUD;
    TSharedPtr<FDespertarSession> Session;
    UPROPERTY(VisibleAnywhere, Category="Despertar")
    TObjectPtr<UDespertarAudio> Synth;
    void FingerPressed(ETouchIndex::Type Finger,FVector Position);
    void FingerMoved(ETouchIndex::Type Finger,FVector Position);
    void FingerReleased(ETouchIndex::Type Finger,FVector Position);
    void FingerEvent(ETouchIndex::Type Finger,FVector Position,bool bDown);
    void PublishRoom();
};

UCLASS()
class ADespertarHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
protected:
    virtual void BeginPlay() override;
private:
    UPROPERTY(Transient)
    TObjectPtr<UTexture2D> Surface;
    TSharedPtr<FDespertarDisplay> Display;
};
