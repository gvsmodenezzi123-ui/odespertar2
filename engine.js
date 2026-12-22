const layer=$('layer'),hud=$('hud'),pad=$('pad'),key='chumon:reborn:1',dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),combat=()=>[6,7,8,10].includes(n),fresh=()=>({n:0,found:[],saved:[],food:0,deaths:0});
let save=fresh(),memory,mode='title',scene,p,n=0,haru,boss,barrier,foes,haz,fx,shake=0,elapsed,attackTimer,wave,near,act,items=[],sel=0,keys={},axis=[0,0],audio,muted=false,toast='',until=0,qaMode=new URLSearchParams(location.search).has('qa'),beat=0,count=0,hit=0;
function reset(i){
 n=save.n=i;p={id:'Shin',hp:100,ten:100,inv:0,cd:0,dash:0,roll:0,swing:0,charge:0,pulse:0};scene=haru=boss=near=null;barrier=elapsed=wave=shake=0;attackTimer=1;foes=[];haz=[];fx=[];toast='';resume()
}
function checkpoint(){if(qaMode)return;memory=JSON.stringify(save);try{localStorage.setItem(key,memory)}catch{}}
function read(){try{return JSON.parse(memory||localStorage.getItem(key))}catch{return null}}
function music(){window.score?.play(muted?'off':mode==='title'?'title':scene?.omen||n===2?'omen':n===9?'vow':n===11?'ending':combat()?'battle':'morning')}
function sound(hz=440,d=.09){if(muted)return;try{audio??=new AudioContext;let a=audio.createOscillator(),b=audio.createGain();a.type='triangle';a.frequency.value=hz;b.gain.setValueAtTime(.12,audio.currentTime);b.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);a.connect(b).connect(audio.destination);a.start();a.stop(audio.currentTime+d)}catch{}}
function change(m){mode=m;keys={};axis=[0,0];if(p)p.charge=0;layer.innerHTML=hud.innerHTML='';pad.className=m==='play'?'active':'';$('stick').firstChild.style.transform=''}
function resume(){change('play');refresh()}
function buttons(list){items=list;sel=0;layer.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>{sound();list[i][1]()};b.classList.toggle('sel',i===0)})}
const options=list=>list.map(a=>'<button>'+a[0]+'</button>').join('');
function title(){
 change('title');scene=null;music();let old=read(),list=[['Novo jogo',()=>{save=fresh();n=0;music();say('Prólogo:Antes do tempo, havia só a Entidade. Até deuses cansam do silêncio.|Por tédio, ela rasgou a si mesma. Da ferida nasceu Chūmon.|Cinco Nações. Nenhuma sabia dividir o céu. Dragões reduziram cidades a cinzas.|Os humanos fizeram o impensável. Sobreviveram.|A Entidade partiu o mundo em camadas. Aos humanos coube a Terra. Os monstros viraram contos de ninar.',()=>enter(0))}]];
 if(typeof location.assign==='function')list.push(['Galeria',()=>location.assign('galeria.html')]);
 if(old)list.unshift(['Continuar',()=>{save=old;enter(save.n)}]);
 layer.innerHTML='<div id="title"><small>Capítulo 01 • Shibuya</small><h1>CHŪMON</h1><h2>O despertar do mensageiro do fim</h2>'+options(list)+'</div><div id="keys">↑ ↓ Escolher　 Z Confirmar　 Esc Menu</div>';buttons(list)
}
function say(s,done=resume){
 change('talk');let lines=s.split('|');act=()=>{sound(310,.05);if(!lines.length){resume();done();return}let l=lines.shift(),i=l.indexOf(':'),who=i>0&&i<25?l.slice(0,i):'';layer.innerHTML='<div id="talk"><b>'+(who||'Chūmon')+'</b>'+(who?l.slice(i+1):l)+'<i>▾</i></div>';$('talk').onclick=act};act()
}
function choose(a,b,list){change('menu');layer.innerHTML='<div class="panel"><h2>'+a+'</h2><div>'+b+'</div>'+options(list)+'</div>';buttons(list)}
function finish(){choose('Capítulo 1 concluído','A guerra começou<br>Resgates '+save.saved.length+'/3 • Registros '+save.found.length+'/10<br><br><b>Capítulo 2 • Não olhe para trás</b>',[['Voltar ao título',title]])}
function pause(){choose(chapter[n],scene.goal+'<p>WASD / Setas • Z Agir ou golpear • Segure para girar<br>X Esquiva • Shift Defesa • C Pulso • V Cura</p><small>Retorno automático no início da área</small>',[['Voltar',resume],['Usar cura × '+save.food,()=>{resume();heal()}],['Códice • '+save.found.length+'/10',()=>book(0)],[muted?'Ligar som':'Desligar som',()=>{muted=!muted;music();pause()}],['Reiniciar área',()=>enter(n,true)],['Título',title]])}
function book(i){let a=memories[i];choose((i<5?'Memórias':'Contos de ninar')+' • '+(i+1)+'/10',save.found.includes(i)?'<b>'+a[0]+'</b><p>'+a[1]+'</p>':'Registro não encontrado.',[['Próximo',()=>book((i+1)%10)],['Anterior',()=>book((i+9)%10)],['Voltar',pause]])}
function msg(s){toast=s;until=t+2;refresh()}
function heal(){if(!save.food||p.hp>=(p.scar?45:100))return msg(!save.food?'Sem itens':'Vida cheia');save.food--;p.hp=Math.min(100,p.hp+40);sound(813);checkpoint();msg('+40 de vida')}
function refresh(){
 if(mode!=='play'||!scene)return;
 let bar=(v,c)=>'<div class="bar"><div style="width:'+clamp(v,0,100)+'%;background:'+c+'"></div></div>';
 let html='<div class="goal"><small>'+chapter[n]+'</small>'+scene.goal+'</div><button id="pause">Ⅱ</button>';
 if(combat())html+='<div id="combat">Vida '+Math.ceil(p.hp)+bar(p.hp,'#fa786f')+'Tensão '+Math.ceil(p.ten)+bar(p.ten,purple)+'</div>';
 if(boss&&n!==7)html+='<div id="boss">Executor de Aetheria'+bar(boss.hp/(n===10?3.5:5),gold)+(n===8?'Barreira '+Math.ceil(barrier)+bar(barrier,mint):'')+'</div>';
 if(near)html+='<div id="near">'+(pad.offsetWidth?'Agir':'Z')+' • '+(near===haru&&n===7?'Levantar Haru':near.name)+'</div>';
 if(toast&&until>t)html+='<div id="toast">'+toast+'</div>';
 if(hud.dataset.last!==html||!hud.children.length){hud.innerHTML=html;hud.dataset.last=html;$('pause').onclick=pause}
 $('action').textContent=near||!combat()?'Agir':'Golpe';for(let id of ['guard','pulse'])$(id).style.display=combat()?'grid':'none'
}
function timing(m){change(m);beat=count=hit=0;layer.innerHTML='<div id="talk" style="text-align:center">'+(m==='bread'?'Z • Pegar no dourado':'Z • Pulsar no dourado')+'</div>';$('talk').onclick=tap}
function tap(){
 if(mode==='bread'){save.bread=1;let ok=Math.abs(beat-.9)<.22;if(ok)save.food++;checkpoint();return say(ok?'Kuro:Reflexo de goleiro!|Haru:Exibidos.':'Kuro:Regra dos cinco segundos!|Haru:Que nojo, Kuro.')}
 if(mode!=='vow'||hit)return;
 if(Math.abs(beat-.9)<.215){hit=1;count++;sound(200+count*56,.35);shake=.16;if(count===9)say('×512 • Voto aceito:A cúpula violeta segurou a garra. O mundo ficou em silêncio.',()=>enter(10))}
 else sound(73)
}
function press(k){
 if(mode==='talk'){if(k==='z')act();return}
 if(mode==='title'||mode==='menu'){
 if(k==='z'){sound();items[sel][1]();return}
 if(k==='escape'&&items[0]?.[0]==='Voltar')return resume();
 if(['w','s'].includes(k)){sel=(sel+(k==='w'?-1:1)+items.length)%items.length;layer.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('sel',i===sel))}return}
 if(mode!=='play'){if(k==='z')tap();return}
 keys[k]=true;
 if(k==='escape')pause();
 if(k==='v')heal();
 if(k==='x'&&!p.roll&&!p.scar){p.roll=.7;p.inv=.33;p.dash=.17;p.dx=dir()[0]||(!dir()[1]?(p.left?-1:1):0);p.dy=dir()[1];sound(155)}
 if(k==='z'){if(near){keys.z=false;near.act()}else if(combat()){swing();p.charge=.01}}
 if(k==='c'&&combat()&&p.ten>=30&&!p.pulse){p.ten-=30;p.pulse=.8;swing(2)}
}
function release(k){keys[k]=false;if(k==='z'&&p&&mode==='play'){if(p.charge>.43)swing(1);p.charge=0}}
const normalize=e=>({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',Enter:'z',' ':'z',e:'z'}[e.key]||e.key.toLowerCase());
window.onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(!e.repeat)press(normalize(e))};window.onkeyup=e=>release(normalize(e));
window.onblur=()=>{keys={};axis=[0,0];if(mode==='play')pause()};
$('screen').onclick=()=>{if(mode==='talk')act();else tap()};
for(let [id,k] of Object.entries({guard:'shift',action:'z',pulse:'c',dodge:'x'})){let b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)};b.onlostpointercapture=()=>release(k)}
let stick=$('stick');stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)};stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(r.width*.28,Math.hypot(x,y));axis=[x/d,y/d];stick.firstChild.style.transform='translate('+x/d*65+'%,'+y/d*65+'%)'};stick.onlostpointercapture=()=>{axis=[0,0];stick.firstChild.style.transform=''};
function dir(){let x=axis[0]+(+!!keys.d)-(+!!keys.a),y=axis[1]+(+!!keys.s)-(+!!keys.w),d=Math.max(1,Math.hypot(x,y));return [x/d,y/d]}
function spawn(x,y){foes.push({x,y,hp:36,cd:.5})}
function ring(x,y,c,r){fx.push({x,y,c,r,life:.32})}
function swing(level=0){
 if(!level&&p.cd)return;
 let r=[39,62,129][level],d=[p.pipe?20:13,42,60][level];
 p.swing=.19;p.cd=.26;sound([180,280,460][level],.19);ring(p.x,p.y-12,level===2?purple:cream,r);
 for(let a of foes)if(dist(a,p)<r){a.hp-=d;a.x+=Math.sign(a.x-p.x)*15;a.cd=.44;ring(a.x,a.y-7,gold,13);p.ten=Math.min(100,p.ten+6)}
 for(let a of scene.items)if(a.hp&&dist(a,p)<r){a.hp-=1+level;if(a.hp<=0)a.gone=true}
 for(let a of haz)if(a.ball&&!a.ref&&dist(a,p)<r){a.ref=true;sound(760);msg('Rebatida!')}
 if(boss&&n!==7&&dist(p,boss)<r+22)hurtBoss(d*(n===10?1:.5))
}
function hurtBoss(d){boss.hp=Math.max(n===10?0:350,boss.hp-d);boss.flash=.14;shake=.12;p.ten=Math.min(100,p.ten+12);if(boss.hp<=0){boss=null;haz=[];foes=[];say('A garra deixou de existir. O Executor fugiu.|O silêncio desabou sobre Shibuya. Os olhos castanhos tinham sumido.|O Núcleo Exponencial havia despertado.',()=>enter(11))}}
function damage(d){if(p.inv)return;p.hp-=p.guard?Math.ceil(d*.22):d;p.inv=.65;shake=.19;sound(85,.23);ring(p.x,p.y-14,'#ff665e',22)}
function move(a,dx,dy){
 let can=(x,y)=>!scene.items.some(o=>o.solid&&!o.gone&&Math.abs(x-o.x)<(o.k==='tree'?9:20)&&y>o.y-(o.k==='bed'?40:12)&&y<o.y+6);
 let x=clamp(a.x+dx,10,scene.w-10),y=clamp(a.y+dy,scene.top+4,scene.h-10);
 if(scene.traffic&&x>334&&x<450){
 if(y<153||y>208){if(a.x<=334||a.x>=450)x=a.x;else y=a.y}
 if(!green()&&(a.x<=334||a.x>=450))x=a.x
}
 if(can(x,a.y))a.x=x;if(can(a.x,y))a.y=y
}
function chase(a,b,s){let d=Math.max(1,dist(a,b));a.x+=(b.x-a.x)*s/d;a.y+=(b.y-a.y)*s/d}
function update(dt){
 if(mode==='bread'||mode==='vow'){let old=beat;beat+=dt;if(old<.9&&beat>=.9)sound(145,.23);if(beat>1.24){if(mode==='bread')tap();beat=hit=0}return}
 if(mode!=='play')return;
 elapsed+=dt;for(let k of ['inv','roll','dash','cd','swing','pulse'])p[k]=Math.max(0,p[k]-dt);if(keys.z)p.charge+=dt;
 let [dx,dy]=dir();p.guard=keys.shift&&combat();p.walk=!!(dx||dy);if(dx)p.left=dx<0;if(p.walk){p.back=dy<-.5;p.side=Math.abs(dx)>.5&&Math.abs(dx)>=Math.abs(dy)}
 let speed=p.scar?49:p.guard?42:105;move(p,(p.dash?p.dx*330:dx*speed)*dt,(p.dash?p.dy*330:dy*speed)*dt);
 if(scene.traffic&&p.x>338&&p.x<445&&!green()&&Math.abs(carY()-p.y)<24){p.x=321;msg('Espere o verde para atravessar');sound(135)}
 if(n===7){haru.walk=!haru.down&&dist(haru,p)>22;haru.side=haru.walk;if(haru.walk)chase(haru,p,dt*112);haru.left=p.x<haru.x}
 near=scene.items.filter(a=>a.act&&!a.gone&&dist(a,p)<33&&!(a===haru&&n===7&&!a.down)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(combat()){
 if(n===10)p.ten=Math.max(0,p.ten-dt*3.3);
 if(boss){boss.flash-=dt;if(n===10){boss.x=224+sin(elapsed*1.35)*91;boss.y=141+sin(elapsed*2)*16}}
 attackTimer-=dt;
 if(attackTimer<=0){
 wave++;attackTimer=n===6?2:n===7?1.21:n===8?1.65:1.05;
 if(n===8&&wave%2===1){spawn(290,198);spawn(326,246)}
 if(n===8||n===10&&wave%3===0)haz.push({ball:true,x:boss.x,y:boss.y,target:n===8?{x:86,y:185}:{x:p.x,y:p.y}});
 if(n!==8||wave%2===0)for(let j=0;j<(n===10?3:1);j++)haz.push({x:p.x+(j===1?56:j===2?-56:0),y:p.y,r:n===6?22:30,lane:n!==6&&wave%3===1,life:.9+j*.12})
 }
 if(n===8)barrier-=dt*3.6;
 for(let a of foes){if(a.hp<=0||Math.abs(a.x-p.x)>282&&n===6)continue;
 let aim=n===8?{x:87,y:202}:p;a.cd-=dt;
 if(dist(a,aim)>15)chase(a,aim,dt*34);
 else if(a.cd<=0){a.cd=1.1;if(n===8){barrier-=9;a.hp=0}else damage(9)}
 }
 foes=foes.filter(a=>a.hp>0);
 for(let a of haz){
 if(a.ball){let dest=a.ref?boss:a.target;if(!dest)break;chase(a,dest,dt*(a.ref?230:97));if(a.ref&&dist(a,dest)<14){a.dead=true;hurtBoss(35);if(!boss)return}
 else if(!a.ref&&(dist(p,a)<12||dist(a,dest)<5)){a.dead=true;if(dist(p,a)<14)damage(16);else if(n===8)barrier-=12}}
 else if((a.life-=dt)<=0){a.dead=true;let zone=b=>a.lane?Math.abs(b.x-a.x)<20:dist(b,a)<a.r;
 if(zone(p))damage(n===6?10:18);
 if(n===7&&zone(haru)&&!haru.down&&!(p.inv&&dist(haru,p)<24&&p.hp>0)){haru.down=true;goal('Volte e levante Haru');msg('Haru caiu!')}
 ring(a.x,a.y,'#ff743e',a.r+8);sound(100)}
 }
 haz=haz.filter(a=>!a.dead);
 if(p.hp<=0||n===10&&p.ten<=0){save.deaths++;checkpoint();return choose(p.hp<=0?'Hakkai caiu':'O fluxo apagou','O Executor não para.',[['Tentar de novo',()=>enter(n,true)],['Título',title]])}
 if(n===8&&barrier<=0)return enter(9)
 }
 refresh()
}
const green=()=>elapsed%6>2.6,carY=()=>((elapsed%6)*164)-62;
function draw(){
 shake=Math.max(0,shake-.016);
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;if(!scene){titleArt();return}
 let camX=clamp(round(p.x-W/2),0,scene.w-W),camY=clamp(round(p.y-H/2),0,Math.max(0,scene.h-H));
 g.save();g.translate(-px(camX)+round((Math.random()-.5)*shake*12),-px(camY)+round((Math.random()-.5)*shake*10));g.drawImage(scene.bg,0,0);if(n===3)petals(scene.bg.width);
 g.save();g.scale(.625,.625);
 if(scene.traffic){
 if(p.x>252&&p.x<535){box(345,135,94,12,ink);type(green()?'ATRAVESSE':'ESPERE O VERDE',392,145,green()?mint:gold,10)}
 for(let x of [330,454]){box(x,120,3,34,ink);box(x-4,111,11,18,ink);oval(x+1,green()?124:116,3,3,green()?mint:'#ff5f64')}
 g.save();g.scale(1.6,1.6);for(let i=0;i<5;i++){let x=(t*25+i*165)%820-17;if(x<312||x>466)avatar({x,y:203+i%3*14,id:['Aya','Ren','Yui'][i%3],walk:true,side:true})}g.restore()
 for(let x of [354,412]){let y=carY();box(x,y,29,49,ink);box(x+2,y+2,25,44,x===354?'#cf5156':'#d2cbbf');box(x+4,y+24,21,12,'#36445f');box(x+4,y+8,21,7,'#36445f');box(x+4,y+42,20,3,cream)}
 }
 if(scene.kind==='fire'||scene.kind==='yard'){
 for(let x=0;x<scene.w;x+=32){let y=scene.top;glow(x,y-21,54,'#ff613580');for(let j=0;j<7;j++){let h=13+20*noise(x+j)+sin(t*9+j)*8;poly(j%2?'#ff7637':'#ffd074',x+j*3,y,x+j*3+sin(t+j)*6,y-h,x+j*3+7,y)}}
 }
 if(boss)renderBoss(boss.x,boss.y,boss.flash);
 if(n===8){glow(64,190,65,'#52e7ef73');oval(49,178,52,74,mint,2)}
 for(let a of haz)if(!a.ball){if(a.lane){box(a.x-20,105,40,172,'#ff383b66');box(a.x-20,105,2,172,gold);box(a.x+20,105,2,172,gold)}
 oval(a.x,a.y,a.r,a.r,'#fa383966');oval(a.x,a.y,a.r,a.r,'#ff8666',1.4);oval(a.x,a.y,a.r*a.life,a.r*a.life,cream,1)}
 g.restore();let target;
 for(let a of [...scene.items,p].sort((a,b)=>a.y-b.y)){
 if(a.gone||a.hidden)continue;
 if(a.main&&(!target||dist(a,p)<dist(target,p)))target=a;
 if(a.id){if(a===p&&p.inv&&sin(t*41)>0)g.globalAlpha=.5;avatar(a);g.globalAlpha=1}
 else{if(a.y>p.y&&Math.abs(a.x-p.x)<34&&a.y-p.y<55)g.globalAlpha=.45;objectArt(a);g.globalAlpha=1}
 if(a.act&&!(a===haru&&n===7&&!a.down)){
 pointer(a)}
 }
 g.save();g.scale(.625,.625);
 if(n===7&&haru.down)target=haru;
 if(target&&mode==='play'&&(target.x<camX+10||target.x>camX+W-10)){let d=target.x>p.x?1:-1,x=camX+(d===1?W-16:16),y=camY+126;oval(x,y,10,10,ink);poly(gold,x+6*d,y,x-3*d,y-6,x-3*d,y+6)}
 for(let a of foes){let {x,y}=a;oval(x,y,10,4,ink);glow(x,y-12,24,'#ff581ab0');poly('#ff7638',x-9,y-2,x-11,y-20,x-6,y-15,x+sin(t*8)*6,y-29,x+6,y-15,x+11,y-20,x+9,y-2);oval(x,y-9,8,8,'#59243a');box(x-5,y-11,3,3,gold);box(x+2,y-11,3,3,gold);box(x-9,y-30,a.hp/2,2,'#ff8860')}
 for(let a of haz)if(a.ball){glow(a.x,a.y,25,a.ref?'#9b60ffbb':'#ff703ddd');oval(a.x,a.y,7,7,a.ref?purple:gold);oval(a.x,a.y,4,4,cream)}
 if(p.swing>0){let s=p.left?-1:1,a=p.swing*16-1.6;line(ink,p.x,p.y-12,p.x+s*28*cos(a),p.y-12+sin(a)*20,3);line(cream,p.x,p.y-12,p.x+s*28*cos(a),p.y-12+sin(a)*20,2)}
 if(p.charge>.43)oval(p.x,p.y-12,20,19,gold,2);
 for(let f of fx){let r=f.r*(1-f.life/.33);g.globalAlpha=f.life*3;oval(f.x,f.y,r,r,f.c,3);g.globalAlpha=1;f.life-=.016}fx=fx.filter(a=>a.life>0);
 g.restore();g.restore();g.save();g.scale(.625,.625);
 if(scene.omen){box(0,0,W,H,'#581329aa');renderBoss(192,161)}
 if(combat()||n===11||n===9)for(let i=0;i<52;i++)box(noise(i)*448+sin(i+t)*6,252-(i*83+t*22)%252,1,2,i%2?gold:'#f8a78a');
 if(mode==='bread'||mode==='vow'){box(0,0,W,H,'#0c0d24cf');let x=192,y=110;glow(x,y,91,'#9446e276');oval(x,y,35,35,gold,4);oval(x,y,Math.max(3,35+(.9-beat)*64),Math.max(3,35+(.9-beat)*64),hit?mint:cream,2);type(mode==='vow'?'×'+2**count:'PÃO',x,y+4,cream,14);type(mode==='vow'?count+' / 9':'KURO',x,31,gold,10)}
 g.restore()
}
function frame(now){let dt=Math.min(.045,(now-last)/1000);last=now;t+=dt;update(dt);draw();requestAnimationFrame(frame)}
let last=performance.now();title();
if(qaMode)window.qa={go(i){save=fresh();save.pipe=i>=7;enter(i,true)},state(){return JSON.parse(JSON.stringify({n,mode,p,goal:scene?.goal,near:near?.name,boss,save,barrier,count,beat,items:scene?.items}))}};
requestAnimationFrame(frame);
