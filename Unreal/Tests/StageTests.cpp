#include "SchoolSim.h"
#include "SchoolPixels.h"
#include "SchoolAudio.h"
#include <cassert>
#include <cstdlib>
#include <cmath>
#include <iostream>
#include <fstream>
#include <string>
#include <vector>
#include <memory>
#include <iomanip>

using namespace Mensageiro;
static int passed=0;
static void ok(const char* label) { std::cout<<"ok "<<++passed<<" - "<<label<<"\n"; }
static bool closeTo(double a,double b) { return std::abs(a-b)<1e-6; }
static void frames(Game& g,int count=1) { while(count-->0) g.advance(Step); }
static void attack(Game& g) { g.input.press(Action::Attack); frames(g); }
static void cycle(Game& g) {
    attack(g);
    for(int n=0;n<70 && g.player.state==State::Attack;++n) frames(g);
    assert(g.player.state==State::Idle);
}

static void clockTests() {
    for(int hz:{30,60,90,120,144,240}) {
        Game g;
        g.input.axis={1,0};
        for(int i=0;i<hz;++i) g.advance(1./hz);
        assert(g.ticks==60 && closeTo(g.player.pos.x,242));
        g.advance(1.);
        assert(g.ticks==63);
    }
    ok("60 Hz, delta limitado e velocidade independente do monitor");
    Input in;
    in.press(Action::Dash);
    in.time=.119;
    assert(in.take(Action::Dash) && !in.take(Action::Dash));
    in.press(Action::Attack);
    in.time+=.12;
    assert(!in.take(Action::Attack));
    ok("consumo único em 120 ms");
    for(int i=0;i<4;++i) {
        Game g; g.input.press(static_cast<Action>(static_cast<int>(Action::Pulse3)+i));
        frames(g);
        g.input.press(Action::Attack);
        g.input.press(Action::Debug);
        frames(g,i+2);
        assert(g.player.state==State::Idle && g.debug && g.hitstop==0);
        frames(g);
        assert(g.player.state==State::Attack);
    }
    ok("hitstop 3 a 6 preserva entrada e diagnóstico");
    Game g;
    g.input.axis={1,1};
    frames(g,60);
    assert(closeTo((g.player.pos-V{130,220}).length(),112));
    ok("diagonal normalizada");
    for(const auto& r:Rooms) {
        for(int ax:{-1,1}) for(int ay:{-1,1}) {
            Camera cam;
            cam.shake(V{ax*300.,ay*300.});
            cam.follow(r,{ax>0?r.w-16.:16.,ay>0?r.h-14.:127.},Step);
            assert(cam.view.x>=0 && cam.view.x+Width<=r.w && cam.view.y>=0 && cam.view.y+Height<=r.h);
        }
    }
    ok("câmera e tremor nos cantos");
}

static void roomTests() {
    assert(std::size(Rooms)==6 && std::size(Doors)==12);
    int open=0;
    for(const auto& d:Doors) {
        int reverse=0;
        for(const auto& r:Doors) if(r.from==d.to && r.to==d.from && r.locked==d.locked) ++reverse;
        assert(reverse==1);
        if(!d.locked) ++open;
        Grid grid; grid.load(Rooms[d.to]);
        assert(!grid.blocked({double(d.spawnX),double(d.spawnY)},9));
        assert(d.locked==(d.from==SealedGym || d.to==SealedGym));
    }
    assert(open==10);
    ok("cinco pares abertos e um par selado, chegadas livres");
    Game g;
    g.player.hp=93;
    const Mob* first=g.mobs.slots.data();
    const int edges[]={0,2,7,10,4,8,6,3,9,1};
    for(int n=0;n<100;++n) for(int idx:edges) {
        const auto& d=Doors[idx];
        assert(g.roomIndex==d.from);
        g.player.pos={d.side<0?17.:g.room().w-17.,double(d.y)};
        g.player.immune=0;
        g.input.axis={double(d.side),0};
        *g.shots.acquire()={g.player.pos,{0,0},89,90};
        g.particles.acquire();
        g.numbers.acquire();
        if(g.mobs.activeCount) g.mobs.release(0);
        frames(g);
        assert(g.roomIndex==d.to && g.doorWait==15 && g.player.immune==54);
        assert(g.player.pos.x==d.spawnX && g.player.pos.y==d.spawnY && g.player.hp==93);
        assert(g.activeCount()==g.room().spawnCount && g.mobs.activeCount==g.activeCount());
        assert(first==g.mobs.slots.data());
        for(int i=0;i<g.mobs.activeCount;++i) {
            const Mob& m=g.mobs.slots[i];
            assert(m.hp==m.maxHp && m.state==State::Idle && m.flash==0);
            assert(!g.grid.blocked(m.pos,m.radius));
        }
        g.input.axis={};
        frames(g,15);
    }
    assert(g.poolMisses()==0);
    ok("1.000 travessias sem tiro residual, perda de HP ou poolMisses");
    g.player.pos={560,220};
    assert(g.tryPass(1));
    g.player.pos={16,220};
    frames(g,14);
    assert(!g.tryPass(-1));
    frames(g);
    assert(g.tryPass(-1));
    ok("intervalo de 15 passos entre portas");
    Game walk;
    walk.input.axis={1,0};
    // Trajeto de referência da versão web 59c4a92 com direita pressionada.
    struct Arrival { int room, tick, hp; };
    for(auto dest : {Arrival{1,231,150}, Arrival{3,654,118}, Arrival{4,978,102}, Arrival{2,1353,102}}) {
        for(int t=0;t<550 && walk.roomIndex!=dest.room;++t) frames(walk);
        assert(walk.roomIndex==dest.room && walk.player.hp==dest.hp);
        assert(walk.ticks==static_cast<std::uint64_t>(dest.tick));
        assert(walk.player.pos.x==52 && walk.player.pos.y==220);
    }
    frames(walk,497);
    assert(walk.roomIndex==2 && walk.player.pos.x==848 && walk.player.hp==102 && !walk.tryPass(1));
    ok("percurso integral a pé e ginásio bloqueado");
    Pool<Mob,3> pool;
    assert(pool.acquire() && pool.acquire() && pool.acquire() && !pool.acquire() && pool.poolMisses==1);
    pool.release(1);
    assert(pool.acquire() && pool.poolMisses==1);
    ok("esgotamento e reuso do pool");
    Grid grid;
    grid.load(Rooms[1]);
    Actor m; m.pos={452,145};
    grid.move(m,{-180,0});
    assert(closeTo(m.pos.x,435) && !grid.blocked(m.pos,9));
    assert(grid.distance(m.pos,{-1,0},100,2)<10);
    ok("parede detém impulso e linha de ataque");
}
static void combatTests() {
    {
        Game g; Mob* m=g.spawn(Kind::Rusher,{230,220}); m->age=30;
        frames(g);
        assert(m->state==State::Windup && m->timer==35);
        g.player.pos.y+=64;
        frames(g,34); assert(m->state==State::Windup);
        frames(g); assert(m->state==State::Rush);
        for(int i=0;i<50 && m->state!=State::Retreat;++i) frames(g);
        assert(m->state==State::Retreat && g.player.hp==150);
        const double x=m->pos.x; frames(g,8); assert(m->pos.x>x);
        ok("investida travada e recuo após erro");
    }
    {
        Game g; Mob* m=g.spawn(Kind::Zoner,{270,220}); m->age=30;
        frames(g,49);
        assert(m->state==State::Windup && g.shots.activeCount==0);
        frames(g);
        assert(g.shots.activeCount==1 && g.player.hp==150);
        frames(g,47);
        assert(g.player.hp==137 && g.shots.activeCount==0);
        ok("disparo em 49 passos, dano só no contato");
    }
    for(double edge:{-.5,.5}) {
        Game g; Mob* m=g.spawn(Kind::Bruiser,{168,220}); m->age=30; frames(g);
        g.player.pos=m->aim+V{0,48+edge};
        frames(g,56);
        assert(g.player.hp==150); frames(g);
        assert(g.player.hp==(edge>0?150:121));
    }
    ok("limite da área de esmagamento e aviso de 57 passos");
    {
        Game g; Mob* m=g.spawn(Kind::Bruiser,{164,220});
        for(int i=0;i<3;++i) {
            const auto data=Combo[i];
            g.input.press(Action::Attack); frames(g,data.windup);
            assert(g.player.phase==Phase::Windup);
            frames(g);
            assert(m->flash==2 && m->poise==2-i && g.hitstop==data.hitstop);
            const auto hp=m->hp;
            frames(g); assert(m->flash==1);
            frames(g); assert(!m->flash && g.player.attackFrame==data.windup+1);
            for(int j=0;j<60 && g.player.state!=State::Idle;++j) frames(g);
            assert(g.player.state==State::Idle && m->hp==hp);
        }
        assert(m->hp==60 && m->state==State::Stagger && m->pos.x>164);
        ok("combo, flash duplo, hitstop 3/4/6, quebra e recuo");
    }
    {
        Game g;
        attack(g); frames(g,6);
        g.input.press(Action::Dash); frames(g,2);
        assert(g.player.state==State::Attack);
        frames(g); assert(g.player.state==State::Dash && !g.hurt(12,{1,0}));
        frames(g,11);
        assert(!g.hurt(12,{1,0})); frames(g);
        assert(g.hurt(12,{1,0}) && g.player.cooldown>0);
        ok("cancelamento, imunidade e recarga do dash");
    }
    {
        Game g;
        for(auto k:{Kind::Rusher,Kind::Zoner}) {
            g.spawn(k,g.player.pos+V{25,0});
            for(int n=0;n<4 && g.mobs.activeCount;++n) cycle(g);
            assert(!g.mobs.activeCount);
        }
        assert(g.player.level==2 && g.player.xp==2 && g.player.hp==166 && g.player.damage==23 && g.player.maxTension==110);
        ok("dois abates manuais geram nível, vida, dano e tensão");
        assert(g.hurt(166,{1,0}));
        frames(g,100); assert(g.player.state==State::Down);
        g.input.press(Action::Retry); frames(g);
        assert(g.player.hp==166 && !g.activeCount() && g.player.level==2);
        ok("derrota persiste até o comando de reinício");
    }
}

static void deviceTests() {
    TouchPad pad; Game g;
    pad.finger(g.input,0,TouchPad::Stick+V{2,2},true);
    assert(!pad.thumb.length());
    pad.finger(g.input,0,TouchPad::Stick+V{12,0},true);
    assert(pad.thumb.x>0 && pad.thumb.x<.5);
    pad.finger(g.input,0,TouchPad::Stick+V{40,1},true);
    assert(closeTo(pad.thumb.x,1));
    pad.finger(g.input,1,TouchPad::Attack,true);
    g.input.axis=pad.thumb; frames(g);
    assert(g.player.state==State::Attack && pad.owner==0);
    pad.finger(g.input,1,TouchPad::Attack,false);
    pad.finger(g.input,0,{},false);
    assert(!pad.thumb.length() && pad.owner==-1);
    const auto layout=Layout::fit(844,390);
    assert(closeTo((layout.project({422,195})-V{240,135}).length(),0));
    ok("analógico, multitoque e escala de tela");
    SoundPipe pipe; Mixer mix(48000);
    pipe.push({Cue::Hit,3});
    std::vector<float> audio(16000);
    mix.generate(pipe,audio.data(),static_cast<int>(audio.size()),2);
    double energy=0;
    for(std::size_t i=0;i<audio.size();i+=2) {
        assert(std::isfinite(audio[i]) && audio[i]==audio[i+1] && std::abs(audio[i])<=1);
        energy+=std::abs(audio[i]);
    }
    assert(energy>1 && audio.back()==0);
    ok("sinal de áudio, canais e fim do envelope");
}

static void graphics(const std::string& path) {
    std::vector<Color> atlas(AtlasW*AtlasH);
    std::ifstream file(path+"/atlas.bgra",std::ios::binary);
    assert(file.read(reinterpret_cast<char*>(atlas.data()),atlas.size()*4));
    auto frame=std::make_unique<Frame>();
    Pixels raster;
    Game g;
    TouchPad pad;
    auto save=[&](const char* name) {
        raster.draw(g,pad,atlas.data(),*frame);
        std::ofstream out(path+"/"+name+".bgra",std::ios::binary);
        out.write(reinterpret_cast<const char*>(frame->data()),sizeof(Frame));
        assert(out && (*frame)[1000]>>24);
    };
    save("quarto");
    pad.visible=true;
    g.input.axis={1,0};
    for(int i=0;i<250 && !g.roomIndex;++i) frames(g);
    assert(g.roomIndex==1); g.input.axis={};
    for(int i=0;i<120 && g.mobs.slots[0].state!=State::Windup;++i) frames(g);
    frames(g,12); save("aviso");
    g.player.pos={712,260}; frames(g); save("atalho");
    g.player.pos={800,320}; assert(g.tryPass(1));
    frames(g,30);
    save("ala");
    g.player.pos={752,220}; assert(g.tryPass(1));
    g.player.pos={810,220}; frames(g);
    save("patio");
    g.debug=true; g.boxes=true; g.showGrid=true; save("debug");
    g.player.immune=0; g.hurt(g.player.hp,{1,0}); save("derrota");
    ok("quadros nativos de cinco situações, F3 e derrota");
}
int main(int argc,char** argv) {
    clockTests(); roomTests(); combatTests(); deviceTests();
    if(argc>1) graphics(argv[1]);
    std::cout<<passed<<" testes passaram\n";
}
