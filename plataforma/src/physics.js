// Unidade de simulação = pixel por quadro a 60 Hz. Posição no centro dos pés.
const WIDTH=480, HEIGHT=270, STEP=1000/60, FLOOR=233
const tune=Object.freeze({jump:8.45,rise:.44,fall:.72,terminal:11.5,cut:3.1,
 coyote:7,buffer:7,dash:12,cooldown:43,dashSpeed:8.6,speed:3.18})
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
const toward=(x,y,s)=>x<y?Math.min(x+s,y):Math.max(x-s,y)
const rect=(x,y,w,h)=>({x,y,w,h})
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y
const hurtbox=p=>rect(p.x-6,p.y-29,12,29)
const footOn=(x,o)=>x+5>o.x&&x-5<o.x+o.w

// Rampa curta, patamar e descida. A mesma função desenha e resolve as colisões.
function floorAt(room,x){
 if(!room.rise)return FLOOR
 const [a,b,h]=room.rise
 return FLOOR-Math.round(limit(Math.min(x-a,b-x)/3,0,h))
}
class Input {
 constructor(){this.held=new Set();this.edges=new Set();this.cuts=false}
 press(k){if(!this.held.has(k))this.edges.add(k);this.held.add(k)}
 release(k){this.held.delete(k);if(k==='jump')this.cuts=true}
 snapshot(){
  const v={x:+this.held.has('right')-this.held.has('left'),down:this.held.has('down'),
   jump:this.edges.has('jump'),cut:this.cuts||!this.held.has('jump'),
   attack:this.edges.has('attack'),dash:this.edges.has('dash')}
  this.edges.clear();this.cuts=false;return v
 }
 clear(){this.edges.clear();this.held.clear();this.cuts=false}
}
class Clock {
 constructor(){this.sum=0}
 advance(delta,fn){
  this.sum+=limit(delta,0,200)
  while(this.sum+.000001>=STEP){fn();this.sum-=STEP}
 }
}
class Physics {
 static place(p,x,y,ground){
  Object.assign(p,{x,y,vx:0,vy:0,ground,grace:0,buffer:0,drop:null,dash:0,cd:0,inv:0,airDash:false,stun:0})
 }
 static move(g,i){
  const p=g.hero,room=g.map
  if(p.cd)p.cd--
  if(p.inv)p.inv--
  if(p.stun)p.stun--
  if(p.dash)p.dash--
  if(i.jump)p.buffer=tune.buffer
  if(p.ground)p.grace=tune.coyote
  if(i.x&&!p.dash&&!p.attack&&!p.stun)p.face=i.x
  const a=p.attack
  const jumpCancel=a&&a.confirmed&&a.t/a.end>=a.cancelJumpAtRatio&&a.t<=a.last+3
  if(i.dash&&(!a||a.t/a.end>=a.cancelDashAtRatio)&&!p.cd&&!p.airDash&&!p.stun){
   p.face=i.x||p.face;p.dash=tune.dash;p.cd=tune.cooldown
   p.attack=null;p.vy=0;p.airDash=!p.ground;g.send('dash',p)
  }
  if(!p.dash&&!p.stun&&p.buffer&&(!a||jumpCancel)){
   if(jumpCancel&&(p.ground||p.grace))p.attack=null
   if(i.down&&p.ground?.one){
    p.drop=p.ground;p.ground=null;p.grace=0;p.buffer=0;p.vy=2.2
   }else if(p.ground||p.grace>0){
    p.vy=-tune.jump;p.ground=null;p.grace=0;p.buffer=0;g.send('jump',p)
   }
  }
  if(p.buffer)p.buffer--
  if(p.dash)p.vx=p.dash>10?-p.face*.55:p.face*tune.dashSpeed
  else if(!p.stun){
   const max=tune.speed*(g.awake?1.37:1)*(p.attack&&p.ground?.64:1)
   p.vx=toward(limit(p.vx,-max,max),i.x*max,p.ground?1.35:.86)
  }
  let prevY=p.y
  p.x=constrain(g,p.x+p.vx,p.x,p.y)
  if(p.ground&&!footOn(p.x,p.ground))p.ground=null
  if(p.ground&&!p.ground.one)p.y=floorAt(room,p.x)
  if(!p.ground&&!p.dash){
   if(i.cut&&p.vy<-tune.cut)p.vy=-tune.cut
   p.vy=Math.min(tune.terminal,p.vy+(p.vy<0?tune.rise:tune.fall))
   p.y+=p.vy
   // Varrimento vertical. Aceita apenas a primeira face cruzada de cima para baixo.
   let top=null,level=Infinity
   for(const tile of room.tiles){
    const y=tile.one?tile.y:floorAt(room,p.x)
    if(tile===p.drop||!footOn(p.x,tile)||p.y<y||p.vy<0)continue
    if(tile.one&&prevY>y)continue
    if(y<level){top=tile;level=y}
   }
   if(top){
    if(p.vy>3)g.send('land',p)
    p.ground=top;p.y=level;p.vy=0;p.airDash=false;p.grace=tune.coyote
   }
  }
  p.x=constrain(g,p.x,p.x,p.y)
  if(!p.ground&&p.grace)p.grace--
  if(p.drop&&p.y>p.drop.y+2)p.drop=null
  if(p.ground&&!p.dash&&Math.abs(p.vx)>.6&&g.time%11===0)g.send('step',p,g.id)
 }
}
