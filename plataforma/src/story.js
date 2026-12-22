ROOMS.push(room('Shibuya • 07h31',590,[[0,590]],[],[],[]),room('Meiryo • 2-B',515,[[0,515]],[],[],[]))
const scenes={
 start:[
 ['Shin Hakkai','06h24. Três chamadas da Haru. E aquela sensação de ter queimado as mãos no sonho.'],
 ['Haru','Shin? Você sumiu ontem. Tô no portão do Meiryo.'],
 ['Shin Hakkai','Pego a gravata, acendo o incenso pros meus tios e já vou.']],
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
  if(mode==='story'){this.enter(4);this.talk('start')}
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
  if(this.id===5)return [['Haru',211,233],['Kuro',114,233]]
  if(this.dialog==='yard')return [['Haru',114,233],['Lúcios',168,233],['Jinichi',219,233]]
  if(this.after)return [['Haru',89,233],['Lúcios',356,233],['Jinichi',398,233]]
  if(this.id<3&&!this.people.has(this.id)){
   const x=[964,635,900][this.id],y=[119,107,117][this.id]
   return [[['Aya','Ren','Yui'][this.id],x,y]]
  }
  return []
 }
 tick(){
  if(this.state!=='PLAY')return
  let p=this.hero
  if(this.id>3||this.after){
   let i=this.input.snapshot()
   this.time++;this.roomTime++;if(p.flash)p.flash--
   Physics.move(this,i)
   this.cam=limit(p.x-203,0,this.map.width-WIDTH)
   if(this.id===4){
    if(p.x>142&&!this.done.has('bread')){this.done.add('bread');this.send('pickup');this.gain(10)}
    if(p.x>=389&&!this.done.has('haru')){this.done.add('haru');this.talk('gate')}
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
  if(this.id===4)return this.done.has('haru')?'Entre no Meiryo pela direita.':this.done.has('bread')?'Kuro dividiu o pão de melão. Encontre Haru no portão.':'Siga à direita até o colégio Meiryo.'
  if(this.id===5)return 'O sino tocou. Vá até o quadro.'
  if(this.after)return this.done.has('bye')?'Atravesse a fenda à direita.':'Vá até Haru, à esquerda.'
  return super.hint()
 }
}
