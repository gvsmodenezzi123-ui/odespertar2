#pragma once
#include "CoreMinimal.h"
#include "Components/SynthComponent.h"
#include "Sound/SoundGenerator.h"
#include "Stage/SchoolAudio.h"
#include "DespertarAudio.generated.h"

UCLASS()
class UDespertarAudio final : public USynthComponent
{
    GENERATED_BODY()
public:
    UDespertarAudio(const FObjectInitializer& ObjectInitializer);
    virtual ISoundGeneratorPtr CreateSoundGenerator(const FSoundGeneratorInitParams& InParams) override;
    void Emit(Mensageiro::Sound Event);
private:
    TSharedPtr<Mensageiro::SoundPipe, ESPMode::ThreadSafe> Pipe;
};
