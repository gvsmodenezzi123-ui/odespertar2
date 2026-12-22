/* Exportação de sprites e camadas de cenário, usando o render oficial desta nova versão.
   Para reexecutar offline: npm install @napi-rs/canvas && node tools/export-art.cjs
   O jogo não depende dessa biblioteca. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas}=require('@napi-rs/canvas');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'..');
const out=path.join(root,'assets','exportados');fs.mkdirSync(out,{recursive:true});
const screen=createCanvas(448,252),sandbox=vm.createContext({console,Math,document:{getElementById:()=>screen,createElement:()=>createCanvas(1,1)}});
for(let f of ['art','executor','pocket'])vm.runInContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),sandbox);
const call=(s)=>vm.runInContext(s,sandbox);
const png=(name,c)=>fs.writeFileSync(path.join(out,name),c.toBuffer('image/png'));
const cast=[
  ['hakkai','Shin',{}],['hakkai_pijama','Shin',{pj:true}],['haru','Haru',{}],['kuro','Kuro',{}],['lucios','Lúcios',{}],['jinichi','Jinichi',{}],['mori','Mori',{}],['fumiko','Fumiko',{}],['hakkai_desperto','Shin',{awake:true,scar:true}],['hakkai_ferido','Shin',{scar:true}],['aya','Aya',{}],['ren','Ren',{}],['yui','Yui',{}],['sora','Sora',{}]
];
const poses=[['frente',0,{}],['frente_passo_a',.1,{walk:true}],['frente_passo_b',.28,{walk:true}],['costas',0,{back:true}],['costas_passo_a',.1,{back:true,walk:true}],['costas_passo_b',.28,{back:true,walk:true}],['direita',0,{side:true}],['passo_lateral',.1,{side:true,walk:true}],['esquerda',0,{left:true,side:true}],['golpe',.1,{swing:.12}],['guarda',0,{guard:true}]];
const cell=48,anchor={x:24,y:40},sheet=createCanvas(poses.length*cell,cast.length*cell),sg=sheet.getContext('2d');sg.imageSmoothingEnabled=false;
const frames={};
cast.forEach(([name,id,opts],r)=>poses.forEach(([pose,time,extra],col)=>{
  const sprite=createCanvas(cell,cell);sandbox.spriteCtx=sprite.getContext('2d');
  sandbox.personData={id,x:anchor.x*1.6,y:anchor.y*1.6,...opts,...extra};
  call('g=spriteCtx;t='+time+';avatar(personData);g=ctx;');
  const x=col*cell,y=r*cell;sg.drawImage(sprite,x,y);
  frames[name+'/'+pose]={x,y,w:cell,h:cell,anchor};
}));
png('personagens.png',sheet);
const dragonSheet=createCanvas(160*4,88),dg=dragonSheet.getContext('2d'),dragons={};
for(let i=0;i<4;i++){
 const sprite=createCanvas(160,88);sandbox.spriteCtx=sprite.getContext('2d');
 call('g=spriteCtx;t='+i*.65+';g.scale(.625,.625);renderBoss(128,128,0);g=ctx;');
 dg.drawImage(sprite,i*160,0);dragons['executor_'+i]={x:i*160,y:0,w:160,h:88,anchor:{x:80,y:80}};
}
png('executor-aetheria.png',dragonSheet);
fs.writeFileSync(path.join(out,'atlas.json'),JSON.stringify({version:2,transparent:true,units:'px',characterSheet:'personagens.png',bossSheet:'executor-aetheria.png',characterFrames:frames,bossFrames:dragons},null,2));
console.log('Exportações:',fs.readdirSync(out).join(', '));
