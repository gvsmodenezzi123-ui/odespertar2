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
const heroHair=[
 '.........kk....k...',
 '.....k..kwk..kwk...',
 '...kkk.kwwkkkwwk..k',
 '...kwwkwwwwwwwwkkwk',
 'k..kwwwwwwwwwwwwakk',
 'kwwwwwwwwwwwwaawwk.',
 '.kawwwwaawwwawwwwwk',
 'kkmawwawwwmawwaakk.',
 '..klamaawkmwwkakk..',
 '.kklmaamkttakkssk..',
 '...kkmasstsokkcck..',
 '....klktstsssssssk.',
 '.....kkkttssstssk..',
 '.......kkottsssk...',
 '..........kkkkk....']
const jacket=[
 '...kkRRRRRRkk..',
 '..kRffrrrfrrRk.',
 '..krrRRRRRrrkk.',
 '.kkbbbbkawkk...',
 'klmlblbkwsbdk..',
 'kllbbdbkbwkdkk.',
 'kbddkkbkdwkbsk.',
 'kdodkddkdykktk.',
 'kksskdbokwkdk..',
 '.kttkdkbkwkdk..',
 '.kkkddbbkkbdkk.',
 '.kddokkoykkddk.',
 'kdbbkkdddddkkk.',
 'kkkkkkkkkkkk...']
const legs=[
 '..kkbbkddkk.../..kbldkkbdk.../..kbbdk.kbdk../.kdbdk..kddk../.kdddk..kddk../.kkokk..kkokk./krRrkk..kRrrkk/krwwk...kwwwwk/kkkkk...kkkkkk',
 '...kkkddddkk...../..kbbbdkkdbbkk.../..kbbdk..kllbk.../.kdbdk...kddkk.../.kbdk...kdbkk..../krrk....krkk...../kwk.....krrrk..../kk......kwwwk..../........kkkkk....',
 '....kkbbdkddkk...../...kdbbdkkbbbk...../..kdbbdk..kbbbk..../.kdddk.....kdbbk.../krRkk......kdddk.../kwrk........krrkk../kk...........kwwwk./..............kkkk.',
 '..kkddkddkk../..kbbkdbbk.../..kddkkdk..../.kdrkkbdk..../.kwwkkdbk..../..kk.kddk..../.....krRrk.../.....kwwwk.../.....kkkkk...',
 '..kkbbddkk...../..kbbkkdblkk.../.kddk.kbbbdk.../.kddk..kkddk.../krrk....kRrk.../kwk.....kwwkk../kk.......kkk...',
 '....kkbdddkk..../..kkbbbdkkbdk.../.kbbddkkkbbdk.../krrkk..kdddk..../kwk....krRrkk.../kk.....kwwwwk.../.......kkkkkk...']
const fist='kk........kkk/kbkkkkkkkkssk/klbbbbbblkyysk/kbddddddkkttk/.kkkkkkkk.kkk'
const crouch='.....kkkkkkkkkk.../..kkkllbbbbbrrRk../.kllbbdddddkrffrk./klbbdkkkkkbkRrrRk./kbbkkbdddkdkddkk../kkkkkdddddkdkk..../..kbbkkkkkkdk...../.kkkkk....kk......'
const costume={...ink,l:'#af71fb',m:'#ddbaff',a:'#efd9ff',w:'#fffaff',b:'#6738aa',d:'#412369',r:'#c848ff',R:'#7420c4',f:'#fcafff',c:'#fffefe'}
const sleepwear={...ink,b:'#587794',l:'#94c6d1',d:'#364e70',r:'#d4e5ee',f:'#ffffff',R:'#6483a1'}
function shinFrame(id,phase,awake,home=false){
 let cv=sheet(64,48),c=cv.getContext('2d'),pal=home?sleepwear:awake?costume:ink
 const piece=(shape,x,y)=>c.drawImage(bitmap(shape,pal),x,y)
 let run=id==='Run',lean=id==='Dash',hurt=id==='Hurt',att=id.startsWith('Attack'),idx=+id.at(-1)-1
 let air=id==='Jump'||id==='Fall',step=run?([1,2,3,2,1,3][phase]):lean?2:air?(id==='Jump'?4:5):att?2:hurt?5:0
 let y=lean?32:hurt?27:26+(run?phase%2:att&&idx===2?3:id==='Idle'?phase%2:0)
 let x=run?27:lean?26:hurt?22:att?28+phase:25
 if(run&&phase>2){c.save();c.translate(64,0);c.scale(-1,1)}
 let foot=bitmap(legs[step],pal)
 c.drawImage(foot,31-Math.floor(foot.width/2)-(lean?6:0),47-foot.height)
 if(run&&phase>2)c.restore()
 if(air)piece('kkbbdddk/kbbbddkk/kkbbdddk/kdbbbbdk',26,35)
 piece(lean?crouch:jacket,x,y)
 piece(heroHair,x+(lean?2:run?0:-1),y-12)
 if(run){
  const forward=phase<3
  piece(forward?'..kkk./.klblk/kbbbdk/kddkk./kssk../.kk...':'kkk.../kblk../.kbdkk/..kdsk/...kkk',x+(forward?-4:6),y+4)
 }
 if(!lean&&!hurt){
  piece('wa/a.',x+5,y-10)
  piece('ly',x+3,y+5)
 }
 if(att){
  let offset=idx===1?0:idx===2?4:3
  piece(fist,x+(phase===0?1:phase===1?10:6),y+offset)
  if(idx===2&&phase===1)piece('...kkk../.kkllkk./kbbddkkk/kkkkkrrk/.....kww/......kk',x+11,y+11)
 }
 if(awake){c.fillStyle='#fff';c.fillRect(x+13+(lean?3:0),y-2,3,1)}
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
const extra={
 Haru:'.....kkkkkkk...../...kkfyyyyffkk.../..kfyysfffffrRk../.kfyffrsysrfffrk./.kfrfrsfyssrfrfk./kffkfstsssstsfRk./kfrksccssssccsRk./krrkssssssssssk../krrrktssstsstkrk./kRrrrktttttkkrrk./kRrRkbbkwkbbkRrk./kRrklbbkgkbbbkRk./kRrkbddgcgddbkRk./kRkkbddkgkddbkRk./kk.kdbbkkkbbdk.k./...kskbbdbbksk.../...kkkkddddkkk.../....kbbdbdbk...../...kbblbblbbk..../..kbbdbbbdbbbk.../..kkkkkkkkkkkk.../....kssk.kssk..../....kttk.kttk..../....kddk.kddk..../....kddk.kddk..../....kook.kook..../...kwwkk.kwwwk.../...kkkkk.kkkkk...',
 Kuro:'.....kkk...k..../....kookkkkok.../..kkobboooooikk./.koobllboooook../kobbbookbobobook/.kboooksskokokk./.koysksssstskyk./..kyscgsssgksyk./..kyssssssstkyk./...ktttsssttk.../....kkttttkk..../...klbyywyylk.../..kblbkywykbbk../..kbbdkwwwkbbk../..kbbdkwwwkbbk../..kdddkwwwkddk../..ksskkyyykssk../..kkkkddddkkkk../....kddddddk..../....kbbkkbbk..../....kbbkkbbk..../....kddkkddk..../....kddkkddk..../....kddkkddk..../....kddkkddk..../....krrkkrrk..../...kwwrkkwwwk.../...kkkkkkkkkk...'.replace('i','b')
}
// Paletas de NPC compartilhando a mesma silhueta-base.
const hunter=[
 '......k.....k......',
 '.....klkk..klk.....',
 '...kklmalkkllkk....',
 '..klmlaaaamlmlkk...',
 '.klbllamlammllblk..',
 '.kbbllmlmlllbbbk...',
 '..kbblklttlkllbk...',
 '..kkoksttsskbbkk...',
 '...ktsmkssmkstk....',
 '...kstksssssktk....',
 'kk..ktsttststkk..kk',
 'krkkkktsssskkkkrRk.',
 '.kRrrkktttkkRrrRk..',
 '..kRRRkokokRRRkk...',
 '..kdoobkRkboddkk...',
 '.kbboddkkkddobbdk..',
 '.kbdddokykoddodbk..',
 '.kdokoobkboookodk..',
 '.kddkoddkkddokddk..',
 '.kookbkkwkkkbkook..',
 '.ktkkodyyydookktk..',
 '.kttkddkkkdddkttk..',
 '.kkkoddobooddokkk..',
 '.krodddkokdddork...',
 '.krdddkdkkkdddrk...',
 'kRdddkdkkokkdddrk..',
 'krokkdok.kdokkkRk..',
 'kkk.kdok.kddk..kk..',
 '....kbbk.kbbk......',
 '....kddk.kddk......',
 '...kkook.koook.....',
 '...kkkkk.kkkkk.....']
class Atlas{
 constructor(){
  this.frames={};this.masks=new Map()
  for(let id of ['Idle','Run','Jump','Fall','Dash','Attack 1','Attack 2','Attack 3','Hurt']){
   this.frames[id+'Home']=Array.from({length:id==='Run'?6:2},(_,i)=>shinFrame(id,i,false,true))
   for(let a of [0,1])this.frames[id+a]=Array.from({length:id==='Run'?6:id.startsWith('Attack')?3:2},(_,i)=>shinFrame(id,i,a))
  }
  for(let [k,v] of Object.entries({...icons,...extra}))this.frames[k]=[bitmap(v)]
  for(let [k,v] of Object.entries(forms))this.frames[k]=v.map(s=>bitmap(s))
  this.frames['Lúcios']=[bitmap(hunter)]
  this.frames.Jinichi=[bitmap(hunter,{...ink,b:'#ad5132',l:'#e3833e',m:'#ffcb59',a:'#fff098'})]
  this.frames.Aya=[bitmap(extra.Haru,{...ink,y:'#fedaf1',s:'#ffc095',r:'#85468e',f:'#b36caa',R:'#4b264d'})]
  this.frames.Ren=[bitmap(extra.Kuro,{...ink,b:'#4a868c',o:'#28505d',l:'#8cbca9',y:'#625083'})]
  this.frames.Yui=[bitmap(extra.Haru,{...ink,y:'#e1bcff',r:'#5e4e97',f:'#957bbb',R:'#3f3e72'})]
  for(const who of ['Haru','Kuro']){
   const rows=extra[who].split('/')
   const y=who==='Haru'?6:7
   rows[y]=rows[y].replaceAll('cc','kk').replaceAll('g','k')
   this.frames[who+'Blink']=[bitmap(rows)]
  }
  this.frames.dragon=wyrm.map(a=>bitmap(a,scales))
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
