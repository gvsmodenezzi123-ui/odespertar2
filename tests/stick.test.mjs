import test from 'node:test'
import assert from 'node:assert/strict'
import { VirtualStick } from '../src/stick.mjs'
import { Simulation } from '../src/simulation.mjs'
import { InputManager } from '../src/input.mjs'
import { AudioTimer } from '../src/audio.mjs'

function control() {
  const handlers={}
  const base={
    firstElementChild:{style:{}},
    addEventListener(name,fn){handlers[name]=fn},
    setPointerCapture(id){this.id=id},
    getBoundingClientRect(){return {left:20,top:70,width:100,height:100}}
  }
  const sim=new Simulation(new InputManager(),new AudioTimer())
  sim.stick=new VirtualStick(base,()=>{})
  function finger(event,x=0,y=0,id=1) {
    handlers[event]({button:0,pointerId:id,clientX:70+x,clientY:120+y,preventDefault(){}})
  }
  return {sim,finger}
}

test('Analógico tem zona morta, velocidade progressiva e limite diagonal',()=>{
  const {sim,finger}=control()
  finger('pointerdown',3,2)
  sim.tick(1/60)
  assert.equal(sim.player.x,130)
  finger('pointermove',17,0)
  sim.tick(1/60)
  assert(sim.player.x>130 && sim.player.x<131)
  finger('pointermove',90,-120)
  assert(Math.abs(sim.stick.x-.6)<1e-6 && Math.abs(sim.stick.y+.8)<1e-6)
  finger('pointerup')
  sim.tick(1/60)
  assert.equal(sim.player.state,'IDLE')
})

test('Outro dedo não rouba a direção. Ataque e dash funcionam com o analógico ativo',()=>{
  for(const action of ['attack','dash']){
    const {sim,finger}=control()
    finger('pointerdown',-40,0)
    finger('pointerdown',50,0,2)
    finger('pointerup',0,0,2)
    sim.input.press(action)
    sim.tick(1/60)
    assert.equal(sim.player.state,action.toUpperCase())
    assert.equal(sim.player.facingX,-1)
    finger('pointercancel')
    assert.equal(sim.stick.x,0)
    finger('pointerdown',0,30)
    finger('lostpointercapture')
    assert.equal(sim.stick.y,0)
  }
})

test('Sai do quarto e para ao soltar no corredor principal',()=>{
  const {sim,finger}=control()
  finger('pointerdown',50,3)
  for(let i=0;i<240;i++)sim.tick(1/60)
  assert.equal(sim.room.key,'corredor_principal')
  assert.equal(sim.player.y,220)
  const x=sim.player.x
  finger('pointerup')
  sim.tick(1/60)
  assert.equal(sim.player.x,x)
})
