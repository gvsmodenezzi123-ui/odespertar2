const fs=require('node:fs')
process.chdir(__dirname)
const art={}
for(let f of fs.readdirSync('art'))if(f.endsWith('.webp')&&!['sky','school','night','title'].includes(f.split('.')[0]))art[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync('art/'+f).toString('base64')
const modules=['physics','rooms','timing','rig','combat','game','story','pixels','stage','strike','colossus','paint','interface','audio','main']
const body=modules.map(id=>fs.readFileSync('src/'+id+'.js','utf8')).join('\n')
new Function(body)
fs.writeFileSync('index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>"'use strict';\nconst ART="+JSON.stringify(art)+';\n'+body))
