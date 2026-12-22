/** @type {import('./contracts').TensionDrainConfig} */
const tension={baseDrainPerSec:4.5,idlePenaltyMultiplier:1.8,hitRefundFlat:1.5,minFloorOutsideCombat:15}
const drainRate=g=>g.awake&&g.boss?tension.baseDrainPerSec*(g.dry>132?tension.idlePenaltyMultiplier:1):0
/** @returns {import('./contracts').FrameData} */
function timing(w,a,f,r,stop,shake,x,y,dash,jump){
 return {windupMs:w*STEP,activeMs:a*STEP,followThroughMs:f*STEP,recoveryMs:r*STEP,
  hitstopFrames:stop,shakeMag:shake,knockbackX:x,knockbackY:y,cancelDashAtRatio:dash,cancelJumpAtRatio:jump}
}
const frameData=[
 timing(2,4,2,6,3,1,1.45,-.8,9/14,3/14),
 timing(3,6,3,5,4,2,2.1,-3.6,12/17,4/17),
 timing(6,7,6,6,6,7,5.6,-2.2,20/25,1)
]
const swings=frameData.map((d,i)=>{
 const last=Math.round((d.windupMs+d.activeMs)/STEP),follow=last+Math.round(d.followThroughMs/STEP)
 return {...d,wind:1+Math.round(d.windupMs/STEP),last,follow,end:follow+Math.round(d.recoveryMs/STEP),
  reach:[42,47,59][i],power:[1,1.27,2.28][i],step:[2,1,5][i]}
})
/** @returns {import('./contracts').CombatPhase} */
function phase(p){
 const a=p.attack
 if(p.stun)return 'STAGGER'
 if(!a)return 'IDLE'
 if(a.t<a.wind)return 'WINDUP'
 if(a.t<=a.last)return 'ACTIVE'
 return a.t<=a.follow?'FOLLOW_THROUGH':'RECOVERY'
}
