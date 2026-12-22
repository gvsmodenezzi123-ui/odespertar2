// Todos os espaços compartilham uma laje contínua. Acesso lateral em ambas as extremidades.
function room(name,width,ledges=[],spawns=[],items=[],rise=null){
 const tiles=[{x:0,w:width,y:FLOOR,one:false}]
 for(const [x,y,w] of ledges)tiles.push({x,y,w,one:true})
 return {name,width,tiles,spawns,items,rise}
}
const ROOMS=[
 room('Meiryo • Corredor leste',816,[],
  [['claw',215,0],['wing',318,0],['archer',465,0],['claw',585,0],['wing',676,0]],
  [[313,196,'shard'],[565,214,'food']],[250,455,20]),
 room('Meiryo • Sala 2-B',816,[],
  [['claw',184,0],['wing',273,0],['brute',406,0],['archer',523,0],['claw',671,0]],
  [[134,215,'food'],[460,214,'shard'],[715,215,'food']]),
 room('Meiryo • Galeria do ginásio',816,[[104,181,139],[454,176,154]],
  [['wing',221,1],['claw',241,0],['archer',379,0],['brute',504,0],['wing',562,2],['claw',687,0]],
  [[154,162,'shard'],[539,157,'food'],[723,214,'food']]),
 room('Meiryo • Ginásio central',480)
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
