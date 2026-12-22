#include "SchoolPixels.h"
#include <cstdio>
#include <cstring>

namespace Mensageiro {
Layout Layout::fit(int w,int h) {
    const double scale=std::max(.001,std::min(double(w)/Width,double(h)/Height));
    return {(w-Width*scale)*.5,(h-Height*scale)*.5,scale};
}
void TouchPad::clear() { held.fill(false); owner=-1; thumb={}; }
void TouchPad::finger(Input& input,int slot,V point,bool down) {
    if(slot<0 || slot>=static_cast<int>(held.size())) return;
    if(!down) {
        if(owner==slot) { owner=-1; thumb={}; }
        held[slot]=false;
        return;
    }
    visible=true;
    if(!held[slot]) {
        if((point-Stick).length()<46 && owner<0) owner=slot;
        else if((point-Attack).length()<=30) input.press(Action::Attack);
        else if((point-Dash).length()<=26) input.press(Action::Dash);
        else if((point-Diagnostic).length()<=19) input.press(Action::Debug);
        held[slot]=true;
    }
    if(owner==slot) thumb=Input::analog((point-Stick)*(1.0/24));
}

static Color mixInk(Color back,Color front,int alpha) {
    if(alpha>=255) return 0xff000000u|front;
    if(alpha<=0) return back;
    const Color a=static_cast<Color>(alpha), b=256-a;
    const Color rb=(((front&0xff00ffu)*a+(back&0xff00ffu)*b)>>8)&0xff00ffu;
    const Color g=(((front&0x00ff00u)*a+(back&0x00ff00u)*b)>>8)&0x00ff00u;
    return 0xff000000u|rb|g;
}
void Pixels::dot(int x,int y,Color ink,int alpha) {
    if(x<0 || y<0 || x>=Width || y>=Height) return;
    Color& pixel=(*buffer)[y*Width+x];
    pixel=mixInk(pixel,ink,alpha);
}
void Pixels::box(int x,int y,int w,int h,Color ink,int alpha) {
    const int left=std::max(0,x),right=std::min(Width,x+w);
    for(int j=std::max(0,y);j<std::min(Height,y+h);++j)
        for(int i=left;i<right;++i) dot(i,j,ink,alpha);
}
void Pixels::stroke(V a,V b,Color ink,int size,int alpha) {
    const V d=b-a;
    const int count=std::max(1,rounded(std::max(std::abs(d.x),std::abs(d.y))));
    for(int i=0;i<=count;++i) {
        const auto p=a+d*(double(i)/count);
        box(rounded(p.x),rounded(p.y),size,size,ink,alpha);
    }
}
void Pixels::oval(V pos,double rx,double ry,Color ink,int alpha) {
    const int h=rounded(ry);
    for(int i=-h;i<=h;++i) {
        const int x=rounded(rx*std::sqrt(std::max(0.,1-i*i/(ry*ry))));
        box(rounded(pos.x)-x,rounded(pos.y)+i,2*x+1,1,ink,alpha);
    }
}
void Pixels::ring(V pos,double radius,Color ink,double portion,int alpha) {
    const int count=std::max(8,rounded(8*radius));
    for(int i=0;i<=rounded(count*portion);++i) {
        const double a=(double(i)/count-.25)*Tau;
        dot(rounded(pos.x+std::cos(a)*radius),rounded(pos.y+std::sin(a)*radius),ink,alpha);
    }
}

void Pixels::image(Crop clip,int x,int y,int opacity) {
    const int left=std::max(0,-x), right=std::min(clip.w,Width-x);
    for(int j=std::max(0,-y);j<std::min(clip.h,Height-y);++j) {
        const Color* src=sheet+(clip.y+j)*AtlasW+clip.x;
        for(int i=left;i<right;++i) {
            const Color pixel=src[i];
            if(pixel>>24) dot(x+i,y+j,pixel,static_cast<int>(pixel>>24)*opacity/255);
        }
    }
}
void Pixels::text(int x,int y,const char* str,Color ink) {
    for(;*str;++str,x+=7) {
        if(*str<32 || *str>126) continue;
        const int start=(*str-32)*7;
        for(int j=0;j<12;++j) for(int i=0;i<7;++i) {
            const int alpha=static_cast<int>(sheet[(1639+j)*AtlasW+start+i]>>24);
            if(alpha) dot(x+i,y+j,ink,alpha);
        }
    }
}
void Pixels::sprite(int tile,V feet,bool flip,double sx,double sy,double lean,int white,int opacity) {
    const Crop src=Tiles[tile];
    const int w=rounded(src.w*sx), h=rounded(src.h*sy);
    for(int j=0;j<h;++j) {
        const int y=rounded(feet.y)-h+j;
        if(y<0 || y>=Height) continue;
        const int left=rounded(feet.x+(flip?-1:1)*(h-j)*lean)-w/2;
        const Color* row=sheet+(src.y+j*src.h/h)*AtlasW+src.x;
        for(int i=0;i<w;++i) {
            const int u=i*src.w/w;
            const auto pixel=row[flip?src.w-u-1:u];
            if(pixel>>24) dot(left+i,y,mixInk(pixel,0xffffff,white),int(pixel>>24)*opacity/255);
        }
    }
}
void Pixels::slash(const Hero& p) {
    if(p.phase!=Phase::Active && p.phase!=Phase::FollowThrough) return;
    const auto& data=Combo[p.combo-1];
    const double u=limit(double(p.attackFrame-data.windup)/data.active,0,1);
    const double sign=p.combo==2?-1:1;
    const int alpha=p.phase==Phase::Active?255:102;
    const V origin=p.pos-scroll-V{0,9};
    for(int i=0;i<36;++i) {
        const double angle=sign*(-1.1+2.2*u-i*.038);
        const double radius=data.reach-i*.21;
        const V delta=p.face*(std::cos(angle)*radius)+p.face.perp()*(std::sin(angle)*radius*.76);
        const V a=origin+delta.unit()*(radius*.73), b=origin+delta;
        const double weight=std::sin(i*Tau/72);
        stroke(b-delta.unit()*((p.combo==3?8:5)*weight),b,p.combo==3?0xffa041:0x5ae4fa,2,alpha);
        box(rounded(b.x),rounded(b.y),2,2,0xfffde6,alpha);
        if(p.combo==3) box(rounded(a.x),rounded(a.y),2,2,0xffdd70,alpha);
    }
}
void Pixels::actor(const Actor& a,const Mob* m,const Hero* p) {
    const bool airborne=m && m->kind==Kind::Zoner;
    const bool large=m && m->kind==Kind::Bruiser;
    const V pos=a.pos-scroll;
    oval(pos,a.radius+2,std::ceil(a.radius*.46),0x10142b,114);
    const int group=m?static_cast<int>(m->kind)+2:p->face.y<-.5?1:0;
    const int tile=group*4+static_cast<int>(std::fmod(a.animation*11,4.));
    const double scale=p?1.38:airborne?1.45:large?1.85:1.55;
    double charge=0,squash=0,lean=0;
    if(m && m->state==State::Windup) {
        charge=1-double(m->timer)/spec(m->kind).warning;
        squash=charge*.19;
    }
    if(p && p->state==State::Dash) {
        for(int i=3;i>0;--i) sprite(tile,pos-a.face*(i*6),a.face.x<0,scale,scale*.81,.28,200,46*(4-i));
        squash=.21; lean=.32;
    }
    if(p && p->state==State::Attack) {
        if(p->phase==Phase::Windup) { squash=.11; lean=-.12; }
        if(p->phase==Phase::Active) { squash=p->combo==2?-.12:.08; lean=p->combo==3?.25:.13; }
        if(p->phase==Phase::FollowThrough) lean=.08;
    }
    if(a.state==State::Stagger) lean=-.19;
    const double bob=airborne?std::round(std::sin(m->age*.12)*2):0;
    const int opacity=p && p->immune && p->immune%6<2 && !a.flash?164:255;
    sprite(tile,pos-V{0,bob},a.face.x<0,scale*(1+squash*.5),scale*(1-squash),lean,
           a.flash?255:rounded(charge*85),opacity);
    if(p) { slash(*p); return; }
    if(!m || !m->hp) return;
    const int x=rounded(pos.x),top=rounded(pos.y)-(large?50:airborne?46:36);
    box(x-14,top,28,5,0x151428);
    box(x-13,top+1,(26*m->hp+m->maxHp-1)/m->maxHp,3,spec(m->kind).color);
    if(large) for(int i=0;i<3;++i) box(x-13+9*i,top-4,8,3,i<m->poise?0xffce70:0x39283a);
    if(charge>0) box(x-13,top+6,rounded(26*charge),2,0xfff7cb);
}
void Pixels::warning(const Mob& m) {
    const double u=1-double(m.timer)/spec(m.kind).warning;
    const Color ink=m.timer<=7?0xfffad0:spec(m.kind).color;
    const V start=m.pos-scroll, end=m.aim-scroll, side=m.face.perp();
    if(m.kind==Kind::Bruiser) {
        oval(end,SlamRadius,SlamRadius,0xff9a17,64);
        ring(end,SlamRadius+1,0x502837);
        ring(end,SlamRadius,ink);
        ring(end,SlamRadius-3,0xfff5aa,u);
        ring(end,std::max(1.,(1-u)*SlamRadius),0xffd666,1,148);
        for(int j=0;j<12;++j) {
            const V v{std::cos(j*Tau/12),std::sin(j*Tau/12)};
            stroke(end+v*34,end+v*40,ink,2);
        }
        stroke(end-V{5,0},end+V{5,0},ink);
        stroke(end-V{0,5},end+V{0,5},ink);
    } else if(m.kind==Kind::Rusher) {
        for(int i=-10;i<10;++i) stroke(start+side*i,end+side*i,0xf52c43,1,66);
        for(int k:{-10,10}) stroke(start+side*k,end+side*k,ink);
        for(int x=12+int(u*40)%20;x<m.reach-6;x+=20) {
            const V a=start+m.face*x;
            stroke(a-side*6,a+m.face*6,ink,2); stroke(a+side*6,a+m.face*6,ink,2);
        }
        stroke(start+side*8,start+side*8+m.face*(m.reach*u),0xfff7ae,2);
    } else {
        for(int i=-3;i<=3;++i) stroke(start+side*i,end+side*i,0x041933,1,137);
        for(int i=0;i<m.reach;i+=9) stroke(start+m.face*i,start+m.face*std::min(m.reach,i+5.),ink,2);
        stroke(start,start+m.face*(m.reach*u),0xe3fffb,2);
        ring(end,5,ink);
    }
}
static const char* stateName(State s) {
    constexpr const char* labels[]={"IDLE","MOVE","ATTACK","DASH","STAGGER","DOWN","CHASE","KITE",
        "WINDUP","RUSH","RETREAT","RECOVER","DEFEATED"};
    return labels[static_cast<int>(s)];
}
void Pixels::overlay(const Game& g,const TouchPad& pad) {
    const Room& r=g.room();
    image(Tiles[r.badge],6,5);
    for(int i=0;i<r.doorCount;++i) {
        const Door& d=Doors[r.firstDoor+i];
        const int x=d.side<0?14:465, y=rounded(limit(d.y-scroll.y,42,Height-18));
        if(std::abs(g.player.pos.y-d.y)<35 &&
           (d.side<0?g.player.pos.x<38:g.player.pos.x>r.w-38)) continue;
        box(x-10,y-9,21,20,0x10162d,233);
        if(d.locked) {
            box(x-4,y-6,9,7,0xffae82); box(x-2,y-4,5,4,0x10162d);
            box(x-6,y-1,13,8,0xffae82); box(x-1,y+1,3,4,0x552936);
        } else {
            const Color ink=d.y==320?0x78d3ff:0x92f4d4;
            for(int k=0;k<2;++k) {
                const V a{double(x+d.side*(6*k-5)),double(y)};
                stroke(a-V{0,4},a+V{d.side*4.,0},ink,2);
                stroke(a+V{0,4},a+V{d.side*4.,0},ink,2);
            }
        }
    }
    if(!g.player.hp) {
        box(100,107,280,56,0x080c1e,234);
        text(208,119,"SHIN CAIU",0xff9488);
        text(132,140,"R OU ATAQUE PARA REPETIR A SALA",0xffffff);
    }
    if(g.debug) {
        char temp[96];
        const Hero& p=g.player;
        box(6,30,249,63,0x091324,227);
        std::snprintf(temp,sizeof(temp),"FPS %d   %.1f ms   hitstop %d",g.fps,g.frameMs,g.hitstop);
        text(12,33,temp,0xacf3df);
        std::snprintf(temp,sizeof(temp),"activeCount %d   poolMisses %d",g.activeCount(),g.poolMisses());
        text(12,44,temp,0xacf3df);
        std::snprintf(temp,sizeof(temp),"Mobs %d   Tiros %d   %s %d",g.mobs.activeCount,g.shots.activeCount,stateName(p.state),p.combo);
        text(12,55,temp,0xacf3df);
        std::snprintf(temp,sizeof(temp),"X %.0f Y %.0f   HP %d/%d   TV %d",p.pos.x,p.pos.y,p.hp,p.maxHp,p.tension);
        text(12,66,temp,0xffffff);
        std::snprintf(temp,sizeof(temp),"Nv.%d  XP %d/%d  Dash %.2fs",p.level,p.xp,p.nextXp,p.cooldown*Step);
        text(12,77,temp,0xffd788);
    }
    if(pad.visible) {
        auto button=[this](V center,double radius,Color ink,Color fill) {
            oval(center,radius,radius,fill,160); ring(center,radius,ink);
        };
        button(TouchPad::Stick,35,0x90dfed,0x0d2039);
        button(TouchPad::Stick+pad.thumb*22,14,0xc4fcff,0x398399);
        button(TouchPad::Dash,23,0x77dbe4,0x16314e);
        button(TouchPad::Attack,28,0xffbd8e,0x652c40);
        text(365,220,"DASH",0xffffff); text(419,212,"ATAQUE",0xffffff);
        box(444,6,27,21,0x10162d,224); text(451,11,"F3",0xacf3df);
    }
}

void Pixels::draw(const Game& g,const TouchPad& pad,const Color* atlas,Frame& out) {
    sheet=atlas; buffer=&out;
    scroll=g.camera.view;
    const int ox=rounded(scroll.x),oy=rounded(scroll.y);
    const Room& r=g.room();
    const auto& bg=Tiles[r.background];
    for(int y=0;y<Height;++y)
        std::memcpy(out.data()+y*Width,sheet+(bg.y+y+oy)*AtlasW+bg.x+ox,Width*sizeof(Color));
    if(g.showGrid) {
        for(int x=0;x<r.w;x+=24) box(x-ox,FloorTop-oy,1,r.h,0x92e6ff,68);
        for(int y=FloorTop;y<r.h;y+=24) box(0,y-oy,Width,1,0x92e6ff,68);
    }
    enum class Layer { Furniture, Enemy, Shot, Player };
    struct Item { double depth; Layer type; int id; };
    std::array<Item,64> items{};
    int count=0;
    auto insert=[&](double x,double y,double w,double depth,Layer type,int id) {
        if(x+w<ox || x>ox+Width || y>oy+Height || depth+8<oy) return;
        int j=count++;
        while(j>0 && items[j-1].depth>depth) { items[j]=items[j-1]; --j; }
        items[j]={depth,type,id};
    };
    for(int i=0;i<r.propCount;++i) {
        const auto& o=Props[r.firstProp+i];
        insert(o.x,o.y-o.height,o.w+6,o.y+o.h,Layer::Furniture,r.firstProp+i);
    }
    for(int i=0;i<g.mobs.activeCount;++i) {
        const Mob& m=g.mobs.slots[i];
        if(m.state==State::Windup) warning(m);
        if(m.kind==Kind::Bruiser && m.state==State::Recover && m.timer>58)
            ring(m.aim-scroll,SlamRadius+(69-m.timer)*.45,0xffda8f);
        insert(m.pos.x-27,m.pos.y-64,54,m.pos.y,Layer::Enemy,i);
    }
    for(int i=0;i<g.shots.activeCount;++i) {
        const V pos=g.shots.slots[i].pos;
        insert(pos.x-7,pos.y-7,14,pos.y,Layer::Shot,i);
    }
    const Hero& p=g.player;
    insert(p.pos.x-27,p.pos.y-64,54,p.pos.y,Layer::Player,0);
    for(int i=0;i<count;++i) {
        const auto& item=items[i];
        if(item.type==Layer::Furniture) {
            const auto& o=Props[item.id];
            const bool behind=p.pos.x>=o.x-12 && p.pos.x<=o.x+o.w+12 && p.pos.y<o.y && p.pos.y>o.y-o.height;
            box(o.x-ox+2,o.y-oy+o.h-3,o.w+3,7,0x121529,92);
            image(Tiles[o.tile],o.x-ox,o.y-oy-o.height,behind?117:255);
        } else if(item.type==Layer::Shot) {
            const V pos=g.shots.slots[item.id].pos-scroll;
            oval(pos,6,6,0x2076c7); oval(pos,4,4,0x75f6ff);
            box(rounded(pos.x)-2,rounded(pos.y)-2,4,4,0xffffff);
        } else if(item.type==Layer::Enemy) {
            const auto& m=g.mobs.slots[item.id];
            actor(m,&m,nullptr);
        } else actor(p,nullptr,&p);
    }
    for(int i=0;i<g.particles.activeCount;++i) {
        const auto& b=g.particles.slots[i];
        box(rounded(b.pos.x)-ox,rounded(b.pos.y-b.z)-oy,2,2,b.color);
    }
    for(int i=0;i<g.numbers.activeCount;++i) {
        const auto& n=g.numbers.slots[i];
        char amount[16];
        const int len=std::snprintf(amount,sizeof(amount),"%d",n.amount);
        const int x=rounded(n.pos.x)-ox-3*len,y=rounded(n.pos.y)-oy-8;
        text(x+1,y+1,amount,0x15162d); text(x,y,amount,n.color);
    }
    if(g.boxes) {
        for(int i=0;i<r.propCount;++i) {
            const auto& o=Props[r.firstProp+i];
            box(o.x-ox,o.y-oy,o.w,1,0xffe57e); box(o.x-ox,o.y+o.h-oy,o.w,1,0xffe57e);
            box(o.x-ox,o.y-oy,1,o.h,0xffe57e); box(o.x+o.w-ox,o.y-oy,1,o.h,0xffe57e);
        }
        ring(p.pos-scroll,p.radius,0x99ffbb);
        if(p.phase==Phase::Active) {
            const V q=p.pos-scroll;
            for(int j=-36;j<=36;++j) {
                const double angle=std::acos(.29)*j/36;
                const auto edge=q+(p.face*std::cos(angle)+p.face.perp()*std::sin(angle))*Combo[p.combo-1].reach;
                dot(rounded(edge.x),rounded(edge.y),0xbaff99);
                if(std::abs(j)==36) stroke(q,edge,0xbaff99);
            }
        }
        for(int i=0;i<g.mobs.activeCount;++i) {
            const auto& m=g.mobs.slots[i];
            ring(m.pos-scroll,m.radius,0xff8a94);
            text(rounded(m.pos.x)-ox-16,rounded(m.pos.y)-oy+8,stateName(m.state),0xffffff);
        }
        for(int i=0;i<g.shots.activeCount;++i) ring(g.shots.slots[i].pos-scroll,4,0xff8a94);
    }
    overlay(g,pad);
    buffer=nullptr;
    sheet=nullptr;
}
} // namespace Mensageiro
