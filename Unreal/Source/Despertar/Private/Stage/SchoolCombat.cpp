#include "SchoolSim.h"

namespace Mensageiro {
void Game::gain(int xp) {
    auto& p=player;
    p.xp+=xp;
    while(p.xp>=p.nextXp) {
        p.xp-=p.nextXp; p.nextXp+=25;
        ++p.level; p.maxHp+=16; p.damage+=3; p.maxTension+=10;
        p.hp=p.maxHp; p.tension=p.maxTension;
        play(Cue::Level);
        burst(p.pos,{},0x84f6dd,18);
    }
}
bool Game::hurt(int damage,V dir) {
    auto& p=player;
    if(p.immune || p.state==State::Dash || !p.hp) return false;
    p.hp=std::max(0,p.hp-damage);
    p.flash=2; p.immune=44;
    p.state=p.hp?State::Stagger:State::Down;
    p.phase=Phase::None;
    p.queued=false; p.chain=p.combo=0; p.timer=11;
    p.velocity=dir*134;
    number(p.pos-V{0,42},damage,0xff9589);
    burst(p.pos,dir,0xff666b,10);
    camera.shake(dir*3,.11);
    play(Cue::Hurt);
    return true;
}
void Game::impact(Mob& m,const FrameData& data) {
    auto& p=player;
    m.lastSwing=p.swing;
    m.flash=2;
    const bool guarded=m.poise>0;
    if(guarded) {
        m.poise=std::max(0,m.poise-(p.combo==3?3:1));
        m.repair=174;
    }
    const bool broke=guarded && !m.poise;
    const int damage=std::min(m.hp,rounded(p.damage*data.power*(m.poise?.45:1)));
    m.hp-=damage;
    number(m.pos-V{0,m.kind==Kind::Bruiser?52.0:41.0},damage,broke?0xffce66:0xffffff);
    burst(m.pos,p.face,broke?0xffe076:0x90f6ff,p.combo==3?15:7);
    hitstop=std::max(hitstop,data.hitstop);
    camera.shake(p.face*(p.combo==3?5:2));
    play(broke?Cue::Break:Cue::Hit,p.combo);
    if(!m.hp) {
        burst(m.pos,p.face,0xe190ff,15);
        gain(spec(m.kind).xp);
        m.state=State::Defeated;
        return;
    }
    if(!m.poise) {
        m.velocity=p.face*(data.kick/spec(m.kind).mass);
        m.state=State::Stagger;
        m.timer=broke?57:p.combo==3?21:10;
    }
}

void Game::beginAttack(bool moving) {
    auto& p=player;
    p.combo=p.chain?p.combo%3+1:1;
    p.queued=false;
    ++p.swing; p.attackFrame=0;
    p.state=State::Attack;
    if(!moving) {
        double best=60;
        for(int i=0;i<mobs.activeCount;++i) {
            const auto& m=mobs.slots[i];
            const V delta=m.pos-p.pos;
            const double d=delta.length();
            if(m.hp>0 && d>0 && d<best && grid.distance(p.pos,delta.unit(),d,2)>=d) {
                best=d; p.face=delta.unit();
            }
        }
    }
    play(Cue::Swing,p.combo);
}
void Game::swingStep() {
    Hero& p=player;
    const auto& data=Combo[p.combo-1];
    const int t=++p.attackFrame;
    const int last=data.windup+data.active,follow=last+data.follow;
    if(t<=data.windup) p.phase=Phase::Windup;
    else if(t<=last) {
        p.phase=Phase::Active;
        grid.move(p,p.face*data.advance);
        for(int i=mobs.activeCount-1;i>=0;--i) {
            auto& m=mobs.slots[i];
            if(m.lastSwing==p.swing || m.hp<=0) continue;
            const V delta=m.pos-p.pos;
            const double d=delta.length();
            if(d>data.reach+m.radius) continue;
            if(d>p.radius && (delta.dot(p.face)<d*.29-m.radius*.35 ||
                grid.distance(p.pos,delta.unit(),d,2)<d)) continue;
            impact(m,data);
        }
    } else p.phase=t<=follow?Phase::FollowThrough:Phase::Recovery;
    if(t>=last && p.combo<3 && !p.queued && input.take(Action::Attack)) p.queued=true;
    if(t>=follow+data.recovery) {
        p.state=State::Idle; p.phase=Phase::None;
        p.chain=p.combo==3?0:20;
    }
}

bool Game::updatePlayer() {
    auto& p=player;
    if(p.immune) --p.immune;
    if(p.cooldown) --p.cooldown;
    if(p.state==State::Stagger) {
        grid.move(p,p.velocity*Step);
        p.velocity=p.velocity*.82;
        if(!--p.timer) p.state=State::Idle;
        return false;
    }
    const double len=input.axis.length();
    const bool attacking=p.state==State::Attack;
    const bool canDash=!attacking || p.attackFrame>=Combo[p.combo-1].cancelDash;
    if(p.state!=State::Dash && !p.cooldown && canDash && input.take(Action::Dash)) {
        if(len>0) p.face=input.axis.unit();
        p.state=State::Dash; p.phase=Phase::None;
        p.timer=DashFrames; p.cooldown=DashCooldown;
        p.chain=p.combo=0; p.queued=false;
        play(Cue::Dash);
    }
    if(p.state==State::Dash) {
        p.immune=std::max(p.immune,1);
        grid.move(p,p.face*(345*Step));
        if(p.timer%3==0) burst(p.pos,p.face*(-1),0x63ddfc,3);
        if(!--p.timer) p.state=State::Idle;
        return false;
    }
    if(!attacking) {
        if(len>0) p.face=input.axis.unit();
        if(p.queued || input.take(Action::Attack)) beginAttack(len>0);
        else if(p.chain) --p.chain;
    }
    if(p.state==State::Attack) { swingStep(); return false; }
    const V before=p.pos;
    if(len>0) grid.move(p,p.face*(std::min(1.0,len)*112*Step));
    const bool moved=(p.pos-before).length()>1e-6;
    p.state=moved?State::Move:State::Idle;
    p.animation=moved?p.animation+Step:0;
    return tryPass(input.axis.x);
}

static void recover(Mob& m,int duration) {
    m.state=State::Recover;
    m.timer=duration;
}
void Game::track(Mob& m) {
    const auto& stats=spec(m.kind);
    const V delta=player.pos-m.pos, screen=m.pos-camera.view;
    const double dist=delta.length();
    if(dist>265) { m.state=State::Idle; return; }
    if(dist>0) m.face=delta.unit();
    const bool ranged=m.kind==Kind::Zoner;
    const bool line=grid.distance(m.pos,m.face,dist,ranged?4:m.radius)>=dist-2;
    const bool visible=screen.x>=10 && screen.x<=Width-10 && screen.y>=32 && screen.y<=Height-3;
    if(line && visible && dist<=stats.reach && m.age>=30 && (!ranged || dist>=96 || m.timer>=29)) {
        // Travar direção e alcance neste quadro. O aviso visual usa o mesmo vetor.
        m.state=State::Windup; m.timer=stats.warning;
        m.reach=m.kind==Kind::Bruiser?24:grid.distance(m.pos,m.face,ranged?295:146,ranged?4:m.radius);
        m.aim=m.pos+m.face*m.reach;
        play(m.kind==Kind::Bruiser?Cue::Bruiser:ranged?Cue::Zoner:Cue::Rusher);
        return;
    }
    m.state=State::Chase;
    double speed=stats.speed;
    V dir=m.face;
    if(ranged && line && dist<96) {
        m.state=State::Kite;
        dir=dir*(-1); speed=64; ++m.timer;
    } else if(!line) dir=grid.path(m.pos,player.pos);
    else if(dist<m.radius+player.radius+2) return;
    grid.move(m,dir*(speed*Step));
    m.animation+=Step;
}

void Game::fire(Mob& m) {
    const auto& stats=spec(m.kind);
    if(m.kind==Kind::Rusher) { m.state=State::Rush; return; }
    if(m.kind==Kind::Zoner) {
        if(auto* q=shots.acquire()) *q={m.pos,m.face*ShotSpeed,m.reach,stats.damage};
        play(Cue::Shot);
        recover(m,59);
        return;
    }
    const V delta=player.pos-m.pos;
    if((player.pos-m.aim).length()<=SlamRadius+player.radius &&
        grid.distance(m.pos,delta.unit(),delta.length(),2)>=delta.length())
        hurt(stats.damage,delta.unit());
    burst(m.aim,{},stats.color,18);
    camera.shake({m.face.x*2,3},.15);
    play(Cue::Slam);
    recover(m,69);
}
void Game::updateEnemy(Mob& m) {
    ++m.age;
    if(m.repair && !--m.repair) m.poise=3;
    switch(m.state) {
    case State::Windup:
        if(!--m.timer) fire(m);
        break;
    case State::Rush: {
        const V before=m.pos;
        const double stride=std::min(328*Step,m.reach);
        grid.move(m,m.face*stride);
        m.reach-=stride;
        if((m.pos-player.pos).length()<=m.radius+player.radius && hurt(spec(m.kind).damage,m.face))
            recover(m,43);
        else if(m.reach<.01 || (m.pos-before).length()<stride-.1) {
            m.state=State::Retreat;
            m.timer=23;
        }
        break;
    }
    case State::Retreat:
        grid.move(m,m.face*(-108*Step));
        if(!--m.timer) recover(m,26);
        break;
    case State::Stagger:
        grid.move(m,m.velocity*Step);
        m.velocity=m.velocity*.84;
        if(!--m.timer) recover(m,8);
        break;
    case State::Recover:
        if(!--m.timer) m.state=State::Idle;
        break;
    case State::Defeated: break;
    default: track(m); break;
    }
}

void Game::updateShots() {
    for(int i=shots.activeCount-1;i>=0;--i) {
        auto& q=shots.slots[i];
        const double d=std::min(ShotSpeed*Step,q.remaining);
        q.pos=q.pos+q.velocity*(d/ShotSpeed);
        q.remaining-=d;
        if(grid.blocked(q.pos,4) || q.remaining<=0) {
            burst(q.pos,{},0x75d6ff,4);
            shots.release(i);
        } else if((q.pos-player.pos).length()<=player.radius+4) {
            hurt(q.damage,q.velocity.unit());
            shots.release(i);
        }
    }
}

void Game::number(V pos,int amount,Color color) {
    if(auto* n=numbers.acquire()) *n={pos,amount,color,34};
}
void Game::burst(V pos,V dir,Color color,int count) {
    for(int i=0;i<count;++i) {
        auto* b=particles.acquire();
        if(!b) return;
        const double a=i*2.4;
        b->pos=pos;
        b->velocity=dir*1.4+V{std::cos(a),std::sin(a)}*(.6+(i%4)*.38);
        b->vz=.7+(i%5)*.42;
        b->life=15+i%8;
        b->color=i%3?color:0xfff9dc;
    }
}
void Game::effects() {
    for(int i=numbers.activeCount-1;i>=0;--i) {
        auto& n=numbers.slots[i];
        n.pos.y-=.58;
        if(!--n.life) numbers.release(i);
    }
    for(int i=particles.activeCount-1;i>=0;--i) {
        auto& b=particles.slots[i];
        b.pos=b.pos+b.velocity;
        b.z+=b.vz;
        b.vz-=.33;
        if(b.z<0) { b.z=0; b.vz*=-.4; b.velocity=b.velocity*.55; }
        if(!--b.life) particles.release(i);
    }
}
} // namespace Mensageiro
