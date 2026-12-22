function room(name,width,ground,ledges,spawns,items){
 const tiles=[]
 for(let [x,w] of ground)tiles.push({x,y:FLOOR,w,one:false})
 for(let [x,y,w] of ledges)tiles.push({x,y,w,one:true})
 return {name,width,tiles,spawns,items}
}
// O terceiro campo de um inimigo é a plataforma de patrulha.
const ROOMS=[
 room('Terraço do Meiryo',1090,[[0,390],[452,276],[793,297]],
  [[106,181,113],[247,132,111],[363,180,112],[508,121,104],[645,166,116],[806,177,121],[948,119,96]],
  [['claw',279,0],['wing',308,4],['claw',565,1],['archer',693,7],['claw',938,2]],
  [[293,112,'shard'],[551,101,'food'],[992,99,'shard']]),
 room('Sala 2-B em ruínas',980,[[0,278],[351,277],[707,273]],
  [[92,170,92],[206,110,116],[283,175,92],[440,161,96],[562,107,110],[648,175,93],[783,157,118]],
  [['claw',203,0],['archer',254,4],['wing',445,6],['claw',563,1],['wing',685,8],['archer',846,9],['claw',885,2]],
  [[151,150,'food'],[616,87,'shard'],[824,137,'food']]),
 room('Passarela em chamas',1120,[[0,243],[339,176],[603,213],[907,213]],
  [[139,179,126],[284,133,106],[422,167,117],[541,114,104],[687,158,119],[823,117,109],[960,173,96]],
  [['claw',166,0],['archer',330,5],['claw',427,1],['wing',501,6],['archer',597,7],['claw',706,2],['wing',880,9],['claw',1022,3]],
  [[319,113,'food'],[593,94,'shard'],[873,97,'food']]),
 room('Pátio destruído',480,[[0,480]],[[56,166,87],[336,166,87]],[],[])
]
class Pool {
 constructor(n){this.slots=Array.from({length:n},()=>({live:false}));this.missed=0}
 take(obj){
  let item=this.slots.find(o=>!o.live)
  if(!item){this.missed++;return null}
  Object.assign(item,obj,{live:true});return item
 }
 clear(){for(let o of this.slots)o.live=false}
 count(){let n=0;for(let o of this.slots)if(o.live)n++;return n}
}
