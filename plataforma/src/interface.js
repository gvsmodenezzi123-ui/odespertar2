// Apresentação no mesmo buffer de 480 × 270. Não modifica os valores de combate.
function gauges(c,g){
 const p=g.hero,b=g.boss
 const bar=(x,y,w,v,col)=>{
  tint(c,'#080618',x-1,y-1,w+2,7)
  tint(c,'#362c44',x,y,w,5);tint(c,col,x,y,w*v,5);tint(c,'#ffffff60',x,y,w*v,1)
 }
 tint(c,'#0d0b20dc',0,0,480,32)
 label(c,'HP '+p.hp+'/'+p.maxHP,53,13)
 label(c,'Tensão Vital '+Math.ceil(p.tv),169,13)
 label(c,'Nv.'+p.level+'  '+p.xp+'/'+p.next+' XP',290,13)
 label(c,'Dash',374,13)
 bar(9,19,88,p.hp/p.maxHP,'#ff585d')
 bar(108,19,120,p.tv/p.maxTV,g.awake&&p.tv<p.maxTV*.25&&g.time%24<12?'#ff575d':'#b883ff')
 bar(239,19,101,p.xp/p.next,'#ffb145')
 bar(351,19,46,1-p.cd/tune.cooldown,'#64ffe4')
 if(b&&b.state!=='entry'){
  const warn=b.state==='warn'
  const move={baforada:'Baforada',rasante:'Rasante',onda:'Cauda',arco:'Meteoro'}
  label(c,'Dragão  /  Fase '+(g.awake?2:1)+(warn?'  •  '+move[b.move]:g.awake?'  •  Voto de Sacrifício':''),240,249,warn?'#ffb885':'#fff0ba')
  bar(124,255,232,b.hp/b.max,'#ff5745')
 }
}
class Cinema{
 constructor(){
  this.phone=bitmap('kkkkkkkk/kmmmmmmk/kkaaaakk/kaaaaawk/kawwwwak/kaaaaawk/kaaaaawk/kawwwaak/kaaaaawk/kcccccck/kkkkkkkk/kkkmmkkk/kkkkkkkk')
  this.age=0
 }
 tick(g){
  if(this.key!==g.dialog){this.key=g.dialog;this.age=0}
  this.age++
 }
 camera(c,g){
  if(!g.dialog)return
  const key=g.dialog,p=g.hero,u=1-Math.pow(1-limit(this.age/49,0,1),3)
  const focus={phone:130,altar:221,uniform:288,gate:332,alley:380,class:270,crash:270,yard:235,goodbye:100,cost:240,finish:427}
  const x=limit((focus[key]??p.x)-g.cam,0,480)
  const z=1+u*({phone:.56,altar:.36,uniform:.35,gate:.22,goodbye:.45,crash:.1,yard:.09}[key]??.16)
  c.translate(-Math.round(limit(z*x-240,0,480*(z-1))),-Math.round(202*(z-1)))
  c.scale(z,z)
 }
 effects(c,g,A){
  const k=g.dialog,t=this.age,p=g.hero
  if(k==='phone'){
   const u=limit(t/26,0,1),x=130+(p.x+p.face*7-130)*u,y=185-u*42
   pixelLine(c,p.x-3*p.face,165,x,y-2,'#223459',5)
   pixelLine(c,p.x-3*p.face,164,x,y-3,'#85acda',3)
   tint(c,'#f6c8ae',x-2,y-5,6,6)
   sprite(c,this.phone,x,y)
   for(let i=0;i<4;i++)tint(c,'#8dffff',x+7+i*3,y-11,1,2+(t/5+i)%5)
  }
  if(k==='uniform'&&t<55){
   const y=235-145*t/55
   for(let i=0;i<32;i++)tint(c,i%3?'#ffdf9d':'#ff665e',p.x-27+i*1.7,y+Math.sin(i*.4)*6,2,2+i%5)
  }
  if(k==='cost'&&g.defeat&&t<87){
   const {x,face}=g.defeat,u=t/87
   const img=A.frame('dragon',3)
   c.globalAlpha=Math.max(0,1-u*2)
   sprite(c,t%7<3?A.mask(img,'white'):img,x,FLOOR,-face)
   c.globalAlpha=1
   for(let i=0;i<126;i++){
    const a=i*2.4,d=u*(68+i%17*9)
    const X=x+Math.cos(a)*d,Y=178+Math.sin(a)*d+44*u*u
    pixelLine(c,X,Y,X+Math.cos(a)*(1-u)*13,Y+Math.sin(a)*(1-u)*13,i%3?'#ffb23a':'#fffad5',1+~~(3*(1-u)))
   }
   tint(c,'rgba(255,219,145,'+Math.max(0,.77-t/33)+')',g.cam,0,480,270)
  }
  if(k==='finish')tint(c,'rgba(15,9,35,'+Math.min(.95,t/110)+')',g.cam,0,480,270)
 }
}
