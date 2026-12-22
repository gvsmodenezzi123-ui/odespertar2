import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { FIXED_DT } from '../src/clock.mjs'
import { InputManager } from '../src/input.mjs'
import { AudioTimer } from '../src/audio.mjs'
import { Simulation } from '../src/simulation.mjs'
import { ObjectPool } from '../src/pool.mjs'
import { DOOR_Y, SPAWN_GRACE } from '../src/rooms.mjs'
import { FRAME_DATA, canStrike, hurtPlayer } from '../src/combat.mjs'
import { spawnMob, TYPES, SLAM_RADIUS, SHOT_SPEED } from '../src/enemies.mjs'
import { VisibleList } from '../src/view.mjs'

function stage() {
  let time=0
  const input=new InputManager(()=>time)
  const sim=new Simulation(input,new AudioTimer())
  function frame(n=1) {
    for(let i=0;i<n;i++){
      sim.tick(FIXED_DT)
      time+=1000/60
    }
  }
  function tap(action) {
    input.press(action)
    input.release(action)
  }
  function until(condition,budget=180) {
    for(let i=0;i<budget&&!condition();i++)frame()
    assert(condition(),'Condição não alcançada em '+budget+' passos')
  }
  return {sim,input,p:sim.player,frame,tap,until,pools:sim.pools}
}

test('HTML autônomo compila e mantém a grade nativa sem interpolação',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.match(html,/width="480" height="270"/)
  assert.match(html,/imageSmoothingEnabled\s*=\s*false/)
  assert.doesNotMatch(html,/<script[^>]+src=/)
  new Script(html.split('<script>')[1].split('</script>')[0])
})

test('Pool denso reaproveita slots, detecta esgotamento e rejeita devolução dupla',()=>{
  let built=0
  const pool=new ObjectPool(3,()=>({id:built++}))
  const a=pool.acquire(), b=pool.acquire(), c=pool.acquire()
  assert.equal(pool.acquire(),null)
  assert.equal(pool.poolMisses,1)
  assert(pool.release(b))
  assert(!pool.release(b))
  assert.equal(pool.slots[1],c)
  assert.equal(pool.acquire(),b)
  for(let i=0;i<2000;i++){
    pool.release(a)
    assert.equal(pool.acquire(),a)
  }
  assert.equal(built,3)
  pool.clear()
  assert.equal(pool.activeCount,0)
  assert(pool.slots.every(o=>!o.live))
})

test('As três salas são alcançáveis a pé, e a parede fora da porta bloqueia',()=>{
  const {sim,input,p,until,frame}=stage()
  input.press('right')
  until(()=>sim.room.id===1,260)
  assert.equal(p.hp,150)
  until(()=>sim.room.id===2,550)
  assert.equal(sim.pools.mobs.activeCount,5)
  input.release('right')
  p.y=300
  input.press('left')
  frame(27)
  assert.equal(p.x,16)
  assert.equal(sim.room.id,2)
  input.press('up')
  until(()=>sim.room.id===1,70)
  assert.equal(p.x,sim.room.w-52)
})

test('400 travessias com disparos pendentes preservam HP, posição e identidade dos objetos',()=>{
  const {sim,p,pools,tap,frame}=stage()
  p.hp=93
  const originals=new Set(pools.mobs.slots)
  for(let i=0;i<100;i++) for(const id of [1,2,1,0]) {
    const right=id>sim.room.id
    const spawn=right?sim.rooms.rooms[id].spawnLeft:sim.rooms.rooms[id].spawnRight
    p.x=right?sim.room.w-17:17
    p.y=DOOR_Y
    p.invulnerable=0
    for(const x of [p.x,spawn.x]){
      const q=pools.shots.acquire()
      q.x=x; q.y=p.y; q.vx=SHOT_SPEED; q.vy=0; q.life=99; q.damage=67
    }
    pools.burst(p.x,p.y,1,0,'red',12)
    pools.number(p.x,p.y,45,'white')
    if(pools.mobs.activeCount) {
      const removed=pools.mobs.slots[0]
      removed.hp=0
      removed.state='STAGGER'
      removed.flash=2
      pools.mobs.release(removed)
    }
    tap(right?'right':'left')
    frame()
    assert.equal(sim.room.id,id)
    assert.equal(p.hp,93)
    assert.equal(p.invulnerable,SPAWN_GRACE)
    assert.equal(p.x,spawn.x)
    assert.equal(p.y,spawn.y)
    assert(!sim.room.blocked(p.x,p.y,p.radius))
    assert.equal(pools.shots.activeCount+pools.debris.activeCount+pools.numbers.activeCount,0)
    assert.equal(pools.activeCount,sim.room.spawns.length)
    for(let j=0;j<pools.mobs.activeCount;j++){
      const m=pools.mobs.slots[j]
      assert(originals.has(m))
      assert.equal(m.hp,TYPES[m.type].hp)
      assert.equal(m.flash,0)
      assert.equal(m.state,'IDLE')
      assert(!sim.room.blocked(m.x,m.y,m.radius))
      assert(Math.hypot(p.x-m.x,p.y-m.y)>p.radius+m.radius)
    }
    frame(2)
    assert.equal(p.hp,93)
  }
  assert.equal(pools.poolMisses,0)
})

test('Culling precede a ordenação por profundidade e conserva parte visível',()=>{
  const {sim,pools}=stage()
  sim.rooms.enter(sim,1)
  const list=new VisibleList(64)
  list.collect(sim)
  const onScreen=list.items.slice(0,list.count)
  assert(!onScreen.includes(pools.mobs.slots[2]))
  assert(onScreen.includes(pools.mobs.slots[1]))
  assert(onScreen.includes(sim.player))
  assert(onScreen.length<1+sim.room.obstacles.length+pools.mobs.activeCount)
  for(let i=1;i<list.count;i++)assert(list.depth[i]>=list.depth[i-1])
})

test('Rusher trava a direção por 35 passos e recua após errar',()=>{
  const {sim,p,frame,until}=stage()
  const m=spawnMob(sim,'rusher',230,220)
  m.age=30
  frame()
  assert.equal(m.state,'WINDUP')
  const locked=m.aimX
  p.y+=64
  frame(34)
  assert.equal(m.aimX,locked)
  assert.equal(m.x,230)
  assert.equal(m.state,'WINDUP')
  frame()
  assert.equal(m.state,'RUSH')
  until(()=>m.state==='RETREAT')
  const x=m.x
  frame(12)
  assert(m.x>x)
  assert.equal(p.hp,150)
})

test('Zoner telegrafa por 49 passos, dispara na linha marcada e só causa dano ao tocar',()=>{
  const {sim,p,pools,frame,until}=stage()
  const m=spawnMob(sim,'zoner',270,220)
  m.age=30
  frame()
  assert.equal(m.state,'WINDUP')
  assert.equal(m.aimY,p.y)
  frame(48)
  assert.equal(pools.shots.activeCount,0)
  frame()
  assert.equal(pools.shots.activeCount,1)
  const q=pools.shots.slots[0]
  assert.equal(q.vy,0)
  assert.equal(q.vx,-SHOT_SPEED)
  assert.equal(p.hp,150)
  until(()=>!q.live)
  assert.equal(p.hp,150-TYPES.zoner.damage)
  assert.equal(p.flash,2)
  frame(2)
  assert.equal(p.flash,0)
})

test('Móveis bloqueiam corpo, golpe e projétil, inclusive com deslocamento grande',()=>{
  const {sim,p,pools,frame}=stage()
  sim.rooms.enter(sim,1)
  pools.clear()
  p.x=375; p.y=157; p.facingX=1
  const m=spawnMob(sim,'rusher',440,157)
  assert(!canStrike(sim.room,p,m,80))
  sim.room.move(m,-150,0)
  assert.equal(m.x,426+m.radius)
  const q=pools.shots.acquire()
  q.x=453; q.y=p.y; q.vx=-SHOT_SPEED; q.vy=0; q.life=190; q.damage=13
  p.invulnerable=0
  frame(12)
  assert(!q.live)
  assert.equal(p.hp,150)
})

test('Bruiser acerta apenas a área travada e somente depois de 57 passos',()=>{
  for(const edge of [-.5,.5]){
    const {sim,p,frame}=stage()
    const m=spawnMob(sim,'bruiser',168,220)
    m.age=30
    frame()
    assert.equal(m.state,'WINDUP')
    p.x=m.aimX
    p.y=m.aimY+SLAM_RADIUS+p.radius+edge
    frame(56)
    assert.equal(p.hp,150)
    frame()
    assert.equal(p.hp,edge>0?150:150-TYPES.bruiser.damage)
    assert.equal(m.state,'RECOVER')
  }
})

test('Um acerto por golpe, flash de dois passos, hitstop 3/4/6 e quebra de armadura',()=>{
  const {sim,p,frame,tap,until}=stage()
  const m=spawnMob(sim,'bruiser',164,220)
  for(let i=0;i<3;i++){
    const data=FRAME_DATA[i]
    tap('attack')
    frame(data.windup)
    assert.equal(p.phase,'WINDUP')
    frame()
    assert.equal(p.phase,'ACTIVE')
    assert.equal(p.combo,i+1)
    assert.equal(m.poise,2-i)
    assert.equal(m.flash,2)
    assert.equal(sim.hitstop.frames,[3,4,6][i])
    if(i<2)assert.notEqual(m.state,'STAGGER')
    else {
      assert.equal(m.state,'STAGGER')
      assert.equal(m.timer,57)
      assert.equal(m.vx,data.kick/m.mass)
    }
    const hp=m.hp,t=p.attackFrame
    frame()
    assert.equal(m.flash,1)
    frame()
    assert.equal(m.flash,0)
    assert.equal(p.attackFrame,t)
    until(()=>p.state==='IDLE')
    assert.equal(m.hp,hp)
  }
  assert.equal(m.hp,60)
  assert(m.x>164)
})

test('Dash em buffer respeita o cancelamento, a invulnerabilidade e o cooldown',()=>{
  const {sim,p,tap,frame}=stage()
  tap('attack')
  frame(7)
  tap('dash')
  frame(2)
  assert.equal(p.state,'ATTACK')
  frame()
  assert.equal(p.state,'DASH')
  assert(!hurtPlayer(sim,23,1,0))
  frame(11)
  assert.equal(p.state,'IDLE')
  assert(!hurtPlayer(sim,23,1,0))
  tap('dash')
  frame()
  assert.equal(p.state,'IDLE')
  assert(hurtPlayer(sim,23,1,0))
})

test('Abates manuais aumentam HP, dano e Tensão Vital, e a sala repõe o derrotado',()=>{
  const {sim,p,pools,tap,frame,until}=stage()
  sim.rooms.enter(sim,1)
  for(const type of ['rusher','zoner']){
    const m=pools.mobs.slots.slice(0,pools.mobs.activeCount).find(o=>o.type===type)
    p.x=m.x-29; p.y=m.y
    sim.camera.update(0,p.x,p.y)
    for(let i=0;i<4 && m.live;i++){
      tap('attack')
      frame()
      until(()=>p.state==='IDLE')
    }
    assert(!m.live)
  }
  assert.deepEqual([p.level,p.xp,p.maxHp,p.damage,p.maxTension],[2,2,166,23,110])
  assert.equal(pools.mobs.activeCount,1)
  p.x=17; p.y=DOOR_Y
  tap('left');frame()
  assert.equal(sim.room.id,0)
  p.x=sim.room.w-17
  tap('right');frame()
  assert.equal(pools.mobs.activeCount,3)
  assert.equal(p.level,2)
  assert.equal(pools.poolMisses,0)
})

test('Golpe interrompe o aviso de disparo. Derrota e repetição não deixam resíduos',()=>{
  const {sim,p,frame,tap,pools}=stage()
  const m=spawnMob(sim,'zoner',240,220)
  m.age=30
  frame()
  assert.equal(m.state,'WINDUP')
  p.x=209
  tap('attack')
  frame(4)
  assert.equal(m.state,'STAGGER')
  assert.equal(m.vx,FRAME_DATA[0].kick/m.mass)
  frame(50)
  assert.equal(pools.shots.activeCount,0)
  assert(hurtPlayer(sim,p.hp,1,0))
  frame(8)
  assert.equal(p.state,'DOWN')
  assert.equal(p.hp,0)
  tap('restart')
  frame()
  assert.equal(p.hp,p.maxHp)
  assert.equal(p.state,'IDLE')
  assert.equal(pools.activeCount,0)
})

test('Um abate dá XP uma vez, conserva o flash e libera o slot durante o hitstop',()=>{
  const {sim,p,tap,frame}=stage()
  const m=spawnMob(sim,'rusher',160,220)
  m.hp=1
  tap('attack')
  frame(4)
  assert.equal(m.state,'DEFEATED')
  assert.equal(m.flash,2)
  assert.equal(p.xp,28)
  frame()
  assert.equal(m.flash,1)
  frame()
  assert(!m.live)
  assert.equal(sim.hitstop.frames,1)
  frame(12)
  assert.equal(p.xp,28)
})

test('Os móveis não deixam o personagem atravessar os limites da sala nos cantos',()=>{
  const {sim,p}=stage()
  for(let id=0;id<3;id++){
    sim.rooms.enter(sim,id)
    const room=sim.room
    for(const o of room.obstacles){
      for(const side of [-1,1]){
        p.x=side<0?o.x-p.radius:o.x+o.w+p.radius
        p.y=Math.max(o.y,room.floorTop+p.radius)
        assert(!room.blocked(p.x,p.y,p.radius))
        room.move(p,-side*20,-7)
        assert(!room.blocked(p.x,p.y,p.radius-.001))
      }
    }
  }
})
