
const mobBox=m=>m.kind==='brute'?rect(m.x-17,m.y-43,34,43):rect(m.x-11,m.y-(m.kind==='wing'?20:28),22,m.kind==='wing'?20:28)
function anim(p){
 return p.stun?'Hurt':p.dash?'Dash':p.attack?'Attack '+(p.attack.index+1):!p.ground?(p.vy<0?'Jump':'Fall'):Math.abs(p.vx)>.24?'Run':'Idle'
}
class Game {
 constructor(){
  this.input=new Input();this.mobs=new Pool(16);this.shots=new Pool(48)
  this.events=[];this.time=0;this.hitstop=0;this.taken=new Set();this.kills=0
  this.hero={hp:105,maxHP:105,tv:90,maxTV:90,damage:13,level:1,xp:0,next:52}
  this.enter(0)
 }
 send(type,o=this.hero,value=0){this.events.push({type,x:o.x,y:o.y,value,dir:this.hero.face,shake:this.hero.attack?.shakeMag||0,stage:this.hero.attack?.index||0})}
 notify(msg,ticks=126){this.message=msg;this.messageTime=ticks}
 enter(id,back=false,restart=false){
  this.id=id;this.map=ROOMS[id];this.boss=null;this.state='PLAY';this.awake=false;this.roomTime=0
  this.mobs.clear();this.shots.clear();this.hitstop=0
  const carry=restart?[]:[...this.input.held].filter(k=>k==='left'||k==='right')
  this.input.clear();for(const key of carry)this.input.held.add(key)
  const p=this.hero
  const x=back?this.map.width-43:43
  Physics.place(p,x,FLOOR,this.map.tiles.find(o=>!o.one&&footOn(x,o)))
  Object.assign(p,{face:back?-1:1,attack:null,combo:0,chain:0,queue:0,flash:0,inv:35})
  this.ally=null;this.dry=0
  this.reason=''
  this.cam=limit(x-192,0,this.map.width-WIDTH)
  stageFight(this)
  this.messageTime=0
  if(id===3){
   this.boss={x:387,y:FLOOR,hp:DRAGON_HP,max:DRAGON_HP,face:-1,timer:85,state:'entry',cycle:0,move:'',flash:0}
   buildRig(this.boss);p.tv=p.maxTV
  }
  if(restart){p.hp=p.maxHP;p.tv=p.maxTV}
  this.send('room')
 }
 restart(){if(this.state==='WON')return false;this.enter(this.id,false,true);return true}
 gain(n){
  const p=this.hero;p.xp+=n
  while(p.xp>=p.next){
   p.xp-=p.next;p.level++;p.next+=16;p.maxHP+=14;p.damage+=3;p.maxTV+=13
   p.hp=p.maxHP;p.tv=p.maxTV
   this.send('level');this.notify('Nível '+p.level+'   •   HP, dano e Tensão Vital aumentaram')
  }
 }
 awaken(){
  let b=this.boss,p=this.hero
  if(this.awake||!b||p.hp<=0||b.hp<=0)return
  if(p.hp*4<=p.maxHP||b.hp*2<=b.max){
   this.awake=true;p.tv=p.maxTV
   this.send('vow');this.notify('Voto de Sacrifício   •   Acerte golpes para recuperar Tensão Vital.',130)
  }
 }
 end(reason){
  this.state=reason==='victory'?'WON':'DEAD';this.reason=reason
  this.input.clear();this.send(this.state==='WON'?'victory':'death')
 }
 hurt(n,dir=0){
  const p=this.hero
  if(this.state!=='PLAY'||p.inv||p.dash||this.boss?.state==='entry')return
  p.hp=Math.max(0,p.hp-n);p.inv=46;p.flash=2;p.stun=10;p.vx=dir*2.35
  p.attack=null;p.combo=p.chain=0
  this.send('hurt',p,n)
  if(!p.hp)this.end('HP esgotado')
  else this.awaken()
 }
 attack(i){
  const p=this.hero
  if(i.attack)p.queue=12
  if(p.chain&&!--p.chain)p.combo=0
  if(p.queue&&!p.dash&&!p.stun&&!p.attack){
   let index=p.combo,def=swings[index]
   p.attack={...def,index,t:0,hits:new Set(),end:def.end-(this.awake?3:0)}
   p.queue=0;p.combo=(index+1)%3;p.chain=def.end+18
   if(i.x)p.face=i.x
   this.send('swing',p,index)
  }
  if(p.queue)p.queue--
  const a=p.attack
  if(!a)return
  a.t++
  if(a.t>=a.wind&&a.t<=a.last){
   let step=a.step*p.face
   if(this.boss&&(this.boss.x-p.x)*p.face>0)step=p.face*Math.min(a.step,Math.max(0,Math.abs(this.boss.x-p.x)-57))
   p.x=constrain(this,p.x+step,p.x,p.y)
   if(p.ground&&!p.ground.one)p.y=floorAt(this.map,p.x)
  }
  let hit=blade(p)
  if(hit){
   const impact=(e,boss,part)=>{
    if(a.hits.has(e))return
    a.hits.add(e);a.confirmed=true
    let power=a.power*(this.awake?1.72:1)
    if(boss)power*=e.state==='open'?1.23:e.state==='rush'?.14:.34
    if(part)power*=1-part.armor
    if(e.guard&&a.index!==2)power*=.42
    const raw=Math.round((boss?limit(p.damage,21,28):p.damage)*power)
    // Even an exceptionally high level must play the awakened phase.
    const dmg=boss&&!this.awake?Math.min(raw,e.hp-e.max/2):Math.min(raw,e.hp)
    e.hp=Math.max(0,e.hp-dmg);e.flash=2
    this.hitstop=Math.max(this.hitstop,a.hitstopFrames)
    this.send(a.index===2?'heavy':'hit',part?{x:part.pivotX,y:part.pivotY+15}:e,dmg)
    if(boss){
     damagePart(this,part,dmg);this.dry=0
     if(e.hp===0){this.end('victory');return}
     if(this.awake)p.tv=Math.min(p.maxTV,p.tv+tension.hitRefundFlat)
     this.awaken()
    }else if(!e.hp){
     e.live=false;this.kills++;this.gain(e.kind==='archer'?25:19);this.send('shatter',e)
    }else{
     recoil(this,e,a)
    }
   }
   for(const r of this.cover)if(r.hp&&!a.hits.has(r)&&overlap(hit,r)){
    a.hits.add(r);r.hp=Math.max(0,r.hp-Math.round(p.damage*a.power));r.flash=2
    this.hitstop=a.hitstopFrames;this.send(r.hp?'hit':'shatter',{x:r.x+16,y:FLOOR},Math.round(p.damage*a.power))
   }
   for(let m of this.mobs.slots)if(m.live&&overlap(hit,mobBox(m)))impact(m,false)
   if(this.boss&&this.boss.state!=='entry'){
    const part=targetPart(this.boss,hit)
    if(part)impact(this.boss,true,part)
   }
   for(let q of this.shots.slots)if(q.live&&q.kind==='bolt'&&overlap(hit,q)){q.live=false;this.send('shatter',q)}
  }
  if(a.t>=a.end)p.attack=null
 }
 pattern(){
  const b=this.boss,p=this.hero,two=this.awake
  if(b.timer)b.timer--
  if(b.state==='entry'){
   if(b.timer===56)this.send('crack',b)
   if(b.timer===22)this.send('roar',b)
   if(!b.timer){b.state='watch';b.timer=38}
   return
  }
  if(b.state==='watch'){
   if(b.timer)return
   b.move=['rasante','arco','onda','baforada','arco','rasante','onda'][b.cycle++%7]
   b.state='warn';b.timer=two?42:56
   b.side=b.x>240?'R':'L';b.smash=0;b.start=b.timer;b.face=b.x<WIDTH/2?1:-1
   let width=two?149:115
   b.area=b.move==='baforada'?rect(limit(p.x-width/2,0,WIDTH-width),FLOOR-104,width,104):
    b.move==='rasante'?rect(0,FLOOR-37,WIDTH,37):rect(0,FLOOR-21,WIDTH,21)
   if(b.move==='arco'){b.side=p.x<240?'L':'R';b.face=p.x<b.x?-1:1;dragonArc(this,b)}
   this.send('warn',b)
  }else if(b.state==='warn'){
   if(b.timer)return
   this.send('roar',b)
   if(b.move==='rasante'){b.state='rush';b.timer=two?30:37;b.from=b.x;b.length=b.timer;b.to=b.face===1?390:90}
   else if(b.move==='arco'){if(two)launch(this,b);b.smash=b.arc.target;b.state='cast';b.timer=b.arc.flight}
   else if(b.move==='baforada'){b.state='breath';b.timer=two?48:42}
   else{
    b.state='open';b.timer=two?61:78
    this.shots.take({x:0,y:FLOOR-21,w:WIDTH,h:21,vx:0,vy:0,life:two?21:19,kind:'wave',dmg:two?34:25})
   }
  }else if(b.state==='cast'){
   if(!b.timer){
    b.state='crush';b.timer=11;this.send('crack',{x:b.smash,y:FLOOR})
   }
  }else if(b.state==='crush'){
   if(overlap(hurtbox(p),b.area))this.hurt(Math.round(forceOf(b)*(two?34:25)),b.face)
   if(!b.timer){b.state='open';b.timer=two?45:64}
  }else if(b.state==='rush'){
   b.x=b.to+(b.from-b.to)*b.timer/b.length
   if(overlap(hurtbox(p),rect(b.x-69,FLOOR-37,138,37)))this.hurt(Math.round(forceOf(b)*(two?35:27)),b.face)
   if(!b.timer){b.state='open';b.timer=two?45:63;b.face*=-1;b.x=b.to}
  }else if(b.state==='breath'){
   if(overlap(hurtbox(p),b.area))this.hurt(Math.round((b.parts[1].hp?1:.7)*(two?31:24)),b.face)
   if(!b.timer){b.state='open';b.timer=two?44:64}
  }else if(b.state==='open'&&!b.timer){b.state='watch';b.timer=two?18:34}
 }
 tick(){
  if(this.state!=='PLAY')return
  for(const e of [...this.mobs.slots,...this.cover])if(e.flash)e.flash--
  if(this.boss)for(const q of this.boss.parts)if(q.flashFrames)q.flashFrames--
  if(this.awake){
   this.dry++
   this.hero.tv=Math.max(0,this.hero.tv-drainRate(this)/60)
   if(!this.hero.tv){this.end('Tensão Vital esgotada');return}
  }
  // As bordas dos botões permanecem na fila durante a pausa de impacto.
  if(this.hitstop){
   for(const e of [this.hero,this.boss])if(e?.flash)e.flash--
   this.hitstop--;return
  }
  this.time++;this.roomTime++;if(this.messageTime)this.messageTime--
  const p=this.hero,i=this.input.snapshot()
  if(p.flash)p.flash--
  if(this.boss&&this.boss.flash)this.boss.flash--
  Physics.move(this,i)
  if(!this.boss&&p.ground&&!p.ground.one){
   if(i.x>0&&p.x>=this.map.width-12){this.enter(this.id+1);return}
   if(i.x<0&&p.x<=12&&this.id>0){this.enter(this.id-1,true);return}
  }
  for(const [x,y,kind] of this.map.items){
   let tag=this.id+'-'+x
   if(!this.taken.has(tag)&&Math.abs(p.x-x)<15&&Math.abs(p.y-17-y)<22){
    this.taken.add(tag)
    if(kind==='food'){p.hp=Math.min(p.maxHP,p.hp+37);this.notify('Curativo   •   HP recuperado',75)}
    else{this.gain(23);this.notify('Fragmento do Núcleo Exponencial   •   +23 XP',85)}
    this.send('pickup',p)
   }
  }
  this.attack(i)
  if(this.hitstop||this.state!=='PLAY')return
  if(this.boss){this.pattern();this.boss.clock++;poseRig(this.boss)}
  else enemies(this)
  projectiles(this)
  if(this.state!=='PLAY')return
  if(this.awake){
   if(p.tv<p.maxTV*.25&&this.time%34===0)this.send('alarm')
  }
  let goal=limit(p.x-WIDTH*.5+p.face*45,0,this.map.width-WIDTH)
  this.cam=limit(this.cam+(goal-this.cam)*.135,Math.max(0,p.x-WIDTH+57),Math.min(this.map.width-WIDTH,Math.max(0,p.x-57)))
 }
 music(){
  if(this.awake)return 2
  if(this.boss||this.mobs.slots.some(m=>m.live&&Math.abs(m.x-this.hero.x)<173))return 1
  return 0
 }
}
