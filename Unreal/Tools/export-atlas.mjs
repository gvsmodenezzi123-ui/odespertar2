// Ferramenta opcional. O pacote já leva o atlas e as tabelas prontos para a Unreal.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL, fileURLToPath} from 'node:url'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
const root=fileURLToPath(new URL('../',import.meta.url))
const src=resolve(process.argv[2] || root+'/../src')
const load=name=>import(pathToFileURL(src+'/'+name+'.mjs').href)
globalThis.document={createElement:()=>createCanvas(1,1)}
const {RoomManager}=await load('rooms')
const {SpriteBank,makeBackground,makeProp}=await load('art')
const rooms=new RoomManager().rooms
const sheet=createCanvas(2048,1664), c=sheet.getContext('2d')
c.imageSmoothingEnabled=false
const actor=new SpriteBank()
const items=[]
function put(img,x,y){
  if(x+img.width>sheet.width||y+img.height>sheet.height) throw Error('Atlas cheio')
  c.drawImage(img,x,y)
  items.push([x,y,img.width,img.height])
  return items.length-1
}
const names=['player','back','rusher','zoner','bruiser']
let n=0
for(const name of names) for(const frame of actor.frames[name]) put(frame,48*n++,1320)
const roomData=[],propData=[],doorData=[],mobData=[]
let px=0, py=1380
for(const r of rooms){
  const i=r.id
  const bg=put(makeBackground(r),i%2*1024,Math.floor(i/2)*440)
  const np=propData.length, nd=doorData.length, nm=mobData.length
  for(const o of r.obstacles){
    const img=makeProp(o)
    if(px+img.width>2048){py+=108;px=0}
    const tile=put(img,px,py)
    px+=img.width
    propData.push([o.x,o.y,o.w,o.h,o.height,tile])
  }
  for(const door of r.doors){
    const link=door.link
    const to=rooms.find(t=>t.key===link.toRoom).id
    doorData.push([i,to,door.side,door.y,door.half,link.spawnX,link.spawnY,!!link.locked])
  }
  for(const [type,x,y] of r.spawns)mobData.push([names.indexOf(type)-2,x,y])
  // Os nomes são rasterizados uma vez com seus acentos.
  const label=createCanvas(200,20), ctx=label.getContext('2d')
  ctx.font='bold 10px "DejaVu Sans Mono"'
  const zw=Math.ceil(ctx.measureText(r.zone).width)+14
  const lw=zw+Math.ceil(ctx.measureText(r.name).width)+16
  ctx.fillStyle='#101629f6';ctx.fillRect(0,0,lw,20)
  ctx.fillStyle='#83eedc';ctx.fillRect(0,0,zw,20)
  ctx.fillStyle='#0b2832';ctx.fillText(r.zone,7,14)
  ctx.fillStyle='#fff0d4';ctx.fillText(r.name,zw+8,14)
  const badge=put(label,1210+(i%3)*204,1320+Math.floor(i/3)*24)
  roomData.push([JSON.stringify(r.key),JSON.stringify(r.zone),JSON.stringify(r.name),
    r.w,r.h,bg,badge,np,r.obstacles.length,nd,r.doors.length,nm,r.spawns.length])
}
for(let code=32;code<127;code++){
  c.font='bold 10px "DejaVu Sans Mono"'
  c.fillStyle='#fff'
  c.fillText(String.fromCharCode(code),7*(code-32),1648)
}
const table=(type,name,rows)=>'inline constexpr '+type+' '+name+'[] = {\n'+
  rows.map(row=>'    { '+row.join(', ')+' }').join(',\n')+'\n};\n'
writeFileSync(root+'Content/Pixel/School.png',sheet.toBuffer('image/png'))
writeFileSync(root+'Source/Despertar/Private/Stage/SchoolMap.inl',
  '// Tabelas da Etapa 2. Geradas uma vez por Tools/export-atlas.mjs.\n'+
  table('Crop','Tiles',items)+table('Prop','Props',propData)+
  table('Door','Doors',doorData)+table('Spawn','Spawns',mobData)+table('Room','Rooms',roomData))
console.log('Regiões',items.length,'Salas',roomData.length,'Portas',doorData.length)
