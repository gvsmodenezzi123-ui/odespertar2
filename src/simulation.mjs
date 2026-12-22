import { Camera25D, RoomGrid } from './world.mjs'
import { HitstopController } from './clock.mjs'

export class Simulation {
  room = new RoomGrid()
  camera = new Camera25D(this.room.w, this.room.h)
  hitstop = new HitstopController()
  player = { kind: 'player', x: 130, y: 220, radius: 9, speed: 112,
    facingX: 1, facingY: 0, state: 'IDLE', animation: 0 }
  dummy = { kind: 'dummy', x: 340, y: 220, radius: 11 }
  debug = { visible: false, grid: false, hitboxes: false }

  constructor(input, audio) {
    this.input = input
    this.audio = audio
    this.camera.update(0, this.player.x, this.player.y)
  }

  updatePlayer(dt) {
    const p = this.player, input = this.input
    // Um toque curto dentro do hitstop ainda produz um passo ao retomar.
    const axis = action => Number(input.consumeBuffered(action) || input.isDown(action))
    const x = axis('right') - axis('left'), y = axis('down') - axis('up')
    const length = Math.hypot(x, y)
    const beforeX = p.x, beforeY = p.y
    if (length) {
      p.facingX = x / length
      p.facingY = y / length
      this.room.move(p, p.facingX * p.speed * dt, p.facingY * p.speed * dt)
    }
    const moving = Math.hypot(p.x - beforeX, p.y - beforeY) > 1e-6
    p.state = moving ? 'MOVE' : 'IDLE'
    p.animation = moving ? p.animation + dt : 0
  }

  tick(dt) {
    const input = this.input, p = this.player
    input.expire()
    this.audio.tick(dt)
    for (const [key, flag] of [['debug', 'visible'], ['grid', 'grid'], ['boxes', 'hitboxes']]) {
      if (input.justPressed(key)) this.debug[flag] = !this.debug[flag]
    }
    // Pulso de bancada. Não existe sistema de ataque nesta etapa.
    if (!this.hitstop.frames) {
      for (const frames of [3, 4, 5, 6]) {
        if (!input.consumeBuffered('pulse' + frames)) continue
        this.hitstop.trigger(frames)
        this.camera.addShake(p.facingX * 5, p.facingY * 5)
        this.audio.pulse(frames)
        break
      }
    }
    if (!this.hitstop.tick()) this.updatePlayer(dt)
    this.camera.update(dt, p.x, p.y)
    input.endTick()
  }
}
