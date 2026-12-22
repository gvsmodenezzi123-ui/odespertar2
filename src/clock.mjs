// Tempo do mundo em segundos. O relógio das entradas usa milissegundos reais.
export const FIXED_DT = 1 / 60
export const MAX_FRAME_DT = 0.05

export class FixedLoop {
  accumulator = 0
  last = null
  fps = 0
  frameMs = 0
  elapsed = 0
  frames = 0

  reset() {
    this.accumulator = this.elapsed = this.frames = 0
    this.last = null
  }

  advance(now, step) {
    if (this.last === null) {
      this.last = now
      return 0
    }
    // Medir antes do clamp para não esconder travamentos no F3.
    this.frameMs = Math.max(0, now - this.last)
    this.last = now
    this.elapsed += this.frameMs
    this.frames++
    if (this.elapsed >= 500) {
      this.fps = Math.round(this.frames * 1000 / this.elapsed)
      this.frames = this.elapsed = 0
    }
    this.accumulator += Math.min(MAX_FRAME_DT, this.frameMs / 1000)
    let count = 0
    while (this.accumulator + 1e-10 >= FIXED_DT) {
      step(FIXED_DT)
      this.accumulator = Math.max(0, this.accumulator - FIXED_DT)
      count++
    }
    return count
  }
}

export class HitstopController {
  frames = 0

  trigger(frames = 4) {
    if (!Number.isFinite(frames)) return
    const ticks = Math.max(3, Math.min(6, Math.round(frames)))
    this.frames = Math.max(this.frames, ticks)
  }

  tick() {
    if (this.frames === 0) return false
    this.frames--
    return true
  }
}

// Alguns navegadores embutidos suspendem requestAnimationFrame com a página
// ainda visível. O pulso reserva compartilha o acumulador e o relógio do RAF.
export class FrameDriver {
  lastRAF = -Infinity
  lastDraw = -Infinity

  constructor(frame) { this.frame = frame }

  signal(now, fromRAF) {
    if (fromRAF) this.lastRAF = now
    else if (now - this.lastRAF < 40 || now - this.lastDraw < 12) return
    if (now - this.lastDraw < 1) return
    this.lastDraw = now
    this.frame(now)
  }
}
