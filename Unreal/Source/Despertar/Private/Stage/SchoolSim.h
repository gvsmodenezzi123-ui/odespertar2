#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstddef>

namespace Mensageiro {
using Color = std::uint32_t;
inline constexpr int Width=480, Height=270, FloorTop=118;
inline constexpr double Step=1.0/60.0;
inline constexpr double Tau=6.283185307179586;

struct V {
    double x=0, y=0;
    V operator+(V b) const { return {x+b.x,y+b.y}; }
    V operator-(V b) const { return {x-b.x,y-b.y}; }
    V operator*(double k) const { return {x*k,y*k}; }
    double dot(V b) const { return x*b.x+y*b.y; }
    double length() const { return std::sqrt(dot(*this)); }
    V unit() const { const double d=length(); return d>0 ? *this*(1/d) : V{}; }
    V perp() const { return {-y,x}; }
};
inline int rounded(double x) { return static_cast<int>(std::floor(x+.5)); }
inline double limit(double x,double lo,double hi) { return std::clamp(x,lo,hi); }

struct Crop { int x,y,w,h; };
struct Prop { int x,y,w,h,height,tile; };
struct Door { int from,to,side,y,half,spawnX,spawnY; bool locked; };
struct Spawn { int type,x,y; };
struct Room {
    const char *key,*zone,*name;
    int w,h,background,badge,firstProp,propCount,firstDoor,doorCount,firstSpawn,spawnCount;
};
#include "SchoolMap.inl"
inline constexpr int SealedGym=5;

template<class T, int Capacity> struct Pool {
    std::array<T,Capacity> slots{};
    int activeCount=0, poolMisses=0;
    T* acquire() {
        if(activeCount==Capacity) { ++poolMisses; return nullptr; }
        auto& item=slots[activeCount++];
        item=T{};
        return &item;
    }
    void release(int i) {
        if(i<0 || i>=activeCount) return;
        --activeCount;
        if(i!=activeCount) slots[i]=slots[activeCount];
    }
    void clear() { activeCount=0; }
};

enum class Action { Attack, Dash, Retry, Debug, Boxes, Grid, Pulse3, Pulse4, Pulse5, Pulse6, Count };
struct Input {
    struct Queue {
        std::array<double,8> expiry{};
        int first=0,count=0;
        void expire(double now);
        void add(double now);
        bool take(double now);
    };
    V axis{};
    double time=0;
    std::array<Queue,static_cast<int>(Action::Count)> queues{};
    void press(Action a) { queues[static_cast<int>(a)].add(time); }
    bool take(Action a) { return queues[static_cast<int>(a)].take(time); }
    void clear(Action a) { queues[static_cast<int>(a)]={}; }
    static V analog(V displacement);
};

struct Camera {
    V origin{}, view{}, impulse{};
    double left=0, duration=0;
    void shake(V force, double seconds=.12) { impulse=force; left=duration=seconds; }
    void follow(const Room& room,V target,double dt);
};

enum class State { Idle, Move, Attack, Dash, Stagger, Down, Chase, Kite, Windup, Rush, Retreat, Recover, Defeated };
enum class Phase { None, Windup, Active, FollowThrough, Recovery };
enum class Kind { Rusher, Zoner, Bruiser };
enum class Cue { Rusher, Zoner, Bruiser, Shot, Slam, Break, Swing, Hit, Hurt, Dash, Level, Pulse };
struct Sound { Cue cue=Cue::Hit; int stage=1; };

struct Actor {
    V pos{},face{1,0},velocity{};
    State state=State::Idle;
    int hp=150,maxHp=150,radius=9,flash=0,timer=0;
    double animation=0;
};
struct Hero : Actor {
    int level=1,xp=0,nextXp=60,damage=20,tension=100,maxTension=100;
    int combo=0,chain=0,attackFrame=0,cooldown=0,immune=0;
    std::uint64_t swing=0;
    Phase phase=Phase::None;
    bool queued=false;
};
struct Mob : Actor {
    Kind kind=Kind::Rusher;
    int poise=0,repair=0;
    std::uint64_t age=0,lastSwing=0;
    V aim{};
    double reach=0;
};
struct Projectile { V pos{},velocity{}; double remaining=0; int damage=0; };
struct Particle { V pos{},velocity{}; double z=12,vz=0; Color color=0; int life=0; };
struct DamageNumber { V pos{}; int amount=0; Color color=0; int life=34; };

struct FrameData {
    int windup,active,follow,recovery,hitstop,cancelDash,reach;
    double power,advance,kick;
};
inline constexpr FrameData Combo[]={
    {3,4,3,6,3,9,43,1,1.4,75}, {4,5,4,6,4,12,47,1.25,1.9,99},
    {7,6,5,9,6,18,54,2.2,3.1,235}
};
struct Archetype {
    int health,radius,speed,warning,reach,damage,xp;
    double mass;
    Color color;
};
inline constexpr Archetype Specs[]={
    {52,10,61,35,122,16,28,.95,0xff6b61},
    {44,9,49,49,197,13,34,.8,0x72e9ff},
    {124,15,40,57,52,29,45,2.5,0xffc054}
};
inline const Archetype& spec(Kind k) { return Specs[static_cast<int>(k)]; }
inline constexpr int SlamRadius=39, ShotSpeed=177, DashFrames=12, DashCooldown=39;

class Grid {
    static constexpr int MaxCells=64*30;
    std::array<int,MaxCells> cost{},queue{};
    int cols=0,rows=0,goal=-1;
    const Room* map=nullptr;
    V center(int i) const;
    int nearest(V pos) const;
public:
    void load(const Room& room);
    void move(Actor& a,V delta) const;
    bool blocked(V pos,double radius) const;
    double distance(V pos,V dir,double range,double radius) const;
    V path(V pos,V target);
};

struct Game {
    Game();
    Hero player{};
    Camera camera{};
    Grid grid{};
    Input input{};
    Pool<Mob,12> mobs;
    Pool<Projectile,32> shots;
    Pool<Particle,192> particles;
    Pool<DamageNumber,48> numbers;
    std::array<Sound,48> sounds{};
    int soundCount=0,hitstop=0,roomIndex=0,visits=0,doorWait=0;
    std::uint64_t ticks=0;
    bool debug=false,boxes=false,showGrid=false;
    double accumulator=0,frameMs=0;
    int fps=0;
    const Room& room() const { return Rooms[roomIndex]; }
    int activeCount() const;
    int poolMisses() const;
    void advance(double seconds);
    bool tryPass(double dx);
    Mob* spawn(Kind kind,V where);
    bool hurt(int damage,V dir);
    void play(Cue cue,int stage=1);

private:
    V arrival{130,220};
    int frames=0;
    double fpsTime=0;
    void enter(int target,V point,bool initial=false);
    void tick();
    bool updatePlayer();
    void beginAttack(bool moving);
    void swingStep();
    void impact(Mob& enemy,const FrameData& data);
    void gain(int xp);
    void updateEnemy(Mob& m);
    void track(Mob& m);
    void fire(Mob& m);
    void updateShots();
    void effects();
    void burst(V where,V direction,Color color,int count);
    void number(V pos,int amount,Color color);
};
} // namespace Mensageiro
