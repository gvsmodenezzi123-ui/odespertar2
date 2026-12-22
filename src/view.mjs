import { W, H, clamp } from './world.mjs'
import { FRAME_DATA, STRIKE_COS } from './combat.mjs'
import { TYPES, SLAM_RADIUS } from './enemies.mjs'
import { SpriteBank, makeBackground, makeProp, block, oval, line } from './art.mjs'

// Lista fixa. Só objetos com algum pixel no enquadramento chegam à ordenação.
export class VisibleList {
  count=0
  constructor(capacity) {
    this.items=new Array(capacity)
    this.depth=new Float32Array(capacity)
  }
  begin(camera) {
    this.count=0
    this.left=camera.viewX
    this.top=camera.viewY
  }
  add(o) {
    const solid=o.h!==undefined
    const x=solid?o.x:o.x-27, y=solid?o.y-o.height:o.y-64
    const right=solid?o.x+o.w+6:o.x+27, depth=solid?o.y+o.h:o.y
    if(right<this.left || x>this.left+W || y>this.top+H || depth+8<this.top) return
    let i=this.count++
    while(i>0 && this.depth[i-1]>depth) {
      this.items[i]=this.items[i-1]
      this.depth[i]=this.depth[i-1]
      i--
    }
    this.items[i]=o
    this.depth[i]=depth
  }
  collect(sim) {
    this.begin(sim.camera)
    const props=sim.room.obstacles, pools=sim.pools
    for(let i=0;i<props.length;i++)this.add(props[i])
    for(let i=0;i<pools.mobs.activeCount;i++)this.add(pools.mobs.slots[i])
    for(let i=0;i<pools.shots.activeCount;i++)this.add(pools.shots.slots[i])
    this.add(sim.player)
  }
}

function ring(c,x,y,r,color,portion=1) {
  c.beginPath()
  c.strokeStyle=color
  c.arc(x,y,r,-Math.PI/2,-Math.PI/2+2*Math.PI*portion)
  c.stroke()
}

function warning(c,m) {
  const spec=TYPES[m.type], u=1-m.timer/spec.wind
  const col=m.timer<=7?'#fffad0':spec.color
  c.save()
  if(m.type==='bruiser') {
    const x=m.aimX,y=m.aimY
    oval(c,'#ff9a173f',x,y,SLAM_RADIUS,SLAM_RADIUS)
    c.lineWidth=2
    ring(c,x,y,SLAM_RADIUS+1,'#502837')
    ring(c,x,y,SLAM_RADIUS,col)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      const dx=Math.cos(a),dy=Math.sin(a)
      line(c,col,x+dx*34,y+dy*34,x+dx*40,y+dy*40,2)
    }
    ring(c,x,y,SLAM_RADIUS-3,'#fff5aa',u)
    ring(c,x,y,Math.max(1,(1-u)*SLAM_RADIUS),'#ffd66696')
    line(c,col,x-5,y,x+5,y);line(c,col,x,y-5,x,y+5)
  } else {
    c.translate(Math.round(m.x),Math.round(m.y))
    c.rotate(Math.atan2(m.fy,m.fx))
    const w=Math.round(m.range)
    if(m.type==='rusher'){
      block(c,'#f52c434f',0,-10,w,20)
      block(c,col,0,-11,w,1);block(c,col,0,10,w,1)
      for(let x=12+(Math.floor(u*40)%20);x<w-6;x+=20) {
        line(c,col,x,-6,x+6,0,2);line(c,col,x+6,0,x,6,2)
      }
      block(c,'#fff7ae',0,8,Math.floor(w*u),2)
    }else{
      block(c,'#04193386',0,-4,w,8)
      for(let x=0;x<w;x+=9)block(c,col,x,-1,5,2)
      block(c,'#e3fffb',0,-1,Math.floor(w*u),2)
      ring(c,w,0,5,col)
    }
  }
  c.restore()
}

function slash(c,p) {
  const data=FRAME_DATA[p.combo-1]
  if(p.phase==='WINDUP' || p.phase==='RECOVERY')return
  const u=clamp((p.attackFrame-data.windup)/data.active,0,1)
  c.save()
  c.translate(Math.round(p.x),Math.round(p.y)-9)
  c.rotate(Math.atan2(p.facingY,p.facingX))
  c.scale(1,.76)
  c.globalAlpha=p.phase==='ACTIVE'?1:.4
  const angle=(p.combo===2?-1:1)*(-1.1+2.2*u)
  for(let i=0;i<36;i++){
    const a=angle-(p.combo===2?-1:1)*i*.038
    const r=data.reach-i*.21
    const x=Math.cos(a)*r,y=Math.sin(a)*r
    const h=1+Math.round((p.combo===3?7:4)*Math.sin(i*Math.PI/36))
    block(c,p.combo===3?'#ffaf44':'#5ae4fa',x,y,h,2)
    block(c,'#fffde6',x+h-1,y,2,2)
    if(p.combo===3)block(c,'#ffdd70',x*.83,y*.83,2,2)
  }
  c.restore()
}

function actor(c,bank,o) {
  const player=o.kind==='player', air=o.type==='zoner'
  const type=player?(o.facingY<-.5?'back':'player'):o.type
  const fx=player?o.facingX:o.fx
  const charge=o.state==='WINDUP'?1-o.timer/TYPES[type].wind:0
  const frame=Math.floor(o.animation*11)%4
  const x=Math.round(o.x),y=Math.round(o.y)
  oval(c,'#10142b73',x,y,o.radius+2,Math.ceil(o.radius*.46))
  c.save()
  c.translate(x,y-(air?Math.round(Math.sin(o.age*.12)*2):0))
  if(o.state==='DASH'){
    for(let i=3;i>0;i--){
      c.globalAlpha=.18*(4-i)
      c.drawImage(bank.white[type][frame],-24-Math.round(i*fx*6),-48-Math.round(i*o.facingY*6))
    }
  }
  c.globalAlpha=player && o.invulnerable>0 && !o.flash && o.invulnerable%6<2 ? .64 : 1
  c.scale(fx<0?-1:1,1)
  const size=player?1.38:type==='rusher'?1.55:type==='bruiser'?1.85:1.45
  let crouch=charge*.19+(o.state==='DASH' ? .21 : 0)
  if (o.state==='ATTACK') {
    if (o.phase==='WINDUP') { crouch=.11; c.rotate(-.12) }
    if (o.phase==='ACTIVE') {
      crouch=o.combo===2 ? -.12 : .08
      c.rotate(o.combo===3 ? .25 : .13)
    }
    if (o.phase==='FOLLOW_THROUGH') c.rotate(.08)
  }
  c.scale(size*(1+crouch*.5),size*(1-crouch))
  if(o.state==='STAGGER')c.rotate(-.19)
  c.drawImage((o.flash?bank.white:bank.frames)[type][frame],-24,-48)
  if(charge) {
    c.globalAlpha=.08+.26*charge
    c.drawImage(bank.white[type][frame],-24,-48)
  }
  c.restore()
  if(player) {
    if(o.state==='ATTACK')slash(c,o)
    return
  }
  if (o.state==='DEFEATED') return
  const top=y-(type==='bruiser'?50:air?46:36)
  block(c,'#151428',x-14,top,28,5)
  block(c,TYPES[type].color,x-13,top+1,Math.ceil(26*o.hp/o.maxHp),3)
  if(type==='bruiser'){
    for(let i=0;i<3;i++)block(c,i<o.poise?'#ffce70':'#39283a',x-13+i*9,top-4,8,3)
  }
  if(charge)block(c,'#fff7cb',x-13,top+6,Math.round(26*charge),2)
}

function textAt(c,str,x,y,color='#fff9e9',align='left') {
  c.textAlign=align
  c.fillStyle=color
  c.fillText(str,Math.round(x),Math.round(y))
}

function hud(c,sim) {
  const p=sim.player, room=sim.room
  c.font='bold 9px monospace'
  const zoneWidth=Math.ceil(c.measureText(room.zone).width)+16
  const width=zoneWidth+Math.ceil(c.measureText(room.name).width)+18
  block(c,'#101629ee',6,5,width,20)
  block(c,'#83eedc',6,5,zoneWidth,20)
  textAt(c,room.zone,14,18,'#0b2832')
  textAt(c,room.name,zoneWidth+14,18,'#fff0d4')
  if(!p.hp){
    block(c,'#080c1edd',110,107,260,56)
    c.font='bold 13px monospace'
    textAt(c,'Shin caiu',240,130,'#ff9488','center')
    c.font='bold 10px monospace'
    textAt(c,'R ou Ataque para repetir a sala',240,149,'#ffffff','center')
  }
}

function exits(c,sim) {
  const room=sim.room, cam=sim.camera
  for(let i=0;i<room.doors.length;i++) {
    const door=room.doors[i], side=door.side
    const y=clamp(door.y-cam.viewY,42,H-18)
    const inView=side<0?cam.viewX<16:cam.viewX+W>=room.w-16
    if (inView && Math.abs(sim.player.y-door.y)<35 &&
        (side<0?sim.player.x<38:sim.player.x>room.w-38)) continue
    const x=side===1?W-15:14
    const ink=door.shortcut?'#78d3ff':inView?'#b0ffdc':'#8ed6c3'
    block(c,'#10162dec',x-10,y-9,21,20)
    if(door.link.locked) {
      block(c,'#ffae82',x-4,y-6,9,7)
      block(c,'#10162d',x-2,y-4,5,4)
      block(c,'#ffae82',x-6,y-1,13,8)
      block(c,'#552936',x-1,y+1,3,4)
      continue
    }
    for(let j=0;j<2;j++){
      const u=x+side*(j*6-5)
      line(c,ink,u,y-4,u+side*4,y,2)
      line(c,ink,u,y+4,u+side*4,y,2)
    }
  }
}

function diagnostics(c,sim,list) {
  const cam=sim.camera
  c.strokeStyle='#98baff99'
  c.strokeRect(cam.x+W/2-cam.deadzone.x+.5,cam.y+H/2-cam.deadzone.y+.5,
    cam.deadzone.x*2,cam.deadzone.y*2)
  for(let i=0;i<list.count;i++) {
    const o=list.items[i]
    if(o.h) {
      c.strokeStyle='#ffe57e'
      c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1)
    } else {
      ring(c,o.x,o.y,o.radius,o===sim.player?'#99ffbb':'#ff8a94')
      if(o.kind==='mob')textAt(c,o.state,o.x,o.y+17,'white','center')
    }
  }
  const p=sim.player
  if(p.phase==='ACTIVE'){
    const a=Math.atan2(p.facingY,p.facingX),arc=Math.acos(STRIKE_COS)
    c.strokeStyle='#baff99'
    c.beginPath();c.moveTo(p.x,p.y)
    c.arc(p.x,p.y,FRAME_DATA[p.combo-1].reach,a-arc,a+arc)
    c.closePath();c.stroke()
  }
}

export class RoomView {
  constructor(canvas,sim) {
    canvas.width=W
    canvas.height=H
    this.c=canvas.getContext('2d',{alpha:false})||canvas.getContext('2d')
    this.c.imageSmoothingEnabled=false
    this.bank=new SpriteBank()
    this.backgrounds=sim.rooms.rooms.map(makeBackground)
    this.props=new Map()
    let largest=0
    for(const room of sim.rooms.rooms) {
      largest=Math.max(largest,room.obstacles.length)
      for(const o of room.obstacles)this.props.set(o,makeProp(o))
    }
    this.visible=new VisibleList(largest+sim.pools.mobs.capacity+sim.pools.shots.capacity+1)
  }

  render(sim) {
    const c=this.c,cam=sim.camera,room=sim.room,pools=sim.pools
    const list=this.visible
    list.collect(sim)
    c.save()
    c.translate(-cam.viewX,-cam.viewY)
    c.drawImage(this.backgrounds[room.id],0,0)
    if(sim.debug.grid) {
      for(let x=0;x<room.w;x+=room.cell)block(c,'#92e6ff48',x,room.floorTop,1,room.h)
      for(let y=room.floorTop;y<room.h;y+=room.cell)block(c,'#92e6ff48',0,y,room.w,1)
    }
    for(let i=0;i<pools.mobs.activeCount;i++) {
      const m=pools.mobs.slots[i]
      if(m.state==='WINDUP') warning(c,m)
      if(m.type==='bruiser' && m.state==='RECOVER' && m.timer>58)
        ring(c,m.aimX,m.aimY,SLAM_RADIUS+(69-m.timer)*.45,'#ffda8f')
    }
    for(let i=0;i<list.count;i++){
      const o=list.items[i]
      if(o.kind==='shot'){
        oval(c,'#1a214b73',o.x,o.y+3,6,3)
        oval(c,'#2076c7',o.x,o.y,6,6)
        oval(c,'#75f6ff',o.x,o.y,4,4)
        block(c,'white',o.x-2,o.y-2,4,4)
      }else if(o.h) {
        block(c,'#1215295c',o.x+2,o.y+o.h-3,o.w+3,7)
        const p=sim.player
        const behind=p.x>=o.x-12 && p.x<=o.x+o.w+12 && p.y<o.y && p.y>o.y-o.height
        if(behind)c.globalAlpha=.46
        c.drawImage(this.props.get(o),o.x,o.y-o.height)
        if(behind)c.globalAlpha=1
      }else actor(c,this.bank,o)
    }
    for(let i=0;i<pools.debris.activeCount;i++){
      const b=pools.debris.slots[i]
      if(b.x<cam.viewX||b.x>cam.viewX+W||b.y-b.z<cam.viewY||b.y-b.z>cam.viewY+H)continue
      block(c,b.color,b.x,b.y-b.z,2,2)
    }
    c.font='bold 11px monospace'
    for(let i=0;i<pools.numbers.activeCount;i++){
      const n=pools.numbers.slots[i]
      textAt(c,n.value,n.x+1,n.y+1,'#15162d','center')
      textAt(c,n.value,n.x,n.y,n.color,'center')
    }
    if(sim.debug.hitboxes)diagnostics(c,sim,list)
    c.restore()
    exits(c,sim)
    hud(c,sim)
  }
}
