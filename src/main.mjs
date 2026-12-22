import { FixedLoop, FrameDriver } from './clock.mjs'
import { InputManager } from './input.mjs'
import { AudioTimer } from './audio.mjs'
import { Simulation } from './simulation.mjs'
import { RoomView } from './view.mjs'

const canvas = document.querySelector('#game')
const loop = new FixedLoop()
const input = new InputManager()
const audio = new AudioTimer()
const sim = new Simulation(input, audio)
const view = new RoomView(canvas)
const panel = document.querySelector('#panel')
const metrics = document.querySelector('#metrics')
const buttons = [...document.querySelectorAll('button[data-action]')]
const keys = {
  ArrowUp:'up', KeyW:'up', ArrowLeft:'left', KeyA:'left',
  ArrowDown:'down', KeyS:'down', ArrowRight:'right', KeyD:'right',
  F3:'debug', KeyG:'grid', KeyH:'boxes', KeyJ:'pulse4', KeyZ:'pulse4',
  Digit3:'pulse3', Digit4:'pulse4', Digit5:'pulse5', Digit6:'pulse6'
}

window.addEventListener('keydown', e => {
  const action = keys[e.code]
  if (!action || e.metaKey || e.altKey || e.ctrlKey) return
  e.preventDefault()
  if (e.repeat) return
  if (action.startsWith('pulse')) audio.unlock()
  input.press(action, e.code)
})
window.addEventListener('keyup', e => {
  if (keys[e.code]) input.release(keys[e.code], e.code)
})

function tap(action) {
  if (action.startsWith('pulse')) audio.unlock()
  input.press(action, 'tap')
  input.release(action, 'tap')
}
for (const button of buttons) {
  button.addEventListener('click', () => tap(button.dataset.action))
}

// Arraste a partir de qualquer ponto do piso. Um segundo dedo pode testar o pulso.
let drag = null
const directions = ['left', 'right', 'up', 'down']
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return
  if (drag) { tap('pulse4'); return }
  canvas.setPointerCapture(e.pointerId)
  drag = { id:e.pointerId, x:e.clientX, y:e.clientY, moved:false }
})
canvas.addEventListener('pointermove', e => {
  if (drag?.id !== e.pointerId) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  const len = Math.hypot(dx, dy)
  if (len > 7) drag.moved = true
  const strength = [-dx, dx, -dy, dy]
  directions.forEach((action, i) => {
    if (len > 7 && strength[i] > len * .38) input.press(action, 'drag')
    else input.release(action, 'drag')
  })
})
function endDrag(e) {
  if (drag?.id !== e.pointerId) return
  if (!drag.moved && e.type === 'pointerup') tap('pulse4')
  drag = null
  for (const dir of directions) input.release(dir, 'drag')
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, endDrag)
}
function resetInput() {
  drag = null
  input.clear()
  loop.reset()
}
window.addEventListener('blur', resetInput)
document.addEventListener('visibilitychange', resetInput)

function overlay() {
  const { debug, player:p, hitstop } = sim
  panel.hidden = !debug.visible
  for (const button of buttons) {
    const key = {debug:'visible', grid:'grid', boxes:'hitboxes'}[button.dataset.action]
    if (key) button.setAttribute('aria-pressed', String(debug[key]))
  }
  if (!debug.visible) return
  metrics.textContent = [
    'FPS ' + loop.fps + '    frameMs ' + loop.frameMs.toFixed(2),
    'hitstopFrames ' + hitstop.frames + '   ' + p.state,
    'pos(' + p.x.toFixed(1) + ', ' + p.y.toFixed(1) + ')'
  ].join('\n')
}

function frame(now) {
  loop.advance(now, dt => sim.tick(dt))
  view.render(sim)
  overlay()
}

const driver = new FrameDriver(frame)
function animate() {
  if (!document.hidden) driver.signal(performance.now(), true)
  requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
setInterval(() => {
  if (!document.hidden) driver.signal(performance.now(), false)
}, 16)
