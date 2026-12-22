#pragma once
#include "SchoolSim.h"

namespace Mensageiro {
inline constexpr int AtlasW=2048,AtlasH=1664;
using Frame = std::array<Color,Width*Height>;

struct Layout {
    double x,y,scale;
    static Layout fit(int w,int h);
    V project(V point) const { return {(point.x-x)/scale,(point.y-y)/scale}; }
};

struct TouchPad {
    inline static constexpr V Stick{52,216}, Attack{439,217}, Dash{378,225}, Diagnostic{457,17};
    bool visible=false;
    int owner=-1;
    V thumb{};
    std::array<bool,10> held{};
    void finger(Input& input,int slot,V point,bool down);
    void clear();
};

class Pixels {
    Frame* buffer=nullptr;
    const Color* sheet=nullptr;
    V scroll{};
    void dot(int x,int y,Color ink,int alpha=255);
    void box(int x,int y,int w,int h,Color ink,int alpha=255);
    void stroke(V a,V b,Color ink,int size=1,int alpha=255);
    void oval(V origin,double rx,double ry,Color ink,int alpha=255);
    void ring(V origin,double radius,Color ink,double portion=1,int alpha=255);
    void image(Crop clip,int x,int y,int opacity=255);
    void text(int x,int y,const char* str,Color ink);
    void sprite(int tile,V feet,bool flip,double sx,double sy,double lean,int white,int opacity);
    void actor(const Actor& a,const Mob* m,const Hero* p);
    void warning(const Mob& m);
    void slash(const Hero& p);
    void overlay(const Game& game,const TouchPad& pad);
public:
    void draw(const Game& game,const TouchPad& pad,const Color* atlas,Frame& out);
};
}
