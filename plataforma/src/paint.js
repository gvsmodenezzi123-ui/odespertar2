const tint=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
const rng=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
function pixelLine(c,x,y,X,Y,color,w=1){
 let n=Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y)))||1
 for(let i=0;i<=n;i++)tint(c,color,x+(X-x)*i/n,y+(Y-y)*i/n,w,w)
}
function sprite(c,frame,x,y,face=1,scale=1){
 let w=frame.width,h=frame.height
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face*scale,scale)
 c.drawImage(frame,-(w>>1),-h);c.restore()
}
function label(c,msg,x,y,col='#fff9dd'){
 c.font='bold 10px monospace';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#161026';c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y)
}
class Painter{
 constructor(canvas,images){
  this.c=canvas.getContext('2d',{alpha:false});this.c.imageSmoothingEnabled=false
  this.film=new Cinema();this.atlas=new Atlas(images.cast);this.stage=new Stage(this.atlas,images);this.debug=false;this.time=0
  this.bits=new Pool(226);this.texts=new Pool(32);this.ghosts=new Pool(14)
  this.cloth=Array.from({length:11},()=>({x:0,y:0}))
  this.shake=0;this.light=0;this.glow=0
  let cv=sheet(WIDTH,HEIGHT),c=cv.getContext('2d'),v=c.createRadialGradient(236,125,98,240,136,275)
  v.addColorStop(0,'#0b082000');v.addColorStop(1,'#08041783');tint(c,v,0,0,WIDTH,HEIGHT);this.vignette=cv
 }
 event(e){
  if(e.type==='room'){this.bits.clear();this.texts.clear();this.ghosts.clear();this.fade=13;this.crash=0;this.shake=0;this.light=0;this.glow=0;for(let o of this.cloth){o.x=e.x;o.y=e.y-21}return}
  let n=({jump:6,land:9,dash:13,vow:69,level:21,pickup:16,heavy:30,hit:12,hurt:17,shatter:25,roar:32,claw:6})[e.type]||0
  if(['heavy','hit','hurt'].includes(e.type))this.texts.take({x:e.x,y:e.y-38,life:29,msg:e.value,col:e.type==='hurt'?'#ff707b':e.type==='heavy'?'#ffd66a':'white'})
  if(['heavy','hurt','vow','roar'].includes(e.type))this.shake=e.type==='vow'?10:5
  if(e.type==='heavy')this.impulse=e.dir
  if(e.type==='break')n=29
  if(e.type==='vow')this.glow=22
  if(e.type==='roar')this.light=6
  for(let i=0;i<n;i++){
   let a=Math.random()*6.28,v=Math.random()*3.2+.5
   this.bits.take({x:e.x,y:e.y-(e.type==='land'||e.type==='jump'?1:16),vx:Math.cos(a)*v+(['hit','heavy','break'].includes(e.type)?e.dir*(1+e.stage):0),vy:Math.sin(a)*v-(e.stage===1?2.7:1),life:10+Math.random()*16,col:i%3===0?'#fffbe0':e.type==='vow'?'#d583ff':e.type==='hurt'?'#ff4263':'#ffb33e'})
  }
 }
 update(g){
  this.film.tick(g);this.time++
  if(this.fade)this.fade--
  if(g.dialog==='crash')this.crash=Math.min(80,(this.crash||0)+1)
  const quake=g.boss?.state==='entry'&&g.state==='PLAY'?85-g.boss.timer:g.dialog==='crash'?this.crash:0
  if(quake&&quake<80){
   this.shake=Math.max(this.shake,2+Math.floor(quake/12))
   if(quake%2===0)this.bits.take({x:g.cam+Math.random()*460,y:Math.random()*74,vx:Math.random()-.5,vy:2+Math.random()*4,life:35,col:quake%4?'#ecf5fb':'#a796a8'})
  }
  if(this.light)this.light--
  if(this.shake)this.shake--;else this.impulse=0
  if(this.glow)this.glow--
  const p=g.hero,t=this.time
  if(p.dash&&t%2===0)this.ghosts.take({x:p.x,y:p.y,face:p.face,life:11})
  for(let pool of [this.bits,this.texts,this.ghosts])for(let a of pool.slots)if(a.live){
   if(--a.life<=0)a.live=false
   else if(pool===this.bits){a.x+=a.vx;a.y+=a.vy;a.vy+=.116}
   else if(pool===this.texts)a.y-=.73
  }
  const h=sceneHeight(g)
  let x=p.x-p.face*h*.06,y=p.y-h*(p.dash?.46:p.walk||Math.abs(p.vx)>1?.74:.815)
  for(let i=0;i<this.cloth.length;i++){
   let pt=this.cloth[i]
   pt.x+=(x-p.face*(1.7+Math.min(.62,Math.abs(p.vx)*.2))-pt.x)*.68
   pt.y+=(y+Math.sin(.2*t-i*.44)*1.2+(!p.vx?.55:-.12)-pt.y)*.55
   pt.x=limit(pt.x,x-3,x+3);pt.y=limit(pt.y,y-2,y+2);x=pt.x;y=pt.y
  }
 }
 warnings(g){
  const b=g.boss,c=this.c,t=this.time
  let mark=(r,col='#ff4852')=>{
   tint(c,'#a70a314c',r.x,r.y,r.w,r.h)
   tint(c,col,r.x,r.y,r.w,1)
   tint(c,'#fff2ab',r.x,r.y+r.h-3,r.w,2)
   for(let i=0;i<r.w-6;i+=10)pixelLine(c,r.x+i,r.y+r.h-5,r.x+i+5,r.y+r.h-10,col,2)
  }
  if(b?.state==='warn'){
   const r=b.area
   mark(r,b.timer<12?'#fffca8':'#ff504d')
   if(b.move==='rasante')for(let x=26;x<470;x+=56){
    const u=x+(t%20)*b.face
    for(let sign of [-1,1])pixelLine(c,u,r.y+16,u-7*b.face,r.y+16+sign*5,'#fff2a6',2)
   }
   if(b.move==='arco')for(let i=0;i<=b.arc.flight;i+=2){
    const q=arcPoint(b.arc,i);tint(c,'#ffdd83',q.x,q.y,3,2)
   }
   if(b.move==='baforada'){
    for(let x of [r.x,r.x+r.w])for(let j=r.y;j<FLOOR-5;j+=7)tint(c,'#ffb55c',x,j,2,4)
   }
   tint(c,'#ff3c3e',r.x,r.y+1,r.w*(1-b.timer/b.start),3)
  }
  for(let s of g.shots.slots)if(s.live&&s.kind==='orb')mark(rect(s.target-32,FLOOR-35,64,35))
  for(let m of g.mobs.slots)if(m.live&&m.state==='wind'){
   if(m.kind==='archer'){
    for(let j=0;j<1;j+=.045)tint(c,'#8bffdc',m.x+(m.aim.x-m.x)*j,m.y-20+(m.aim.y-m.y+20)*j,3,1)
   }else mark(m.aim)
  }
 }
 player(g){
  const c=this.c,A=this.atlas,p=g.hero,t=g.time,id=g.dialog?'Idle':anim(p),a=p.attack
  let n=id==='Run'?Math.floor(t/4):a?a.t<a.wind?0:a.t<=a.last?1:2:Math.floor(t/20)
  let home=g.id===6&&!g.done.has('uniform')
  const height=sceneHeight(g)+(id==='Idle'?Math.round(Math.sin(this.time*.075)):0)
  if(id==='Run')n=Math.floor(t/(home?6:4))
  let img=A.actor(id+(home?'Home':Number(g.awake)),n,height)
  if(p.ground){tint(c,'#130c23bb',p.x-12,p.y-1,24,2);tint(c,'#1d132496',p.x-9,p.y-2,18,1)}
  for(let z of this.ghosts.slots)if(z.live){
   c.globalAlpha=z.life*.058;sprite(c,A.mask(A.actor('Dash0',0,height),z.life<4?'#4453c6':z.life<8?'#aa77ff':'#6afff4'),z.x,z.y,z.face,1);c.globalAlpha=1
  }
  if(g.awake||p.dash){
   if(g.awake){
    const pulse=.5+.5*Math.sin(this.time*.19)
    c.globalAlpha=.19+pulse*.22
    for(let j=0;j<img.height;j+=3)c.drawImage(A.mask(img,'#bc58ff'),0,j,img.width,3,Math.round(p.x-img.width/2+4*Math.sin(j*.3+this.time*.29)),Math.round(p.y-img.height+j-2),img.width,3)
    c.globalAlpha=1
   }
   let mask=A.mask(img,g.awake?'#eb95ff':'#a6fcff')
   for(let [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])sprite(c,mask,p.x+x,p.y+y,p.face,1)
   for(let i=0;i<12;i++){
    let dy=(t+i*23)%47
    tint(c,g.awake?(i%2?'#b240fa':'#ffd7ff'):'#a6f6ff',p.x+Math.sin(i*9+t*.06)*15,p.y-dy,1,3)
   }
  }
  if(!home&&g.id<4&&id!=='Hurt')for(let i=this.cloth.length-1;i>=0;i--){
   let o=this.cloth[i];tint(c,g.awake?'#642092':'#951430',o.x-1,o.y,4,4);tint(c,g.awake?'#ec97ff':'#ff4748',o.x-1,o.y,4,2)
  }
  if(p.inv&&p.inv<34&&t%6<2&&!p.flash&&!p.dash)c.globalAlpha=.64
  if(g.dialog==='uniform'&&this.film.age<55){
   const line=235-145*this.film.age/55
   c.save();c.beginPath();c.rect(0,0,480,line);c.clip()
   sprite(c,A.actor('IdleHome',0,height),p.x,p.y,p.face)
   c.restore();c.save();c.beginPath();c.rect(0,line,480,270);c.clip()
  }
  combatPose(c,A,p,img)
  if(g.dialog==='uniform'&&this.film.age<55)c.restore()
  c.globalAlpha=1
  strokeTrail(c,p,g.awake)
 }
 draw(g){
  const c=this.c,t=this.time,cam=Math.round(g.cam),A=this.atlas,p=g.hero,b=g.boss
  c.save();tint(c,'#16132e',0,0,WIDTH,HEIGHT)
  if(this.shake)c.translate((t%2?1:-1)*(this.impulse?this.impulse*this.shake:1),Math.floor(Math.sin(t*14)*this.shake*.42))
  this.film.camera(c,g);this.stage.draw(c,g,t)
  c.save();c.translate(-cam,0)
  this.warnings(g)
  if(g.dialog==='crash')tint(c,'rgba(45,9,35,'+(this.crash||0)/140+')',cam,0,WIDTH,HEIGHT)
  for(let [x,y,kind] of g.map.items)if(!g.taken.has(g.id+'-'+x)){
   sprite(c,A.frame(kind),x,y+7+Math.sin(t*.09)*3);if(t%50<15)sprite(c,A.frame('spark'),x+6,y-4)
  }
  for(let [who,x,y] of g.npcs()){
   if(g.dialog==='gate'){
    const u=limit(this.film.age/57,0,1)
    x+=who==='Kuro'?129*u:-20*u
    y-=Math.abs(Math.sin(u*Math.PI*5))*3
   }
   const height=Math.round(sceneHeight(g)*({Haru:.94,Kuro:1.01,'Lúcios':1.09,Jinichi:1.08,Mori:1.05,Aya:.92,Yui:.95}[who]||1))
   let f=A.actor(who,0,height+Math.round(Math.sin((t+x)*.066)))
   tint(c,'#1c122b77',x-10,y-1,20,2)
   sprite(c,f,x,y,p.x<x?-1:1)
   if(g.id<3)label(c,'!',x,y-height-6,'#ffe77b')
  }
  if(g.after&&g.done.has('bye')){
   for(let j=0;j<49;j++){
    let len=Math.sin(j/49*Math.PI)*10
    tint(c,'#fc495a',440-len-2+Math.sin(t*.12+j)*2,FLOOR-j*2,2*len+4,2)
    tint(c,'#260c2c',440-len,FLOOR-j*2,2*len,2)
   }
  }
  if(g.id===6){
   const [,x]=g.target()
   if(g.state==='PLAY')label(c,'!',x,97+Math.round(Math.sin(t*.1)*2),'#ffdf70')
   if(g.done.has('altar'))for(let j=0;j<14;j++)tint(c,'#fff4e291',221+3*Math.sin(t*.05+j*.28),173-((j*3+t*.28)%42),2,2)
  }else if(!b&&!g.after){
   sprite(c,A.frame('arrow'),g.map.width-24+Math.sin(t*.09)*2,211)
   if(g.id===1||g.id===2)sprite(c,A.frame('arrow'),17,211,-1)
  }
  obstacles(c,g,t)
  for(const m of g.mobs.slots)if(m.live&&Math.abs(m.x-cam-240)<270)enemySprite(c,A,m,t)
  if(b?.state==='entry'){
   if(g.state==='PLAY'){
    const u=1-b.timer/85
    let shadow=c.createLinearGradient(55,0,460,0)
    shadow.addColorStop(0,'#0f0c2200');shadow.addColorStop(1,'#0d081b')
    c.globalAlpha=Math.sin(u*Math.PI)*.8;tint(c,shadow,0,0,480,233)
    c.globalAlpha=1
    if(u>.23){
     let img=A.frame('dragon'),x=355+32*u,y=198+35*u
     const scale=.48+.52*u
     sprite(c,A.mask(img,'#0c0714'),x,y,1,scale)
     if(u>.4){
      const eyes=A.mask(A.frame('eyes'),'#bbff66')
      sprite(c,eyes,x,y,1,scale)
      const ex=x-67*scale,ey=y-31*scale
      tint(c,'#74ff6f77',ex-8,ey-1,16,3);tint(c,'#deff97',ex-3,ey,6,1)
     }
     if(u>.72){c.globalAlpha=(u-.72)/.28;sprite(c,img,x,y,1,scale);c.globalAlpha=1}
    }
   }
  }else if(b){
   let idx=b.state==='open'?3:b.state==='warn'||b.state==='breath'?1:b.state==='rush'?2:0
   let img=A.frame('dragon',idx)
   tint(c,'#0d09228f',b.x-68,FLOOR-2,136,4)
   sprite(c,b.flash?A.mask(img,'#fff'):img,b.x,b.y-(idx===2?3:0),-b.face)
   if(b.state==='breath'){
    let q=b.area
    for(let j=0;j<q.w;j+=6){
     let h=74+Math.sin(j*23+t*.37)*24
     c.drawImage(A.frame('flame'),Math.round(q.x+j),Math.round(FLOOR-h),10,Math.ceil(h))
    }
    for(let k=0;k<72;k++){
     let f=k/72,x=b.x+b.face*61
     tint(c,k%3?'#ff7f29':'#fff7a2',x+(q.x+q.w/2-x)*f,b.y-85+47*f+Math.sin(k*8+t)*6,6,6)
    }
   }
  }
  for(let s of g.shots.slots)if(s.live){
   if(s.kind==='wave')tailSweep(c,A,b,s)
   else if(s.kind==='orb')sprite(c,A.frame('flame'),s.x+7,s.y+14,1,1.25)
   else if(s.kind==='burst'){for(let x=0;x<64;x+=7)c.drawImage(A.frame('flame'),Math.round(s.x+x),s.y,9,35)}
   else sprite(c,A.frame('bolt'),s.x+5,s.y+9,s.vx>0?1:-1,1.32)
  }
  this.player(g);this.film.effects(c,g,A)
  if(g.state==='PLAY'&&!b){
   const person=g.npcs()[0]
   const rescue=g.id<3&&person
   const goal=g.after?(g.done.has('bye')?[440,'Fenda']:[89,'Haru']):
    g.id===6?[g.target()[1],g.target()[3]]:
    rescue?[person[1],person[0]+' '+g.people.size+'/3']:
    [g.map.width-24,['2-B','Galeria','Ginásio','','Portão','Lousa','','Meiryo'][g.id]]
   let dx=goal[0]-p.x
   const pos=limit(goal[0],cam+42,cam+438)
   label(c,(dx<-25?'◀ ':'')+goal[1]+(dx>25?' ▶':''),pos,57,'#ffe399')
   if(rescue&&Math.abs(dx)<25&&p.y>person[2]+23)label(c,'▲',pos,72)
  }
  for(let o of this.bits.slots)if(o.live)tint(c,o.col,o.x,o.y,2,2)
  for(let o of this.texts.slots)if(o.live)label(c,String(o.msg),o.x,o.y,o.col)
  if(this.debug){
   const outline=(r,col)=>{if(!r)return;c.lineWidth=1;c.strokeStyle=col;c.strokeRect(Math.round(r.x)+.5,Math.round(r.y)+.5,r.w,r.h)}
   for(const r of g.cover)if(r.hp)outline(r,'#74caff')
   outline(hurtbox(p),'#68ffeb');outline(blade(p),'#fafa24')
   for(let e of g.mobs.slots)if(e.live){outline(mobBox(e),'#ff67d8');if(e.state==='wind')outline(e.aim,'orange')}
   for(let e of g.shots.slots)if(e.live)outline(e,'#ff6011')
   if(b){if(b.state==='warn')outline(b.area,'#ffa845');outline(bossBox(b),'#ff52b8');if(b.state==='rush')outline(rect(b.x-69,FLOOR-37,138,37),'#ff9012');if(b.state==='breath')outline(b.area,'#ff9047')}
   for(let o of g.map.tiles)outline(rect(o.x,o.y,o.w,2),'#99ff9e')
  }
  c.restore()
  c.drawImage(this.vignette,0,0)
  if(this.fade)tint(c,'rgba(12,7,24,'+this.fade/14+')',0,0,480,270)
  if(this.glow)tint(c,'rgba(195,115,255,'+this.glow*.019+')',0,0,WIDTH,HEIGHT)
  if(this.light)tint(c,'rgba(255,180,80,'+this.light*.035+')',0,0,WIDTH,HEIGHT)
  c.restore()
  if(g.state==='PLAY')gauges(c,g)
 }
}
