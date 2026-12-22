// Combat coordinates are anchored at the feet. Durations in 60 Hz ticks.
const DRAIN=5.2, DRAGON_HP=4100
const swings=[
 {wind:3,last:6,end:14,reach:42,power:1,step:2,stop:3},
 {wind:4,last:9,end:17,reach:47,power:1.27,step:1,stop:4},
 {wind:7,last:13,end:25,reach:59,power:2.28,step:5,stop:6}
]
function blade(p){
 const a=p.attack
 if(!a||a.t<a.wind||a.t>a.last)return null
 const up=a.index===1?(a.t-a.wind)*6:0
 return rect(p.x+(p.face>0?-8:-a.reach),p.y-(a.index===1?29+up:39),a.reach+8,a.index===1?31:38)
}
function spawn(g,kind,x,k,delay){
 const tile=g.map.tiles[k],max={claw:50,wing:29,archer:39,brute:96}[kind]
 return g.mobs.take({kind,tile,x,y:tile.y-(kind==='wing'?20:0),hp:max,max,face:-1,timer:delay,flash:0,stun:0,state:'watch',aim:null,kick:0,weight:{wing:.68,claw:1,archer:.9,brute:2}[kind],guard:kind==='brute'?3:0})
}
function stageFight(g){
 g.cover=[];g.flank=null
 if(g.id===1||g.id===2){
  g.cover.push({...rect(g.id===1?344:328,FLOOR-50,32,50),hp:42,max:42,flash:0})
  g.flank={at:g.id===1?477:541,delay:-1}
 }
 g.map.spawns.forEach(([kind,x,k],i)=>spawn(g,kind,x,k,32+11*i))
}
function constrain(g,x,prev,y){
 for(const r of g.cover)if(r.hp&&y>r.y){
  if(prev<=r.x&&x>r.x-9)return r.x-9
  if(prev>=r.x+r.w&&x<r.x+r.w+9)return r.x+r.w+9
  if(x>r.x-9&&x<r.x+r.w+9)return x<r.x+r.w/2?r.x-9:r.x+r.w+9
 }
 return limit(x,10,g.map.width-10)
}
function recoil(g,e,a){
 if(e.guard){
  e.guard=Math.max(0,e.guard-(a.index===2?3:1))
  if(e.guard)return
  g.send('break',e)
 }
 e.kick=g.hero.face*[1.45,2.1,5.6][a.index]/e.weight
 e.stun=e.kind==='brute'?27:[9,14,19][a.index]
 e.state='stagger';e.timer=12;e.aim=null
}
function enemies(g){
 const p=g.hero,f=g.flank
 if(f&&f.delay<0&&p.x>f.at){
  f.delay=40;f.x=p.x-151;g.send('warn',f)
 }else if(f&&f.delay>0&&!--f.delay){
  spawn(g,'claw',f.x,0,16);g.flank=null
 }
 for(const e of g.mobs.slots)if(e.live){
  const flying=e.kind==='wing',ranged=e.kind==='archer',heavy=e.kind==='brute'
  if(!flying)e.y=floorAt(g.map,e.x)
  if(e.stun){
   const target=e.x+e.kick
   e.x=constrain(g,target,e.x,e.y)
   if(e.x!==target){e.kick*=-.52;g.send('claw',e)}
   e.kick*=.84
   if(!--e.stun)e.state='watch'
   continue
  }
  let dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)
  if(Math.abs(dx)>320&&e.state==='watch')continue
  if(e.timer)e.timer--
  if(e.state==='wind'){
   if(e.timer)continue
   if(ranged){
    const angle=Math.atan2(e.aim.y-e.y+20,e.aim.x-e.x)
    g.shots.take({x:e.x-4,y:e.y-24,w:9,h:8,vx:Math.cos(angle)*3.7,vy:Math.sin(angle)*3.7,life:117,kind:'bolt',dmg:17})
   }else{
    if(!heavy)e.x=constrain(g,e.x+e.face*25,e.x,e.y)
    const contact=overlap(hurtbox(p),e.aim)
    if(contact)g.hurt(heavy?29:18,e.face)
    g.send('claw',e)
    if(!heavy&&!contact){e.state='retreat';e.timer=21;continue}
   }
   e.state='recover';e.timer=heavy?55:37;continue
  }
  if(e.state==='retreat')e.x=constrain(g,e.x-e.face*2.4,e.x,e.y)
  if(e.state!=='watch'){
   if(!e.timer){e.state='watch';e.timer=18}
   continue
  }
  e.face=Math.sign(dx)||e.face
  if(flying){
   if(dist>26){e.x+=dx/dist*1.36;e.y+=dy/dist*1.18}
  }else{
   const speed=ranged?(Math.abs(dx)<105?-1.22:Math.abs(dx)>210?.6:0):Math.abs(dx)>29?(heavy?.78:1.28):0
   e.x=constrain(g,e.x+e.face*speed,e.x,e.y)
  }
  if(e.timer||e.x<g.cam+8||e.x>g.cam+472||dist>(ranged?250:heavy?75:61))continue
  if(!ranged&&g.cover.some(r=>r.hp&&(r.x+16-e.x)*(r.x+16-p.x)<0))continue
  e.state='wind';e.timer=e.wind=ranged?43:heavy?48:30
  const reach=heavy?82:65,h=heavy?42:31
  e.aim=ranged?rect(p.x,p.y-15,1,1):rect(e.x+(e.face>0?-7:-reach),e.y-h,reach+7,h)
  g.send('warn',e)
 }
}
// Locked ballistic path. The marker samples the same curve as the projectile.
function arcPoint(s,t){
 const u=t/s.flight
 return {x:s.origin+(s.target-s.origin)*u,y:FLOOR-65+58*u-340*u*(1-u)}
}
function dragonArc(g,b){
 const target=limit(g.hero.x,32,448)
 b.arc={origin:b.x+b.face*49,target,flight:g.awake?34:43}
 b.area=rect(target-32,FLOOR-35,64,35)
}
function launch(g,b){
 const start=arcPoint(b.arc,0)
 g.shots.take({...b.arc,x:start.x-7,y:start.y-7,w:14,h:14,kind:'orb',age:0,dmg:g.awake?30:22})
}
function projectiles(g){
 for(const s of g.shots.slots)if(s.live){
  if(s.kind==='orb'){
   const pos=arcPoint(s,++s.age)
   s.x=pos.x-7;s.y=pos.y-7
   if(s.age>=s.flight){
    Object.assign(s,rect(s.target-32,FLOOR-35,64,35),{kind:'burst',life:13,vx:0,vy:0})
    g.send('crack',s)
   }
  }else{
   s.x+=s.vx;s.y+=s.vy
   if(--s.life<=0||s.x>g.map.width||s.x+s.w<0||s.y>HEIGHT){s.live=false;continue}
   if(s.kind==='bolt'&&g.cover.some(r=>r.hp&&overlap(r,s))){s.live=false;g.send('claw',s);continue}
  }
  if(overlap(s,hurtbox(g.hero))){
   g.hurt(s.dmg,Math.sign(s.vx||s.target-s.origin||0))
   if(s.kind==='bolt')s.live=false
  }
 }
}
