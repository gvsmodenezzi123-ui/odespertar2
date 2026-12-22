import { Camera25D, RoomGrid, clamp } from './world.mjs'
import { spawnMob } from './enemies.mjs'

export const DOOR_Y = 220
export const DOOR_HALF = 38
export const SPAWN_GRACE = 54
export const TRANSITION_MS = 250

// Coordenadas no destino. O elo inverso fornece a posição da soleira de origem.
/** @type {readonly import('./door-link.d.ts').DoorLink[]} */
export const DOOR_LINKS = Object.freeze([
  { fromRoom:'quarto_hakkai', toRoom:'corredor_principal', spawnX:52, spawnY:220 },
  { fromRoom:'corredor_principal', toRoom:'quarto_hakkai', spawnX:524, spawnY:220 },

  { fromRoom:'corredor_principal', toRoom:'sala_2b', spawnX:52, spawnY:220 },
  { fromRoom:'sala_2b', toRoom:'corredor_principal', spawnX:764, spawnY:220 },

  { fromRoom:'sala_2b', toRoom:'ala_b', spawnX:52, spawnY:220 },
  { fromRoom:'ala_b', toRoom:'sala_2b', spawnX:588, spawnY:220 },

  { fromRoom:'corredor_principal', toRoom:'ala_b', spawnX:52, spawnY:320 },
  { fromRoom:'ala_b', toRoom:'corredor_principal', spawnX:764, spawnY:320 },

  { fromRoom:'ala_b', toRoom:'patio_interno', spawnX:52, spawnY:220 },
  { fromRoom:'patio_interno', toRoom:'ala_b', spawnX:716, spawnY:220 },

  { fromRoom:'patio_interno', toRoom:'ginasio_selado', spawnX:52, spawnY:220, locked:true },
  { fromRoom:'ginasio_selado', toRoom:'patio_interno', spawnX:812, spawnY:220, locked:true }
].map(link => Object.freeze(link)))

function prop(kind, x, y, w, h, height) {
  return {kind, x, y, w, h, height}
}

// O índice numérico continua identificando a textura em cache da Etapa 2.
// A navegação depende das chaves das salas, nunca da posição no vetor.
function schoolRooms() {
  return [
    new SchoolRoom(0, 'quarto_hakkai', 'QUARTO', 'Quarto do Hakkai', 576, 360, [
      prop('bed', 28, 118, 85, 55, 15),
      prop('shelf', 156, 118, 60, 24, 45),
      prop('desk', 273, 118, 76, 42, 18),
      prop('locker', 462, 118, 58, 29, 51),
      prop('plant', 397, 286, 22, 18, 30),
      prop('bench', 247, 312, 75, 20, 17)
    ], []),
    new SchoolRoom(1, 'corredor_principal', 'ESCOLA', 'Corredor principal', 816, 402, [
      prop('locker', 119, 118, 116, 29, 50),
      prop('bench', 128, 298, 84, 20, 17),
      prop('pillar', 394, 118, 32, 50, 72),
      prop('pillar', 394, 304, 32, 44, 72),
      prop('locker', 525, 118, 89, 28, 50),
      prop('plant', 588, 306, 22, 18, 30)
    ], [['rusher',250,218], ['zoner',452,261], ['bruiser',628,213]]),
    new SchoolRoom(2, 'patio_interno', 'ESCOLA', 'Pátio interno', 864, 432, [
      prop('bench', 117, 118, 98, 32, 17),
      prop('rack', 306, 118, 75, 36, 34),
      prop('pillar', 434, 301, 34, 38, 62),
      prop('bench', 104, 361, 95, 21, 17),
      prop('bench', 638, 118, 97, 36, 17),
      prop('rack', 710, 353, 75, 26, 34)
    ], [['bruiser',241,222], ['rusher',389,327], ['zoner',521,182],
        ['rusher',666,263], ['bruiser',730,214]]),
    new SchoolRoom(3, 'sala_2b', 'ESCOLA', 'Sala 2-B', 640, 402, [
      prop('desk', 131, 150, 59, 24, 17),
      prop('desk', 235, 150, 59, 24, 17),
      prop('desk', 131, 283, 59, 24, 17),
      prop('desk', 235, 283, 59, 24, 17),
      prop('desk', 365, 283, 59, 24, 17),
      prop('desk', 469, 283, 59, 24, 17),
      prop('desk', 406, 118, 90, 32, 18),
      prop('shelf', 544, 118, 60, 24, 45)
    ], [['rusher',210,216], ['zoner',357,174], ['bruiser',458,226]]),
    new SchoolRoom(4, 'ala_b', 'ESCOLA', 'Ala B', 768, 416, [
      prop('locker', 85, 118, 116, 29, 50),
      prop('bench', 142, 358, 86, 20, 17),
      prop('pillar', 317, 118, 32, 48, 70),
      prop('pillar', 317, 316, 32, 44, 70),
      prop('locker', 476, 118, 87, 29, 50),
      prop('bench', 554, 321, 78, 20, 17)
    ], [['bruiser',215,231], ['rusher',272,340], ['zoner',455,181], ['rusher',573,267]]),
    // Leitura do destino selado e da porta de retorno. Sem entidade de chefe.
    new SchoolRoom(5, 'ginasio_selado', 'ARENA_BOSS', 'Ginásio selado', 640, 360, [], [])
  ]
}

export class SchoolRoom extends RoomGrid {
  constructor(id, key, zone, name, w, h, obstacles, spawns) {
    super()
    this.id = id
    this.key = key
    this.zone = zone
    this.doors = []
    this.name = name
    this.w = w
    this.h = h
    this.obstacles = obstacles
    this.spawns = spawns
    this.camera = new Camera25D(w, h)
    this.camera.margins.y = 92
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
  byKey = new Map(this.rooms.map(room => [room.key, room]))
  current = this.byKey.get('quarto_hakkai')
  visits = 0
  nextPassAt = 0
  arrival = null

  constructor() {
    for (const link of DOOR_LINKS) {
      const from = this.byKey.get(link.fromRoom)
      const to = this.byKey.get(link.toRoom)
      const back = DOOR_LINKS.find(other =>
        other.fromRoom === link.toRoom && other.toRoom === link.fromRoom)
      if (!from || !to || !back || !!link.locked !== !!back.locked) {
        throw new Error('Porta sem par válido em ' + link.fromRoom)
      }
      const side = back.spawnX < from.w/2 ? -1 : 1
      if (to.blocked(link.spawnX,link.spawnY,9) ||
          from.doors.some(d => d.side===side && Math.abs(d.y-back.spawnY)<2*DOOR_HALF)) {
        throw new Error('Porta sobreposta ou chegada obstruída em ' + link.fromRoom)
      }
      from.doors.push({
        link, side, y:back.spawnY, half:DOOR_HALF, shortcut:back.spawnY!==DOOR_Y
      })
    }
  }

  // Mantém a assinatura usada pela simulação ao iniciar e ao repetir uma sala.
  enter(sim, id, _fromRight=false, initial=false) {
    const room = typeof id==='string' ? this.byKey.get(id) : this.rooms[id]
    if (!room || room.zone==='ARENA_BOSS') return false
    const p = sim.player
    const start = initial && !this.visits && room===this.current
    const retry = room===this.current && p.state==='DOWN'
    let link = this.arrival
    if (!start && !retry) {
      if (sim.input.clock() < this.nextPassAt) return false
      const door = this.current.doors.find(d => d.link.toRoom===room.key)
      if (!door || door.link.locked) return false
      link = door.link
    }

    // Só uma travessia aceita pode alterar o mundo. A limpeza inclui os tiros.
    sim.pools.clear()
    sim.hitstop.frames=0
    while (sim.input.consumeBuffered('attack')) {}
    while (sim.input.consumeBuffered('dash')) {}
    this.current=room
    this.arrival=link
    this.visits++
    this.nextPassAt=start ? 0 : sim.input.clock()+TRANSITION_MS
    p.x=link?.spawnX ?? 130
    p.y=link?.spawnY ?? DOOR_Y
    p.facingX=p.x<room.w/2 ? 1 : -1
    p.facingY=0
    p.state='IDLE'
    p.phase='IDLE'
    p.animation=p.flash=p.vx=p.vy=p.timer=p.dashCooldown=0
    p.combo=p.chain=p.attackFrame=0
    p.queued=false
    p.invulnerable=start ? 0 : SPAWN_GRACE
    room.resolve(p)
    const camera=room.camera
    camera.x=p.facingX<0 ? camera.maxX : 0
    camera.y=room.doors.length>2 ? clamp(p.y-135,0,camera.maxY) : 0
    camera.shake.left=0
    camera.update(0,p.x,p.y)
    if (room.zone==='ESCOLA') {
      for (let i=0;i<room.spawns.length;i++) {
        const spec=room.spawns[i]
        spawnMob(sim,spec[0],spec[1],spec[2])
      }
    }
    return true
  }

  tryPass(sim, dx) {
    const p=sim.player, room=this.current
    const side=dx<0 && p.x<=16 ? -1 : dx>0 && p.x>=room.w-16 ? 1 : 0
    if (!side) return false
    for (let i=0;i<room.doors.length;i++) {
      const door=room.doors[i]
      if (side!==door.side || Math.abs(p.y-door.y)>door.half-p.radius) continue
      return this.enter(sim,door.link.toRoom)
    }
    return false
  }
}
