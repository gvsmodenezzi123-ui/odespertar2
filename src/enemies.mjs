import { W, H } from './world.mjs'
import { hurtPlayer } from './combat.mjs'

export const TYPES = Object.freeze({
  rusher:  { hp:52,  mass:.95, radius:10, speed:61, wind:35, reach:122, damage:16, color:'#ff6b61' },
  zoner:   { hp:44,  mass:.8,  radius:9,  speed:49, wind:49, reach:197, damage:13, color:'#72e9ff' },
  bruiser: { hp:124, mass:2.5, radius:15, speed:40, wind:57, reach:52,  damage:29, color:'#ffc054' }
})
export const SLAM_RADIUS = 39
export const SHOT_SPEED = 177

export function spawnMob(sim,type,x,y) {
  const m=sim.pools.mobs.acquire(), spec=TYPES[type]
  if (!m) return null
  m.type=type
  m.x=x
  m.y=y
  m.radius=spec.radius
  m.mass=spec.mass
  m.maxHp=m.hp=spec.hp
  m.poise=type==='bruiser'?3:0
  m.state='IDLE'
  m.fx=x<sim.player.x?1:-1
  m.fy=m.vx=m.vy=m.timer=m.animation=m.age=m.flash=m.repair=0
  m.strike=-1
  m.aimX=m.aimY=m.range=0
  m.connected=false
  sim.room.resolve(m)
  return m
}

function aim(sim,m,spec) {
  const room=sim.room
  m.state='WINDUP'
  m.timer=spec.wind
  m.connected=false
  if (m.type==='bruiser') m.range=24
  else {
    const ranged=m.type==='zoner'
    m.range=room.clearDistance(m.x,m.y,m.fx,m.fy,ranged?295:146,ranged?4:m.radius)
  }
  m.aimX=m.x+m.fx*m.range
  m.aimY=m.y+m.fy*m.range
  sim.audio.cue?.(m.type)
}

function recover(m,ticks) {
  m.state='RECOVER'
  m.timer=ticks
}

function resolveCharge(sim,m,spec) {
  if (m.type==='rusher') {
    m.state='RUSH'
    return
  }
  if (m.type==='zoner') {
    const q=sim.pools.shots.acquire()
    if (q) {
      q.x=m.x
      q.y=m.y
      q.vx=m.fx*SHOT_SPEED
      q.vy=m.fy*SHOT_SPEED
      q.life=m.range
      q.damage=spec.damage
    }
    sim.audio.cue?.('shot')
    recover(m,59)
    return
  }
  const p=sim.player, dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||1
  if (Math.hypot(p.x-m.aimX,p.y-m.aimY)<=SLAM_RADIUS+p.radius &&
      sim.room.clearDistance(m.x,m.y,dx/d,dy/d,d,2)>=d) {
    hurtPlayer(sim,spec.damage,dx/d,dy/d)
  }
  sim.pools.burst(m.aimX,m.aimY,0,0,spec.color,18)
  sim.camera.addShake(m.fx*2,3,.15)
  sim.audio.cue?.('slam')
  recover(m,69)
}

function rush(sim,m,spec,dt) {
  const p=sim.player
  const step=Math.min(328*dt,m.range),x=m.x,y=m.y
  sim.room.move(m,m.fx*step,m.fy*step)
  m.range-=step
  if (Math.hypot(m.x-p.x,m.y-p.y)<=m.radius+p.radius) {
    m.connected=hurtPlayer(sim,spec.damage,m.fx,m.fy)
  }
  if (m.connected) recover(m,43)
  else if (m.range<.01 || Math.hypot(x-m.x,y-m.y)<step-.1) {
    m.state='RETREAT'
    m.timer=23
  }
}

function follow(sim,m,dt,spec) {
  const p=sim.player,room=sim.room,cam=sim.camera
  const dx=p.x-m.x,dy=p.y-m.y,dist=Math.hypot(dx,dy)
  if (dist>265) { m.state='IDLE'; return }
  if (dist>0) { m.fx=dx/dist; m.fy=dy/dist }
  const ranged=m.type==='zoner'
  const clear=room.clearDistance(m.x,m.y,m.fx,m.fy,dist,ranged?4:m.radius)>=dist-2
  const inView=m.x>=cam.viewX+10 && m.x<=cam.viewX+W-10 &&
               m.y>=cam.viewY+32 && m.y<=cam.viewY+H-3
  // Toda ação hostil começa à vista. A direção fica travada até o disparo.
  if (clear && dist<=spec.reach && inView && m.age>=30 &&
      (!ranged || dist>=96 || m.timer>=29)) {
    aim(sim,m,spec)
    return
  }
  m.state='CHASE'
  let ux=m.fx,uy=m.fy,speed=spec.speed
  if (ranged && clear && dist<96) {
    m.state='KITE'
    ux=-ux;uy=-uy
    speed=64
    m.timer++
  } else if (!clear) {
    const nav=room.navigation, next=nav.next(m,p)
    if (next>=0) {
      const x=nav.x(next)-m.x,y=nav.y(next)-m.y,n=Math.hypot(x,y)||1
      ux=x/n;uy=y/n
    }
  } else if (dist<m.radius+p.radius+2) return
  sim.room.move(m,ux*speed*dt,uy*speed*dt)
  m.animation+=dt
}

export function updateEnemies(sim,dt) {
  const pool=sim.pools.mobs
  for (let i=0;i<pool.activeCount;i++) {
    const m=pool.slots[i],spec=TYPES[m.type]
    m.age++
    if (m.repair && !--m.repair) m.poise=3
    switch (m.state) {
      case 'WINDUP':
        if (!--m.timer) resolveCharge(sim,m,spec)
        break
      case 'RUSH':
        rush(sim,m,spec,dt)
        break
      case 'RETREAT':
        sim.room.move(m,-m.fx*108*dt,-m.fy*108*dt)
        if (!--m.timer) recover(m,26)
        break
      case 'STAGGER':
        sim.room.move(m,m.vx*dt,m.vy*dt)
        m.vx*=.84
        m.vy*=.84
        if (!--m.timer) recover(m,8)
        break
      case 'RECOVER':
        if (!--m.timer) m.state='IDLE'
        break
      default: follow(sim,m,dt,spec)
    }
  }
}

export function updateShots(sim,dt) {
  const pool=sim.pools.shots,p=sim.player
  for (let i=pool.activeCount-1;i>=0;i--) {
    const q=pool.slots[i],d=Math.min(SHOT_SPEED*dt,q.life)
    q.x+=q.vx*d/SHOT_SPEED
    q.y+=q.vy*d/SHOT_SPEED
    q.life-=d
    if (sim.room.blocked(q.x,q.y,q.radius) || q.life<=0) {
      sim.pools.burst(q.x,q.y,0,0,'#75d6ff',4)
      pool.release(q)
    } else if (Math.hypot(q.x-p.x,q.y-p.y)<=p.radius+q.radius) {
      hurtPlayer(sim,q.damage,q.vx/SHOT_SPEED,q.vy/SHOT_SPEED)
      pool.release(q)
    }
  }
}
