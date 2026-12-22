// Geometria permanente rasterizada uma vez por sala.
class Stage{
 constructor(atlas,images){
  this.atlas=atlas;this.images=images;this.cache={}
  this.dirty=new Set(ROOMS.map((_,i)=>i))
  this.dust=new Pool(39)
  for(let k=0;k<39;k++)this.dust.take({k})
  this.smoke=sheet(96,80)
  const c=this.smoke.getContext('2d'),rand=rng(32)
  for(let i=0;i<30;i++){
   const x=20+rand()*56,y=24+rand()*32
   let fog=c.createRadialGradient(x,y,0,x,y,19)
   fog.addColorStop(0,'#be93a42f');fog.addColorStop(1,'#79598d00')
   tint(c,fog,0,0,96,80)
  }
 }
 build(id){
  const room=ROOMS[id],w=room.width,cv=sheet(w,HEIGHT),c=cv.getContext('2d')
  const image=this.images[['hall','classroom','gallery','gym','street','morning','home','city'][id]]
  c.imageSmoothingEnabled=false
  c.drawImage(image,0,0,w,image.height)
  if(id>3){
   const outside=id===4||id===7
   tint(c,outside?'#b59d94':'#956149',0,FLOOR,w,40)
   for(let i=0;i<4;i++)for(let x=-20;x<w;x+=45){
    const u=x+(i%2)*22,y=FLOOR+i*9
    tint(c,outside?'#d4c7bc':'#c58d65',u,y,44,8)
    tint(c,'#ffffff48',u,y,44,1)
   }
   if(id===6){
    // Luz da janela, sombras de contato e mesa de estudo junto à cama.
    const light=c.createLinearGradient(51,101,180,256)
    light.addColorStop(0,'#fff8bf49');light.addColorStop(1,'#ffcb6900')
    for(let y=100;y<270;y++)tint(c,light,35+(y-100)*.49,y,71,1)
    for(let [x,width] of [[0,135],[142,182],[327,92]]){
     for(let i=0;i<6;i++)tint(c,'#35183615',x+i,FLOOR,width,7-i)
    }
   }
  }else{
   tint(c,'#1e152869',0,FLOOR,w,40)
   for(let x=0;x<w;x++){
    let y=floorAt(room,x)
    if(y<FLOOR){
     tint(c,'#382437',x,y,1,FLOOR-y+2)
     tint(c,'#795364',x,y,1,4)
     if(x%19===0)tint(c,'#b98b7d',x,y+2,1,2)
    }
    tint(c,'#ffcd8cb5',x,y,1,1)
   }
   for(const l of room.tiles)if(l.one)this.gallery(c,l)
   if(id<3){
    const x=w-52
    tint(c,'#1b1429',x,132,52,101);tint(c,'#93616b',x,132,52,3)
    tint(c,'#544056',x+3,136,4,97);tint(c,'#ffaf79',x+7,136,1,97)
    tint(c,'#0b695a',x+9,116,39,13)
    label(c,['2-B','ALA B','GIN'][id],x+28,126,'#b7ffdb')
   }
  }
  tint(c,id>3?'#2418331c':'#1f112f3f',0,0,w,HEIGHT)
  this.dirty.delete(id);return this.cache[id]=cv
 }
 gallery(c,{x,y,w}){
  for(let j=3;j<w;j+=14)tint(c,'#392139',x+j,y-21,2,21)
  tint(c,'#321d31',x,y-22,w,3);tint(c,'#d49675',x,y-22,w,1)
  for(let j=0;j<3;j++){
   let u=x+Math.round((w-9)*j/2)
   tint(c,'#251828',u,y,9,FLOOR-y);tint(c,'#815165',u+1,y,2,FLOOR-y)
   tint(c,'#201523',u-2,FLOOR-6,13,6)
   pixelLine(c,u+4,y+26,u+(j===2?-17:23),y+5,'#21172b',4)
  }
  tint(c,'#20162a',x,y,w,10);tint(c,'#8d4b43',x,y+2,w,4)
  tint(c,'#ffe4a4',x,y,w,2)
  for(let j=5;j<w;j+=16)tint(c,'#fda772',x+j,y+4,3,1)
 }
 draw(c,g,t,quality=2){
  const id=g.id,cam=Math.round(g.cam),day=id>3
  c.drawImage(this.dirty.has(id)?this.build(id):this.cache[id],-cam,0)
  if(!day||g.dialog==='crash'){
   for(let i=0;i<[3,8,14][quality];i++){
    const a=(t*(.002+i%3*.0007)+i*.28)%1
    c.globalAlpha=Math.sin(a*Math.PI)*.47
    c.drawImage(this.smoke,Math.round(i*79-cam*(.84+i%2*.16)+Math.sin(a*4+i)*21-45),Math.round(185-a*185),135,108)
   }
   c.globalAlpha=1
  }
  if(!day||g.dialog==='crash')tint(c,'rgba(255,112,40,'+(.034+.023*Math.sin(t*.22)+.01*Math.sin(t*.57))+')',0,0,480,233)
  for(const {k} of this.dust.slots){
   if(k>=[12,23,39][quality])break
   let x=(k*73+Math.sin(t*.012+k)*12+t*.12-cam*.8+5200)%520-15
   let y=((k*61+(day?1:-1)*t*(id===6?.09:.21+k%5*.08))%232+232)%232
   tint(c,id===6?'#fff4b593':day?'#ffbddc99':k%3?'#ffa05c':'#ffe5a3',x,y,k%4?1:2,id===6?1:2)
  }
 }
}
