ROOMS.push(room('Shibuya • 07h31',590,[[0,590]],[],[],[]),room('Meiryo • 2-B',515,[[0,515]],[],[],[]))
ROOMS.push(room('Casa de Shin • 06h24',480,[[0,480]],[],[],[]),
 room('Dōgenzaka • 07h12',682,[[0,682]],[],[],[]))
const morning=[
 ['phone',130,'Atenda o celular ao lado da cama.','Atender'],
 ['altar',221,'Acenda o incenso no altar dos seus tios.','Incenso'],
 ['uniform',288,'Vista o uniforme no armário.','Vestir'],
 ['leave',449,'Saia pela porta à direita.','Sair']
]
const scenes={
 start:[
 ['Shin Hakkai','Outra vez aquele sonho. Eu estendia os braços pra alguém e… tudo pegava fogo.'],
 ['Shin Hakkai','Meu celular. Que horas são?']],
 phone:[
 ['Haru','Terceira chamada, Shin. Você tá vivo?'],
 ['Shin Hakkai','Tô. Só dormi mal.'],
 ['Haru','Te espero no portão. E leva o cachecol. Tá frio lá fora.']],
 altar:[
 ['Shin Hakkai','Bom dia, tia. Bom dia, tio.'],
 ['Shin Hakkai','Ainda acendo dois incensos. É o jeito que eu tenho de contar pra eles que tô bem.']],
 uniform:[['Shin Hakkai','A gravata ficou torta de novo. A Haru vai perceber.']],
 city:[
 ['Shin Hakkai','O café da galeria já abriu. Pela janela dá pra ver a nossa mesa, a do canto.'],
 ['Shin Hakkai','Estranho. A rua inteira tá em silêncio. Até os pássaros sumiram.']],
 gate:[
 ['Haru','Sua gravata tá torta. Vem cá.'],
 ['Shin Hakkai','Foi aquele sonho de novo. Alguém me chamava do outro lado de uma fenda.'],
 ['Haru','Depois da aula, você me conta. No café da galeria.'],
 ['Kuro','Nós três, hein? Ninguém foge!']],
 alley:[
 ['Lúcios','Duas quadras. Dá pra sentir a energia daqui.'],
 ['Jinichi','O rastreador confirmou. O Núcleo Exponencial está num aluno do Meiryo.'],
 ['Lúcios','Então vamos achar o garoto antes das outras Nações.']],
 class:[
 ['Mori','Página quarenta e dois. Kuro, acorda.'],
 ['Kuro','Tô acordado! Meu celular perdeu o sinal. O de vocês também?'],
 ['Haru','Shin… sua mão tá tremendo.'],
 ['Shin Hakkai','O giz caiu. Por um instante, tudo ficou quieto. Até o relógio parou.']],
 crash:[
 ['Kuro','Olha o céu!'],
 ['Lúcios','Tarde demais. Aetheria mandou um executor.'],
 ['Shin Hakkai','Escamas de ouro. Olhos verdes. A queda partiu o prédio ao meio.'],
 ['Kuro','Eu tiro a turma daqui! Vai pelo terraço, Shin. A Haru ficou do outro lado!']],
 yard:[
 ['Haru','Shin! A viga prendeu a minha perna.'],
 ['Lúcios','Minha barreira está cedendo. Quando ele baixar a cabeça, ataque!'],
 ['Jinichi','Seu Núcleo Exponencial vai cobrar um preço.'],
 ['Shin Hakkai','Então que cobre de mim. Eu não vou deixar ela morrer.']],
 cost:[
 ['Shin Hakkai','Ele se foi. Haru… por que não consigo abrir as mãos?'],
 ['Lúcios','Olha seus braços. É o preço do Voto de Sacrifício. O Núcleo aceitou.'],
 ['Jinichi','O exército está fechando o bairro. Se ficarmos, vão levar a garota também.']],
 goodbye:[
 ['Haru','Aquela luz… o que você é? Não chega perto!'],
 ['Shin Hakkai','Eu só queria que você continuasse viva.'],
 ['Lúcios','Se vier comigo, ela vai achar que foi um pesadelo.'],
 ['Shin Hakkai','Desculpa, Haru. Eu te amo. Sempre amei.'],
 ['Haru','Shin… não vai.']],
 finish:[
 ['Haru','Depois da aula. No café da galeria.'],
 ['Kuro','Nós três. Ninguém foge.'],
 ['Shin Hakkai','…Depois da aula.'],
 ['Shibuya','A fenda se fechou. Naquela manhã, Shin Hakkai deixou de existir em Shibuya.']]
}
class Chapter extends Game{
 constructor(mode='story'){
  super();this.people=new Set();this.done=new Set();this.practice=mode!=='story'
  if(mode==='story'){this.enter(6);this.talk('start')}
  if(mode==='boss'){this.gain(134);this.enter(3)}
  if(mode==='roof')this.enter(0)
 }
 talk(name,cb){
  this.state='TEXT';this.input.clear();this.dialog=name;this.page=0;this.next=cb
  if(name==='crash')this.send('roar')
 }
 advance(){
  if(this.state!=='TEXT')return
  this.send('text')
  if(++this.page===scenes[this.dialog].length){
   this.state='PLAY';this.dialog=null;this.input.clear()
   let fn=this.next;this.next=null;if(fn)fn()
  }
 }
 npcs(){
  if(this.id===4)return [['Kuro',173,233],['Haru',432,233]]
  if(this.id===5)return [['Haru',211,233],['Kuro',114,233],['Mori',438,233]]
  if(this.dialog==='yard')return [['Haru',114,233],['Lúcios',168,233],['Jinichi',219,233]]
  if(this.after)return [['Haru',89,233],['Lúcios',356,233],['Jinichi',398,233]]
  if(this.id<3&&!this.people.has(this.id)){
   const x=[964,635,900][this.id],y=[119,107,117][this.id]
   return [[['Aya','Ren','Yui'][this.id],x,y]]
  }
  return []
 }
 target(){
  return this.id===6?morning.find(([key])=>!this.done.has(key)):null
 }
 tick(){
  if(this.state!=='PLAY')return
  let p=this.hero
  if(this.id>3||this.after){
   let i=this.input.snapshot()
   this.time++;this.roomTime++;if(p.flash)p.flash--
   Physics.move(this,i)
   p.x=limit(p.x,22,this.map.width-22)
   this.cam=limit(p.x-203,0,this.map.width-WIDTH)
   if(this.id===6){
    const [key,x]=this.target()
    if(i.attack&&p.ground&&Math.abs(x-p.x)<=33){
     if(key==='leave'){this.enter(7);return}
     this.done.add(key);this.send('pickup');this.talk(key)
    }
   }else if(this.id===7){
    if(p.x>506&&!this.done.has('city')){this.done.add('city');this.talk('city')}
    else if(p.x>=658)this.enter(4)
   }else if(this.id===4){
    if(p.x>142&&!this.done.has('bread')){this.done.add('bread');this.send('pickup');this.gain(10)}
    if(p.x>=378&&!this.done.has('haru')){this.done.add('haru');this.talk('gate')}
    if(p.x>=526)this.talk('alley',()=>this.enter(5))
   }else if(this.id===5){
    if(p.x>=338)this.talk('class',()=>this.talk('crash',()=>this.enter(0)))
   }else if(this.after){
    if(p.x<126&&!this.done.has('bye')){this.done.add('bye');this.talk('goodbye')}
    if(this.done.has('bye')&&p.x>390)this.talk('finish',()=>{this.state='WON';this.send('victory')})
   }
   return
  }
  const old=this.id
  super.tick()
  if(this.state!=='PLAY')return
  if(this.id===3&&old!==3&&!this.practice)this.talk('yard')
  if(this.id<3){
   for(let [who,x,y] of this.npcs())if(Math.abs(p.x-x)<22&&Math.abs(p.y-y)<23){
    this.people.add(this.id);this.send('pickup');this.gain(32);this.notify(who+' a salvo   •   Kuro abriu a saída   •   +32 XP')
   }
  }
 }
 end(reason){
  if(reason!=='victory'||this.practice){super.end(reason);return}
  this.send('shatter',this.boss);this.boss=null;this.awake=false;this.after=true
  this.shots.clear();this.hero.attack=null;this.hero.tv=0;this.hitstop=0
  Physics.place(this.hero,241,FLOOR,this.map.tiles[0]);this.hero.face=-1
  this.talk('cost')
 }
 hint(){
  if(this.id===6){
   let [,x,msg,verb]=this.target()
   return Math.abs(this.hero.x-x)<=33?verb+'  •  Toque em '+verb+' ou pressione J.':msg
  }
  if(this.id===7)return 'Atravesse a galeria de Shibuya até o colégio, à direita.'
  if(this.id===4)return this.done.has('haru')?'Entre no Meiryo pela direita.':this.done.has('bread')?'Kuro dividiu o pão de melão. Encontre Haru no portão.':'Siga à direita até o colégio Meiryo.'
  if(this.id===5)return 'O sino tocou. Vá até o quadro.'
  if(this.after)return this.done.has('bye')?'Atravesse a fenda à direita.':'Vá até Haru, à esquerda.'
  return super.hint()
 }
}
