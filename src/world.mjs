export const W = 480, H = 270
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export class Camera25D {
  x = 0
  y = 0
  viewX = 0
  viewY = 0
  deadzone = { x: 72, y: 42 }
  margins = { x: 40, y: 32 }
  shake = { x: 0, y: 0, left: 0, duration: 0 }

  constructor(worldW, worldH) {
    this.maxX = Math.max(0, worldW - W)
    this.maxY = Math.max(0, worldH - H)
  }

  addShake(x, y, duration = 0.14) {
    if (duration > 0) this.shake = { x, y, duration, left: duration }
  }

  // Mantém a margem quando há espaço. No canto prevalece a borda do mapa.
  project(base, impulse, target, size, margin, max) {
    const lo = clamp(target - size + margin, 0, max)
    const hi = clamp(target - margin, 0, max)
    return Math.round(clamp(base + impulse, lo, hi))
  }

  update(dt, targetX, targetY) {
    const cx = targetX - W / 2, cy = targetY - H / 2
    this.x = clamp(clamp(this.x, cx - this.deadzone.x, cx + this.deadzone.x), 0, this.maxX)
    this.y = clamp(clamp(this.y, cy - this.deadzone.y, cy + this.deadzone.y), 0, this.maxY)
    const s = this.shake
    const age = s.duration - s.left
    const k = s.left > 0 ? Math.cos(age * Math.PI * 40) * (s.left / s.duration) ** 2 : 0
    this.viewX = this.project(this.x, s.x * k, targetX, W, this.margins.x, this.maxX)
    this.viewY = this.project(this.y, s.y * k, targetY, H, this.margins.y, this.maxY)
    s.left = Math.max(0, s.left - dt)
  }
}

// Cada retângulo descreve apenas a base sólida projetada no piso.
export class RoomGrid {
  w = 840
  h = 420
  floorTop = 118
  cell = 24
  obstacles = [
    { kind: 'desk', x: 220, y: 190, w: 68, h: 24, height: 16 },
    { kind: 'locker', x: 470, y: 250, w: 84, h: 26, height: 53 },
    { kind: 'pillar', x: 650, y: 175, w: 60, h: 24, height: 82 }
  ]

  resolve(p) {
    const r = p.radius
    p.x = clamp(p.x, Math.max(16, r), this.w - Math.max(16, r))
    p.y = clamp(p.y, this.floorTop + r, this.h - Math.max(14, r))
    for (const o of this.obstacles) {
      const dx = p.x - clamp(p.x, o.x, o.x + o.w)
      const dy = p.y - clamp(p.y, o.y, o.y + o.h)
      const d = Math.hypot(dx, dy)
      if (d >= r) continue
      if (d > 0) {
        p.x += dx * (r - d) / d
        p.y += dy * (r - d) / d
      } else {
        // Centro dentro do móvel. Não há normal radial, use a face mais próxima.
        const depth = [p.x - o.x, o.x + o.w - p.x, p.y - o.y, o.y + o.h - p.y]
        const side = depth.indexOf(Math.min(...depth))
        if (side === 0) p.x = o.x - r
        if (side === 1) p.x = o.x + o.w + r
        if (side === 2) p.y = o.y - r
        if (side === 3) p.y = o.y + o.h + r
      }
    }
  }

  move(p, dx, dy) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (p.radius * 0.5)))
    for (let i = 0; i < steps; i++) {
      p.x += dx / steps
      p.y += dy / steps
      this.resolve(p)
    }
  }

  ordered(entities) {
    const depth = o => o.y + (o.h ?? 0)
    return [...this.obstacles, ...entities].sort((a, b) => depth(a) - depth(b))
  }
}
