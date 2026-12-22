// Relógio próprio. Osciladores seguem o AudioContext, inclusive durante o hitstop.
class Soundtrack {
 constructor(){this.on=true;this.paused=false;this.state=0;this.samples={}}
 unlock(){
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC||!this.on)return
  if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume();return}
  const ac=this.ctx=new AC()
  const gain=(dest,v)=>{let b=ac.createGain();b.gain.value=v;b.connect(dest);return b}
  this.master=gain(ac.destination,.52)
  this.music=gain(this.master,1)
  this.stems=[0,1,2].map(k=>gain(this.music,+(k===this.state)))
  this.noise=ac.createBuffer(1,ac.sampleRate*.65,ac.sampleRate)
  let data=this.noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  this.index=0;this.next=ac.currentTime+.02;this.schedule()
  this.timer=setInterval(()=>this.schedule(),70)
  ac.resume()
 }
 volume(){if(this.ctx)this.master.gain.setTargetAtTime(this.on?(this.paused?.085:.52):0,this.ctx.currentTime,.025)}
 set(state){
  if(this.state===state)return
  this.state=state
  if(this.ctx)this.stems.forEach((s,i)=>s.gain.setTargetAtTime(+(i===state),this.ctx.currentTime,.32))
 }
 sound(freq,len,amp,shape='sine',end=freq,bus=this.master,start=this.ctx.currentTime){
  let a=this.ctx,env=a.createGain(),o
  env.connect(bus)
  env.gain.setValueAtTime(.0001,start)
  env.gain.linearRampToValueAtTime(amp,start+.006)
  env.gain.exponentialRampToValueAtTime(.0001,start+len)
  if(shape==='noise'){
   o=a.createBufferSource();o.buffer=this.noise
   let f=a.createBiquadFilter();f.type='lowpass'
   f.frequency.setValueAtTime(freq,start);f.frequency.exponentialRampToValueAtTime(end,start+len)
   o.connect(f);f.connect(env)
  }else{
   o=a.createOscillator();o.type=shape
   o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+len)
   o.connect(env)
  }
  o.start(start);o.stop(start+len+.01)
 }
 schedule(){
  let a=this.ctx
  if(a.state!=='running')return
  this.next=Math.max(this.next,a.currentTime)
  while(this.next<a.currentTime+.18){
   let n=this.index++,t=this.next,k=n%16,b=(n>>4)%8
   let root=[146.83,116.54,174.61,130.81,146.83,116.54,98,110][b]
   const m=(i,f,d,v,w='triangle',end=f)=>this.sound(f,d,v,w,end,this.stems[i],t)
   if(k%4===0){
    m(0,root,1.5,.087,'sine');m(0,root*1.5,1.7,.061,'sine')
    m(1,148,.23,.24,'sine',40);m(2,root*.25,.89,.38,'sine');m(2,108,.31,.29,'triangle',32)
   }
   let melody=[2,0,0,3,2.38,0,1.5,0,0,0,2,0,3,0,0,0][k]
   if(melody){m(0,root*melody,.95,.078);m(0,root*melody*2,.46,.018,'sine');m(1,root*melody,.31,.052)}
   if(k%2===0){m(1,root*(k===10?.75:.5),.26,.131);m(2,root*(k%6?1:1.5),.32,.047,'sawtooth')}
   if(k%8===4){m(1,3300,.21,.11,'noise',300);m(2,3800,.26,.13,'noise',260)}
   if(k%4===2||k===15){m(1,6600,.091,.052,'noise');m(2,root*3,.135,.039,'square')}
   this.next+=.13636
  }
 }
 event(e){
  if(!this.ctx||!this.on)return
  let a=this.ctx,t=a.currentTime,k=e.type
  if(['break','hit','heavy','vow','roar','hurt'].includes(k)){
   let v=this.music.gain;v.cancelScheduledValues(t);v.setValueAtTime(.31,t);v.setTargetAtTime(1,t+.06,.085)
  }
  if(this.samples[k]){let s=a.createBufferSource();s.buffer=this.samples[k];s.connect(this.master);s.start();return}
  const pitch=['hit','swing','heavy'].includes(k)?[1,1.23,.74][e.stage||0]*(.97+Math.random()*.06):1
  const n=(f,d,v,w,end=f)=>this.sound(f*pitch,d,v,w,end*pitch)
  switch(k){
   case 'phone':n(880,.18,.08,'sine',988);this.sound(1318,.25,.07,'sine',1318,this.master,t+.13);break
   case 'uniform':n(2350,.38,.15,'noise',560);break
   case 'step':{
    const wood=[1,3,5,6].includes(e.value)
    n(wood?970:1870,.071,.069,'noise',144)
    if(wood)n(192,.062,.044,'triangle',96)
    break
   }
   case 'crack':n(5400,.46,.22,'noise',233);n(80,.54,.26,'triangle',29);break
   case 'jump':n(235,.149,.111,'triangle',552);n(620,.105,.09,'noise',1990);break
   case 'land':n(145,.146,.16,'triangle',51);n(1230,.1,.113,'noise',155);break
   case 'dash':n(4810,.17,.235,'noise',125);n(300,.23,.13,'sine',51);break
   case 'break':n(6500,.39,.29,'noise',610);n(720,.21,.13,'triangle',140);break
   case 'swing':n(553,.155,.16,'noise',4100);break
   case 'text':n(780,.084,.065,'triangle',988);break
   case 'warn':n(638,.237,.118,'triangle',1050);break
   case 'alarm':n(247,.203,.115,'square',164);break
   case 'shatter':n(5200,.297,.169,'noise',340);break
   case 'hit':n(240,.125,.3,'triangle',48);n(4400,.088,.24,'noise',310);break
   case 'claw':n(2700,.21,.14,'noise',390);break
   case 'hurt':n(190,.26,.163,'sawtooth',52);break
   case 'vow':case 'roar':case 'heavy':
    n(126,.54,.48,'sine',27);n(3200,.36,.4,'noise',74)
    if(k==='vow')n(104,1.44,.13,'sawtooth',923)
    if(k==='roar')n(153,.72,.18,'sawtooth',32)
    break
   case 'pickup':case 'level':case 'death':case 'victory':
    ;(k==='death'?[392,311,220,98]:k==='pickup'?[659,988]:[392,494,587,784]).forEach((f,i)=>n(f,.46,.126,'triangle',f,this.master,t+i*.108))
  }
 }
}
