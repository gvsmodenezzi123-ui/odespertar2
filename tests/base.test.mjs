import test from 'node:test'
import assert from 'node:assert/strict'
import { FrameDriver, FixedLoop, FIXED_DT, HitstopController } from '../src/clock.mjs'
import { InputManager } from '../src/input.mjs'
import { Camera25D, RoomGrid, W, H } from '../src/world.mjs'
import { AudioTimer } from '../src/audio.mjs'
import { Simulation } from '../src/simulation.mjs'

test('01 • 60 passos por segundo e dívida limitada a 50 ms', () => {
  // RAF normal, um segundo sem RAF e retomada com os dois sinais juntos.
  let count = 0
  const shared = new FixedLoop()
  const driver = new FrameDriver(t => shared.advance(t, () => count++))
  for (let ms=0; ms<=3000; ms++) {
    if ((ms<=1000 || ms>=2000) && ms%10===0) driver.signal(ms,true)
    if (ms%16===0) driver.signal(ms,false)
  }
  assert.equal(count,180)
  for (const hz of [30, 60, 90, 120, 144, 240]) {
    const loop = new FixedLoop()
    let ticks = 0
    for (let i = 0; i <= hz; i++) {
      loop.advance(i * 1000 / hz, dt => { assert.equal(dt, 1/60); ticks++ })
    }
    assert.equal(ticks, 60)
    assert.equal(loop.advance(2000, () => {}), 3)
    assert.equal(loop.frameMs, 1000)
  }
})

test('02 • Bordas por ação e consumo único até o limite de 120 ms', () => {
  let now = 0
  const input = new InputManager(() => now)
  input.press('up', 'w')
  input.press('up', 'w')
  input.press('up', 'arrow')
  input.release('up', 'w')
  assert(input.justPressed('up') && !input.justReleased('up'))
  assert(input.isDown('up'))
  input.endTick()
  input.release('up', 'arrow')
  assert(!input.justPressed('up') && input.justReleased('up'))
  input.endTick()
  assert(!input.justReleased('up'))
  now = 119
  assert(input.consumeBuffered('up'))
  assert(!input.consumeBuffered('up'))
  input.press('left')
  input.release('left')
  assert(input.justPressed('left') && input.justReleased('left'))
  now += 120
  assert(!input.consumeBuffered('left'))
  const loop = new FixedLoop()
  input.press('debug')
  loop.advance(0, () => input.endTick())
  loop.advance(7, () => input.endTick())
  assert(input.justPressed('debug'))
  let edges = 0
  loop.advance(57, () => { if (input.justPressed('debug')) edges++; input.endTick() })
  assert.equal(edges, 1)
})

test('03 • Deadzone, margem, tremor vetorial e limites inclusive nos cantos', () => {
  const cam = new Camera25D(840, 420)
  cam.update(0, 312, 177)
  assert.deepEqual([cam.x, cam.y], [0, 0])
  cam.update(0, 450, 250)
  const origin = [cam.x, cam.y]
  assert.deepEqual(origin, [138, 73])
  cam.addShake(8, -3)
  cam.update(FIXED_DT, 450, 250)
  assert.deepEqual([cam.viewX, cam.viewY], [146, 70])
  for (let i=0;i<12;i++) cam.update(FIXED_DT, 450, 250)
  assert.deepEqual([cam.viewX, cam.viewY], origin)
  for (const k of [-999, 999]) {
    cam.addShake(k, k)
    cam.update(FIXED_DT, 450, 250)
    assert(450-cam.viewX >= 40 && 450-cam.viewX <= W-40)
    assert(250-cam.viewY >= 32 && 250-cam.viewY <= H-32)
    for (const x of [16, 824]) for (const y of [127, 406]) {
      cam.addShake(k,-k)
      cam.update(FIXED_DT, x, y)
      assert(cam.viewX >= 0 && cam.viewX+W <= 840)
      assert(cam.viewY >= 0 && cam.viewY+H <= 420)
    }
  }
})

test('04 • Pausa só a entidade por 3–6 passos, com direção, debug e áudio ativos', () => {
  const stop = new HitstopController()
  stop.trigger(1);assert.equal(stop.frames,3)
  stop.trigger(15);assert.equal(stop.frames,6)
  for (const duration of [3,4,5,6]) {
    let now=0
    const input=new InputManager(() => now), audio=new AudioTimer()
    const sim=new Simulation(input,audio)
    input.press('right')
    sim.tick(FIXED_DT)
    const initial={...sim.player}, previous=audio.elapsed
    input.release('right')
    input.press('pulse'+duration)
    for(let i=0;i<duration;i++) {
      if(i===1) {
        input.press('left');input.release('left')
        input.press('debug');input.press('grid');input.press('boxes')
      }
      sim.tick(FIXED_DT)
      assert.deepEqual(sim.player,initial)
      assert.equal(sim.hitstop.frames,duration-i-1)
      now+=1000/60
    }
    assert(Math.abs(audio.elapsed-previous-duration/60)<1e-10)
    assert(sim.debug.visible && sim.debug.grid && sim.debug.hitboxes)
    sim.tick(FIXED_DT)
    assert(sim.player.x<initial.x)
    const last=sim.player.x
    sim.tick(FIXED_DT)
    assert.equal(sim.player.x,last)
  }
})

test('05 • Obstáculos sólidos, deslizamento, ordenação pelos pés e velocidade diagonal', () => {
  const room=new RoomGrid()
  for(const o of room.obstacles) {
    const p={x:o.x-45,y:o.y+o.h/2,radius:9}
    room.move(p,180,0)
    assert.equal(p.x,o.x-9)
    const y=p.y
    room.move(p,1,3)
    assert.equal(p.x,o.x-9);assert.equal(p.y,y+3)
    p.x=o.x+o.w/2
    room.resolve(p)
    assert.equal(p.y,o.y+o.h+9)
    const order=()=>room.ordered([p])
    assert(order().indexOf(p)>order().indexOf(o))
    p.y=o.y-9
    assert(order().indexOf(p)<order().indexOf(o))
  }
  const input=new InputManager()
  const sim=new Simulation(input,new AudioTimer())
  input.press('right');input.press('down')
  for(let i=0;i<60;i++)sim.tick(FIXED_DT)
  assert(Math.abs(Math.hypot(sim.player.x-130,sim.player.y-220)-112)<1e-6)
})
