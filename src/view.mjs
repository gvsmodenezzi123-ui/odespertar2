import { W, H } from './world.mjs'

// Maquete de escala. A altura visual não muda a base física dos objetos.
export class RoomView {
  constructor(canvas) {
    canvas.width = W
    canvas.height = H
    this.c = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d')
    this.c.imageSmoothingEnabled = false
  }

  rect(color, x, y, w, h) {
    this.c.fillStyle = color
    this.c.fillRect(Math.round(x), Math.round(y), w, h)
  }

  ellipse(color, x, y, rx, ry) {
    const c = this.c
    c.fillStyle = color
    c.beginPath()
    c.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }

  floor(room, grid) {
    const y = room.floorTop, w = room.w
    this.rect('#182335', 0, 0, w, y)
    this.rect('#26364a', 0, y, w, room.h - y)
    // Marcas de distância espaçadas para ler a rolagem mesmo sem a grade.
    for (let x = 0; x < w; x += 120) {
      this.rect('#202f43', x + 4, y - 67, 112, 58)
      this.rect('#354c62', x + 4, y - 67, 112, 2)
      this.rect('#405970', x + 13, y - 54, 29, 3)
      this.rect('#31445b', x + 13, y - 46, 54, 2)
      this.rect('#102030', x, y - 71, 4, 71)
      this.rect('#648398', x + 3, y + 4, 17, 2)
    }
    this.rect('#101928', 0, y - 8, w, 8)
    this.rect('#557084', 0, y - 9, w, 1)
    for (let x = 24; x < w; x += 72) {
      for (let j = y + 26; j < room.h; j += 72) {
        this.rect('#374a60', x - 2, j, 5, 1)
        this.rect('#374a60', x, j - 2, 1, 5)
      }
    }
    this.rect('#52677b', 0, room.h - 4, w, 4)
    for (const x of [0, w - 4]) this.rect('#52677b', x, y, 4, room.h - y)
    if (!grid) return
    for (let x = 0; x < w; x += room.cell) this.rect('#75c5ec30', x, y, 1, room.h - y)
    for (let j = y; j < room.h; j += room.cell) this.rect('#75c5ec30', 0, j, w, 1)
  }

  solid({ x, y, w, h, height, kind }) {
    const base = y + h, top = y - height
    this.rect('#10192b70', x + 2, base - 4, w + 4, 8)
    this.rect('#101b2c', x, top, w, h + height)
    this.rect('#475b73', x + 2, top + h, w - 4, height - 2)
    this.rect('#748da4', x + 1, top + 1, w - 2, h - 2)
    this.rect('#abc2d3', x + 2, top + h - 3, w - 4, 2)
    if (kind === 'desk') {
      this.rect('#29374a', x + 7, base - 9, w - 14, 9)
      this.rect('#d3b88d', x + 2, top + 2, w - 4, h - 6)
      this.rect('#fbe1b0', x + 2, top + h - 5, w - 4, 2)
    } else if (kind === 'locker') {
      for (let i = 0; i < 3; i++) {
        const left = x + i * 27 + 2
        this.rect('#314459', left, top + h + 2, 25, height - 6)
        this.rect('#536e86', left + 1, top + h + 2, 23, height - 8)
        for (let k = 0; k < 3; k++) this.rect('#283c52', left + 6, top + h + 8 + 3*k, 13, 1)
        this.rect('#afd4df', left + 18, base - 25, 3, 6)
      }
    } else {
      this.rect('#607991', x + 3, top + h, w - 16, height - 10)
      this.rect('#91acbd', x + 3, top + h, 2, height - 10)
      this.rect('#33445d', x, base - 10, w, 8)
    }
  }

  dummy(p) {
    this.ellipse('#0b1223a0', p.x, p.y, 13, 5)
    this.rect('#151c2c', p.x - 10, p.y - 5, 20, 6)
    this.rect('#9c6552', p.x - 3, p.y - 28, 6, 25)
    this.rect('#cf8055', p.x - 15, p.y - 23, 30, 5)
    this.rect('#f59a60', p.x - 8, p.y - 29, 16, 19)
    this.rect('#713e43', p.x - 5, p.y - 24, 10, 10)
    this.rect('#ffe0ab', p.x - 2, p.y - 21, 4, 4)
    this.rect('#ffca81', p.x - 5, p.y - 39, 10, 8)
  }

  player(p) {
    const c = this.c
    c.save()
    c.translate(Math.round(p.x), Math.round(p.y))
    this.ellipse('#09112199', 0, 1, 11, 4)
    const stride = Math.round(Math.sin(p.animation * 22) * 3)
    this.rect('#122134', -7, -9 - stride, 6, 10)
    this.rect('#122134', 1, -9 + stride, 6, 10)
    c.translate(0, -Math.round(Math.abs(stride) / 3))
    this.rect('#0d2132', -9, -25, 18, 17)
    this.rect('#2589a2', -8, -23, 16, 13)
    this.rect('#51e8d9', -5, -23, 10, 11)
    this.rect('#101d30', -8, -36, 16, 15)
    this.rect('#2fb6c2', -7, -35, 14, 12)
    this.rect('#8ff9e9', -6, -35, 12, 3)
    this.rect('#123047', -5 + p.facingX * 2, -30 + p.facingY * 3, 10, 5)
    this.rect('#e8ffff', -2 + p.facingX * 3, -29 + p.facingY * 3, 5, 2)
    c.restore()
  }

  render(sim) {
    const c = this.c, { room, camera, player, dummy, debug } = sim
    c.save()
    c.translate(-camera.viewX, -camera.viewY)
    this.floor(room, debug.grid)
    for (const obj of room.ordered([player, dummy])) {
      if (obj === player) this.player(player)
      else if (obj === dummy) this.dummy(dummy)
      else this.solid(obj)
    }
    if (debug.hitboxes) {
      c.strokeStyle = '#ffbd72'
      for (const o of room.obstacles) c.strokeRect(o.x + .5, o.y + .5, o.w - 1, o.h - 1)
      for (const e of [player, dummy]) {
        c.strokeStyle = e === player ? '#8bffe0' : '#ff947e'
        c.beginPath()
        c.arc(Math.round(e.x), Math.round(e.y), e.radius, 0, 2*Math.PI)
        c.stroke()
      }
      c.strokeStyle = '#89b5ff88'
      const d = camera.deadzone
      c.strokeRect(camera.x + W/2 - d.x + .5, camera.y + H/2 - d.y + .5, 2*d.x, 2*d.y)
    }
    c.restore()
  }
}
