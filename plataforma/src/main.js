const $=id=>document.getElementById(id)
function text(id,str){let el=$(id);if(el.textContent!==str)el.textContent=str}
const sound=new Soundtrack(),clock=new Clock(),images={},storeKey='chumon.school.chapter1'
let game,paint,panel='init',save=null,frames=0,seconds=0,fps=0,time=0
function checkpoint(){
 if(game.practice||game.after)return
 const {level,xp,next,damage,maxTV,maxHP}=game.hero
 save={id:game.id,stats:{level,xp,next,damage,maxTV,maxHP},people:[...game.people],taken:[...game.taken],kills:game.kills}
 try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}
}
function flush(){
 sound.set(game.music())
 for(let e of game.events){
  if(e.type==='room')checkpoint()
  paint.event(e);sound.event(e)
 }
 game.events.length=0
}
function hud(){
 let p=game.hero,b=game.boss
 $('reset').disabled=!!game.after||game.state==='TEXT'
 let talk=game.state==='TEXT'
 const target=game.target()
 const verb=target&&Math.abs(game.hero.x-target[1])<=33?target[3]:null
 const act=document.querySelector('[data-k=attack]')
 if(act.textContent!==(talk?'Seguir':verb||'Ataque'))act.textContent=talk?'Seguir':verb||'Ataque'
 $('next').hidden=!talk
 $('info').hidden=!talk
 $('pad').hidden=talk||!!panel
 let [name,body]=talk?scenes[game.dialog][game.page]:['','']
 text('name',name);text('message',body)
 $('info').classList.toggle('speech',talk)
 const index=talk?['Shin Hakkai','Haru','Kuro','Mori','Lúcios','Jinichi'].indexOf(name):game.awake?6:b?7:-1
 const port=$('portrait')
 port.hidden=index<0
 if(index>=0&&port.last!==index){
  let ctx=port.getContext('2d');ctx.imageSmoothingEnabled=false
  ctx.drawImage(images.faces,index%4*96,(index>>2)*96,96,96,0,0,96,96)
  port.last=index
 }
 if(paint.debug){
  const count=game.cover.filter(r=>r.hp).length+(b?b.parts.filter(q=>q.hp).length:0)+game.mobs.count()+game.shots.count()+game.npcs().length+Number(!!b)+1
  text('debugger',fps+' FPS'+'  ·  '+count+' entidades  ·  '+anim(p)+'  ·  '+(b?b.state+' '+b.move:'—')+'  ·  '+game.state+'  ·  stop '+game.hitstop+'  ·  '+['Exploração','Tensão','Ruína'][sound.state]+' · TV −'+drainRate(game).toFixed(1)+'/s · pool misses '+[game.mobs,game.shots,paint.stage.dust,paint.bits,paint.texts,paint.ghosts].reduce((n,p)=>n+p.missed,0))
 }
}
function clear(){
 game.input.clear()
 for(let el of document.querySelectorAll('.pressed'))el.classList.remove('pressed')
}
function menu(id,label,title,sub,detail,choices){
 $('pad').hidden=true;$('info').hidden=true
 panel=id;clear();sound.paused=id==='pause';sound.volume()
 $('menu').hidden=false;$('menu').className=id==='title'?'front':''
 text('tag',label);text('title',title);text('subtitle',sub)
 text('detail',detail);$('detail').hidden=!detail
 $('choices').replaceChildren()
 for(let [s,fn] of choices){
  let el=document.createElement('button');el.textContent=s
  el.onclick=()=>{sound.unlock();if(panel==='title')wide();fn()};$('choices').append(el)
 }
 $('pause').disabled=id!=='pause';$('reset').disabled=['title','train','won'].includes(id)
 text('pause',id==='pause'?'Voltar':'Pausa')
}
function title(){
 const c=paint.c
 c.drawImage(images.gym,0,0)
 const cover={x:378,state:'watch',timer:0,max:DRAGON_HP,hp:DRAGON_HP}
 buildRig(cover);for(const i of [4,1,0,5])drawPart(c,paint.atlas,cover.parts[i])
 sprite(c,paint.atlas.actor('Idle0',0,85),273,240)
 sound.set(0)
 let buttons=[['Iniciar capítulo',()=>start('story')],['Treino de combate',training]]
 if(save)buttons.unshift(['Continuar',()=>start('story',save)])
 menu('title','Capítulo 1   •   Shibuya','O Despertar','DO MENSAGEIRO DO FIM','',buttons)
}
function training(){
 menu('train','Sem alterar a campanha','Treino','CAPÍTULO 1','O Voto de Sacrifício é ativado com 25% de HP de Shin ou 50% do dragão.',[
 ['Escola em ruínas',()=>start('roof')],['Ginásio do Dragão',()=>start('boss')],['Voltar',title]])
}
function start(mode,slot=null){
 game=new Chapter(mode)
 if(slot){
  game.events.length=0;Object.assign(game.hero,slot.stats)
  game.taken=new Set(slot.taken);game.people=new Set(slot.people);game.kills=slot.kills
  game.enter(slot.id,false,true)
  if(slot.id===3)game.talk('yard')
  if(slot.id===6)game.talk('start')
 }
 resume();flush();paint.update(game);paint.draw(game);hud()
}
function resume(){
 clear();panel='';time=performance.now();clock.sum=0;sound.paused=false;sound.volume()
 $('menu').hidden=true;$('pause').disabled=false;$('reset').disabled=game.after===true;text('pause','Pausa')
}
function pause(){
 if(panel==='pause'){resume();return}
 if(panel)return
 menu('pause',game.map.name,'Pausa','SHIN HAKKAI','A/D move, Espaço pula, J ataca e K esquiva. Use três ataques para finalizar o combo. A esquiva protege por 200 ms. '+(game.practice?'Treino sem salvamento.':'O progresso é salvo na entrada de cada sala.'),[
 ['Retomar',resume],['Efeitos · '+['Baixo','Médio','Alto'][paint.quality],()=>{paint.quality=(paint.quality+1)%3;resume()}],[sound.on?'Desligar som':'Ligar som',()=>{$('sound').click();resume()}],...(!game.after&&game.state!=='TEXT'?[['Reiniciar sala',restart]]:[]),['Menu inicial',title]])
}
function restart(){
 if(panel==='title'||panel==='train'||game.after||game.state==='TEXT')return
 if(panel==='won')return
 game.restart();resume();flush();paint.update(game);paint.draw(game);hud()
}
function done(){
 if(game.state==='WON'){
  if(!game.practice){save=null;try{localStorage.removeItem(storeKey)}catch{}}
  menu('won',game.practice?'Treino concluído':'Fim do Capítulo 1',game.practice?'Vitória':'Depois da aula','EXECUTOR DERROTADO','Resgates '+game.people.size+'/3   •   Nível '+game.hero.level+'   •   Criaturas vencidas '+game.kills,[['Menu inicial',title],['Treino de combate',training]])
 }else menu('dead','Game Over','Shin caiu',game.reason,game.reason.startsWith('Tensão')?'O Núcleo Exponencial se apagou. Acerte o dragão nas aberturas para recuperar Tensão Vital.':'Os ataques são marcados antes do impacto. Pule a onda de choque e saia da área da baforada.',[['Tentar novamente',restart],['Menu inicial',title]])
}
function loop(now){
 let delta=now-time;time=now;seconds+=delta;frames++
 if(seconds>=510){fps=Math.round(frames*1000/seconds);frames=seconds=0}
 if(!panel){
  clock.advance(delta,()=>{
   if(game.state==='PLAY')game.tick()
   flush();paint.update(game)
  })
  paint.draw(game);hud()
  if(['WON','DEAD'].includes(game.state))done()
 }
}
// Some embedded browsers throttle animation callbacks even while visible.
// One clock advances the simulation, so the fallback never doubles the speed.
function scheduler(){
 let lastRAF=performance.now()
 const render=()=>{
  const now=performance.now()
  if(now-time>4)loop(now)
  lastRAF=now
  requestAnimationFrame(render)
 }
 requestAnimationFrame(render)
 setInterval(()=>{
  let now=performance.now()
  if(!panel&&!document.hidden&&now-lastRAF>45&&now-time>12)loop(now)
 },16)
}
const binds={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ArrowDown:'down',KeyS:'down',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyZ:'jump',KeyJ:'attack',KeyX:'attack',KeyK:'dash',KeyC:'dash',ShiftLeft:'dash',ShiftRight:'dash'}
function press(key){
 sound.unlock()
 if(panel){if(key==='attack'||key==='jump')$('choices').firstElementChild?.click();return}
 if(game.state==='TEXT'){if(['attack','jump'].includes(key))game.advance();return}
 game.input.press(key)
}
async function wide(){
 try{
  if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
  await screen.orientation?.lock?.('landscape')
 }catch{}
}
function controls(){
 $('wide').onclick=()=>document.fullscreenElement?document.exitFullscreen():wide()
 $('pause').onclick=pause;$('reset').onclick=restart
 $('next').onclick=()=>{if(game.state==='TEXT')game.advance()}
 $('sound').onclick=()=>{sound.on=!sound.on;sound.unlock();sound.volume();text('sound',sound.on?'Som ligado':'Sem som')}
 $('debug').onclick=()=>{$('debugger').hidden=!(paint.debug=!paint.debug);hud()}
 addEventListener('keydown',e=>{
  let key=binds[e.code]
  if(!key&&!['KeyR','Escape','F3','Enter'].includes(e.code))return
  if(e.code==='Enter'&&panel&&document.activeElement?.parentElement===$('choices'))return
  e.preventDefault();if(e.repeat)return
  if(e.code==='F3')$('debug').click()
  else if(e.code==='Escape')pause()
  else if(e.code==='KeyR')restart()
  else press(key||'attack')
 })
 addEventListener('keyup',e=>game.input.release(binds[e.code]))
 addEventListener('blur',()=>{clear();if(!panel)pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!panel)pause()})
 document.addEventListener('contextmenu',e=>e.preventDefault())
 for(let el of [...document.querySelectorAll('[data-k]'),$('play')]){
  let key=el.dataset.k||'attack'
  el.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault();el.setPointerCapture(e.pointerId)
   if(el.dataset.k)el.classList.add('pressed')
   press(key)
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{
   if(game.input.held.has(key))game.input.release(key)
   el.classList.remove('pressed')
  }
 }
}
async function init(){
 await Promise.all(Object.entries(ART).map(([k,url])=>new Promise((ok,bad)=>{
  const im=images[k]=new Image();im.onload=ok;im.onerror=()=>bad(Error(k));im.src=url
 })))
 paint=new Painter($('play'),images);game=new Chapter()

 try{save=JSON.parse(localStorage.getItem(storeKey))}catch{}
 controls();title();scheduler()
}
init().catch(e=>text('detail','Não foi possível carregar '+e.message))
