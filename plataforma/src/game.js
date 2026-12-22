const bossBox=b=>rect(b.x-55,b.y-67,110,67)
const mobBox=m=>rect(m.x-11,m.y-(m.kind==='wing'?20:28),22,m.kind==='wing'?20:28)
const swings=[
 {wind:3,last:6,end:14,reach:42,power:1},
 {wind:4,last:8,end:16,reach:46,power:1.23},
 {wind:7,last:12,end:24,reach:57,power:2.24}
]
function blade(p){
 const a=p.attack
 if(!a||a.t<a.wind||a.t>a.last)return null
 return rect(p.x+(p.face>0?-9:9-a.reach-9),p.y-38,a.reach+9,40)
}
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
 send(type,o=this.hero,value=0){this.events.push({type,x:o.x,y:o.y,value})}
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
  this.safe={x,y:p.y,tile:p.ground}
  this.cam=limit(x-192,0,this.map.width-WIDTH)
  this.map.spawns.forEach(([kind,x,k],i)=>{
   const tile=this.map.tiles[k],max=kind==='claw'?50:kind==='wing'?29:39
   this.mobs.take({kind,tile,x,y:tile.y-(kind==='wing'?20:0),start:x,hp:max,max,face:-1,timer:32+11*i,flash:0,stun:0,state:'watch',aim:null})
  })
  this.messageTime=0
  if(id===3){
   this.boss={x:387,y:FLOOR,hp:1240,max:1240,face:-1,timer:85,state:'watch',cycle:0,move:'',flash:0}
   p.hp=p.maxHP;p.tv=p.maxTV
   this.notify('Haru está sob os escombros. Proteja-a.',82)
  }else if(id===0&&!back)this.notify('Haru sumiu após o impacto. Atravesse os telhados.',92)
  else if(id===1&&!back)this.notify('Kuro levou a turma. O rastro de fogo vai até o pátio.')
  else if(id===2&&!back)this.notify('Lúcios  •  O Núcleo Exponencial está em você, Shin.')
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
 hurt(n,dir=0,fall=false){
  const p=this.hero
  if(this.state!=='PLAY'||(!fall&&(p.inv||p.dash)))return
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
  let hit=blade(p)
  if(hit){
   const impact=(e,boss)=>{
    if(a.hits.has(e))return
    a.hits.add(e)
    let power=a.power*(this.awake?2.08:1)
    if(boss)power*=e.state==='open'?1.55:e.state==='rush'?.45:1
    const raw=Math.round(p.damage*power)
    // Even an exceptionally high level must play the awakened phase.
    const dmg=boss&&!this.awake?Math.min(raw,e.hp-e.max/2):Math.min(raw,e.hp)
    e.hp=Math.max(0,e.hp-dmg);e.flash=2
    this.hitstop=Math.max(this.hitstop,[3,4,6][a.index])
    this.send(a.index===2?'heavy':'hit',e,dmg)
    if(boss){
     if(e.hp===0){this.end('victory');return}
     if(this.awake)p.tv=Math.min(p.maxTV,p.tv+(a.index===2?4:1.3))
     this.awaken()
    }else if(!e.hp){
     e.live=false;this.kills++;this.gain(e.kind==='archer'?25:19);this.send('shatter',e)
    }else{
     e.stun=8;e.x=limit(e.x+p.face*(a.index===2?14:4),e.tile.x+9,e.tile.x+e.tile.w-9)
     if(a.index===2){e.state='watch';e.timer=22}
    }
   }
   for(let m of this.mobs.slots)if(m.live&&overlap(hit,mobBox(m)))impact(m,false)
   if(this.boss&&overlap(hit,bossBox(this.boss)))impact(this.boss,true)
   for(let q of this.shots.slots)if(q.live&&q.kind==='bolt'&&overlap(hit,q)){q.live=false;this.send('shatter',q)}
  }
  if(a.t>=a.end)p.attack=null
 }
 monsters(){
  let p=this.hero
  for(let e of this.mobs.slots)if(e.live){
   if(e.flash)e.flash--
   if(e.stun){e.stun--;continue}
   let dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)
   if(Math.abs(dx)>285)continue
   if(e.timer)e.timer--
   if(e.state==='wind'){
    if(e.timer)continue
    if(e.kind==='archer'){
     let angle=Math.atan2(e.aim.y-(e.y-20),e.aim.x-e.x)
     this.shots.take({x:e.x-4,y:e.y-23,w:9,h:8,vx:Math.cos(angle)*3.2,vy:Math.sin(angle)*3.2,life:110,kind:'bolt',dmg:17})
    }else{
     if(overlap(hurtbox(p),e.aim))this.hurt(18,e.face)
     this.send('claw',e)
    }
    e.state='recover';e.timer=42;continue
   }
   if(e.state==='recover'){if(!e.timer){e.state='watch';e.timer=26}continue}
   e.face=Math.sign(dx)||e.face
   if(e.kind==='wing'){
    if(dist>24){e.x+=dx/dist*1.14;e.y+=dy/dist*.96}
   }else if(e.kind==='claw'&&Math.abs(dx)>23){
    e.x=limit(e.x+e.face*.97,e.tile.x+11,e.tile.x+e.tile.w-11)
   }
   let ranged=e.kind==='archer'
   if(!e.timer&&(ranged?dist<249:dist<40)){
    e.state='wind';e.timer=ranged?41:27
    e.aim=ranged?rect(p.x,p.y-15,1,1):rect(e.x+(e.face>0?-6:-41),e.y-30,47,33)
    this.send('warn',e)
   }
  }
 }
 pattern(){
  const b=this.boss,p=this.hero,two=this.awake
  if(b.timer)b.timer--
  if(b.state==='watch'){
   if(b.timer)return
   b.move=['rasante','baforada','onda','baforada','rasante','onda'][b.cycle++%6]
   b.state='warn';b.timer=two?42:56
   b.start=b.timer;b.face=b.x<WIDTH/2?1:-1
   let width=two?149:115
   b.area=b.move==='baforada'?rect(limit(p.x-width/2,0,WIDTH-width),FLOOR-104,width,104):
    b.move==='rasante'?rect(0,FLOOR-37,WIDTH,37):rect(0,FLOOR-21,WIDTH,21)
   this.send('warn',b)
  }else if(b.state==='warn'){
   if(b.timer)return
   this.send('roar',b)
   if(b.move==='rasante'){b.state='rush';b.timer=two?30:37;b.from=b.x;b.length=b.timer;b.to=b.face===1?390:90}
   else if(b.move==='baforada'){b.state='breath';b.timer=two?48:42}
   else{
    b.state='open';b.timer=two?61:78
    this.shots.take({x:0,y:FLOOR-21,w:WIDTH,h:21,vx:0,vy:0,life:two?21:19,kind:'wave',dmg:two?34:25})
   }
  }else if(b.state==='rush'){
   b.x=b.to+(b.from-b.to)*b.timer/b.length
   if(overlap(hurtbox(p),rect(b.x-69,FLOOR-37,138,37)))this.hurt(two?35:27,b.face)
   if(!b.timer){b.state='open';b.timer=two?45:63;b.face*=-1;b.x=b.to}
  }else if(b.state==='breath'){
   if(overlap(hurtbox(p),b.area))this.hurt(two?31:24,b.face)
   if(!b.timer){b.state='open';b.timer=two?44:64}
  }else if(b.state==='open'&&!b.timer){b.state='watch';b.timer=two?18:34}
 }
 missiles(){
  let p=this.hero
  for(let s of this.shots.slots)if(s.live){
   s.x+=s.vx;s.y+=s.vy
   if(--s.life<=0||s.x>this.map.width||s.x+s.w<0||s.y>HEIGHT)s.live=false
   else if(overlap(s,hurtbox(p))){
    this.hurt(s.dmg,Math.sign(s.vx))
    if(s.kind==='bolt')s.live=false
   }
  }
 }
 tick(){
  if(this.state!=='PLAY')return
  // As bordas dos botões permanecem na fila durante a pausa de impacto.
  if(this.hitstop){
   for(const e of [this.hero,this.boss,...this.mobs.slots])if(e?.flash)e.flash--
   this.hitstop--;return
  }
  this.time++;this.roomTime++;if(this.messageTime)this.messageTime--
  const p=this.hero,i=this.input.snapshot()
  if(p.flash)p.flash--
  if(this.boss&&this.boss.flash)this.boss.flash--
  Physics.move(this,i)
  if(p.y>HEIGHT+15){
   this.hurt(24,0,true)
   if(this.state!=='PLAY')return
   Physics.place(p,this.safe.x,this.safe.y,this.safe.tile);p.inv=65
  }
  if(p.ground&&!p.ground.one&&p.x>p.ground.x+16&&p.x<p.ground.x+p.ground.w-16)this.safe={x:p.x,y:p.y,tile:p.ground}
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
  if(this.state!=='PLAY')return
  if(this.boss)this.pattern()
  else this.monsters()
  this.missiles()
  if(this.state!=='PLAY')return
  if(this.awake){
   p.tv=Math.max(0,p.tv-6.5/60)
   if(!p.tv){this.end('Tensão Vital esgotada');return}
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
 hint(){
  if(this.boss?.state==='warn')return {rasante:'Rasante   •   Pule sobre as garras',baforada:'Baforada   •   Saia da área marcada',onda:'Onda de choque   •   Pule antes da faixa encher'}[this.boss.move]
  if(this.messageTime)return this.message
  if(this.boss?.state==='open'&&!this.shots.count())return 'Guarda aberta   •   Ataque agora'
  if(this.awake)return 'Voto de Sacrifício   •   Tensão Vital em queda'
  if(this.boss&&this.shots.count())return 'Onda de choque   •   Mantenha-se no ar'
  if(this.boss)return 'Executor de Aetheria   •   Procure uma abertura'
  const x=this.hero.x
  if(this.id===0&&x<183)return 'Segure Pulo para subir mais alto. Solte para encurtar.'
  if(this.id===0&&x<350)return 'Ataque três vezes para finalizar o combo.'
  if(this.id===0&&x<670)return 'Salte a fissura. Use o dash no ar para ir mais longe.'
  if(this.hero.ground?.one)return 'Baixo + Pulo para descer da plataforma.'
  if(this.id===1)return 'Volte pela esquerda para treinar e ganhar XP.'
  return this.id===2?'Pátio à direita   •   Ao entrar, não haverá retorno.':'Siga à direita até a sala 2-B.'
 }
}
