// A única fonte de som é o pulso de diagnóstico. O Web Audio agenda os dois
// sinais no seu relógio, sem depender de quantas vezes a entidade atualiza.
export class AudioTimer {
  elapsed = 0
  context = null

  unlock() {
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext
    if (!AC) return
    try {
      this.context ??= new AC()
      if (this.context.state === 'suspended') this.context.resume().catch(() => {})
    } catch {
      this.context = null
    }
  }

  tick(dt) { this.elapsed += dt }

  pulse(frames) {
    const ac = this.context
    if (!ac || ac.state === 'closed') return
    const start = ac.currentTime
    for (const [offset, hz] of [[0, 392], [frames / 120, 660]]) {
      const at = start + offset
      const tone = ac.createOscillator(), gain = ac.createGain()
      tone.type = 'triangle'
      tone.frequency.value = hz
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(0.12, at + 0.003)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.052)
      tone.connect(gain)
      gain.connect(ac.destination)
      tone.start(at)
      tone.stop(at + 0.055)
    }
  }
}
