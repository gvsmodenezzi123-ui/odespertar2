import { Camera25D, RoomGrid, clamp } from './world.mjs'
import { spawnMob } from './enemies.mjs'

export const DOOR_Y = 220
export const DOOR_HALF = 38
export const SPAWN_GRACE = 54

function prop(kind, x, y, w, h, height) {
  return {kind, x, y, w, h, height}
}

// As três salas ficam no mesmo campus. A faixa y=182..258 nas portas é livre.
function schoolRooms() {
  return [
    new SchoolRoom(0, 'Quarto do Hakkai', 576, 360, [
      prop('bed', 28, 118, 85, 55, 15),
      prop('shelf', 156, 118, 60, 24, 45),
      prop('desk', 273, 118, 76, 42, 18),
      prop('locker', 462, 118, 58, 29, 51),
      prop('plant', 397, 286, 22, 18, 30),
      prop('bench', 247, 312, 75, 20, 17)
    ], []),
    new SchoolRoom(1, 'Sala 2-B / Corredor', 816, 402, [
      prop('desk', 131, 150, 59, 24, 17),
      prop('desk', 235, 150, 59, 24, 17),
      prop('desk', 131, 283, 59, 24, 17),
      prop('desk', 235, 283, 59, 24, 17),
      prop('pillar', 394, 118, 32, 50, 72),
      prop('pillar', 394, 304, 32, 44, 72),
      prop('locker', 525, 118, 89, 28, 50),
      prop('bench', 622, 322, 84, 20, 17)
    ], [['rusher',250,218], ['zoner',452,261], ['bruiser',628,213]]),
    new SchoolRoom(2, 'Ala B / Ginásio Interno', 864, 432, [
      prop('bench', 117, 118, 98, 32, 17),
      prop('rack', 306, 118, 75, 36, 34),
      prop('pillar', 434, 301, 34, 38, 62),
      prop('bench', 104, 361, 95, 21, 17),
      prop('bench', 638, 118, 97, 36, 17),
      prop('rack', 710, 353, 75, 26, 34)
    ], [['bruiser',241,222], ['rusher',389,327], ['zoner',521,182],
        ['rusher',666,263], ['bruiser',777,214]])
  ]
}

export class SchoolRoom extends RoomGrid {
  constructor(id, name, w, h, obstacles, spawns) {
    super()
    this.id = id
    this.name = name
    this.w = w
    this.h = h
    this.obstacles = obstacles
    this.spawns = spawns
    this.camera = new Camera25D(w, h)
    this.camera.margins.y = 92 // reserva a altura do HUD e do personagem
    this.left = id > 0
    this.right = id < 2
    this.spawnLeft = {x:52, y:DOOR_Y}
    this.spawnRight = {x:w-52, y:DOOR_Y}
    this.navigation = new FlowField(this)
  }

  blocked(x, y, radius) {
    if (x < radius || y < this.floorTop + radius || x > this.w-radius || y > this.h-radius) return true
    for (let i=0; i<this.obstacles.length; i++) {
      const o = this.obstacles[i]
      const dx = x - clamp(x, o.x, o.x+o.w), dy = y - clamp(y, o.y, o.y+o.h)
      if (dx*dx + dy*dy < radius*radius) return true
    }
    return false
  }

  // Mira e alcance usam o mesmo espaço sólido que os projéteis.
  clearDistance(x, y, ux, uy, limit, radius) {
    for (let d=2; d<limit; d+=2) {
      if (this.blocked(x+ux*d, y+uy*d, radius)) return d-2
    }
    return limit
  }
}

// Fluxo reverso compartilhado pelos inimigos. Só recalcula ao mudar de célula.
class FlowField {
  constructor(room) {
    this.cols = Math.floor(room.w/16)
    this.rows = Math.floor((room.h-room.floorTop)/16)
    this.top = room.floorTop
    const n = this.cols*this.rows
    this.free = new Uint8Array(n)
    this.cost = new Int16Array(n)
    this.queue = new Int16Array(n)
    this.directions = [-1,1,-this.cols,this.cols]
    this.target = -1
    for (let i=0;i<n;i++) this.free[i] = +!room.blocked(this.x(i),this.y(i),16)
  }
  x(i) { return i%this.cols*16+8 }
  y(i) { return this.top+Math.floor(i/this.cols)*16+8 }

  nearest(x,y) {
    let best=-1, min=Infinity
    const col = Math.floor(x/16), row = Math.floor((y-this.top)/16)
    for (let j=Math.max(0,row-2);j<=Math.min(this.rows-1,row+2);j++) {
      for(let k=Math.max(0,col-2);k<=Math.min(this.cols-1,col+2);k++) {
        const i=j*this.cols+k
        if (!this.free[i]) continue
        const d=(this.x(i)-x)**2+(this.y(i)-y)**2
        if (d<min) { min=d; best=i }
      }
    }
    return best
  }

  next(m,p) {
    const goal = this.nearest(p.x,p.y)
    if (goal<0) return -1
    if (goal!==this.target) {
      this.target=goal
      this.cost.fill(32767)
      this.cost[goal]=0
      this.queue[0]=goal
      let tail=1
      for (let head=0;head<tail;head++) {
        const i=this.queue[head]
        for (let k=0;k<4;k++) {
          const j=i+this.directions[k]
          // A borda de células sólidas impede passagem entre linhas.
          if (this.free[j] && this.cost[j]===32767) {
            this.cost[j]=this.cost[i]+1
            this.queue[tail++]=j
          }
        }
      }
    }
    const i=this.nearest(m.x,m.y)
    if (i<0) return -1
    let best=i
    for(let k=0;k<4;k++){
      const j=i+this.directions[k]
      if (this.free[j] && this.cost[j]<this.cost[best]) best=j
    }
    return best
  }
}

export class RoomManager {
  rooms = schoolRooms()
  current = this.rooms[0]
  visits = 0

  enter(sim, id, fromRight=false, initial=false) {
    const room = this.rooms[id]
    if (!room) return false
    const p = sim.player
    const spawn = fromRight ? room.spawnRight : room.spawnLeft
    // A troca é atômica. Nenhum objeto da sala antiga participa do novo passo.
    sim.pools.clear()
    sim.hitstop.frames=0
    while (sim.input.consumeBuffered('attack')) {}
    while (sim.input.consumeBuffered('dash')) {}
    this.current=room
    this.visits++
    p.x=initial ? 130 : spawn.x
    p.y=spawn.y
    p.facingX=fromRight ? -1 : 1
    p.facingY=0
    p.state='IDLE'
    p.phase='IDLE'
    p.animation=p.flash=p.vx=p.vy=p.timer=p.dashCooldown=0
    p.combo=p.chain=p.attackFrame=0
    p.queued=false
    p.invulnerable=initial ? 0 : SPAWN_GRACE
    room.resolve(p)
    const camera=room.camera
    camera.x=fromRight ? camera.maxX : 0
    camera.y=0
    camera.shake.left=0
    camera.update(0,p.x,p.y)
    for (let i=0;i<room.spawns.length;i++) {
      const spec=room.spawns[i]
      spawnMob(sim,spec[0],spec[1],spec[2])
    }
    return true
  }

  tryPass(sim, dx) {
    const p=sim.player, room=this.current
    if (Math.abs(p.y-DOOR_Y)>DOOR_HALF-p.radius) return false
    if (room.left && dx<0 && p.x<=16) return this.enter(sim,room.id-1,true)
    if (room.right && dx>0 && p.x>=room.w-16) return this.enter(sim,room.id+1)
    return false
  }
}
