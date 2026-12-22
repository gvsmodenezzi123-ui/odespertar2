// Os auxiliares deste arquivo só são executados pelo Node. Nada é incluído no jogo.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname)
const {Chapter,Game,Clock,Physics,FLOOR,ROOMS,tune,drainRate,phase,frameData,forceOf}=vm.runInNewContext(
 ['physics','rooms','timing','rig','combat','game','story'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+
 ';({Chapter,Game,Clock,Physics,FLOOR,ROOMS,tune,drainRate,phase,frameData,forceOf})')
let passed=0
function test(name,fn){fn();console.log('✓',name);passed++}
function frames(g,n){for(let i=0;i<n;i++)g.tick()}
function tap(g,k){g.input.press(k);g.input.release(k)}
function hold(g,k,v){if(v)g.input.press(k);else if(g.input.held.has(k))g.input.release(k)}
function read(g){let n=0;while(g.state==='TEXT'&&n++<20)g.advance();assert(n<20)}
function go(g,n){hold(g,'right',true);frames(g,n);hold(g,'right',false)}
test('60 atualizações por segundo em monitores de 30, 60, 90, 120 e 144 Hz',()=>{
 for(let hz of [30,60,90,120,144]){
  let clock=new Clock(),n=0
  for(let i=0;i<5*hz;i++)clock.advance(1000/hz,()=>n++)
  assert.equal(n,300)
 }
})
test('Pulo curto, pulo completo e queda acelerada',()=>{
 function jump(n){
  let g=new Game(),h=233,apex=0
  g.input.press('jump')
  for(let i=0;i<60;i++){
   if(i===n)g.input.release('jump')
   g.tick()
   if(h>g.hero.y){h=g.hero.y;apex=i}
   if(g.hero.ground){assert(i-apex<=apex+1);return FLOOR-h}
  }
 }
 let full=jump(40),short=jump(1)
 console.log('altura',full.toFixed(2),short.toFixed(2));assert(full>=74&&full<80);assert(short<full*.4)
})
test('Coyote, entrada antes do pouso e travessia de baixo para cima',()=>{
 let g=new Game(),p=g.hero
 g.enter(2);Physics.place(p,243,181,g.map.tiles[1]);go(g,6);g.input.press('jump');g.tick();assert(p.vy<0)
 g=new Game();g.enter(2);p=g.hero;p.x=149;g.input.press('jump')
 frames(g,30);assert.equal(p.y,181);assert(p.ground.one)
 hold(g,'jump',false);hold(g,'down',true);g.input.press('jump');g.tick()
 assert(p.y>181&&!p.ground);hold(g,'down',false);hold(g,'jump',false)
 while(p.y<213)g.tick()
 g.input.press('jump');frames(g,5);assert(p.vy<0&&p.y<233)
})
test('Dash invulnerável por exatamente 12 quadros, depois recebe o dano',()=>{
 let g=new Game(),p=g.hero;p.inv=0;tap(g,'dash')
 for(let i=0;i<12;i++){g.tick();g.hurt(25);assert.equal(p.hp,p.maxHP)}
 g.tick();g.hurt(25);assert.equal(p.hp,p.maxHP-25);assert(p.cd>0)
})
test('Lajes contínuas, entrada e retorno sem dano, sem projéteis herdados',()=>{
 for(let i=0;i<=2;i++){
  const g=new Game();g.enter(i)
  assert.equal(g.map.tiles[0].w,g.map.width)
  g.hero.hp=63;g.hero.x=g.map.width-11
  g.shots.take({x:43,y:219,w:10,h:10,dmg:99,life:55,vx:0,vy:0})
  go(g,1);assert.equal(g.id,i+1);assert.equal(g.hero.hp,63);assert(!g.shots.count())
  if(i<2){hold(g,'left',true);frames(g,12);assert.equal(g.id,i);assert.equal(g.hero.hp,63)}
 }
})
test('Rampa contínua sem perder contato nem HP',()=>{
 const g=new Game();g.mobs.clear();g.map.items.forEach(([x])=>g.taken.add('0-'+x))
 go(g,95);assert.equal(g.hero.y,213);go(g,45)
 assert(g.hero.ground);assert.equal(g.hero.y,233);assert.equal(g.hero.hp,105)
})
test('Entrada do dragão sem dano e sem vitória automática',()=>{
 const g=new Chapter('boss');g.hero.x=310;tap(g,'attack');frames(g,84)
 assert.equal(g.boss.state,'entry');assert.equal(g.boss.hp,4100);g.tick();assert.equal(g.boss.state,'watch')
})
function ready(){const g=new Chapter('boss');frames(g,85);return g}
test('Respawn sem realocação, XP persistente e atributos automáticos',()=>{
 let g=new Game(),e=g.mobs.slots[0],p=g.hero
 e.live=false;g.gain(52);assert.equal(p.level,2);assert(p.maxHP>105&&p.damage>13&&p.maxTV>90)
 Physics.place(p,805,FLOOR,ROOMS[0].tiles[0]);go(g,2);assert.equal(g.id,1)
 g.input.press('left');frames(g,14);assert.equal(g.id,0)
 assert.equal(g.mobs.slots[0],e);assert(e.live&&e.hp===e.max);assert.equal(g.mobs.count(),5);assert.equal(g.mobs.missed,0);assert.equal(p.level,2)
})
test('Combo de 3 golpes, hitstop de 3/4/6, flash de dois quadros e buffer',()=>{
 let g=ready(),b=g.boss,p=g.hero;p.x=308
 let history=[]
 for(let i=0;i<110;i++){
  if(!p.attack&&!g.hitstop)tap(g,'attack')
  g.tick()
  if(g.hitstop){
   history.push(g.hitstop);assert.equal(b.flash,2)
   if(g.hitstop===6)tap(g,'attack')
   g.tick();assert.equal(b.flash,1);g.tick();assert.equal(b.flash,0)
   while(g.hitstop)g.tick()
   if(history.length===3)break
  }
 }
 assert.deepEqual(history,[3,4,6]);g.tick();assert(g.hero.queue>0)
})
test('Voto pelo HP crítico, preserva todo o HP do chefe, não vence sozinho',()=>{
 let g=ready(),p=g.hero;p.inv=0;g.hurt(99);assert(!g.awake)
 p.inv=0;g.hurt(1);assert(g.awake);assert.equal(g.boss.hp,4100)
 frames(g,2300);assert.equal(g.state,'DEAD');assert.equal(g.boss.hp,4100);assert.equal(g.reason,'HP esgotado')
})
test('Fase 2 por dano e derrota por dreno com HP positivo',()=>{
 let g=ready(),p=g.hero
 g.boss.hp=2055;p.x=308;tap(g,'attack');frames(g,4)
 assert.equal(g.boss.hp,2050);assert(g.awake);assert.equal(p.hp,p.maxHP);assert.equal(g.state,'PLAY')
 p.tv=.4;frames(g,22);assert.equal(g.state,'DEAD');assert.equal(g.reason,'Tensão Vital esgotada');assert(p.hp>0)
 g.restart();assert(!g.awake&&g.boss.hp===4100&&p.tv===p.maxTV)
})
test('Sem atacar, o dragão não perde HP. Os três padrões foram anunciados.',()=>{
 let g=ready(),seen=new Set()
 for(let i=0;i<1111;i++){g.tick();if(g.boss.state==='warn')seen.add(g.boss.move)}
 assert.equal(seen.size,4);assert.equal(g.boss.hp,4100);assert.notEqual(g.state,'WON')
})
test('Onda alcança quem fica no chão e permite salto bem cronometrado',()=>{
 for(let jump of [true,false]){
  let g=ready();g.boss.cycle=2;g.boss.timer=1;g.tick()
  frames(g,47);if(jump)g.input.press('jump');frames(g,29)
  assert.equal(g.hero.hp,jump?133:108)
 }
})
// Teste de percurso usando apenas entradas públicas, sem alterar posição ou HP.
function clearRoof(g){
 let n=0
 while(g.id<3&&g.state==='PLAY'&&n++<6000){
  let p=g.hero
  if(g.hitstop){g.tick();continue}
  let tile=p.ground
  let nearEdge=tile&&!tile.one&&tile.x+tile.w<g.map.width&&tile.x+tile.w-p.x<8
  let obstacle=g.cover.some(r=>r.hp&&r.x>p.x&&r.x-p.x<41)
  let enemy=obstacle||g.mobs.slots.find(e=>e.live&&e.x>=p.x-3&&e.x-p.x<42&&Math.abs(e.y-p.y)<29)
  hold(g,'right',!enemy||!tile)
  if(enemy&&!p.attack)tap(g,'attack')
  if(nearEdge&&!enemy)hold(g,'jump',true)
  if(!tile&&p.vy>0)hold(g,'jump',false)
  if(!tile&&p.vy>1&&!p.cd&&!p.airDash&&g.map.tiles.every(o=>o.one||p.x<o.x||p.x>=o.x+o.w))tap(g,'dash')
  g.tick()
 }
 console.log('trecho',g.map.name,'HP',g.hero.hp,'posição',Math.round(g.hero.x),'nível',g.hero.level)
 assert.equal(g.id,3)
}
function win(g,fail="",checkBreak=false){
 let elapsed=0
 let p=g.hero,seenSecond=false,actions=0
 for(let n=0;n<9000&&g.state==='PLAY';n++){
  elapsed++
  if(fail==='stand'&&g.awake){g.input.clear();g.tick();continue}
  if(g.hitstop){g.tick();continue}
  const b=g.boss,dx=b.x-p.x
  let move=Math.abs(dx)>74?Math.sign(dx):0
  if(b.state==='warn'&&['arco','baforada'].includes(b.move)||b.state==='breath'||b.state==='cast'||g.shots.slots.some(s=>s.live&&s.kind==='burst')){
   const r=b.area
   if(p.x>r.x-12&&p.x<r.x+r.w+12)move=r.x+r.w<451?1:-1
   else move=0
  }
  let needJump=b.state==='warn'&&b.timer<9&&['rasante','onda'].includes(b.move)
  hold(g,'jump',needJump||!p.ground&&p.vy<0)
  if(!move&&!p.attack&&Math.sign(dx)!==p.face)move=Math.sign(dx)
  hold(g,'right',move===1);hold(g,'left',move===-1)
  if(!(fail&&g.awake)&&!p.attack&&!(b.state==='warn'&&b.timer<27)&&b.state!=='cast'&&Math.abs(dx)<86&&!(b.state==='warn'&&b.move==='baforada')&&b.state!=='breath'){tap(g,'attack');actions++}
  g.tick()
  if(checkBreak&&g.boss){
   const broken=g.boss.parts.find(q=>q.id.startsWith('CLAW')&&q.state==='BROKEN')
   if(broken)return broken
  }
  if(g.awake&&!seenSecond){seenSecond=true;console.log('fase 2',n/60,p.hp)}
  if(g.state!=='PLAY')console.log('tempo total',n/60,p.tv)
 }
 console.log('combate',actions,'comandos',p.hp,'HP restante',g.state,g.reason||'')
 assert(seenSecond)
 if(fail){
  assert.equal(g.state,'DEAD')
  assert.equal(g.reason,fail==='stand'?'HP esgotado':'Tensão Vital esgotada')
  if(fail==='dodge')assert(p.hp>0)
  return
 }
 assert(elapsed-85>=2700&&elapsed-85<=5400)
 assert(g.after||g.state==='WON')
}
test('Campanha do início à fenda, exclusivamente por comandos',()=>{
 let g=new Chapter()
 read(g);assert.equal(g.id,6)
 for(let x of [130,221,288,449]){
  go(g,Math.round((x-g.hero.x)/3.18));tap(g,'attack');g.tick();read(g)
 }
 assert.equal(g.id,7);go(g,155);read(g);go(g,65);assert.equal(g.id,4)
 read(g);go(g,145);read(g);go(g,80);read(g)
 assert.equal(g.id,5);go(g,120);read(g);assert.equal(g.id,0)
 clearRoof(g);read(g);win(g);assert(g.hero.tv>=15);read(g)
 g.input.press('left');frames(g,63);read(g);go(g,145);read(g)
 assert.equal(g.state,'WON')
})
test('Treino do chefe também pode ser vencido no nível 3',()=>win(new Chapter('boss')))
test('Fase 2 sem comandos mata por HP',()=>win(new Chapter('boss'),'stand'))
test('Fase 2 desviando sem bater mata por dreno',()=>win(new Chapter('boss'),'dodge'))
test('Dash só cancela a recuperação final e salto exige confirmação',()=>{
 const g=ready(),p=g.hero;p.x=308
 tap(g,'attack');frames(g,3);tap(g,'dash');frames(g,4)
 assert(!p.dash&&p.attack)
 g.input.press('jump');g.tick();assert(!p.attack&&p.vy<0)
 const miss=ready()
 tap(miss,'attack');frames(miss,3);tap(miss,'jump');miss.tick()
 assert(miss.hero.attack&&miss.hero.ground)
 frames(miss,5);tap(miss,'dash');miss.tick()
 assert(miss.hero.dash&&!miss.hero.attack)
})
test('Armadura resiste a dois golpes e quebra no finalizador',()=>{
 const g=new Game();g.enter(1);const brute=g.mobs.slots[2]
 for(const e of g.mobs.slots)if(e!==brute)e.live=false
 g.hero.x=378;brute.state='wind';brute.timer=48;brute.aim={x:500,y:0,w:1,h:1}
 for(let i=0;i<3;i++){
  tap(g,'attack')
  for(let k=0;k<40&&!g.hitstop;k++)g.tick()
  assert(g.hitstop)
  assert.equal(brute.guard,2-i)
  if(i<2){assert.equal(brute.state,'wind');while(g.hero.attack)g.tick()}
 }
 assert.equal(brute.state,'stagger');assert(brute.stun>0)
})
test('Cobertura intercepta projéteis e libera a passagem ao quebrar',()=>{
 const g=new Game();g.enter(1);g.mobs.clear()
 const r=g.cover[0];g.hero.x=r.x-12
 const shot=g.shots.take({x:r.x+34,y:208,w:9,h:8,dmg:17,vx:-4,vy:0,kind:'bolt',life:90})
 go(g,5);assert(!shot.live);assert(g.hero.x<r.x)
 for(let i=0;i<100;i++){if(!g.hero.attack)tap(g,'attack');g.tick()}
 assert(!r.hp);go(g,23);assert(g.hero.x>r.x+r.w)
})
test('Máquina de fases e dados de quadro do ataque',()=>{
 const g=new Game(),p=g.hero
 assert.deepEqual(Array.from(frameData,d=>d.hitstopFrames),[3,4,6])
 tap(g,'attack')
 const seen=new Set()
 for(let i=0;i<15;i++){g.tick();seen.add(phase(p))}
 assert.deepEqual([...seen],['WINDUP','ACTIVE','FOLLOW_THROUGH','RECOVERY','IDLE'])
 p.inv=0;g.hurt(10);assert.equal(phase(p),'STAGGER')
})
test('Quebra de garra com comandos de combate e perda de força',()=>{
 const g=new Chapter('boss'),part=win(g,'',true)
 assert(part&&part.hp===0)
 assert(g.boss.hp>0&&g.state==='PLAY')
 g.boss.side=part.id.slice(-1);assert(forceOf(g.boss)<1)
})
test('Penalidade após 132 quadros sem acertar e piso fora da batalha',()=>{
 const g=ready()
 assert.equal(drainRate(g),0)
 g.boss.hp=g.boss.max/2;g.awaken()
 frames(g,132);assert.equal(drainRate(g),4.5)
 g.tick();assert.equal(drainRate(g),8.1)
 const hp=g.hero.hp;g.hero.inv=0;g.hurt(10);assert.equal(g.hero.hp,hp-10)
 assert.equal(g.awake,true)
})
console.log(passed,'testes aprovados')
