#include "DespertarAudio.h"

class FDespertarGenerator final : public ISoundGenerator
{
    TSharedPtr<Mensageiro::SoundPipe, ESPMode::ThreadSafe> Pipe;
    Mensageiro::Mixer Mixer;
    int32 Channels;
public:
    FDespertarGenerator(const FSoundGeneratorInitParams& Params,
                        TSharedPtr<Mensageiro::SoundPipe, ESPMode::ThreadSafe> InPipe)
        : Pipe(MoveTemp(InPipe)), Mixer(Params.SampleRate), Channels(FMath::Max(1,Params.NumChannels)) {}

    virtual int32 OnGenerateAudio(float* OutAudio, int32 NumSamples) override
    {
        Mixer.generate(*Pipe, OutAudio, NumSamples, Channels);
        return NumSamples;
    }
};

UDespertarAudio::UDespertarAudio(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer)
{
    NumChannels=1;
    bAutoActivate=false;
    Pipe=MakeShared<Mensageiro::SoundPipe,ESPMode::ThreadSafe>();
}

ISoundGeneratorPtr UDespertarAudio::CreateSoundGenerator(const FSoundGeneratorInitParams& InParams)
{
    return MakeShared<FDespertarGenerator,ESPMode::ThreadSafe>(InParams,Pipe);
}

void UDespertarAudio::Emit(Mensageiro::Sound Event)
{
    Pipe->push(Event);
}
