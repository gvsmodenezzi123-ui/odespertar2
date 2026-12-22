/* Exportação de sprites e camadas de cenário, usando o render oficial desta nova versão.
   Para reexecutar offline: npm install @napi-rs/canvas && node tools/export-art.cjs
   O jogo não depende dessa biblioteca. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas}=require('@napi-rs/canvas');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const out=path.join(root,'assets','exportados');fs.mkdirSync(out,{recursive:true});
const screen=createCanvas(448,252),sandbox=vm.createContext({console,Math,document:{getElementById:()=>screen,createElement:()=>createCanvas(1,1)}});
vm.runInContext(fs.readFileSync(path.join(root,'art.js'),'utf8'),sandbox);
const call=(s)=>vm.runInContext(s,sandbox);
const png=(name,c)=>fs.writeFileSync(path.join(out,name),c.toBuffer('image/png'));
const cast=[
  ['hakkai','Shin',{}],['hakkai_pijama','Shin',{pj:true}],['haru','Haru',{}],['kuro','Kuro',{}],['lucios','Lúcios',{}],['jinichi','Jinichi',{}],['mori','Mori',{}],['fumiko','Fumiko',{}],['hakkai_desperto','Shin',{awake:true,scar:true}],['hakkai_ferido','Shin',{scar:true}]
];
const poses=[['frente',0,{}],['frente_passo_a',Math.PI/32,{walk:true}],['frente_passo_b',Math.PI*3/32,{walk:true}],['costas',0,{back:true}],['costas_passo_a',Math.PI/32,{back:true,walk:true}],['costas_passo_b',Math.PI*3/32,{back:true,walk:true}],['espelhado',0,{left:true}],['guarda',0,{guard:true}]];
const cell=70,anchor={x:35,y:50},sheet=createCanvas(poses.length*cell,cast.length*cell),sg=sheet.getContext('2d');sg.imageSmoothingEnabled=false;
const frames={};
cast.forEach(([name,id,opts],r)=>poses.forEach(([pose,time,extra],col)=>{
  const sprite=createCanvas(cell,cell);sandbox.spriteCtx=sprite.getContext('2d');
  sandbox.personData={id,x:anchor.x,y:anchor.y,...opts,...extra};
  call('g=spriteCtx;t='+time+';person(personData);g=ctx;');
  const x=col*cell,y=r*cell;sg.drawImage(sprite,x,y);
  frames[name+'/'+pose]={x,y,w:cell,h:cell,anchor};
}));
png('personagens.png',sheet);
const dragonSheet=createCanvas(320*4,224),dg=dragonSheet.getContext('2d'),dragons={};
for(let i=0;i<4;i++){
 const sprite=createCanvas(320,224);sandbox.spriteCtx=sprite.getContext('2d');
 call('g=spriteCtx;t='+i*.65+';dragon(160,166,0);g=ctx;');
 dg.drawImage(sprite,i*320,0);dragons['executor_'+i]={x:i*320,y:0,w:320,h:224,anchor:{x:160,y:166}};
}
png('executor-aetheria.png',dragonSheet);
fs.writeFileSync(path.join(out,'atlas.json'),JSON.stringify({version:1,transparent:true,units:'px',characterSheet:'personagens.png',bossSheet:'executor-aetheria.png',characterFrames:frames,bossFrames:dragons},null,2));
console.log('Exportações:',fs.readdirSync(out).join(', '));
