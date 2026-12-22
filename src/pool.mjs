// Pilha livre + vetor denso. A remoção troca o último elemento pelo removido.
// Itere de trás para frente se o próprio laço puder devolver elementos.
export class ObjectPool {
  activeCount = 0
  poolMisses = 0

  constructor(capacity, factory) {
    this.capacity = capacity
    this.slots = new Array(capacity)
    for (let i = 0; i < capacity; i++) {
      const item = factory()
      item.slot = i
      item.live = false
      this.slots[i] = item
    }
  }

  acquire() {
    if (this.activeCount === this.capacity) {
      this.poolMisses++
      return null
    }
    const item = this.slots[this.activeCount++]
    item.live = true
    return item
  }

  release(item) {
    if (!item.live || this.slots[item.slot] !== item) return false
    const i = item.slot, end = --this.activeCount
    const other = this.slots[end]
    this.slots[i] = other
    other.slot = i
    this.slots[end] = item
    item.slot = end
    item.live = false
    return true
  }

  clear() {
    while (this.activeCount) this.slots[--this.activeCount].live = false
  }
}

function mobSlot() {
  return {
    kind:'mob', type:'', state:'', x:0, y:0, radius:0, mass:0,
    vx:0, vy:0, fx:0, fy:0, hp:0, maxHp:0, poise:0, repair:0,
    timer:0, flash:0, age:0, strike:0, aimX:0, aimY:0, range:0,
    animation:0, connected:false
  }
}

export class CombatPools {
  mobs = new ObjectPool(12, mobSlot)
  shots = new ObjectPool(32, () => ({
    kind:'shot', x:0, y:0, vx:0, vy:0, radius:4, life:0, damage:0
  }))
  debris = new ObjectPool(192, () => ({
    kind:'debris', x:0, y:0, z:0, vx:0, vy:0, vz:0, color:'', life:0
  }))
  numbers = new ObjectPool(48, () => ({
    kind:'number', x:0, y:0, value:0, color:'', life:0
  }))

  clear() {
    this.mobs.clear()
    this.shots.clear()
    this.debris.clear()
    this.numbers.clear()
  }

  get activeCount() {
    return this.mobs.activeCount + this.shots.activeCount +
      this.debris.activeCount + this.numbers.activeCount
  }

  get poolMisses() {
    return this.mobs.poolMisses + this.shots.poolMisses +
      this.debris.poolMisses + this.numbers.poolMisses
  }

  number(x, y, value, color) {
    const n = this.numbers.acquire()
    if (!n) return
    n.x = x
    n.y = y
    n.value = value
    n.color = color
    n.life = 34
  }

  burst(x, y, dx, dy, color, count) {
    for (let i = 0; i < count; i++) {
      const bit = this.debris.acquire()
      if (!bit) return
      const a = i * 2.4, speed = .6 + i % 4 * .38
      bit.x = x
      bit.y = y
      bit.z = 12
      bit.vx = dx * 1.4 + Math.cos(a) * speed
      bit.vy = dy * 1.4 + Math.sin(a) * speed
      bit.vz = .7 + i % 5 * .42
      bit.life = 15 + i % 8
      bit.color = i % 3 ? color : '#fff9dc'
    }
  }

  updateEffects() {
    for (let i = this.numbers.activeCount - 1; i >= 0; i--) {
      const n = this.numbers.slots[i]
      n.y -= .58
      if (!--n.life) this.numbers.release(n)
    }
    for (let i = this.debris.activeCount - 1; i >= 0; i--) {
      const d = this.debris.slots[i]
      d.x += d.vx
      d.y += d.vy
      d.z += d.vz
      d.vz -= .33
      if (d.z < 0) {
        d.z = 0
        d.vz *= -.4
        d.vx *= .55
        d.vy *= .55
      }
      if (!--d.life) this.debris.release(d)
    }
  }
}
