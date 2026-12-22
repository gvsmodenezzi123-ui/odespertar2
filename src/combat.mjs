// Todas as janelas em passos de 60 Hz, numerados a partir de 1.
export const FRAME_DATA = Object.freeze([
  { windup:3, active:4, followThrough:3, recovery:6, hitstop:3, dashCancel:9,  reach:43, power:1,    step:1.4, kick:75 },
  { windup:4, active:5, followThrough:4, recovery:6, hitstop:4, dashCancel:12, reach:47, power:1.25, step:1.9, kick:99 },
  { windup:7, active:6, followThrough:5, recovery:9, hitstop:6, dashCancel:18, reach:54, power:2.2,  step:3.1, kick:235 }
])
export const DASH_COOLDOWN = 39
export const DASH_FRAMES = 12
export const STRIKE_COS = .29

export function createPlayer() {
  return {
    kind:'player', x:130, y:220, radius:9, speed:112, facingX:1, facingY:0,
    vx:0, vy:0, state:'IDLE', phase:'IDLE', animation:0, timer:0,
    attackFrame:0, swingId:0, combo:0, chain:0, queued:false,
    dashCooldown:0, invulnerable:0, flash:0,
    level:1, xp:0, nextXp:60, hp:150, maxHp:150, damage:20,
    tension:100, maxTension:100
  }
}

export function gainXP(sim, xp) {
  const p=sim.player
  p.xp+=xp
  while (p.xp>=p.nextXp) {
    p.xp-=p.nextXp
    p.nextXp+=25
    p.level++
    p.maxHp+=16
    p.damage+=3
    p.maxTension+=10
    p.hp=p.maxHp
    p.tension=p.maxTension
    sim.audio.cue?.('level')
    sim.pools.burst(p.x,p.y,0,0,'#84f6dd',18)
  }
}

export function hurtPlayer(sim, damage, dx, dy) {
  const p=sim.player
  if (p.invulnerable || p.state==='DASH' || p.hp<=0) return false
  p.hp=Math.max(0,p.hp-damage)
  p.flash=2
  p.invulnerable=44
  p.state=p.hp ? 'STAGGER' : 'DOWN'
  p.phase=p.state
  p.queued=false
  p.chain=p.combo=0
  p.timer=11
  p.vx=dx*134
  p.vy=dy*134
  sim.pools.number(p.x,p.y-42,damage,'#ff9589')
  sim.pools.burst(p.x,p.y,dx,dy,'#ff666b',10)
  sim.camera.addShake(dx*3,dy*3,.11)
  sim.audio.cue?.('hurt')
  return true
}

function hitMob(sim,m,data) {
  const p=sim.player
  m.strike=p.swingId
  m.flash=2
  const guarded=m.poise>0
  if (guarded) {
    m.poise=Math.max(0,m.poise-(p.combo===3?3:1))
    m.repair=174
  }
  const broke=guarded && !m.poise
  const damage=Math.min(m.hp,Math.round(p.damage*data.power*(m.poise ? .45 : 1)))
  m.hp-=damage
  const dx=p.facingX, dy=p.facingY
  sim.pools.number(m.x,m.y-(m.type==='bruiser'?52:41),damage,broke?'#ffce66':'#ffffff')
  sim.pools.burst(m.x,m.y,dx,dy,broke?'#ffe076':'#90f6ff',p.combo===3?15:7)
  sim.hitstop.trigger(data.hitstop)
  sim.camera.addShake(dx*(p.combo===3?5:2),dy*(p.combo===3?5:2),.12)
  sim.audio.cue?.(broke?'break':'hit',p.combo)
  if (!m.hp) {
    sim.pools.burst(m.x,m.y,dx,dy,'#e190ff',15)
    gainXP(sim,m.type==='bruiser'?45:m.type==='zoner'?34:28)
    // O golpe letal também exibe os dois quadros de flash. A devolução
    // ao pool ocorre no relógio do flash, antes de terminar o hitstop.
    m.state='DEFEATED'
    return
  }
  // O peso absorve impulso. A armadura mantém o ataque até perder os 3 pontos.
  if (!m.poise) {
    m.vx=dx*data.kick/m.mass
    m.vy=dy*data.kick/m.mass
    m.state='STAGGER'
    m.timer=broke ? 57 : p.combo===3 ? 21 : 10
  }
}

export function canStrike(room,p,m,reach) {
  const dx=m.x-p.x, dy=m.y-p.y
  const dist=Math.hypot(dx,dy)
  if (dist>reach+m.radius) return false
  if (dist<=p.radius) return true
  if (dx*p.facingX+dy*p.facingY < dist*STRIKE_COS-m.radius*.35) return false
  return room.clearDistance(p.x,p.y,dx/dist,dy/dist,dist,2)>=dist
}

function beginSwing(sim,moving) {
  const p=sim.player
  p.combo=p.chain ? p.combo%3+1 : 1
  p.queued=false
  p.swingId++
  p.attackFrame=0
  p.state='ATTACK'
  // Sem direção pressionada, uma nova ordem mira o alvo visível mais próximo.
  if (!moving) {
    const pool=sim.pools.mobs
    let near=60
    for (let i=0;i<pool.activeCount;i++) {
      const m=pool.slots[i], dx=m.x-p.x, dy=m.y-p.y, dist=Math.hypot(dx,dy)
      if (dist>0 && dist<near && sim.room.clearDistance(p.x,p.y,dx/dist,dy/dist,dist,2)>=dist) {
        near=dist
        p.facingX=dx/dist
        p.facingY=dy/dist
      }
    }
  }
  sim.audio.cue?.('swing',p.combo)
}

function swingStep(sim) {
  const p=sim.player, data=FRAME_DATA[p.combo-1]
  const t=++p.attackFrame
  const last=data.windup+data.active, follow=last+data.followThrough
  if (t<=data.windup) p.phase='WINDUP'
  else if (t<=last) {
    p.phase='ACTIVE'
    sim.room.move(p,p.facingX*data.step,p.facingY*data.step)
    const pool=sim.pools.mobs
    for (let i=pool.activeCount-1;i>=0;i--) {
      const m=pool.slots[i]
      if (m.strike!==p.swingId && canStrike(sim.room,p,m,data.reach)) hitMob(sim,m,data)
    }
  } else p.phase=t<=follow ? 'FOLLOW_THROUGH' : 'RECOVERY'
  if (t>=last && p.combo<3 && !p.queued && sim.input.consumeBuffered('attack')) p.queued=true
  if (t>=follow+data.recovery) {
    p.state=p.phase='IDLE'
    p.chain=p.combo===3 ? 0 : 20
  }
}

function direction(input, action) {
  return +(input.consumeBuffered(action) || input.isDown(action))
}

export function updatePlayer(sim,dt) {
  const p=sim.player, input=sim.input
  if (p.invulnerable) p.invulnerable--
  if (p.dashCooldown) p.dashCooldown--
  if (p.state==='STAGGER') {
    sim.room.move(p,p.vx*dt,p.vy*dt)
    p.vx*=.82
    p.vy*=.82
    if (!--p.timer) p.state=p.phase='IDLE'
    return false
  }
  const stick=sim.stick
  const analog=stick && (stick.x!==0 || stick.y!==0)
  const x=analog ? stick.x : direction(input,'right')-direction(input,'left')
  const y=analog ? stick.y : direction(input,'down')-direction(input,'up')
  const len=Math.hypot(x,y), attacking=p.state==='ATTACK'
  const canDash=!attacking || p.attackFrame>=FRAME_DATA[p.combo-1].dashCancel
  if (p.state!=='DASH' && !p.dashCooldown && canDash && input.consumeBuffered('dash')) {
    if (len) { p.facingX=x/len; p.facingY=y/len }
    p.state=p.phase='DASH'
    p.timer=DASH_FRAMES
    p.dashCooldown=DASH_COOLDOWN
    p.chain=p.combo=0
    p.queued=false
    sim.audio.cue?.('dash')
  }
  if (p.state==='DASH') {
    p.invulnerable=Math.max(p.invulnerable,1)
    sim.room.move(p,p.facingX*345*dt,p.facingY*345*dt)
    if (p.timer%3===0) sim.pools.burst(p.x,p.y,-p.facingX,-p.facingY,'#63ddfc',3)
    if (!--p.timer) p.state=p.phase='IDLE'
    return false
  }
  if (!attacking) {
    if (len) { p.facingX=x/len; p.facingY=y/len }
    if (p.queued || input.consumeBuffered('attack')) beginSwing(sim,len>0)
    else if (p.chain) p.chain--
  }
  if (p.state==='ATTACK') {
    swingStep(sim)
    return false
  }
  const beforeX=p.x,beforeY=p.y
  const stride=p.speed*dt*Math.min(1,len)
  if (len) sim.room.move(p,p.facingX*stride,p.facingY*stride)
  const moved=Math.hypot(p.x-beforeX,p.y-beforeY)>1e-6
  p.state=p.phase=moved?'MOVE':'IDLE'
  p.animation=moved?p.animation+dt:0
  return sim.rooms.tryPass(sim,x)
}
