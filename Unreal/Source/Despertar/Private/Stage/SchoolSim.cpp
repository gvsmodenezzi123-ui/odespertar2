#include "SchoolSim.h"

namespace Mensageiro {
void Input::Queue::expire(double now) {
    while(count && expiry[first]<=now) {
        first=(first+1)%8;
        --count;
    }
}
void Input::Queue::add(double now) {
    expire(now);
    if(count<8) { expiry[(first+count)%8]=now+.120; ++count; }
}
bool Input::Queue::take(double now) {
    expire(now);
    if(!count) return false;
    first=(first+1)%8;
    --count;
    return true;
}
V Input::analog(V d) {
    const double len=d.length();
    if(len<=.16) return {};
    if(std::abs(d.x)<len*.1) d.x=0;
    if(std::abs(d.y)<len*.1) d.y=0;
    return d.unit()*((std::min(1.0,len)-.16)/.84);
}

void Camera::follow(const Room& r,V p,double dt) {
    const double k=left>0 ? std::cos((duration-left)*20*Tau)*std::pow(left/duration,2) : 0;
    auto axis=[k](double& base,double force,double target,double size,double maxShift,double dead,double margin) {
        const double mid=target-size*.5;
        base=limit(limit(base,mid-dead,mid+dead),0,maxShift);
        return std::round(limit(base+k*force,limit(target-size+margin,0,maxShift),limit(target-margin,0,maxShift)));
    };
    view.x=axis(origin.x,impulse.x,p.x,Width,r.w-Width,72,40);
    view.y=axis(origin.y,impulse.y,p.y,Height,r.h-Height,42,92);
    left=std::max(0.0,left-dt);
}

static V offsetFromProp(V pos,const Prop& o) {
    return {pos.x-limit(pos.x,o.x,o.x+o.w),pos.y-limit(pos.y,o.y,o.y+o.h)};
}
bool Grid::blocked(V pos,double radius) const {
    if(pos.x<radius || pos.x>map->w-radius || pos.y<FloorTop+radius || pos.y>map->h-radius) return true;
    for(int i=0;i<map->propCount;++i) {
        const V d=offsetFromProp(pos,Props[map->firstProp+i]);
        if(d.dot(d)<radius*radius) return true;
    }
    return false;
}
void Grid::move(Actor& a,V delta) const {
    const int r=a.radius;
    const int steps=std::max(1,static_cast<int>(std::ceil(delta.length()/(.5*r))));
    V& p=a.pos;
    for(int j=0;j<steps;++j) {
        p=p+delta*(1.0/steps);
        p.x=limit(p.x,16,map->w-16);
        p.y=limit(p.y,FloorTop+r,map->h-std::max(14,r));
        for(int i=0;i<map->propCount;++i) {
            const auto& o=Props[map->firstProp+i];
            const V d=offsetFromProp(p,o);
            const double n=d.length();
            if(n>=r) continue;
            if(n>0) p=p+d*((r-n)/n);
            else {
                const double depths[]={p.x-o.x,o.x+o.w-p.x,
                    o.y>=FloorTop+2*r ? p.y-o.y : 1e6,o.y+o.h-p.y};
                const auto side=std::min_element(depths,depths+4)-depths;
                if(side==0) p.x=o.x-r;
                else if(side==1) p.x=o.x+o.w+r;
                else if(side==2) p.y=o.y-r;
                else p.y=o.y+o.h+r;
            }
        }
    }
}
double Grid::distance(V pos,V dir,double range,double radius) const {
    for(double d=2;d<range;d+=2) if(blocked(pos+dir*d,radius)) return d-2;
    return range;
}
V Grid::center(int i) const { return {16.0*(i%cols)+8,FloorTop+16.0*(i/cols)+8}; }
void Grid::load(const Room& r) {
    map=&r;
    cols=r.w/16;
    rows=(r.h-FloorTop)/16;
    goal=-1;
    for(int i=0;i<rows*cols;++i) cost[i]=blocked(center(i),16)?-1:MaxCells;
}
int Grid::nearest(V pos) const {
    int best=-1;
    double minDist=1e10;
    const int col=static_cast<int>(pos.x/16),row=static_cast<int>((pos.y-FloorTop)/16);
    for(int y=std::max(0,row-2);y<=std::min(rows-1,row+2);++y) {
        for(int x=std::max(0,col-2);x<=std::min(cols-1,col+2);++x) {
            const int i=y*cols+x;
            if(cost[i]<0) continue;
            const V dv=center(i)-pos;
            if(dv.dot(dv)<minDist) { best=i; minDist=dv.dot(dv); }
        }
    }
    return best;
}
V Grid::path(V pos,V target) {
    const int dest=nearest(target), first=nearest(pos);
    if(dest<0 || first<0) return (target-pos).unit();
    const int offsets[]={-1,1,-cols,cols};
    if(dest!=goal) {
        goal=dest;
        for(int i=0;i<cols*rows;++i) if(cost[i]>=0) cost[i]=MaxCells;
        cost[goal]=0;
        queue[0]=goal;
        int tail=1;
        for(int head=0;head<tail;++head) {
            const int i=queue[head];
            for(const int delta:offsets) {
                const int j=i+delta;
                if(j>=0 && j<cols*rows && cost[j]==MaxCells) {
                    cost[j]=cost[i]+1;
                    queue[tail++]=j;
                }
            }
        }
    }
    int best=first;
    for(const int delta:offsets) {
        const int j=first+delta;
        if(j>=0 && j<cols*rows && cost[j]>=0 && cost[j]<cost[best]) best=j;
    }
    return (center(best)-pos).unit();
}

Game::Game() { enter(0,arrival,true); }
int Game::activeCount() const { return mobs.activeCount+shots.activeCount+particles.activeCount+numbers.activeCount; }
int Game::poolMisses() const { return mobs.poolMisses+shots.poolMisses+particles.poolMisses+numbers.poolMisses; }

Mob* Game::spawn(Kind kind,V where) {
    auto* m=mobs.acquire();
    if(!m) return nullptr;
    m->kind=kind;
    m->radius=spec(kind).radius;
    m->maxHp=m->hp=spec(kind).health;
    m->pos=where;
    m->face={where.x<player.pos.x?1.0:-1.0,0};
    m->poise=kind==Kind::Bruiser?3:0;
    grid.move(*m,{});
    return m;
}

void Game::enter(int target,V point,bool initial) {
    if(target==SealedGym) return;
    arrival=point;
    roomIndex=target;
    ++visits;
    grid.load(room());
    mobs.clear(); shots.clear(); particles.clear(); numbers.clear();
    input.clear(Action::Attack); input.clear(Action::Dash);
    hitstop=0;
    doorWait=initial?0:15;
    auto& p=player;
    p.pos=point;
    p.face={p.pos.x<room().w*.5?1.0:-1.0,0};
    p.velocity={};
    p.state=State::Idle; p.phase=Phase::None;
    p.animation=0; p.flash=p.timer=p.cooldown=p.combo=p.chain=p.attackFrame=0;
    p.queued=false;
    p.immune=initial?0:54;
    grid.move(p,{});
    camera={};
    if(p.face.x<0) camera.origin.x=room().w-Width;
    if(room().doorCount>2) camera.origin.y=limit(point.y-135,0,room().h-Height);
    camera.follow(room(),p.pos,0);
    for(int i=0;i<room().spawnCount;++i) {
        const auto& s=Spawns[room().firstSpawn+i];
        spawn(static_cast<Kind>(s.type),V{double(s.x),double(s.y)});
    }
}
bool Game::tryPass(double dx) {
    if(doorWait) return false;
    const int side=dx<0 && player.pos.x<=16?-1:dx>0 && player.pos.x>=room().w-16?1:0;
    if(!side) return false;
    for(int i=0;i<room().doorCount;++i) {
        const auto& d=Doors[room().firstDoor+i];
        if(side!=d.side || std::abs(player.pos.y-d.y)>d.half-player.radius) continue;
        if(d.locked || d.to==SealedGym) return false;
        enter(d.to,{double(d.spawnX),double(d.spawnY)});
        return true;
    }
    return false;
}

void Game::play(Cue cue,int stage) {
    if(soundCount<static_cast<int>(sounds.size())) sounds[soundCount++]={cue,stage};
}
void Game::advance(double seconds) {
    seconds=std::max(0.0,seconds);
    frameMs=seconds*1000;
    fpsTime+=seconds;
    ++frames;
    if(fpsTime>=.5) { fps=rounded(frames/fpsTime); fpsTime=0; frames=0; }
    input.time+=seconds;
    soundCount=0;
    accumulator+=std::min(.05,seconds);
    while(accumulator+1e-10>=Step) {
        tick();
        accumulator=std::max(0.0,accumulator-Step);
    }
}
void Game::tick() {
    ++ticks;
    if(doorWait) --doorWait;
    if(input.take(Action::Debug)) { debug=!debug; boxes=debug; }
    if(input.take(Action::Boxes)) boxes=!boxes;
    if(input.take(Action::Grid)) showGrid=!showGrid;
    if(player.flash) --player.flash;
    if(player.state==State::Down) {
        if(input.take(Action::Retry) || input.take(Action::Attack)) {
            player.hp=player.maxHp;
            player.tension=player.maxTension;
            enter(roomIndex,arrival);
        }
        return;
    }
    input.clear(Action::Retry);
    for(int i=mobs.activeCount-1;i>=0;--i) {
        Mob& m=mobs.slots[i];
        if(m.flash) --m.flash;
        if(!m.flash && m.state==State::Defeated) mobs.release(i);
    }
    if(!hitstop) {
        for(int i=0;i<4;++i) {
            if(!input.take(static_cast<Action>(static_cast<int>(Action::Pulse3)+i))) continue;
            hitstop=i+3;
            play(Cue::Pulse);
            camera.shake(player.face*5);
            break;
        }
    }
    if(hitstop) --hitstop;
    else {
        effects();
        const bool crossed=updatePlayer();
        if(!crossed && !hitstop) {
            for(int i=0;i<mobs.activeCount;++i) updateEnemy(mobs.slots[i]);
            updateShots();
        }
    }
    camera.follow(room(),player.pos,Step);
}
} // namespace Mensageiro
