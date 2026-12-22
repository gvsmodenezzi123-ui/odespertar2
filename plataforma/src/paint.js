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
class Stage{
 constructor(atlas,images){this.atlas=atlas;this.images=images;this.cache={}}
 build(id){
  let room=ROOMS[id],width=room.width,r=rng(493+id)
  let ground=sheet(width,HEIGHT),far=sheet(width+60,HEIGHT),mid=sheet(width+60,HEIGHT)
  let c=ground.getContext('2d'),b=far.getContext('2d'),a=mid.getContext('2d')
  const bit=(id,x,y)=>c.drawImage(this.atlas.frame(id),x,y)
  if(id===0||id===2){
   // Silhuetas de edifícios, caixas d'água e antenas.
   for(let x=0;x<width+50;){
    let w=24+~~(r()*42),h=42+~~(r()*55),y=HEIGHT-h
    tint(b,'#292040',x,y,w,h);tint(b,'#79415a',x,y,w,2)
    tint(b,'#352947',x+5,y-6,w/2,6)
    for(let k=0;k<8;k++)for(let j=0;j<w/8-1;j++)tint(b,r()>.76?'#bf695f':'#47304f',x+4+j*8,y+6+10*k,4,4)
    if(r()>.42){
     tint(b,'#211836',x+12,y-27,2,23);tint(b,'#211836',x+4,y-22,17,1);tint(b,'#ff7555',x+12,y-28,2,2)
    }
    x+=w+2
   }
   // Treliça de proteção entre pilares. Este plano se move mais que o horizonte.
   for(let x=0;x<width+40;x+=66){
    let y=185+Math.round(r()*8)
    if(r()>.25){
     for(let u=0;u<65;u+=8)for(let v=0;v<41;v+=8){
      pixelLine(a,x+u,y+v,x+u+4,y+v+4,'#29193588');pixelLine(a,x+u+4,y+v+4,x+u+8,y+v,'#29193588')
      pixelLine(a,x+u,y+v+8,x+u+4,y+v+4,'#29193588');pixelLine(a,x+u+4,y+v+4,x+u+8,y+v+8,'#29193588')
     }
     tint(a,'#362440',x,y,66,3);tint(a,'#87506a',x,y,66,1)
    }
    tint(a,'#241732',x,y-6,5,65);tint(a,'#59364e',x,y-5,1,64)
   }
   for(let x=35;x<width+40;x+=251){
    tint(a,'#281c39',x,54,5,180);tint(a,'#804057',x,55,1,160)
    for(let y of [64,78]){tint(a,'#271934',x-14,y,34,3);for(let k of [-10,13])tint(a,'#322142',x+k,y-5,4,5)}
    for(let u=0;u<251;u++)for(let line=0;line<2;line++)tint(a,'#251839',x+u,62+line*12+Math.sin(u/251*Math.PI)*(24+line*4),1,1)
   }
  }
  for(let {x,y,w,one} of room.tiles){
   if(id>=4){
    tint(c,(id===4||id===7)?'#b7918a':'#956149',x,y,w,40)
    for(let k=0;k<4;k++)for(let j=-16;j<w;j+=33){
     tint(c,(id===4||id===7)?'#dec9ac':'#dd9968',j+k%2*15,y+k*8,32,7)
     tint(c,'#ffffff55',j+k%2*15,y+k*8,32,1)
    }continue
   }
   let ice=one?'#ffe4a5':'#fff0c2'
   tint(c,'#100f23',x-1,y-1,w+2,one?11:43)
   tint(c,one?'#744561':'#53435a',x,y+1,w,one?6:9)
   for(let j=0;j<w-3;j+=16){
    let len=Math.min(15,w-j-1)
    tint(c,one?'#b46e67':'#8d6e78',x+j,y+2,len,2)
    tint(c,'#312239',x+j+3,y+5,len*.64,1)
    if(!one){
     tint(c,'#30253d',x+j,y+12,len,18)
     tint(c,'#1d1a32',x+j,y+14,len,16)
     pixelLine(c,x+j+1,y+13,x+j+len-2,y+26,'#392740',2)
     if(r()>.5)tint(c,'#66405a',x+j,y+12,len,1)
    }
   }
   tint(c,ice,x,y,w,2)
   for(let j of [x+3,x+w-11]){
    tint(c,'#2c1c34',j,y+2,8,7);tint(c,'#965064',j,y+2,8,2);tint(c,'#ffbf66',j+3,y+4,2,2)
    if(one)for(let k=0;k<9;k++)tint(c,'#16142b',j+(j<x+20?k:-k),y+10+k,9-k,1)
   }
   if(one){if(r()>.24)bit('ivy',x+w-21,y+6)}
   else for(let j=x+9;j<x+w-19;j+=18+Math.round(r()*39)){
    if(r()>.29)bit('rubble',j,y-7)
    if(r()>.6)bit('rubble',j+9,y-6)
   }
  }
  return this.cache[id]={far,mid,ground}
 }
 draw(c,g,t){
  const id=g.id,cam=Math.round(g.cam),sz=g.map.width-WIDTH
  let layer=this.cache[id]||this.build(id)
  const day=id>3,img=this.images[['sky','school','sky','night','street','morning','home','city'][id]]
  if(id===2){c.save();c.translate(WIDTH,0);c.scale(-1,1)}
  c.drawImage(img,-Math.round(sz?cam/sz*(img.width-WIDTH):id===6?0:34),0)
  if(id===2)c.restore()
  tint(c,day?'#261d352a':id===1?'#140d2b82':id===2?'#66102e70':'#28173840',0,0,WIDTH,HEIGHT)
  c.drawImage(layer.far,-Math.round(cam*.39),0)
  c.drawImage(layer.mid,-Math.round(cam*.74),0)
  for(let k=0;k<34;k++){
   let wind=k%2?1:-1
   let x=(k*73+Math.sin(t*.012+k)*12+t*.18-cam*(.45+.11*(k%4))+5200)%520-15
   let y=((k*61+(day?1:-1)*t*(.25+k%5*.09))%266+266)%266
   tint(c,id===6?'#fff4b574':day?'#ffbddc':k%3?'#ffa05c':'#ffe5a3',x,y,k%4?1:2,2)
  }
  c.drawImage(layer.ground,-cam,0)
 }
}
class Painter{
 constructor(canvas,images){
  this.c=canvas.getContext('2d',{alpha:false});this.c.imageSmoothingEnabled=false
  this.atlas=new Atlas(images.cast);this.stage=new Stage(this.atlas,images);this.debug=false;this.time=0
  this.bits=new Pool(226);this.texts=new Pool(32);this.ghosts=new Pool(14)
  this.cloth=Array.from({length:11},()=>({x:0,y:0}))
  this.shake=0;this.light=0;this.glow=0
  let cv=sheet(WIDTH,HEIGHT),c=cv.getContext('2d'),v=c.createRadialGradient(236,125,98,240,136,275)
  v.addColorStop(0,'#0b082000');v.addColorStop(1,'#08041783');tint(c,v,0,0,WIDTH,HEIGHT);this.vignette=cv
 }
 event(e){
  if(e.type==='room'){this.bits.clear();this.texts.clear();this.ghosts.clear();this.shake=0;this.light=0;this.glow=0;for(let o of this.cloth){o.x=e.x;o.y=e.y-21}return}
  let n=({jump:6,land:9,dash:13,vow:69,level:21,pickup:16,heavy:30,hit:12,hurt:17,shatter:25,roar:32,claw:6})[e.type]||0
  if(['heavy','hit','hurt'].includes(e.type))this.texts.take({x:e.x,y:e.y-38,life:29,msg:e.value,col:e.type==='hurt'?'#ff707b':e.type==='heavy'?'#ffd66a':'white'})
  if(['heavy','hurt','vow','roar'].includes(e.type))this.shake=e.type==='vow'?10:5
  if(e.type==='vow')this.glow=22
  if(e.type==='roar')this.light=6
  for(let i=0;i<n;i++){
   let a=Math.random()*6.28,v=Math.random()*3.2+.5
   this.bits.take({x:e.x,y:e.y-(e.type==='land'||e.type==='jump'?1:16),vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:10+Math.random()*16,col:i%3===0?'#fffbe0':e.type==='vow'?'#d583ff':e.type==='hurt'?'#ff4263':'#ffb33e'})
  }
 }
 update(g){
  this.time++
  if(this.light)this.light--
  if(this.shake)this.shake--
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
   if(b.move==='baforada'){
    for(let x of [r.x,r.x+r.w])for(let j=r.y;j<FLOOR-5;j+=7)tint(c,'#ffb55c',x,j,2,4)
   }
   tint(c,'#ff3c3e',r.x,r.y+1,r.w*(1-b.timer/b.start),3)
  }
  for(let m of g.mobs.slots)if(m.live&&m.state==='wind'){
   if(m.kind==='archer'){
    for(let j=0;j<1;j+=.045)tint(c,'#8bffdc',m.x+(m.aim.x-m.x)*j,m.y-20+(m.aim.y-m.y+20)*j,3,1)
   }else mark(m.aim)
  }
 }
 player(g){
  const c=this.c,A=this.atlas,p=g.hero,t=g.time,id=anim(p),a=p.attack
  let n=id==='Run'?Math.floor(t/4):a?a.t<a.wind?0:a.t<=a.last?1:2:Math.floor(t/20)
  let home=g.id===6&&!g.done.has('uniform')
  const height=sceneHeight(g)+(id==='Idle'?Math.round(Math.sin(this.time*.075)):0)
  if(id==='Run')n=Math.floor(t/(home?6:4))
  let img=A.actor(id+(home?'Home':Number(g.awake)),n,height)
  if(p.ground){tint(c,'#130c23bb',p.x-12,p.y-1,24,2);tint(c,'#1d132496',p.x-9,p.y-2,18,1)}
  for(let z of this.ghosts.slots)if(z.live){
   c.globalAlpha=z.life*.058;sprite(c,A.mask(A.actor('Dash0',0,height),g.awake?'#ed95ff':'#6afff4'),z.x,z.y,z.face,1);c.globalAlpha=1
  }
  if(g.awake||p.dash){
   let mask=A.mask(img,g.awake?'#eb95ff':'#a6fcff')
   for(let [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])sprite(c,mask,p.x+x,p.y+y+lift,p.face,1)
   for(let i=0;i<12;i++){
    let dy=(t+i*23)%47
    tint(c,g.awake?(i%2?'#b240fa':'#ffd7ff'):'#a6f6ff',p.x+Math.sin(i*9+t*.06)*15,p.y-dy,1,3)
   }
  }
  if(!home&&g.id<4&&id!=='Hurt')for(let i=this.cloth.length-1;i>=0;i--){
   let o=this.cloth[i];tint(c,g.awake?'#642092':'#951430',o.x-1,o.y,4,4);tint(c,g.awake?'#ec97ff':'#ff4748',o.x-1,o.y,4,2)
  }
  if(p.inv&&p.inv<34&&t%6<2&&!p.flash&&!p.dash)c.globalAlpha=.64
  sprite(c,p.flash?A.mask(img,'#fff'):img,p.x,p.y,p.face,1)
  c.globalAlpha=1
  if(a&&a.t>=a.wind-1&&a.t<=a.last+2){
   let span=a.index===2?53:40,progress=(a.t-a.wind+1)/(a.last+3-a.wind)
   for(let j=0;j<48;j++){
    let u=j/47,angle=(-1.12+u*2.23+(progress-.5)*.65)*(a.index===1?-1:1)
    let x=p.x+p.face*(span*Math.cos(angle)),y=p.y-19+22*Math.sin(angle)
    let w=Math.ceil((a.index===2?7:4)*Math.sin(u*3.1416))
    if(w){tint(c,g.awake?'#d15dff':'#ffb134',x-p.face*w,y,w+1,2);tint(c,'#fffde0',x,y,2,2)}
   }
  }
 }
 draw(g){
  const c=this.c,t=this.time,cam=Math.round(g.cam),A=this.atlas,p=g.hero,b=g.boss
  c.save();tint(c,'#16132e',0,0,WIDTH,HEIGHT)
  if(this.shake)c.translate(t%2?1:-1,Math.floor(Math.sin(t*14)*this.shake*.42))
  this.stage.draw(c,g,t)
  c.save();c.translate(-cam,0)
  this.warnings(g)
  if(g.dialog==='crash'){
   tint(c,'#f33e2455',cam,0,WIDTH,HEIGHT);sprite(c,A.frame('dragon',2),cam+273,150)
  }
  for(let [x,y,kind] of g.map.items)if(!g.taken.has(g.id+'-'+x)){
   sprite(c,A.frame(kind),x,y+7+Math.sin(t*.09)*3);if(t%50<15)sprite(c,A.frame('spark'),x+6,y-4)
  }
  for(let [who,x,y] of g.npcs()){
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
  for(let m of g.mobs.slots)if(m.live&&Math.abs(m.x-cam-240)<270){
   let frame=A.frame(m.kind),x=m.x,y=m.y+(m.kind==='wing'?Math.sin(t*.22)*3:Math.abs(Math.sin(t*.13)))
   if(m.kind==='wing'&&!m.flash&&t%16<7){
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(1,-1);sprite(c,frame,0,16,m.face);c.restore()
   }else sprite(c,m.flash?A.mask(frame,'white'):frame,x,y,m.face,m.kind==='claw'?1.34:1.16)
   let top=y-(m.kind==='wing'?26:38)
   tint(c,'#0a0c20',x-12,top,25,4);tint(c,'#ff5b5a',x-11,top+1,Math.ceil(23*m.hp/m.max),2)
   if(m.state==='wind')label(c,'!',x,top-4,'#ffdf54')
  }
  if(b){
   let idx=b.state==='open'?3:b.state==='warn'||b.state==='breath'?1:b.state==='rush'?2:0
   let img=A.frame('dragon',idx)
   tint(c,'#0d09228f',b.x-68,FLOOR-2,136,4)
   sprite(c,b.flash?A.mask(img,'#fff'):img,b.x,b.y-(idx===2?3:0),-b.face)
   // A passarela continua visível mesmo com a asa atrás dela.
   for(const ledge of g.map.tiles)if(ledge.one&&Math.abs(b.x-ledge.x-ledge.w/2)<130){
    tint(c,'#251029',ledge.x,ledge.y-1,ledge.w,4)
    tint(c,'#ffe4a5',ledge.x,ledge.y,ledge.w,2)
   }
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
   if(s.kind==='wave'){
    for(let j=0;j<s.w;j+=6)c.drawImage(A.frame('flame'),Math.floor(s.x+j),FLOOR-21+(j%4),8,21)
    tint(c,'#fffbc0',s.x,FLOOR-3,s.w,3)
   }else sprite(c,A.frame('bolt'),s.x+5,s.y+9,s.vx>0?1:-1,1.32)
  }
  this.player(g)
  for(let o of this.bits.slots)if(o.live)tint(c,o.col,o.x,o.y,2,2)
  for(let o of this.texts.slots)if(o.live)label(c,String(o.msg),o.x,o.y,o.col)
  if(this.debug){
   const outline=(r,col)=>{if(!r)return;c.lineWidth=1;c.strokeStyle=col;c.strokeRect(Math.round(r.x)+.5,Math.round(r.y)+.5,r.w,r.h)}
   outline(hurtbox(p),'#68ffeb');outline(blade(p),'#fafa24')
   for(let e of g.mobs.slots)if(e.live){outline(mobBox(e),'#ff67d8');if(e.state==='wind')outline(e.aim,'orange')}
   for(let e of g.shots.slots)if(e.live)outline(e,'#ff6011')
   if(b){outline(bossBox(b),'#ff52b8');if(b.state==='rush')outline(rect(b.x-69,FLOOR-37,138,37),'#ff9012');if(b.state==='breath')outline(b.area,'#ff9047')}
   for(let o of g.map.tiles)outline(rect(o.x,o.y,o.w,2),'#99ff9e')
  }
  c.restore()
  c.drawImage(this.vignette,0,0)
  if(this.glow)tint(c,'rgba(195,115,255,'+this.glow*.019+')',0,0,WIDTH,HEIGHT)
  if(this.light)tint(c,'rgba(255,180,80,'+this.light*.035+')',0,0,WIDTH,HEIGHT)
  c.restore()
 }
}
