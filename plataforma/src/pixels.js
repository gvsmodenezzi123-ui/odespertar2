// Atlas bitmap. Um ponto é transparência. Novas fontes só precisam de uma âncora.
const sheet=(w,h)=>{let cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
const ink={k:'#100d24',o:'#302144',d:'#202449',b:'#384377',l:'#536caa',m:'#899dda',a:'#b4d0ff',w:'#fff9ee',y:'#ffd87a',s:'#ffbe83',t:'#bf6254',R:'#90243e',r:'#ed3246',f:'#ff7453',c:'#4bfcfd',v:'#aa53ff',V:'#6534ab',p:'#ffabe9',g:'#59e09b',h:'#956062',z:'#602543'}
function bitmap(rows,pal=ink){
 if(typeof rows==='string')rows=rows.split('/')
 let w=Math.max(...rows.map(r=>r.length)),cv=sheet(w,rows.length),c=cv.getContext('2d')
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
  let color=pal[rows[y][x]]
  if(color){c.fillStyle=color;c.fillRect(x,y,1,1)}
 }
 return cv
}
const forms={
 claw:[
 '....kk...........kk.../....kyk.........kyk.../...kyfk...kk...kfy k.../...kyrk..krrk..kryk.../...kfrkkkffffkkkrrk.../....kRrrrfyyfrrrRk..../...kzRRRrrrrrRRRzk..../..kkzRokkrrrkkokzzk.../..kRzokyykkkyykkozkk../.kroookwwykywwkooork../.kRookkyyroanykkooRk../..kkookkzrrrzkkookk.../...kkRzkwskswkkRkk..../..krrkzokkkkkozkrkk.../.kfrRkddkrfrkddkrfk.../kfrRokbdkywykdbkoRrk../krRokkbddkykddbkkoRk../kRokk.oddkfkddo..koRk./kssk..koooooook..kssk./kwwk..kbbkkkbbk..kwwk./kwk..kbbdk.kdbbk..kwk./kk..kdddk...kdddk..kk./....krrk.....krrk...../...ksyyk.....kyysk..../...kkkkk.....kkkkk....'.replace('fy k','fyk').replace('any','ayy')],
 wing:['k.........k.....k.........k/kykk......kk...kk......kkyk/kRrrkk....krkkkrk....kkrrRk/.krrrRkk.kkrrrrrkk.kkRrrrk./.kRrrrRkkorfffrrrokRrrrrRk./..kRrrrRkorrrrrrrokRrrrRk../..kRRRrRkkyykokyykkRrRRRk../..kRkkRRokwwykywwkoRRkkRk../..kk..kkkokrrRrrkokkk..kk../..k.....kkwkkwkkwkk.....k../.........kkRRRRRkk........./........krrkkokkrrk......../.......krkk..k..kkrk......./.......kk.........kk.......'],
 archer:['.........kk......./.......kkcyk....../......kccwwkk...../.....kgckkkcgk..../....kgkokookcgk.../...kgkookkookcgk../..kggkkcckcckkggk./..kggokkckckkoggk./...kggoookoooggk../....kkgggggggkk.../...kkkbbklkbkkk.../..kgbbdkwykdbbgk../.kgckdbkcckbkkcgk./kgckkdbkcckbk.kkgk/kck.kbbkwwkbk...kk/kk.kbbdkcckdbk..../..kgbddkggkddbk.../..kgddbkggkbddk.../.kgbdddkggkdddbk../.kgbddkggggkddbk../kgkkdkggkkggkdkkgk/kk..kkgk..kgkk..kk/......k....k......']
}
const icons={
 shard:'....k..../...kck.../..kcwck../.kcwwwck./kcwwwwcck/.kgcccgk./..kgcgk../...kgk.../....k....',
 food:'..kkkkkkkkk../.krfffffffRk./krrrwwwrrrRRk/krrrwwwrrrRRk/krwwwwwwwrRRk/krwwwwwwwrRRk/krrrwwwrrrRRk/krrrwwwrrrRRk/.kRRRRRRRRRk./..kkkkkkkkk..',
 bolt:'....r...../..rrffr.../.rfyyyfr../rfffwwyfr./.rfywwwyfr/..rfyyfrr./...rfr..../....r.....',
 flame:'.....y..../....fy..../....fy...r/...rfyr..f/...ryyfr.f/..rfyyfrrf/.rfywyfryr/.rfywwyffr/rrfywwyyfr/rfyywwyyfr/fyyywwwyff/yywwwwwyyy',
 rubble:'.........k......./......kkkdk....../....kkhllbkk..kk./.kkklbblbddkkhdkk/khbdbbddkddodbodk/kddkdooookoooodkk/kkkkkkkkkkkkkkkkk',
 arrow:'y....y..../yy...yy.../yyy..yyy../.yyy..yyy./..yyy..yyy/.yyy..yyy./yyy..yyy../yy...yy.../y....y....',
 spark:'...w.../...w.../..wyw../wwyyyww/..wyw../...w.../...w...',
 coil:'...kkkykkk.../..kyywyywyk../.kyyyyyyssyk./kyyrkysskrssk/kyrrkrrrkrrsk/krrrkkkkkrrrk/krrkk...kkrrk/kkk.......kkk',
 ivy:'k..k.../lg.k.../.lgk.k./..k.glk/..kggk./.kgk.../glkk.../kk.k.../...gk../...kk..'
}

// All frames share a 160 × 128 cell and a foot anchor at (80,128).
const sceneHeight=g=>[54,54,54,54,82,104,118,82][g.id]
class Atlas{
 constructor(cast){
  this.frames={};this.masks=new Map();this.sizes=new Map()
  const frames=Array.from({length:24},(_,n)=>{
   const cv=sheet(160,128),ctx=cv.getContext('2d')
   ctx.drawImage(cast,n%4*160,Math.floor(n/4)*128,160,128,n===11?20:0,0,160,128)
   return cv
  })
  const awake=frames.slice(0,12).map((src,i)=>{
   const cv=sheet(160,128),ctx=cv.getContext('2d')
   ctx.drawImage(src,0,0)
   const data=ctx.getImageData(0,0,160,128),p=data.data
   for(let j=0;j<p.length;j+=4)if(p[j+3]&&(p[j+2]>p[j]||p[j]>p[j+1]*2)){
    p[j]=Math.min(255,p[j]*.7+p[j+2]*.55+23);p[j+2]=Math.max(p[j+2]*1.42,p[j]*1.4)
   }
   ctx.putImageData(data,0,0)
   let [x,y]=[[86,20],[105,29],[96,27],[102,28],[97,32],[92,34],[122,66],[68,43],[89,32],[88,37],[83,27],[83,32]][i]
   ctx.fillStyle='#dd80ff';ctx.fillRect(x-2,y,7,3);ctx.fillStyle='white';ctx.fillRect(x,y,4,2)
   return cv
  })
  const poses={Idle:[0],Run:[1,2,3,2],Jump:[4],Fall:[5],Dash:[6],Hurt:[7],
   'Attack 1':[8,9,8],'Attack 2':[8,10,8],'Attack 3':[8,11,8]}
  for(let [name,indices] of Object.entries(poses)){
   this.frames[name+'0']=indices.map(i=>frames[i])
   this.frames[name+'1']=indices.map(i=>awake[i])
   this.frames[name+'Home']=(name==='Run'?[21,22,23,20]:name==='Idle'?[20]:[22]).map(i=>frames[i])
  }
  ;['Haru','Kuro','Lúcios','Jinichi','Aya','Ren','Yui','Mori'].forEach((name,i)=>this.frames[name]=[frames[12+i]])
  for(let [k,v] of Object.entries(icons))this.frames[k]=[bitmap(v)]
  for(let [k,v] of Object.entries(forms))this.frames[k]=v.map(s=>bitmap(s))
  this.frames.dragon=wyrm.map(a=>bitmap(a,scales))
  this.frames.eyes=[bitmap(wyrm[0].map(row=>row.replace(/[^TU]/g,'.')),scales)]
 }
 actor(id,n,height){
  const img=this.frame(id,n)
  if(!this.sizes.has(img))this.sizes.set(img,{})
  const bank=this.sizes.get(img)
  if(!bank[height]){
   const cv=sheet(Math.round(height*4/3),Math.round(height*128/120)),c=cv.getContext('2d')
   c.imageSmoothingEnabled=false;c.drawImage(img,0,0,cv.width,cv.height)
   bank[height]=cv
  }
  return bank[height]
 }
 frame(id,n=0){let a=this.frames[id];return a[n%a.length]}
 // Adapter for future sheets. Preserve foot anchors and nominal frame sizes.
 replace(id,img,w,h,count,row=0){
  this.frames[id]=Array.from({length:count},(_,i)=>{
   let tile=sheet(w,h);tile.getContext('2d').drawImage(img,w*i,h*row,w,h,0,0,w,h);return tile
  });this.masks.clear()
 }
 mask(frame,color){
  if(!this.masks.has(frame))this.masks.set(frame,{})
  let bank=this.masks.get(frame)
  if(!bank[color]){
   let m=sheet(frame.width,frame.height),c=m.getContext('2d')
   c.drawImage(frame,0,0);c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,m.width,m.height);bank[color]=m
  }
  return bank[color]
 }
}
