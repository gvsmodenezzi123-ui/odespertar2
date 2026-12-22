import { AudioTimer } from './audio.mjs'

const CUES={
  rusher:[255,510,.16,'sawtooth'], zoner:[578,1100,.28,'sine'],
  bruiser:[152,58,.42,'triangle'], shot:[820,250,.18,'sine'],
  slam:[112,32,.24,'triangle'], break:[980,185,.16,'square'],
  swing:[490,110,.09,'triangle'], hit:[196,50,.12,'triangle'],
  hurt:[235,48,.18,'sawtooth'], dash:[530,95,.12,'triangle'],
  level:[523,1046,.33,'sine']
}

export class CombatAudio extends AudioTimer {
  cue(key,stage=1) {
    const ac=this.context
    if (!ac || ac.state!=='running') return
    const cue=CUES[key], pitch=stage===3 ? .72 : stage===2 ? 1.13 : 1
    const now=ac.currentTime,end=now+cue[2]
    const osc=ac.createOscillator(),env=ac.createGain()
    osc.type=cue[3]
    osc.frequency.setValueAtTime(cue[0]*pitch,now)
    osc.frequency.exponentialRampToValueAtTime(cue[1]*pitch,end)
    env.gain.setValueAtTime(.0001,now)
    env.gain.linearRampToValueAtTime(cue[3]==='triangle' ? .19 : .062,now+.008)
    env.gain.exponentialRampToValueAtTime(.0001,end)
    osc.connect(env)
    env.connect(ac.destination)
    osc.start(now)
    osc.stop(end+.01)
  }
}
