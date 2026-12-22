'use strict';
const $=s=>document.getElementById(s),ctx=$('screen').getContext('2d'),W=448,H=252,ink='#141a34',cream='#fff2ca',gold='#ffcd62',mint='#65ffd7',purple='#cb99ff',pi=Math.PI;
let g=ctx,t=0;
const round=Math.round,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sin=Math.sin,cos=Math.cos,noise=n=>{let z=sin(78.423*n+3.14)*10004;return z-Math.floor(z)};
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,c,outline=0){g.beginPath();g.ellipse(round(x),round(y),Math.abs(w),Math.abs(h),0,0,2*pi);if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(round(a[i]),round(a[i+1]));g.closePath();g.fill()}
function line(c,x,y,u,v,w=1){let d=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=d;i++)box(x+(u-x)*i/d,y+(v-y)*i/d,w,w,c)}
function type(s,x,y,c=cream,size=7){g.font='bold '+size+'px monospace';g.textAlign='center';g.fillStyle=c;g.fillText(s,round(x),round(y))}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x+r*0,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,f)}
function sky(w,h,colors){let f=g.createLinearGradient(0,0,0,h);colors.forEach((a,i)=>f.addColorStop(i/(colors.length-1),a));box(0,0,w,h,f)}
function skyline(w,y,seed,c,l){for(let i=0;i<w;){let j=i+seed,r=12+round(22*noise(j)),h=10+round(noise(j+4)*46);box(i,y-h,r-1,h,c);box(i+3,y-h-3,7,4,c);if(j%3==0)box(i+5,y-h-11,1,12,c);for(let a=3;a<r-3;a+=5)for(let b=4;b<h-3;b+=6)if(noise(b*5+a+j)>.48)box(i+a,y-h+b,3,2,l);i+=r}}
function vista(){
 sky(W,H,['#101531','#553d77','#fa807c','#ffa471','#27203e']);
 for(let i=0;i<82;i++)box(noise(i)*W,noise(i+22)*119,1,1,'#ffedd3aa');
 glow(326,94,108,'#ffbc7666');oval(326,94,53,53,'#ffdf94');oval(326,94,57,57,'#ffe2b177',1);
 for(let i=0;i<45;i++){let y=noise(i+1)*137+18;box((noise(i)*550+t*2)%550-90,y,noise(i+5)*82+14,noise(i+43)*4,'#ffb8af51')}
 skyline(448,183,1,'#79527b','#faaf90');skyline(448,206,22,'#413562','#f6a281');
 for(let dx of [-1,1]){line('#3a2b56',381,103,381+dx*16,171,2);line('#3a2b56',381+dx*6,135,381-dx*12,153,1)}
 box(380,86,2,57,'#34284b');box(374,121,14,5,ink);box(371,139,20,4,ink);glow(381,87,6,'#ff4444bc');
 skyline(448,233,3,'#241f42','#bb7084');box(0,201,448,5,ink);
 for(let i=0;i<7;i++){let x=(t*28+i*49)%570-60;box(x,188,48,13,'#373252');box(x,190,48,2,'#d56a72');for(let j=0;j<6;j++)box(x+3+j*7,193,5,4,'#ffd08e')}
 box(0,225,W,30,'#0e1429');for(let x=0;x<W;x+=25)box(x,205,2,21,ink);box(0,205,W,2,ink);
 for(let x of [14,427]){box(x,50,5,186,ink);box(x-11,62,30,3,ink);for(let y=0;y<3;y++)box(x-4,68+y*8,13,3,ink)}
 for(let i=0;i<448;i++)for(let j of [0,13])box(i,42+j+27*sin(i/140),1,1,ink);
 g.save();g.translate(322,225);g.scale(2.35,2.35);person({x:0,y:0,id:'Shin',back:true});g.restore();
 for(let i=0;i<10;i++)box(324+i*4,181+sin(t*3+i*.6)*3-i*.5,5,5,'#df3759');
 let f=g.createLinearGradient(0,0,375,0);f.addColorStop(0,'#090f26eb');f.addColorStop(.5,'#1317399e');f.addColorStop(1,'#18234a00');box(0,0,W,H,f)
}
const looks={
 Shin:['#fcfcff','#a7add4','#344468','#ee485f'],Haru:['#ff9e38','#c04026','#384565','#5adea4'],Kuro:['#565477','#26243d','#49567b','#f15868'],
 'Lúcios':['#4a74a6','#1e3254','#465f58','#ffa85b'],Jinichi:['#ffe36b','#bd7627','#4c4555','#ffd462'],Mori:['#853d52','#45233e','#894562','#f8be61'],
 Aya:['#916352','#512e41','#555686','#8adbc0'],Ren:['#5c4350','#32233a','#376080','#f4af69'],Yui:['#76557d','#452c53','#42747a','#ffe69b'],Fumiko:['#d6c2bc','#968095','#865b72','#8ae7dd'],Sora:['#583b53','#2a223c','#efe2cf','#5eaba9']};
function person(o){
 let {id,x,y,walk,back,left,down,awake,pj}=o,[hi,lo,coat,trim]=looks[id]||looks.Ren,girl=['Haru','Aya','Yui','Mori','Sora'].includes(id),step=walk?round(sin(t*16)*2):0;
 if(pj)coat='#7984a6';
 g.save();g.translate(round(x),round(y));oval(0,-1,10,3,'#11142e66');if(left)g.scale(-1,1);if(down)g.scale(1,.64);
 if(awake){glow(0,-17,30,'#b852ffb0');for(let i=0;i<9;i++)box(i*2-8,-(t*42+i*11)%37,1,4,purple)}
 for(let i of [-1,1]){let a=i*3-2,b=step*i;box(a,-10+b,5,10,ink);box(a+1,-9+b,2,6,girl?'#765675':'#434566');box(a,-3+b,6,3,ink);box(a+1,-3+b,4,1,'#998292')}
 g.translate(0,-Math.abs(step)/2+round(.45*sin(t*3+x)));
 if(girl){box(-8,-25,16,13,lo);box(6,-21,4,10,hi)}
 box(-6,-19,12,12,ink);box(-5,-18,10,9,coat);box(-4,-17,2,8,'#ffffff26');if(girl)box(-6,-10,12,3,'#8c3c5a');
 if(!back&&!pj){poly(cream,-4,-18,4,-18,0,-11);box(-1,-16,2,6,trim)}else box(-5,-17,10,2,pj?lo:trim);
 for(let i of [-1,1]){let a=i*6-2,b=step*i;box(a,-17+b,4,9,ink);box(a+1,-16+b,2,6,o.scar?'#76389a':coat);box(a+1,-10+b,2,2,o.scar?purple:'#ffcc9f')}
 box(-7,-30,14,12,ink);box(-5,-21,10,4,ink);box(-6,-28,12,9,'#eda27c');box(-5,-25,10,7,'#ffdaaf');
 if(!back)for(let i of [-4,2]){box(i,-24,3,4,cream);box(i+1,-24,2,4,ink);box(i+1,-21,2,1,awake?purple:id==='Haru'?mint:'#955037');box(i,-25,3,1,lo)}
 box(-8,-30,16,5,ink);box(-6,-32,12,6,ink);box(-7,-30,14,4,lo);box(-6,-31,11,4,hi);box(-8,-28,2,7,lo);box(6,-28,2,6,lo);
 if(!girl)for(let i of [-7,-3,1,5]){let u=i+2;poly(ink,i-3,-31-((i+7)%3),u+4,-29,u,-25);poly(hi,i-1,-30-((i+7)%3),u+3,-29,u,-26)}
 poly(hi,-7,-29,7,-29,6,-24,3,-27,-1,-22,-1,-26,-6,-23);box(-4,-30,6,1,'#ffffff66');
 if(back){box(-6,-26,12,7,lo);box(-6,-27,12,5,hi);box(-4,-22,7,2,hi)}
 if(id==='Haru'){box(-8,-26,4,2,mint);box(-7,-27,1,4,cream)}
 if(o.pipe&&!o.swing){line(ink,7,-8,15,-24,3);line('#b8d6d8',8,-8,16,-24)}
 if(o.guard)oval(0,-14,14,19,mint,1.5);g.restore()
}
function dragon(x,y,flash=0){
 g.save();g.translate(round(x),round(y+3*sin(t*3)));let dark='#693044',mid='#c76229',hi='#ffc03b',pale='#fff59c';
 glow(0,-39,88,'#ff9a345e');
 for(let s of [-1,1]){g.save();g.scale(s,1);let k=sin(t*2)*8;
 poly(ink,9,-39,45,-94+k,100,-120+k,79,-90+k,127,-59+k,98,-57+k,109,-28,82,-39,72,-19,41,-36,23,-19);
 poly(dark,15,-39,48,-90+k,92,-114+k,74,-89+k,117,-62+k,93,-62+k,103,-34,80,-43,71,-23,40,-41);
 for(let [a,b] of [[114,-63+k],[99,-40],[71,-27],[42,-40]]){poly(mid,56,-85+k,a,b,a-11,b-11);line(hi,56,-85+k,a,b)}
 poly(hi,15,-35,46,-93+k,97,-117+k,58,-83+k);line(pale,47,-92+k,92,-114+k,2);
 for(let i=0;i<5;i++){let a=24+i*3,b=-52+i*8;poly(ink,a-7,b,a+6,b-5,a+17,b+7,a,b+12);poly(i%2?mid:hi,a-5,b,a+6,b-3,a+14,b+6,a,b+9);line(pale,a-3,b,a+6,b-3)}
 for(let i=0;i<3;i++){let a=28+9*i;poly(ink,a,-14,a+9,-16,a+6,-1,a-4,2);poly(pale,a+1,-12,a+7,-14,a+5,-3,a-2,0)}
 g.restore()}
 for(let i=0;i<6;i++){let b=-70+i*9;poly(dark,-24,b,0,b+22,24,b,12,b-9,-12,b-9);poly(hi,-21,b,0,b+17,21,b,12,b-6,-12,b-6)}
 for(let s of [-1,1]){g.save();g.scale(s,1);
 poly(ink,0,-71,18,-61,45,-89,35,-53,20,-40,42,-49,27,-26,12,-17,8,-5,0,-4);
 poly(mid,0,-67,20,-57,42,-84,31,-54,16,-36,37,-46,23,-26,8,-20,6,-7,0,-6);
 poly(hi,0,-66,18,-53,41,-82,26,-49,5,-33,0,-12);
 poly(pale,7,-48,40,-80,24,-53);
 poly(ink,5,-35,26,-46,18,-32,8,-28);poly(mint,8,-34,21,-41,16,-34,9,-31);box(13,-37,2,5,ink);glow(14,-35,10,'#13ff9e85');
 poly(cream,6,-15,12,-16,9,-6);g.restore()}
 poly(hi,0,-78,-7,-50,0,-23,7,-50);poly(pale,0,-76,-3,-50,0,-33,2,-50);box(-7,-22,14,7,hi);box(-5,-20,3,2,ink);box(2,-20,3,2,ink);
 if(flash>0)glow(0,-24,54,'#ffffffe0');g.restore()
}
function pane(x,y,w,h,warm){
 box(x-2,y-2,w+4,h+5,'#2d374c');box(x,y,w,h,warm?'#ffaa6a':'#8bc4d5');
 box(x,y,w,6,warm?'#bf5460':'#5790ab');box(x,y+h-9,w,9,warm?'#ffe87d':'#b9e1d9');
 for(let i=0;i<w-10;i+=22)poly('#ffffff3c',x+i,y+h,x+i+12,y,x+i+19,y,x+i+7,y+h);
 for(let i=15;i<w;i+=16)box(x+i,y,2,h,'#3d5066');box(x,y+h*.4,w,2,'#47546c');box(x-3,y+h+1,w+6,2,'#e5d6bf')
}
function background(scene){
 let {w,h,kind,top}=scene,c=document.createElement('canvas');c.width=w;c.height=h;g=c.getContext('2d');
 let fire=kind==='fire'||kind==='yard',city=kind==='city',wood=kind==='wood',yard=kind==='yard';
 sky(w,h,fire?['#4c203a','#cc594d','#ed9854']:['#8ac6ce','#f7ecbd','#85bbbe']);
 skyline(w,top,23,fire?'#61283d':'#7798b3',fire?'#ee7744':'#f9e4a1');
 for(let y=top;y<h+16;y+=16)for(let x=-24+(wood?y%32:0);x<w;x+=wood?48:24){
 let n=noise(x+y*4);box(x,y,wood?48:24,16,fire?'#4b3449':wood?'#87595a':'#788697');
 box(x+1,y+1,wood?47:23,15,fire?(n>.52?'#654558':'#624455'):wood?(n>.5?'#cb8b69':'#d1906e'):city?(n>.5?'#96a4af':'#9cabb4'):(n>.5?'#bac5bd':'#c2ccc2'));
 box(x+1,y+1,22,1,'#fffacd32');box(x+4,y+4+n*9,n*15,1,'#27253b18')}
 if(city){
 for(let i=0;i<w;i+=112){if(i===336)continue;let y=top-93-noise(i)*16,accent=['#ce5360','#377b84','#705693','#dd7648'][i/112%4];
 box(i,y,112,top-y,ink);box(i+2,y+3,108,top-y-5,['#b7827a','#b1b4aa','#b69b93'][i/112%3]);
 pane(i+10,y+8,90,24,false);pane(i+7,top-37,97,31,true);
 box(i+6,top-57,100,13,accent);type((n===3?['GALERIA','LIVROS','YUME','','CAFÉ','AOI','MEIRYO']:['SHIBUYA','KONBINI','MORI','','RAMEN','CORREIO','ESTAÇÃO'])[i/112]||'TOKYO',i+56,top-48);
 for(let j=0;j<14;j++){box(i+j*8,top-44,8,10,j%2?accent:cream);box(i+j*8,top-35,8,3,ink+'55')}
 box(i+40,top-33,26,33,ink);box(i+42,top-31,22,28,'#4a637a');box(i+52,top-31,2,28,ink);box(i+6,top-8,32,7,'#546477')}
 if(n===3){
 for(let x of [0,112,224,448,560,672]){box(x,0,112,21,'#45576e');for(let i=0;i<7;i++){box(x+i*16+1,0,14,17,'#87adb2');line('#c2ddd7',x+i*16+1,16,x+i*16+9,0,2)}box(x,18,112,2,cream);box(x,21,5,top-19,ink);box(x+1,21,3,top-21,'#c6ab8f');for(let j of [13,96]){box(x+j,20,1,12,ink);oval(x+j,38,6,9,'#ad3047');box(x+j-3,32,5,12,'#ff8662');box(x+j-3,46,6,2,ink);glow(x+j,39,17,'#ff9f6955')}}
 box(604,top-17,69,18,'#907378');box(604,top-20,69,4,'#dec3a4');
 for(let i=0;i<5;i++)box(607+i*14,top-15,1,15,'#725869')
}
 box(336,top,112,h-top,'#465469');for(let y=top;y<h;y+=24)box(390,y,3,12,cream);
 for(let x=340;x<444;x+=12)box(x,top+48,8,42,'#d4dacf');
 for(let x=0;x<w;x+=12)if(x<336||x>448)box(x,top+67,11,6,'#f7c263');
 for(let x=0;x<w;x++){box(x,14+sin(x*.017)*12,1,1,ink);box(x,17+sin(x*.017)*10,1,1,ink)}
 }else if(!yard){
 box(0,0,w,top,fire?'#6c4150':wood?'#c38978':'#70969c');box(0,top-80,w,78,fire?'#91515a':wood?'#f2c392':'#e1ddc8');
 box(0,top-17,w,17,fire?'#533149':wood?'#9a6260':'#689594');box(0,top-4,w,4,'#38415a');
 for(let x=16;x<w-50;x+=96){pane(x,top-66,64,43,fire);box(x-6,top-72,76,4,'#4e5366');for(let i=0;i<4;i++)box(x-4+i*3,top-68,3,52-i*4,i%2?'#637b93':'#7396a2');
 poly('#ffedac26',x+12,top,x+62,top,x+12,h,x-42,h)}
 if(n===5||n===14){box(117,top-66,123,48,'#986450');box(120,top-63,117,42,'#285255');type(n===5?'2-B    07:52':'BIBLIOTECA',176,top-51);for(let j=0;j<4;j++)for(let i=0;i<11;i++)box(125+i*6,top-46+j*5,noise(i+17*j)*6,1,'#bee5d0');box(220,top-23,12,3,gold)}
 if(n===4||n===6)for(let x=30;x<w;x+=182)for(let i=0;i<4;i++){let a=x+i*16;box(a,top-45,16,45,'#354761');box(a+1,top-44,14,43,fire?'#73505a':'#7197ae');for(let j=0;j<3;j++)box(a+4,top-39+j*2,8,1,ink);box(a+3,top-23,2,5,cream)}
 }else{
 for(let i=0;i<w;i+=36){let y=top-15-noise(i)*30;box(i,y,36,top-y,'#452b43');pane(i+4,y+3,23,11,true)}
 oval(w/2,top+24,85,25,'#352436');for(let i=0;i<30;i++){let a=i*1.7;line('#2a2437',w/2+cos(a)*65,top+23+sin(a)*17,w/2+cos(a)*noise(i)*205,top+32+sin(a)*72,2)}
 }
 box(0,top,w,7,'#1e244637');if(fire)for(let i=0;i<w;i++){let x=noise(i)*w,y=top+noise(i+4)*(h-top);box(x,y,noise(i+1)*7,2,i%3?'#261d353b':'#f48e5d5e')}
 g=ctx;return c
}
function prop(o){
 let {x,y,k,name}=o;g.save();g.translate(round(x),round(y));let a='#744450',b='#ad6962',c='#ffc48a';
 oval(0,0,16,4,'#19213850');
 if(k==='tree'){
 box(-4,-45,8,45,a);for(let i=0;i<47;i++){let u=noise(i)*48-24,v=-42-noise(i+4)*20+Math.abs(u)*.4;oval(u,v,9,8,['#235061','#387768','#56a775','#9bc668'][Math.floor(i/12)])}
 }else if(k==='door'||k==='exit'){
 box(-18,-54,36,54,ink);box(-16,-51,32,50,'#546782');pane(-12,-46,24,20,false);box(10,-21,3,5,gold);box(-26,-65,52,11,ink);type(name,0,-57)
 }else if(k==='shelf'||k==='closet'||k==='altar'){
 box(-20,-54,40,54,ink);box(-18,-52,36,49,a);
 for(let j=-48;j<-6;j+=15){box(-18,j+12,36,2,c);for(let i=0;i<7;i++)box(i*5-17,j+noise(i)*4,4,11-noise(i)*4,[b,'#448486',cream,'#dd9b58'][i%4])}
 if(k==='closet'){box(-17,-51,34,47,b);box(-1,-51,2,47,a);box(-4,-29,8,4,gold)}
 if(k==='altar'){box(-17,-52,34,48,ink);for(let i of [-9,5])box(i,-39,5,23,a);box(-17,-14,34,3,c);glow(0,-12,15,'#ffaa5977')}
 }else if(k==='bed'){
 box(-26,-52,52,52,a);box(-24,-49,48,42,cream);box(-19,-47,38,10,'#c6c4cf');box(-24,-34,48,26,'#467c98');box(-24,-33,48,5,'#7ac7c6')
 }else if(k==='page'||k==='photo'){
 box(-6,-12,12,12,cream);box(-4,-10,8,6,k==='page'?b:'#64afa3');glow(0,-7,15,'#ffd38391')
 }else if(k==='rock'){poly(ink,-20,0,-16,-15,0,-20,17,-12,21,0);poly('#8e7276',-17,-3,-13,-14,0,-17,14,-11,18,-3);poly('#b6a2a2',-13,-14,0,-17,14,-11,1,-8)}
 else if(k==='pipe'){line(ink,-13,-2,12,-10,4);line('#e5eafb',-13,-2,12,-10,2)}
 else if(k==='rift'){glow(0,-31,53,'#ec326599');for(let i=0;i<4;i++)oval(0,-31,15+sin(t*5+i)*3+i,33, i===0?'#170e25':'#ff536eab',i?1:0)}
 else if(k==='clock'){oval(0,-13,14,14,ink);oval(0,-13,12,12,cream);line(ink,0,-13,-4,-7,2);line(ink,0,-13,3,-22)}
 else{for(let i of [-14,11])box(i,-16,3,16,a);box(-17,-21,34,15,a);box(-17,-21,34,11,c);box(-17,-11,34,3,b);if(k==='phone'){box(-4,-20,8,10,ink);box(-3,-19,6,7,mint)}if(k==='desk'){box(-12,-20,13,8,cream);box(4,-19,7,4,'#407180')}}
 g.restore()
}
