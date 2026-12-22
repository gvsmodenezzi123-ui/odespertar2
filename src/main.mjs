import { VirtualStick } from './stick.mjs'
import { FixedLoop, FrameDriver } from './clock.mjs'
import { InputManager } from './input.mjs'
import { CombatAudio } from './sound.mjs'
import { Simulation } from './simulation.mjs'
import { RoomView } from './view.mjs'

const canvas = document.querySelector('#game')
const loop = new FixedLoop()
const input = new InputManager()
const audio = new CombatAudio()
const sim = new Simulation(input, audio)
const view = new RoomView(canvas,sim)
sim.stick = new VirtualStick(document.querySelector('#stick'), () => {
  if (audio.context?.state!=='running') audio.unlock()
})
window.addEventListener('resize', () => sim.stick.reset())
const panel = document.querySelector('#panel')
const metrics = document.querySelector('#metrics')
const buttons = [...document.querySelectorAll('button[data-action]')]
const keys = {
  ArrowUp:'up', KeyW:'up', ArrowLeft:'left', KeyA:'left',
  ArrowDown:'down', KeyS:'down', ArrowRight:'right', KeyD:'right',
  F3:'debug', KeyG:'grid', KeyH:'boxes', KeyJ:'attack', KeyZ:'attack', KeyX:'attack',
  KeyK:'dash', KeyC:'dash', ShiftLeft:'dash', ShiftRight:'dash', KeyR:'restart',
  Digit3:'pulse3', Digit4:'pulse4', Digit5:'pulse5', Digit6:'pulse6'
}

window.addEventListener('keydown', e => {
  const action = keys[e.code]
  if (!action || e.metaKey || e.altKey || e.ctrlKey) return
  e.preventDefault()
  if (e.repeat) return
  if (audio.context?.state!=='running') audio.unlock()
  input.press(action, e.code)
})
window.addEventListener('keyup', e => {
  if (keys[e.code]) input.release(keys[e.code], e.code)
})

function tap(action) {
  if (audio.context?.state!=='running') audio.unlock()
  input.press(action, 'tap')
  input.release(action, 'tap')
}
for (const button of buttons) {
  if(button.dataset.action==='attack' || button.dataset.action==='dash') {
    button.addEventListener('pointerdown', e => {
      e.preventDefault()
      tap(button.dataset.action)
    })
    button.addEventListener('click', e => {
      if(e.detail===0) tap(button.dataset.action)
    })
  } else button.addEventListener('click', () => tap(button.dataset.action))
}

// Arraste a partir de qualquer ponto do piso. Um segundo dedo pode atacar.
let drag = null
const directions = ['left', 'right', 'up', 'down']
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return
  if (audio.context?.state!=='running') audio.unlock()
  if (drag) { tap('attack'); return }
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
  if (!drag.moved && e.type === 'pointerup') tap('attack')
  drag = null
  for (const dir of directions) input.release(dir, 'drag')
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(name, endDrag)
}
function resetInput() {
  drag = null
  sim.stick.reset()
  input.clear()
  loop.reset()
}
window.addEventListener('blur', resetInput)
document.addEventListener('visibilitychange', resetInput)

const toggleState = { debug:'visible', grid:'grid', boxes:'hitboxes' }
let lastFlags = -1

function overlay() {
  const { debug, player:p, hitstop, pools } = sim
  const flags = +debug.visible + 2*debug.grid + 4*debug.hitboxes
  if (flags !== lastFlags) {
    lastFlags = flags
    panel.hidden = !debug.visible
    for (const button of buttons) {
      const key = toggleState[button.dataset.action]
      if (key) button.setAttribute('aria-pressed', String(debug[key]))
    }
  }
  if (!debug.visible) return
  metrics.textContent = [
    'FPS ' + loop.fps + '    frameMs ' + loop.frameMs.toFixed(2),
    'hitstopFrames ' + hitstop.frames + '    ' + (p.state==='ATTACK'?'G'+p.combo+' '+p.phase:p.state),
    'activeCount ' + pools.activeCount + '    poolMisses ' + pools.poolMisses,
    'Mobs ' + pools.mobs.activeCount + '    Projéteis ' + pools.shots.activeCount,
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
