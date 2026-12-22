#pragma once
#include "SchoolSim.h"
#include <atomic>

namespace Mensageiro {
// Um produtor na thread do jogo e um consumidor na thread do mixer.
struct SoundPipe {
    std::array<Sound,128> queue{};
    std::atomic<unsigned> head{0}, tail{0};
    void push(Sound s) {
        const auto i=head.load(std::memory_order_relaxed);
        const auto next=(i+1)%128;
        if(next==tail.load(std::memory_order_acquire)) return;
        queue[i]=s;
        head.store(next,std::memory_order_release);
    }
    bool pop(Sound& s) {
        const auto j=tail.load(std::memory_order_relaxed);
        if(j==head.load(std::memory_order_acquire)) return false;
        s=queue[j];
        tail.store((j+1)%128,std::memory_order_release);
        return true;
    }
};

class Mixer {
    enum class Wave { Saw, Sine, Triangle, Square };
    struct Tone { double hz, end, duration; Wave shape; };
    inline static constexpr Tone Tones[]={
        {255,510,.16,Wave::Saw}, {578,1100,.28,Wave::Sine}, {152,58,.42,Wave::Triangle},
        {820,250,.18,Wave::Sine}, {112,32,.24,Wave::Triangle}, {980,185,.16,Wave::Square},
        {490,110,.09,Wave::Triangle}, {196,50,.12,Wave::Triangle}, {235,48,.18,Wave::Saw},
        {530,95,.12,Wave::Triangle}, {523,1046,.33,Wave::Sine}, {392,660,.09,Wave::Triangle}
    };
    struct Voice {
        Tone tone{};
        double phase=0,increment=0,sweep=1;
        int age=0,length=0;
    };
    std::array<Voice,16> voices{};
    unsigned next=0;
    double rate;
    void start(Sound s) {
        auto& v=voices[next++%voices.size()];
        v={};
        v.tone=Tones[static_cast<int>(s.cue)];
        v.length=rounded(rate*v.tone.duration);
        v.increment=v.tone.hz*(s.stage==3?.72:s.stage==2?1.13:1)/rate;
        v.sweep=std::pow(v.tone.end/v.tone.hz,1./v.length);
    }
public:
    explicit Mixer(double sampleRate) : rate(sampleRate) {}
    void generate(SoundPipe& pipe,float* out,int samples,int channels) {
        Sound s;
        while(pipe.pop(s)) start(s);
        for(int i=0;i<samples;) {
            double mix=0;
            for(auto& v:voices) {
                if(v.age>=v.length) continue;
                const double x=v.phase;
                const double signal=v.tone.shape==Wave::Saw?2*x-1:v.tone.shape==Wave::Square?(x<.5?1.:-1.):
                    v.tone.shape==Wave::Sine?std::sin(Tau*x):1-4*std::abs(x-.5);
                const double fall=1.-double(v.age)/v.length;
                const double gain=v.tone.shape==Wave::Triangle?.2:.074;
                mix+=signal*gain*std::min(1.,v.age/(.006*rate))*fall*fall*fall;
                ++v.age;
                v.phase+=v.increment;
                v.phase-=std::floor(v.phase);
                v.increment*=v.sweep;
            }
            const float sample=static_cast<float>(limit(mix,-.95,.95));
            for(int c=0;c<channels && i<samples;++c) out[i++]=sample;
        }
    }
};
}
