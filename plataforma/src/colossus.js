// Hook for alternate sheets. Each source image faces left, wrist to the right.
function mountRig(A,img){
 const cells={HEAD:[0,0,200,160],JAW:[200,0,150,58],ARM:[0,160,200,100],CLAW:[200,160,125,112]}
 for(const [id,[x,y,w,h]] of Object.entries(cells)){
  const cv=sheet(w,h)
  cv.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h)
  A.frames[id]=[cv]
 }
}
function drawPart(c,A,q,shadow=false){
 const id=q.id.split('_')[0],head=id==='HEAD',jaw=id==='JAW'
 const w=Math.abs(q.scaleX),h=q.scaleY
 c.save()
 c.translate(Math.round(q.pivotX),Math.round(q.pivotY))
 c.rotate(q.angle);c.scale(Math.sign(q.scaleX),1)
 const x=-w/2,y=head?-h*.76:-h/2
 let img=A.frame(id)
 if(shadow||q.flashFrames)img=A.mask(img,shadow?'#100b1b':'white')
 if(q.state==='BROKEN'&&!q.flashFrames){
  img=A.mask(img,'#452335')
  c.globalAlpha*=.84
 }
 c.drawImage(img,x,y,w,h)
 if(q.state==='TELEGRAPH'&&!head&&!jaw&&!shadow){
  c.globalAlpha*=.28;c.drawImage(A.mask(img,'#ff7f3e'),x,y,w,h)
 }
 if(head&&shadow){
  tint(c,'#89ff6b77',-w*.22,-h*.24,21,4)
  pixelLine(c,-w*.19,-h*.20,-w*.12,-h*.25,'#caff7a',2)
 }
 c.restore()
}
function renderRig(c,A,b){
 const entry=b.state==='entry',u=entry?(85-b.timer)/85:1
 if(entry){
  const shadow=c.createLinearGradient(55,0,460,0)
  shadow.addColorStop(0,'#0f0c2200');shadow.addColorStop(1,'#0d081b')
  c.globalAlpha=Math.sin(u*Math.PI)*.8;tint(c,shadow,0,0,480,233)
  c.globalAlpha=1
  if(u<.19)return
 }
 for(const idx of [2,4,1,0,3,5]){
  const q=b.parts[idx]
  if(entry&&u<.88)drawPart(c,A,q,true)
  c.save()
  if(entry)c.globalAlpha=limit((u-.59)/.29,0,1)
  drawPart(c,A,q)
  c.restore()
  if(!entry&&q.hp&&q.hp<q.maxHp&&idx){
   const x=q.pivotX-13,y=Math.max(36,q.pivotY-36)
   tint(c,'#190e23',x,y,27,4);tint(c,'#ffad56',x+1,y+1,25*q.hp/q.maxHp,2)
  }
 }
}
function battleCamera(view,g){
 const b=g.boss,c=view.c
 if(!b||g.dialog){view.zoom=1;return}
 const goal=b.state==='entry'?1+.09*b.timer/85:b.state==='open'?1.055:1
 view.zoom=(view.zoom||1)+(goal-(view.zoom||1))*.11
 const z=view.zoom
 const pan=limit((g.hero.x*2+b.x)/3,0,480)
 c.translate(-Math.round(pan*(z-1)),-Math.round(218*(z-1)))
 c.scale(z,z)
}
