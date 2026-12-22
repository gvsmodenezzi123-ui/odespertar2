/** @returns {import('./contracts').BossLimbRig} */
function limb(id,hp,armor){
 return {id,pivotX:0,pivotY:0,angle:0,scaleX:1,scaleY:1,hp,maxHp:hp,armor,flashFrames:0,state:'IDLE'}
}
function buildRig(b){
 b.parts=[limb('HEAD',b.max,0),limb('JAW',540,.07)]
 for(const side of ['L','R'])b.parts.push(limb('ARM_'+side,430,.18),limb('CLAW_'+side,320,.1))
 b.clock=0;b.side='R';poseRig(b)
}
function poseRig(b){
 const [head,jaw]=b.parts,entry=b.state==='entry',rest=b.state==='open',warn=b.state==='warn'
 const facing=b.state==='rush'?-b.face:(b.x>240?1:-1),breath=b.state==='breath',slam=b.move==='arco'
 const bob=3*Math.sin(b.clock*.068),s=entry?limit((85-b.timer)/85,0,1):1
 const y=rest?181:breath?143:166+bob
 function place(part,x,y,w,h,angle,flip,active){
  part.pivotX=x;part.pivotY=y;part.angle=angle
  part.scaleX=w*flip;part.scaleY=h
  part.state=!part.hp?'BROKEN':warn&&active?'TELEGRAPH':rest?'RECOVER':active&&!entry&&b.state!=='watch'?'STRIKE':'IDLE'
 }
 const size=.42+.58*s
 place(head,b.x,y-(1-s)*21,195*size,139*size,rest?-.055*facing:Math.sin(b.clock*.057)*.035,facing,true)
 place(jaw,b.x-17*facing,y+16-(1-s)*21,136*size,40*size,(breath||warn&&b.move==='baforada'?-.31:-.065)*facing,facing,true)
 head.box=rect(b.x-68,y-98,136,rest?135:119)
 jaw.box=rect(jaw.pivotX-56,y-4,112,53)
 for(const i of [2,4]){
  const arm=b.parts[i],claw=b.parts[i+1],right=i===4,dir=right?1:-1,anchor=right?512:-32
  const active=b.side===(right?'R':'L')
  let x=right?426:54,cy=rest?204:182+bob*dir
  if(active&&warn){const v=limit((b.start-b.timer)/18,0,1);cy+=v*((slam?73:150)-cy);if(slam)x+=v*(b.area.x+b.area.w/2-x)}
  if(active&&b.state==='cast'){
   x=b.area.x+b.area.w/2
   cy=76+126*Math.min(1,(b.arc.flight-b.timer)/b.arc.flight)**3
  }
  if(active&&b.state==='rush'){x=b.x;cy=206}
  if(active&&b.state==='crush'){x=b.area.x+b.area.w/2;cy=208}
  if(active&&b.state==='open'&&slam&&b.smash){x=b.smash;cy=201}
  if(!claw.hp)cy-=24
  if(!arm.hp&&!active){x=right?460:20;cy=126}
  x=anchor+(x-anchor)*s
  const wrist=x+19*dir,ay=90,dx=anchor-wrist,dy=ay-cy
  place(arm,(anchor+wrist)/2,(ay+cy)/2,Math.hypot(dx,dy)+38,65,Math.atan2(dy*dir,dx*dir),dir,active)
  place(claw,x,cy,93,76,dir*(warn&&active?.24:-.07),dir,active)
  arm.box=rect(arm.pivotX-Math.max(23,Math.abs(dx)*.35),arm.pivotY-26,Math.max(46,Math.abs(dx)*.7),52)
  claw.box=rect(x-39,cy-30,78,62)
 }
}
function targetPart(b,box){
 const valid=b.parts.filter(q=>q.hp&&overlap(box,q.box))
 return valid.find(q=>q.id.startsWith('CLAW'))||valid.find(q=>q.id.startsWith('ARM'))||valid.find(q=>q.id==='JAW')||valid[0]
}
function damagePart(g,part,n){
 const b=g.boss
 part.flashFrames=2
 part.hp=part.id==='HEAD'?b.hp:Math.max(0,part.hp-n)
 b.parts[0].hp=b.hp
 if(!part.hp){
  part.state='BROKEN'
  g.send('break',{x:part.pivotX,y:part.pivotY})
 }
}
function forceOf(b){
 const arm=b.parts[b.side==='L'?2:4],hand=b.parts[b.side==='L'?3:5]
 return (arm.hp?1:.62)*(hand.hp?1:.72)
}
