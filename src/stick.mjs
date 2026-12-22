// Vetor contínuo com zona morta radial. Cada gesto pertence a um único dedo.
export class VirtualStick {
  x = 0
  y = 0
  id = null

  constructor(base, unlock) {
    this.cap = base.firstElementChild
    base.addEventListener('pointerdown', e => {
      if (e.button !== 0 || this.id !== null) return
      e.preventDefault()
      base.setPointerCapture(e.pointerId)
      this.id = e.pointerId
      const rect = base.getBoundingClientRect()
      this.cx = rect.left + rect.width / 2
      this.cy = rect.top + rect.height / 2
      this.radius = rect.width * .32
      this.move(e)
      unlock()
    })
    base.addEventListener('pointermove', e => this.move(e))
    for (const name of ['pointerup','pointercancel','lostpointercapture']) {
      base.addEventListener(name, e => {
        if (e.pointerId === this.id) this.reset()
      })
    }
    base.addEventListener('contextmenu', e => e.preventDefault())
    this.reset()
  }

  move(e) {
    if (e.pointerId !== this.id) return
    const dx = e.clientX - this.cx, dy = e.clientY - this.cy
    const distance = Math.hypot(dx, dy)
    const pull = Math.min(1, distance / this.radius)
    const travel = Math.min(distance, this.radius) / (distance || 1)
    this.cap.style.transform = 'translate3d('+dx*travel+'px,'+dy*travel+'px,0)'
    // Pequena tolerância nos eixos para percorrer o corredor em linha reta.
    const ax = Math.abs(dx) < distance * .10 ? 0 : dx
    const ay = Math.abs(dy) < distance * .10 ? 0 : dy
    const speed = Math.max(0, (pull - .16) / .84)
    const scale = speed / (Math.hypot(ax, ay) || 1)
    this.x = ax * scale
    this.y = ay * scale
  }

  reset() {
    this.id = null
    this.x = this.y = 0
    this.cap.style.transform = 'translate3d(0,0,0)'
  }
}
