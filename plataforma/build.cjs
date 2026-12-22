const fs=require('node:fs')
process.chdir(__dirname)
const art={}
for(let f of fs.readdirSync('art'))if(f.endsWith('.webp')&&!['sky','school','night','title'].includes(f.split('.')[0]))art[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync('art/'+f).toString('base64')
const modules=['physics','rooms','combat','game','story','wyrm','pixels','stage','strike','paint','interface','audio','main']
const body=modules.map(id=>{
 const src=fs.readFileSync('src/'+id+'.js','utf8')
 if(id!=='wyrm')return src
 // Pack repeated palette symbols in the dragon frames only.
 const start=src.indexOf('const wyrm=')+11
 const frames=JSON.parse(src.slice(start))
 const packed=frames.map(f=>f.map(row=>row.replace(/([A-U.])\1{2,}/g,m=>m.length+m[0])))
 return src.slice(0,start)+JSON.stringify(packed)+'.map(f=>f.map(row=>row.replace(/([0-9]+)([A-U.])/g,(_,n,c)=>c.repeat(+n))))'
}).join('\n')
new Function(body)
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>"'use strict';\nconst ART="+JSON.stringify(art)+';\n'+body))
