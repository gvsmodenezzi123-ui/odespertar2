// Texturas de protótipo, rasterizadas uma vez na grade interna.
export function surface(w,h) {
  const cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  const c=cv.getContext('2d')
  c.imageSmoothingEnabled=false
  return c
}
export function block(c,col,x,y,w,h) {
  c.fillStyle=col
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
export function oval(c,col,x,y,rx,ry) {
  c.fillStyle=col
  c.beginPath()
  c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2)
  c.fill()
}
export function line(c,col,x,y,X,Y,width=1) {
  const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1
  for(let i=0;i<=n;i++) block(c,col,x+(X-x)*i/n,y+(Y-y)*i/n,width,width)
}
function drawPanel(c,x,y,w,h,border,face,top) {
  block(c,border,x,y,w,h)
  block(c,face,x+1,y+1,w-2,h-2)
  block(c,top,x+1,y+1,w-2,2)
}

const PALETTE={
 k:'#15162d',b:'#303458',m:'#516491',s:'#a1b5d9',w:'#f2fafc',i:'#c8d5f0',
 r:'#cd3954',R:'#ff725b',h:'#ffc690',d:'#ad6153',t:'#268198',T:'#5ef6e0',
 g:'#885032',G:'#e19139',Y:'#ffe379',p:'#593974',P:'#9262c2',v:'#7ad9ff'
}
const SPRITES={
 player:[
 '       k   k    ',
 '    kkkwk ksk   ',
 ' kkkiwwwwwiwkkk ',
 '  kwwwwiwwwwwk  ',
 ' kwwwiwwiwiiiwk ',
 'kwiwiwiiwisissik',
 '  kiiskiskhhksk ',
 '  ksskbhhwbhdk  ',
 '   kshdhhhhdkk  ',
 '  kRrkkdddkrrk  ',
 '  krRRRRRrrrkk  ',
 '   kbbmmibbbk   ',
 '  kmbbkTkbbmbk  ',
 '  kbbbkikbbkbk  ',
 '  khkbbsbbbkdk  ',
 '   kkggYgggkk   ',
 '    kbbbbbbk    '],
 rusher:[
 '  k      k       k',
 ' krk   kkRk   kkrk',
 ' krRkkkrRRRkkkRrk ',
 ' krrRRRRdRRRRrrrk ',
 '  krrkkRRRRkkrrk  ',
 '  kbrbkkkkkkbrbk  ',
 '   kkkYwkkwYkkk   ',
 '  kbbdrrrrrrdbbk  ',
 ' kRrbkwkkkkwkbRrk ',
 'kRrkbkkbbbbkkbkrRk',
 'krkkbbbrRRrbbbkkk ',
 'kk krrbbrRbbrrk   ',
 '  kddkkbbbbkkddk  ',
 '  kwkk kkkk kkwk  '],
 zoner:[
 '       v        ',
 '      kvk       ',
 '     kPTPk      ',
 '    kPPpPPk     ',
 '   kPPpppPPk    ',
 '  ktpkkkkkptk   ',
 '  kpkvTwTvkpk   ',
 ' kppbkvTvkbppk  ',
 ' kpbpbkkkbpbpk  ',
 ' kkvvtpTptvvkk  ',
 '  kppptwtpppk   ',
 ' kPpbpkTkpbpPk  ',
 'kptkbbktkbbktpk ',
 'kTkkpbktkbpkktk ',
 ' k kbppkppbk k  ',
 '  kpPbkkkbPpk   ',
 '  kvkk   kkvk   ',
 '  k         k   '],
 bruiser:[
 '        kkkkkkk         ',
 '      kkYYYYYYYkk       ',
 '     kGGGGGYGGGGGk      ',
 '    kGGggggYggggGGk     ',
 '    kggkkkkkkkkkggk     ',
 '    kbkkYYkkkYYkkbk     ',
 '  kkbbbgkkkkkkkgbbbkk   ',
 ' kYYkkbgGGGGGGGgbkkYYk  ',
 'kYGGGGkkgggggggkkGGGGYk ',
 'kGggggbbkkkkkkkbbggggGk ',
 'kgkkkbbmmbbbbbmmbbkkkgk ',
 'kkbbbkbmmmbbbmmmbkbbbkk ',
 ' kbbbkbbkGYYYgkbbkbbbk  ',
 'kYGGGkkbbkGYgkbbkkGGGYk ',
 'kGgggkbbbkgggkbbbkgggGk ',
 'kgkkkgkgggYYYgggkgkkkgk ',
 'kGgggGkkbbbbbbbkkGgggGk ',
 ' kgggkkbbbbbbbbbkkgggk  ',
 '  kkk kbbbkkkbbbk kkk   ',
 '      kgggk kgggk       ',
 '     kbbbbk kbbbbk      ',
 '     kkkkkk kkkkkk      ']
}

function makeActor(kind,frame,back) {
  const c=surface(48,48),rows=SPRITES[kind]
  const foot=frame===1?2:frame===3?-2:0
  const hero=kind==='player',floating=kind==='zoner',large=kind==='bruiser'
  const x=24-Math.floor(rows[0].length/2)
  const y=48-rows.length-(hero?7:floating?9:large?1:4)-(foot?1:0)
  if (hero) {
    for (let i=0;i<2;i++) {
      const u=18+i*7, v=y+rows.length-2
      block(c,'#171831',u,v,5,8+(i?-foot:foot))
      block(c,'#3c4973',u+1,v,3,5+(i?-foot:foot))
      block(c,'#e05254',u+1,v+6+(i?-foot:foot),4,1)
    }
    for(let i=0;i<13;i++) {
      const v=y+10+Math.round(i*.25+Math.sin(i*.45+frame*1.5)*1.2)
      block(c,'#952445',19-i,v,1,3)
      block(c,'#fe5a53',19-i,v,1,1)
    }
  }
  if (kind==='rusher') {
    for(let i=0;i<2;i++) block(c,'#17182d',18+i*8,y+13,5,4+(i?-foot:foot))
  }
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const color=PALETTE[rows[j][i]]
    if(color)block(c,color,x+i,y+j,1,1)
  }
  if(hero&&back){
    block(c,'#677da6',x+5,y+6,8,3)
    block(c,'#9fb7d9',x+7,y+6,6,2)
    block(c,'#ab2e4d',x+6,y+10,3,5)
  }
  return c.canvas
}

export class SpriteBank {
  constructor() {
    this.frames=Object.create(null)
    this.white=Object.create(null)
    for(const type of ['player','back','rusher','bruiser','zoner']) {
      this.frames[type]=[]
      this.white[type]=[]
      for(let i=0;i<4;i++){
        const src=makeActor(type==='back'?'player':type,i,type==='back')
        this.frames[type].push(src)
        const mask=surface(48,48)
        mask.drawImage(src,0,0)
        mask.globalCompositeOperation='source-in'
        block(mask,'white',0,0,48,48)
        this.white[type].push(mask.canvas)
      }
    }
  }
}

function windowBay(c,x,top,w) {
  drawPanel(c,x,top,w,47,'#313544','#698aa1','#a1c2c9')
  block(c,'#edcfab',x+3,top+20,w-6,24)
  for(let i=0;i<w-8;i+=4){
    const y=top+30+Math.round(Math.sin((x+i)*.64)*4)
    block(c,'#9e929c',x+i+3,y,4,top+44-y)
    block(c,'#86869a',x+i+3,y+5,4,top+44-y-5)
  }
  for(let i=5;i<w-24;i+=27){
    line(c,'#fff8da56',x+i,top+29,x+i+19,top+4,3)
    line(c,'#fff8da56',x+i+5,top+29,x+i+24,top+4)
  }
  for(let i=0;i<4;i++)block(c,'#414054',x+Math.floor(i*(w-3)/3),top,3,47)
  block(c,'#484454',x,top+19,w,2)
  drawPanel(c,x-3,top+45,w+6,6,'#2f3040','#6a5360','#c7987d')
}

function court(c,room) {
  const x=room.w/2,y=room.floorTop+152,ink='#e7bd887c'
  for(let i=0;i<3;i++){
    block(c,ink,65,y-117+i,room.w-130,1)
    block(c,ink,65,y+117-i,room.w-130,1)
    block(c,ink,x+i,y-114,1,229)
    for(const base of [65,room.w-65])block(c,ink,base+i,y-114,1,229)
  }
  c.strokeStyle=ink;c.lineWidth=3;c.beginPath()
  c.ellipse(x,y,57,42,0,0,Math.PI*2)
  c.stroke()
  for(const s of [-1,1]){
    const base=x+s*(x-65)
    block(c,'#4d314330',base-(s>0?148:0),y-54,148,108)
    for(const k of [-1,1])block(c,ink,base-(s>0?148:0),y+k*54,148,2)
    block(c,ink,base-s*148,y-54,2,110)
  }
}

export function makeBackground(room) {
  const c=surface(room.w,room.h),w=room.w,h=room.h,y=room.floorTop
  const gym=room.id===2,home=room.id===0
  const wall=home?'#876d69':gym?'#53556b':'#637b87'
  const floor=home?'#987462':gym?'#846053':'#566677'
  block(c,wall,0,0,w,h)
  block(c,'#353447',0,y-23,w,24)
  block(c,'#241f32',0,y-5,w,5)
  block(c,'#c4987c',0,y-24,w,2)
  for(let i=0;i<w;i+=120){
    block(c,'#2b2a423f',i,y-97,3,91)
    if (!home && i%240===0)windowBay(c,i+16,y-76,92)
  }
  if(home){
    windowBay(c,38,y-80,118)
    windowBay(c,242,y-80,122)
    for (const x of [30,150,231,357]) {
      drawPanel(c,x,y-84,15,67,'#3f3643','#79536c','#a37483')
      block(c,'#c38689',x+4,y-82,3,62)
      block(c,'#deaf80',x+1,y-42,13,4)
    }
    drawPanel(c,389,y-72,43,33,'#46303e','#ebc898','#eddfb1')
    block(c,'#716483',395,y-65,31,18)
    block(c,'#ffbd7a',414,y-62,5,5)
    block(c,'#473e60',395,y-55,31,8)
  } else if (!gym){
    for(const x of [133,601]){
      drawPanel(c,x,y-74,106,48,'#393242','#275355','#c69773')
      block(c,'#ae8869',x-3,y-29,112,5)
      for(let j=0;j<4;j++)block(c,'#a0c9b8',x+9,y-65+j*7,14+(j*13)%36,1)
      line(c,'#a0c9b8',x+67,y-40,x+90,y-63)
      line(c,'#a0c9b8',x+67,y-40,x+90,y-40)
      line(c,'#a0c9b8',x+90,y-40,x+90,y-63)
    }
  } else {
    for(let x=160;x<w;x+=240){
      block(c,'#33314c',x+17,y-98,5,48)
      drawPanel(c,x-10,y-76,59,36,'#36304b','#e0c7af','#fff0ce')
      drawPanel(c,x+7,y-62,25,20,'#ae5141','#e4cdb7','#ae5141')
      for(let i=0;i<5;i++)line(c,'#dbcdc6',x+7+i*6,y-40,x+13+i*3,y-25)
      block(c,'#ff7547',x+5,y-43,29,4)
    }
  }
  block(c,floor,0,y,w,h-y)
  const tile=room.id===1?32:13
  for(let j=y;j<h;j+=tile){
    block(c,'#161c3021',0,j,w,1)
    block(c,'#ffedd612',0,j+1,w,1)
    for(let i=room.id===1?0:-((j*7)%87);i<w;i+=room.id===1?32:88)
      block(c,'#1f1e301c',i,j,1,tile)
  }
  if(gym)court(c,room)
  if(home){
    drawPanel(c,58,189,156,95,'#534456','#456471','#638392')
    for(let k=0;k<3;k++){
      block(c,'#95aea1',66,196+k*39,140,1)
      block(c,'#95aea1',66+k*70,196,1,79)
    }
    for(let i=0;i<120;i++){
      const x=57+i*.52
      block(c,'#ffdb9220',x,y+i,97,1)
      block(c,'#fff7bd22',x+104,y+i,15,1)
    }
  }
  for(let j=0;j<12;j++)block(c,'rgba(17,16,29,'+(.31-j*.024)+')',0,y+j,w,1)
  block(c,'#29273e',0,h-5,w,5)
  block(c,'#25253b',0,y,7,h-y)
  block(c,'#25253b',w-7,y,7,h-y)
  for(const door of room.doors) {
    const right=door.side>0, x=right?w-7:0, top=door.y-door.half
    const locked=door.link.locked, shortcut=door.shortcut
    const ink=locked?'#ffae82':shortcut?'#78d3ff':'#92f4d4'
    block(c,locked?'#633840':'#244455',x,top,7,2*door.half)
    block(c,ink,x,top+3,7,2)
    block(c,ink,x,door.y+door.half-5,7,2)
    block(c,ink+'36',right?x-26:x+7,top+5,26,2*door.half-10)
    if(locked) {
      for(let k=0;k<5;k++) block(c,ink,x,top+11+k*13,7,3)
    }
    if(locked || shortcut) {
      const label=locked?'SELADO':'ATALHO', bx=right?w-61:10
      const by=top-19
      block(c,'#11182b',bx,by,51,14)
      block(c,ink,bx,by,2,14)
      c.fillStyle=ink
      c.font='bold 9px monospace'
      c.fillText(label,bx+10,by+10)
    }
  }
  return c.canvas
}

// O ponto de origem de cada textura é o canto superior da parte elevada.
export function makeProp(o) {
  const {kind,w,h,height:z}=o, c=surface(w,h+z), ink='#222236'
  drawPanel(c,0,0,w,z+h,ink,'#56404a','#ba916d')
  drawPanel(c,0,0,w,h,ink,'#b4875b','#ffcb81')
  if(kind==='bed'){
    drawPanel(c,1,1,w-2,h-2,ink,'#e4c49d','#ffefd2')
    drawPanel(c,5,5,20,h-9,'#ac8175','#f2deb7','#fff4d4')
    drawPanel(c,28,3,w-30,h+z-7,'#392d4a','#4b527b','#777dae')
    block(c,'#303856',29,h-1,w-32,z-4)
    block(c,'#9994be',33,3,6,h-5)
    block(c,'#45436b',48,8,16,3)
  } else if(kind==='locker'||kind==='pillar'){
    const n=kind==='pillar'?1:Math.round(w/29)
    drawPanel(c,0,0,w,h,ink,'#8495a3','#b8c2bb')
    for(let j=0;j<n;j++){
      const x=1+Math.floor(j*w/n),u=Math.floor(w/n)-1
      drawPanel(c,x,h,u,z-2,ink,'#4e6279','#748aa0')
      block(c,'#9db0b7',x+2,h+2,1,z-6)
      if(n>1){
        for(let k=0;k<3;k++)block(c,'#29354d',x+7,h+6+k*3,13,1)
        block(c,'#ffc580',x+u-7,h+22,3,6)
      }
    }
  } else if(kind==='plant'){
    c.clearRect(0,0,w,h+z)
    drawPanel(c,3,z-3,w-6,h+3,ink,'#ad6650','#ffb576')
    for(let i=0;i<8;i++){
      const x=4+(i*11)%(w-7),y=7+i*3
      block(c,'#22414b',x-4,y-4,9,10)
      block(c,i%2?'#699960':'#43826e',x-3,y-4,7,7)
      block(c,'#afd476',x-2,y-4,5,2)
    }
  } else if(kind==='shelf'||kind==='rack'){
    block(c,'#382937',2,h,w-4,z-2)
    for(let j=0;j<2;j++) {
      const y=h+Math.floor((j+1)*(z-2)/2)-2
      if(kind==='shelf'){
        const colors=['#698896','#b96756','#8985a3','#d5a969','#648670']
        for(let k=4;k<w-6;k+=5){
          const size=10+k%7
          block(c,colors[(Math.floor(k/5)*3+j)%5],k,y-size,4,size)
          block(c,'#ecd5ac',k,y-4,4,1)
        }
      }else for(let k=10;k<w-5;k+=14){
        oval(c,'#e38b4a',k,y-6,6,6)
        line(c,ink,k-4,y-10,k+4,y-2)
        block(c,ink,k-6,y-6,12,1)
      }
      block(c,'#b78059',1,y,w-2,2)
    }
  }else{
    c.clearRect(6,h+6,w-12,z-5)
    block(c,'#e7ad6d',1,h-4,w-2,3)
    if(kind==='bench')block(c,'#6f4950',2,Math.floor(h/2),w-4,2)
    else{
      drawPanel(c,7,4,19,15,'#956b57','#f8e7b8','#fff5db')
      block(c,'#a1a4a1',10,10,12,1)
      block(c,'#a1a4a1',10,13,8,1)
      block(c,'#384677',w-20,6,13,11)
      block(c,'#fce2b1',w-18,7,1,9)
    }
  }
  return c.canvas
}
