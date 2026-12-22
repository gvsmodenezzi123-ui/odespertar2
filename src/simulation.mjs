import { HitstopController } from './clock.mjs'
import { CombatPools } from './pool.mjs'
import { RoomManager } from './rooms.mjs'
import { createPlayer, updatePlayer } from './combat.mjs'
import { updateEnemies, updateShots } from './enemies.mjs'

const PULSES=['pulse3','pulse4','pulse5','pulse6']

export class Simulation {
  rooms = new RoomManager()
  pools = new CombatPools()
  hitstop = new HitstopController()
  player = createPlayer()
  debug = { visible:false, grid:false, hitboxes:false }
  get room() { return this.rooms.current }
  get camera() { return this.room.camera }

  constructor(input,audio) {
    this.input=input
    this.audio=audio
    this.rooms.enter(this,0,false,true)
  }

  tick(dt) {
    const input=this.input, p=this.player, debug=this.debug
    input.expire()
    this.audio.tick(dt)
    if (input.justPressed('debug')) {
      debug.visible=!debug.visible
      if (!input.justPressed('boxes')) debug.hitboxes=debug.visible
    }
    if (input.justPressed('grid')) debug.grid=!debug.grid
    if (input.justPressed('boxes')) debug.hitboxes=!debug.hitboxes
    if (p.flash) p.flash--
    if (p.state==='DOWN') {
      if (input.justPressed('restart') || input.justPressed('attack')) {
        p.hp=p.maxHp
        p.tension=p.maxTension
        this.rooms.enter(this,this.room.id)
      }
      input.endTick()
      return
    }
    if (!this.hitstop.frames) {
      for (let i=0;i<PULSES.length;i++) {
        if (!input.consumeBuffered(PULSES[i])) continue
        this.hitstop.trigger(i+3)
        this.camera.addShake(p.facingX*5,p.facingY*5)
        this.audio.pulse(i+3)
        break
      }
    }
    // Flash é contado em passos do relógio, não em passos da FSM congelada.
    const mobs=this.pools.mobs
    for (let i=mobs.activeCount-1;i>=0;i--) {
      const m=mobs.slots[i]
      if (m.flash) m.flash--
      if (m.state==='DEFEATED' && !m.flash) mobs.release(m)
    }
    if (!this.hitstop.tick()) {
      this.pools.updateEffects()
      const crossed=updatePlayer(this,dt)
      if (!crossed && !this.hitstop.frames) {
        updateEnemies(this,dt)
        updateShots(this,dt)
      }
    }
    this.camera.update(dt,p.x,p.y)
    input.endTick()
  }
}
