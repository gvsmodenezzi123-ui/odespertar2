// Render only. Sample a different blade path per swing, then draw its tapered wake.
function strokeTrail(c,p,awake){
 const a=p.attack
 if(!a||a.t<a.wind-1||a.t>a.last+3)return
 const t=(a.t-a.wind+1)/(a.last-a.wind+1),end=Math.min(1,t+.15)
 const hues=awake?['#602aba','#ed73ff','#ffedff']:['#18468b','#37eaff','#edfffe']
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.face,1)
 for(let layer=0;layer<3;layer++){
  const start=Math.max(0,t-.94+layer*.22)
  if(start>=end)continue
  for(let j=0;j<=52;j++){
   const u=start+(end-start)*j/52
   let x,y
   if(a.index===0){x=6+40*u;y=-22-3*Math.sin(u*3.14)}
   if(a.index===1){x=6+40*Math.sin(u*2.14);y=-4-54*u}
   if(a.index===2){x=-29+91*u;y=-46+37*u+layer*2}
   const w=Math.ceil((1+5*(2-layer)/2)*Math.sin(j/53*Math.PI))
   tint(c,hues[layer],x,y-w/2,a.index===1?w:2,w)
   if(a.index===2&&layer<2)tint(c,hues[layer+1],x-9,y+11-layer,2,1)
  }
 }
 c.restore()
}
function combatPose(c,A,p,img){
 const a=p.attack
 let x=1,y=1
 if(p.dash>10){x=1.17;y=.76}
 if(a){
  const load=a.t<a.wind,active=a.t<=a.last
  if(a.index===1){
   const u=Math.sin(Math.PI*limit((a.t-a.wind+1)/7,0,1))
   y=load?.8:1+.19*u;x=1/y
  }else if(a.index===2){x=load?.86:active?1.21:1;y=load?.86:active?.92:1}
  else if(active&&!load)x=1.12
 }
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(x,y)
 sprite(c,p.flash?A.mask(img,'#fff'):img,0,0,p.face);c.restore()
 if(p.cd&&!p.dash){
  tint(c,'#15132b',p.x-8,p.y-1,16,2)
  tint(c,'#80fff1',p.x-8,p.y-1,16*(1-p.cd/tune.cooldown),1)
 }
}
function obstacles(c,g,t){
 for(const r of g.cover)if(r.hp){
  const {x,y}=r
  tint(c,'#17152b',x,y,32,50)
  for(let j=0;j<2;j++){
   let u=x+2+j*15
   tint(c,r.flash?'white':'#56647d',u,y+2,13,46)
   tint(c,'#97a8b2',u,y+2,13,2)
   tint(c,'#28314a',u+10,y+5,2,42)
   for(let k=0;k<3;k++)tint(c,'#13203a',u+2,y+6+k*3,7,1)
   tint(c,'#eeb876',u+2,y+21,2,6)
  }
  for(let j=0;j<3;j++)pixelLine(c,x+2,y+32+j,x+29,y+15+j,'#f6ac57')
  if(r.hp<r.max)for(let j=0;j<5;j++)pixelLine(c,x+12+(j%2)*8,y+6+j*7,x+20-(j%2)*8,y+13+j*7,'#100f22',2)
 }
 const f=g.flank
 if(f?.delay>0){
  tint(c,'#f12a4144',f.x-13,FLOOR-43,26,43)
  for(let i=0;i<3;i++)tint(c,'#ff9760',f.x-11,FLOOR-(i*12+t)%40,22,2)
 }
}
function enemySprite(c,A,m,t){
 const heavy=m.kind==='brute',wing=m.kind==='wing',frame=A.frame(heavy?'claw':m.kind)
 const charge=m.state==='wind'?1-m.timer/m.wind:0
 const x=m.x,y=m.y+(wing?Math.sin(t*.22)*3:0),size=heavy?1.93:wing?1.13:1.34
 c.save();c.translate(Math.round(x),Math.round(y))
 c.scale(m.face*size*(1+.16*charge),size*(1-.22*charge))
 if(wing&&t%16<7)c.transform(1,0,0,-1,0,-frame.height)
 sprite(c,m.flash?A.mask(frame,'white'):frame,0,0)
 if(m.guard&&!m.flash){
  tint(c,'#211433',-10,-16,8,15);tint(c,'#8e5260',-9,-15,6,12)
  tint(c,'#ffb656',-10,-15,1,12)
  for(let i=0;i<m.guard;i++)tint(c,'#ffdf98',-8,-6-i*3,4,1)
 }
 if(charge){
  c.globalAlpha=.16+.32*charge;sprite(c,A.mask(frame,'#ff785e'),0,0);c.globalAlpha=1
  tint(c,charge>.72?'white':'#ffce64',0,-frame.height*.66,5+charge*3,1)
 }
 c.restore()
 const top=y-frame.height*size-7
 tint(c,'#0a0c20',x-13,top,26,5);tint(c,'#ff5b5a',x-12,top+1,24*m.hp/m.max,2)
 if(charge)tint(c,'#ffec89',x-12,top-3,24*charge,2)
}
function tailSweep(c,A,b,s){
 const u=s.life/21
 for(let j=0;j<480;j+=4){
  let y=FLOOR-11+Math.sin(j*.045+u*9)*4
  tint(c,'#432039',j,y,5,9);tint(c,'#df6232',j,y,4,5)
  tint(c,'#ffe38c',j,y,3,2)
  if(j%12===0)pixelLine(c,j,y,j+b.face*5,y-6,'#ffb451',2)
 }
}
