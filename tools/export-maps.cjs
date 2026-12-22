const vm=require('vm'),fs=require('fs'),path=require('path'),{createCanvas}=require('@napi-rs/canvas');
const cv=createCanvas(448,252),mock=new Proxy({},{get:(o,k)=>k==='querySelectorAll'?()=>[]:()=>mock}),el={style:{},firstChild:{style:{}},dataset:{},children:[],querySelectorAll:()=>[],getContext:()=>cv.getContext('2d')};
const sb=vm.createContext({console,Math,window:{},document:{getElementById:()=>el,createElement:()=>createCanvas(448,252)},location:{search:'?qa'},requestAnimationFrame:()=>{},performance:{now:()=>0},URLSearchParams,fs,createCanvas});
let root=process.argv[2]||path.resolve(__dirname,'..'),out=path.resolve(root,'assets','mapas');fs.mkdirSync(out,{recursive:true});sb.out=out;
for(let f of ['art','executor','pocket','chapter','engine'])vm.runInContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),sb);
sb.maps=['apartamento','dogen-zaka','beco','galeria','meiryo','sala-2b','corredor','patio','barreira','sacrificio','nucleo','epilogo','konbini','cafe','biblioteca','enfermaria','clube'];
vm.runInContext(`
let manifest={};
for(let i=0;i<17;i++){
 window.qa.go(i);
 const canvas=createCanvas(scene.bg.width,scene.bg.height),front=canvas.getContext('2d');
 front.drawImage(scene.bg,0,0);g=front;for(let obj of scene.items.filter(o=>o.k!=='npc'&&!o.gone).sort((a,b)=>a.y-b.y))objectArt(obj);g=ctx;
 const name=maps[i]+'.png';fs.writeFileSync(out+'/'+name,canvas.toBuffer('image/png'));
 manifest[maps[i]]={name,width:canvas.width,height:canvas.height,walkable:{xMin:0,xMax:canvas.width,top:px(scene.top),bottom:px(scene.h)},objects:scene.items.filter(o=>o.k!=='npc'&&o.solid).map(o=>({kind:o.k,x:px(o.x),y:px(o.y)}))};
}
fs.writeFileSync(out+'/manifest.json',JSON.stringify(manifest,null,2));
`,sb);
