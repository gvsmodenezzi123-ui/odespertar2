export const BUFFER_MS = 120

export class InputManager {
  // Uma ação pode vir simultaneamente de uma seta, WASD e um dedo.
  held = new Map()
  pressed = new Set()
  released = new Set()
  queue = new Map()

  constructor(clock = () => performance.now()) {
    this.clock = clock
  }

  press(action, source = action) {
    let sources = this.held.get(action)
    if (sources) {
      sources.add(source)
      return
    }
    this.held.set(action, new Set([source]))
    this.pressed.add(action)
    const times = this.queue.get(action) ?? []
    times.push(this.clock() + BUFFER_MS)
    this.queue.set(action, times)
  }

  release(action, source = action) {
    const sources = this.held.get(action)
    if (!sources?.delete(source) || sources.size) return
    this.held.delete(action)
    this.released.add(action)
  }

  isDown(action) { return this.held.has(action) }
  justPressed(action) { return this.pressed.has(action) }
  justReleased(action) { return this.released.has(action) }

  expire(now = this.clock()) {
    for (const [action, times] of this.queue) {
      while (times.length && times[0] <= now) times.shift()
      if (!times.length) this.queue.delete(action)
    }
  }

  consumeBuffered(action) {
    this.expire()
    const times = this.queue.get(action)
    if (!times) return false
    times.shift()
    if (!times.length) this.queue.delete(action)
    return true
  }

  // Limpar depois de um passo físico, nunca no fim de um render sem passo.
  endTick() {
    this.pressed.clear()
    this.released.clear()
  }

  clear() {
    this.held.clear()
    this.queue.clear()
    this.endTick()
  }
}
