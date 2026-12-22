/* 240 × 160. Stage units project to integer sprite pivots. */
const px=v=>Math.round(v*5/8), ink2='#201a34';
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function sprite(x,y,rows,pal){
 let j=0;for(let row of rows.split('/')){for(let i=0;i<row.length;i++)if(pal[row[i]])rect(x+i,y+j,1,1,pal[row[i]]);j++}
}
function dotdisc(x,y,w,h,c){for(let i=-h;i<=h;i++){let a=round(w*Math.sqrt(1-i*i/(h+.3)**2));rect(x-a,y+i,a*2+1,1,c)}}
function framebox(x,y,w,h,c,shade,hi,border=ink2){
 rect(x,y,w,h,border);rect(x+1,y+1,w-2,h-2,shade);rect(x+1,y+1,w-3,h-4,c);
 if(hi){rect(x+1,y+1,w-3,1,hi);rect(x+1,y+1,1,h-4,hi)}
}
const skin={X:'#161528',a:'#793941',b:'#d37853',c:'#ffb371',d:'#ffdd98',e:'#fff4cd',W:'#ffffff',g:'#ffcf39',l:'#ffd697',B:'#354c83',D:'#1e284b',L:'#7096c0',R:'#b21f36',r:'#ff4135',f:'#ff9670',P:'#542646'};
const hairMan='..........X......../.........XWX..X..../.....X..XWWHXXWX.../.....XX.XWWWWWHX.../...X..XHXWWWWWHHXXX./...XXXXWWWWWWWWWHX./...XWWHWWWHWHWWMX../.XXXWWWWWHWWWHHMX../..XWWHWWHWWHHHMMXX./...XHHWHHWTHWMMMXX./..XHHWHMMT.HMXXMX../.XXMMMXMT..TX..XX../...XMT.X....T...X../....T..........T...';
const hairSide='...........XX....../...X.....XXHX..XX../...XX...XWWWHXXHX../....XHXXWWWWWWHX.../.XXXXXWWWHWWWWWWXX./..XWHWWWWWWWHWWWWHX/...XWWWHHWWWHHWHHXX./.XXHHWWWWWHHHMMMX../..XXMHHHHHMMHMXX.../...XHHHMMMXXMT..X../..XMMMXMMT..T....../...XMMTXX........../....XTX............';
const hairGirl='.......XXXXX......./.....XXHHWHHXX...../....XHWWWHHWWMX..../...XHWWWHHHWWWMX.../..XHHWWHHHHHWHHMX../..XHWHHWHHWWHHHMX../..XHHHHHHHHHHHHMX../..XHHHMMHHHHMMHMX../.XHHHMMTMMHHHTMMMX./.XHHMT..TMXMMT.MMX./.XHHM....T.XX..MMX./.XHM...........MMX./.XHM...........MMX./.XHM...........MMX.';
const hairKuro='.............XX..../.......XX..XXHX..../......XHHXXHHHX.XX./...X.XWHHHHWWWXXX../...XXWHHWHWWWHHHHX./..XHWHHHHHHHHHMXX../.XHHHWHHHMHHHMMHX../.XXHHHHHMMHHMMMX.../..XMMHHMMHMHMMXX.../..XMHMMTMXMMT..X.../.XMMMT..X.TT...MX../..XMT..........X...';
const heads={
 Shin:['#fffaff','#c6def3','#8195bf','#465985'],Haru:['#ffde67','#ff9130','#d54b22','#92253c'],Kuro:['#847cbb','#514987','#312956','#29223f'],
 'Lúcios':['#93d0fc','#4771b4','#2d3d74','#202141'],Jinichi:['#fff9aa','#ffe147','#f28527','#a44726'],Fumiko:['#fff4d5','#d8cadc','#9c91af','#6e5a83'],
 Mori:['#ef8270','#a23f4f','#61283a','#4a2038'],Aya:['#ffab56','#bb5a33','#713448','#442038'],Ren:['#bb7f54','#78444b','#4b2a40','#302037'],Yui:['#c0a5ff','#8954ba','#52377f','#392957'],Sora:['#be7c75','#794662','#513048','#30213a']};
const face='...XXXXXXXXX.../..XbcccccccbX../.XbcddddddccbX./.XcdddddddddcX./.XcaXdddddXacX./XbcWXWdddWXWcbX/XdcWXWdddWXWcdX/XbcWXWdcdWXWcbX/.XbccddddddcbX./..XcdddadddcX../...XbcdddcbX.../....XXbcbXX..../......XXX......';
const profile='..XXXXXXXXX../.XcbdddddcbX./XccdddddddcX./XcdddddXXddX./XcddddddWXX./XcdbdddddWXX./XbcdcddddWXcX/XbbbcddddddX./.XbcdddddadX./..XbbccddccX./....XXbbbXX../......XXX....';
function avatar(o){
 let {id,x,y,walk,back,left,down,awake,pj,guard,swing}=o;
 const hero=id==='Shin',girl=['Haru','Aya','Yui','Mori','Sora','Fumiko'].includes(id),long=id==='Haru'||id==='Yui',big=id==='Jinichi'||id==='Lúcios';
 const side=o.side||swing>0,beat=walk?Math.floor(t*12)%4:0,step=walk?[0,1,0,-1][beat]:0;
 const [W,H,M,T]=awake?['#ffffff','#efc0ff','#b76bf5','#713fc3']:heads[id]||heads.Ren;
 let b={...skin,W,H,M,T};let fabric=pj?['#a2b3dd','#6b7ab5','#384979']:id==='Lúcios'?['#8cab75','#476857','#304042']:id==='Jinichi'?['#9691ac','#4b4a68','#2d2742']:id==='Mori'?['#ffafa1','#d2525c','#833d4e']:id==='Fumiko'?['#e6c2ff','#b67fbc','#624e90']:id==='Sora'?['#ffffff','#d6ede8','#8ba2ba']:['#688eda','#314984','#20234a'];
 [b.L,b.B,b.D]=fabric;
 if(id==='Kuro'){b.R='#bd501d';b.r='#ffac15';b.f='#fff174'}
 if(girl){b.R='#186165';b.r='#2ac787';b.f='#a9ffb7'}
 if(awake||o.scar){b.B='#4c3080';b.L='#9e70e7';b.D='#301c54'}
 g.save();g.translate(px(x),px(y));
 dotdisc(0,0,9,2,'#291c465e');dotdisc(0,0,6,1,'#25162f66');
 if(left)g.scale(-1,1);if(down){g.translate(-15,-6);g.rotate(Math.PI/2)}
 if(awake)for(let i=0;i<12;i++){let z=round((i*7+t*31)%38);rect(round(sin(i*7+t)*11),-z,1,3,i%2?'#fbeaff':'#c875ff')}
 if(long){sprite(-9,-24,'..XHHHHHHHHHHHHX../.XHHHHHHHHHHHHHHX./.XHMMMMMMMMMMMMHX./.XHHMMMMMMMMMMHHX./XHMMMMMMMMMMMMMMHX/XHHMMMMMMMMMMMMHHX/XHMMMMMMMMMMMMMMHX/XHHMMMMMMMMMMMMHHX/XHMHMMMMMMMMMMHMHX/XHHMMMMMMMMMMMMHHX/XHMMMMMMMMMMMMMMHX/XHHMMMMMMMMMMMMHHX/XHMMTMMMMMMMMTMMHX/XMMTXTTTTTTTTXTMMX/XMTX.XTTTTTTX.XTMX/XX....XXXXXX....XX',b)}
 if(big)g.translate(0,-1);
 // Boots, separate stride and trailing foot.
 for(let d of [-1,1]){
 let a=step*d,offset=side?(step?d*4:d*2):d*3;
 if(side&&step){
    for(let j=0;j<6;j++){
      let u=round(d*(2+j*.55)),v=-12+j;
      rect(u-2,v,5,2,skin.X);rect(u-1,v,3,1,girl?skin.c:b.B)
    }
  }
  g.save();g.translate(offset,a<0?-2:0);if(d<0&&!side)g.scale(-1,1);
 if(girl&&!big){sprite(-2,-10,'XccX/XdcX/XbcX/XDDX/XLX./XBDX/XBDX/XBDX',b)}
 else{sprite(-3,-11,'XBBBXX/XLBBDX/XLBBX./XBBBDX/XBBDDX/XBBDDX/XBBDDX/.XDDX./.XXXX.',b)}
 sprite(-3,-4,hero&&!pj?'.XXXX../.XrfXX./.XRrrrX/XWWWWXX/XXXXXX.':'.XXXX../.XLBDX./.XDDDBX/XMMMMXX/XXXXXX.',{...b,W:'#fff1c8',M:'#675065'});g.restore()
 }
 g.translate(swing>0?2:0,-2-Math.abs(step)-(walk?0:sin(t*3+x)>.65?1:0));
 if(side&&walk)g.translate(1,0);
 if(girl)rect(-5,-10,11,3,b.D);
 if((hero&&!pj)||id==='Kuro'){
 let k=round(sin(t*7)*1.4);sprite(-16,-20+k,'...XXXXX......./..XfrrrXXX..XXX/.XrrRRrrrrXXrrX/XrRXXXRRrrrrRRX/XX...XXXRRRRXX./........XXXX...',b)}
 sprite(-6,-15,back?'..XXXXXXXX../.XLLBBBBBDX./XLBBBBBBBDDX/XBBBBBBBBDDX/XBBDBBBBBDDX/.XBBBBBBDDX./.XBBDBBDBDX./.XBBBBBBDDX./.XDDDDDDDDX./..XXXXXXXX..':pj?'..XXXXXXXX../.XLLLDDLLBX./XLLBBBBBBBDX/XBBBBBBBBBDX/XBBBBBBBBBDX/.XBBBBBBBDX./.XDBBBBBBBX./.XBBBBBBBBX./.XDDDDDDDDX./..XXXXXXXX..':'..XXXXXXXX../.XLLcddcBLX./XLBBXeeXBBDX/XBBBBeRBBDDX/XBLBDerBDBDX/.XBBBerBDDX./.XBBgeRBgDX./.XBBDeeBDDX./.XBDDXXDDDX./..XXX..XXX..',b);
 if(girl&&id!=='Fumiko'&&id!=='Sora')sprite(-6,-9,'.XBBBBBBDDX./.XDBDBDBDDX./XBBDBDBDBDDX/XDDDDDDDDDDX/XXXXXXXXXXXX',b);
 for(let d of [-1,1]){g.save();g.translate(d*5+(side?step*d*2:0),-14+step*d);if(d===-1)g.scale(-1,1);
 if(swing>0&&d===1)g.rotate(-Math.PI/2);else if(guard)g.rotate(Math.PI/2);else if(side&&walk)g.translate(-step*2,0);
 sprite(-1,0,'XX.../XLBX./XBBX./XBDDX/.XBDX/.XDDX/.XggX/.XdcX/XddcbX/XccbX./.XXX..',{...b,g:pj?b.B:'#ffcd54',d:o.scar?'#ca73f8':skin.d,c:o.scar?'#7b3dc4':skin.c});g.restore()}
 if(!pj){sprite(-5,-16,hero||id==='Kuro'?'.XXXXXXXX./XfrrrrrrrX/XrRRRrrRRX/.XRRRRRXX./..XXXXX...':'.XXXXXXXX./XrrXffXrrX/XRrrXXrrRX/.XXrrrrXX./...XrrX...',b)}
 let dy=girl?-1:id==='Kuro'?-1:0;g.translate(0,dy);
 if(back){
 dotdisc(0,-20,7,6,ink2);dotdisc(0,-21,6,6,M);dotdisc(0,-23,6,5,H);
 }else{
 let fp={...skin};if(awake){fp.X='#401049';fp.W='#ffe9ff'}
 sprite(side?-6:-7,-26,side?profile:face,fp);
 }
 let hair=girl?hairGirl:hero||id==='Jinichi'?hairMan:hairKuro;
 if(side&&!girl)hair=hairSide;
 sprite(-9,-33+(girl?2:0)+(hair===hairKuro?2:0),hair,b);
 if(back){sprite(-7,-24,'XHHHHHHHHHHHHHX/XHHHHHHHHHHHHHX/XHHMHHHHHHHHMHX/.XHMMHHHHHHMMX./.XMMMMHMHHMMMX./..XMMMTMMMTMX../...XXTXTTXTX.../.....X.XX.X....',b)}
 if(!back){
 const iris=awake?'#bf36e9':id==='Haru'?'#008558':'#974823';
 for(const x of side?[2]:[-5,2]){
 rect(x,-22,4,1,skin.X);rect(x,-21,4,3,skin.W);rect(x+(x<0||side?2:0),-21,2,3,skin.X);rect(x+(x<0||side?2:0),-19,1,1,iris);
 rect(x+(x<0||side?0:3),-23,1,1,skin.X);
 }
 if(!side){rect(-1,-17,2,1,skin.a);rect(0,-19,1,1,skin.c)}
}
 if(id==='Haru')sprite(-10,-27,'XX..XX/XfXXfX/XrrfrX/.XRrX./.XrXrX/.XX.XX',b);
 if(id==='Mori'&&!back){rect(-5,-20,11,1,ink2);rect(-5,-19,4,1,'#ffe7ab');rect(2,-19,4,1,'#ffe7ab')}
 if(o.pipe&&!swing){for(let i=0;i<16;i++){let x=6+round(i*.35);rect(x,-7-i,3,1,ink2);rect(x+1,-7-i,1,1,'#d1e6fc')}}
 if(guard){for(let i=0;i<15;i++)rect(10+round(sin(i*.21)*3),-17+i,1,1,'#a1ffff')}
 g.restore()
}
const outline='#3b344e',stone='#8688a3',paper='#fff4cb',bark='#69364a';
function panes(x,y,w,h){
 framebox(x,y,w,h,'#80d7f2','#2d6eac','#ddfff8','#35496c');
 rect(x+2,y+2,w-4,4,'#589bd3');rect(x+2,y+h-6,w-4,3,'#acedef');
 for(let a=0;a<h-5;a++){let u=x+3+(h-6-a);if(u<x+w-4)rect(u,y+a+2,3,1,'#d7fff5');if(u+6<x+w-3)rect(u+6,y+a+2,1,1,'#c4f4fa')}
 for(let i=13;i<w-3;i+=14){rect(x+i,y+1,2,h-2,'#466098');rect(x+i+1,y+2,1,h-3,'#faf8d8')}
 rect(x,y+h-2,w,1,'#f7f6e2')
}
function pave(width,height,top,wood,fire){
 for(let y=top,j=0;y<height;y+=wood?8:12,j++)for(let x=(j%2?0:-12);x<width;x+=wood?32:24){
 let k=noise(15+x+y*9),w=wood?32:24,h=wood?8:12;
 let q=wood?['#b3744a','#ebaa68','#ffcc78','#d78b54']:fire?['#694264','#a3636b','#c87b69','#875562']:['#95a0c3','#c7d8e3','#e9f3ec','#b3c6db'];
 rect(x,y,w,h,q[0]);rect(x,y,w-1,h-1,q[1]);rect(x,y,w-1,1,q[2]);rect(x,y,1,h-1,q[2]);
 if(k>.3){rect(x+3+round(k*8),y+3,wood?9:2,1,q[3]);rect(x+2,y+5,wood?5:1,1,q[3])}
 if(k>.78)rect(x+5,y+4,4,1,q[2]);
 }
}
function shrub(x,y,rose=false,r=13){
 let [d,m,h,s]=rose?['#8c3c74','#dd558e','#ff98b0','#ffe1c9']:['#1e5c55','#329054','#83c747','#d5e962'];
 dotdisc(x,y,r,r-3,outline);dotdisc(x,y-1,r-1,r-4,d);
 for(let j=0;j<19;j++){
  let u=x+round(sin(j*4)*(r-4)*noise(j*3)),v=y+round(cos(j*4)*(r-5)*noise(j))-2;
  dotdisc(u,v,4,3,m);rect(u-3,v-2,5,2,h);rect(u-2,v-3,3,1,h);rect(u-2,v-3,2,1,s);rect(u+2,v,1,1,h)
 }
}
function plant(x,y){framebox(x-5,y-8,11,9,'#dd6841','#a63d34','#ffb553');framebox(x-7,y-10,15,5,'#f48d45','#b04e48',paper);shrub(x,y-15,false,9)}
function treeAt(x,y,rose){
 dotdisc(x+3,y,16,4,'#25346250');framebox(x-4,y-24,9,25,'#a56343','#67374a','#e48b48');
 rect(x-5,y-2,3,2,bark);rect(x+3,y-2,3,2,bark);
 for(let d of [-1,1])for(let i=0;i<10;i++)rect(x+i*d-1,y-10-i,3,3,bark);
 for(let [u,v,r] of [[-10,-21,11],[9,-22,12],[0,-29,15],[-3,-18,11]])shrub(x+u,y+v,rose,r)
}
function banner(x,y,w,s,c){
 framebox(x,y,w,13,c,outline,paper);g.font='bold 8px monospace';g.textAlign='center';g.fillStyle='#313752';g.fillText(s,x+round(w/2),y+10);g.fillStyle='#fffcd5';g.fillText(s,x+round(w/2),y+9)
}
function entry(x,y,panel,wood=false){
 framebox(x-11,y-31,23,32,'#484460','#554360','#cdb19a');
 framebox(x-9,y-29,19,29,panel,'#353b5e','#f2d196');
 if(wood){framebox(x-7,y-26,15,13,panel,'#864539','#e69953',bark);framebox(x-7,y-9,15,7,panel,'#864539','#e69953',bark)}
 else panes(x-7,y-26,15,16);
 rect(x+5,y-12,3,2,ink2);rect(x+5,y-12,2,1,'#ffec6c');
 framebox(x-12,y,25,4,'#9d9eb6','#595a78',paper)
}
function shop(x,y,i){
 let w=70,theme=i%6,clr=['#d54a48','#12a384','#eb812c','#598bc1','#d85274','#634eb7'][theme],wall=['#f6b570','#fcf2cb','#ffdf94','#93cef1','#ffba96','#dbb9ec'][theme];
 rect(x,0,w,y,outline);rect(x+1,0,w-2,y-3,wall);rect(x+2,0,4,y-1,'#ffffff5c');rect(x+w-6,0,5,y-1,'#6c40554f');
 for(let j=0;j<3;j++)panes(x+6+j*20,-5,18,17);
 rect(x,11,w,4,'#9a5e57');rect(x,12,w,1,paper);
 for(let j of [4,46]){panes(x+j,y-26,20,22);for(let i=0;i<6;i++){let u=x+j+2+i*3;rect(u,y-11-i%3,2,i%3+5,[paper,clr,'#f99537'][i%3])}}
 entry(x+35,y-2,theme===2?bark:'#526692');
 for(let i=0;i<10;i++){let u=x+i*7;rect(u,y-33,7,8,i%2?paper:clr);rect(u,y-33,7,1,'#ffffffa0');rect(u,y-28,7,4,outline);rect(u+1,y-28,5,3,i%2?'#ffcf88':clr)}
 let names=n===3?['NORI','MANGA','YUME','','CAFÉ','AOI','MEIRYO']:['SUSHI','MART','RAMEN','','CAFÉ','MORI','EKI'];
 banner(x+10,y-47,50,names[i],clr);
 if(theme===2||theme===0){for(let u of [x+4,x+64]){rect(u,y-25,1,7,outline);dotdisc(u,y-17,4,6,bark);dotdisc(u,y-17,3,5,'#ef3d32');rect(u-2,y-19,1,4,'#ffb445');rect(u-1,y-17,3,1,ink2);rect(u,y-18,1,3,ink2)}}
 if(theme===5){
   for(let j=0;j<2;j++){let u=x+3+j*44;framebox(u,y-25,21,23,'#69425b','#413552','#eeb478');for(let k=0;k<3;k++){for(let a=0;a<6;a++)rect(u+2+a*3,y-22+6*k,2,4,[paper,'#70cedb','#f78363','#ffc456'][(a+k)%4]);rect(u+1,y-18+6*k,18,1,'#cf8249')}}
  }
 if(theme===4){framebox(x+47,y-21,17,17,'#225451','#133f48','#fabb64');for(let j=0;j<3;j++)rect(x+50,y-17+j*4,8+j%2*3,1,paper);rect(x+51,y-9,4,2,'#ffe187')}
 if(theme===1){for(let j of [0,1,2])rect(x+1,y-35+j*2,68,2,['#1b9767','#fffdec','#e94a3f'][j]);framebox(x+55,y-20,12,21,'#d94347','#9b3039','#ff7756');for(let j=0;j<3;j++)for(let k=0;k<3;k++)rect(x+57+k*3,y-17+j*3,2,2,k===1?'#83e7ff':paper);rect(x+58,y-6,6,2,ink2)}
 if(theme===4||theme===0)plant(x+12,y+3)
}
function road(w,h,top){
 rect(0,0,w,h,'#92d9fa');pave(w,h,top,false,false);
 for(let x=210;x<280;x+=9){let y=round(noise(x)*29)+2;rect(x,y,10,top-y,'#6788bb');for(let i=y+3;i<top;i+=5)rect(x+2,i,5,2,'#c9edf1')}
 for(let i=0;i<7;i++)if(i!==3)shop(i*70,top,i);
 rect(210,top-6,70,h,'#485677');rect(212,top-6,66,h,'#646e8c');
 for(let i=0;i<43;i++){let u=214+round(noise(i)*58),y=top+round(noise(2*i)*(h-top));rect(u,y,2,1,'#565f80')}
 for(let x of [208,279]){rect(x,top-6,3,h,'#565671');rect(x,top-6,1,h,'#fff4da')}
 for(let y=top;y<h;y+=15)rect(244,y,2,9,'#fff5a3');
 for(let x=214;x<278;x+=8)rect(x,99,5,30,'#e8e8d6');
 for(let x=0;x<w-4;x+=8)if(x<204||x>277){rect(x,110,7,6,'#e4a03e');rect(x,110,7,2,'#ffda57');rect(x,113,7,1,'#ffeb76')}
 for(let i=0;i<6;i++){let x=[3,83,180,295,375,445][i];framebox(x,h-15,44,12,'#c9a281','#865761','#ffecbf');for(let j=0;j<4;j++)shrub(x+6+j*10,h-14,false,8)}
 if(n===3){
   for(let v of [0,140,350]){for(let j=0;j<4;j++){let u=v+3+j*7;rect(u,top-3,6,4,'#649741');rect(u+1,top-4,2,2,'#fff8bd');rect(u+3,top-3,2,2,'#f57782')}}
   rect(0,0,w,6,outline);for(let x=0;x<w;x+=13){rect(x,0,11,5,'#8fb9d7');rect(x,0,3,4,'#d1f9f5')}for(let x=8;x<w;x+=53){rect(x,5,1,7,outline);dotdisc(x,14,4,5,bark);dotdisc(x,14,3,4,'#ff7261');rect(x-2,12,2,3,'#ffcd73')}}
}
function flatroom(w,h,top,kind){
 const hot=kind==='fire',home=n===0,wood=kind==='wood'||n===5||n===14;
 pave(w,h,top,wood,hot);
 rect(0,0,w,top,hot?'#883b47':home?'#ffe7aa':n===15?'#d4fcfc':'#fae4b1');
 for(let x=0;x<w;x+=16){rect(x,0,1,top,hot?'#7e3746':'#ac797029');rect(x+1,0,1,top,'#ffffff30')}
 rect(0,top-13,w,13,hot?'#65334b':wood?'#b86d49':'#579da2');rect(0,top-14,w,2,outline);rect(0,top-13,w,1,paper);rect(0,top-3,w,3,outline);rect(0,top,w,4,'#36244d30');
 for(let x=0;x<w;x+=8)rect(x,top-12,1,9,'#4831424f');
 rect(0,0,w,5,bark);rect(0,3,w,2,'#f28e58');
 if(home){
  framebox(12,9,26,25,'#69c3e3','#7a5660',paper);
  dotdisc(30,16,4,4,'#ffe16c');for(let x=14;x<36;x+=4){let y=20+round(noise(x)*6);rect(x,y,4,30-y,'#355e94');rect(x+1,y+2,2,1,paper)}
  panes(51,9,69,35);framebox(46,6,79,4,'#934036','#673541','#ffd670');
  for(let x of [48,111]){for(let i=0;i<8;i++)rect(x+i,10,1,34-i%3,i%3?'#24918c':'#70d7ad');rect(x,32,8,2,'#fcdf6d')}
  for(let k=0;k<2;k++)for(let y=0;y<46;y++){let x=57+k*31-round(y*.8);rect(x,top+y,25,1,'#fffaad44')}
  framebox(184,10,32,10,'#cb8144','#8f4d47','#ffdf9a');
  for(let i=0;i<8;i++)rect(186+i*3,8-i%3,2,8+i%3,['#4686b6','#fd654b','#f2be64'][i%3]);
  for(let x of [0,w-7]){rect(x,0,7,h,outline);rect(x+1,0,5,h,'#975347');rect(x+2,0,1,h,'#ed985a')}
  framebox(75,95,125,51,'#397c9f','#2d5478','#88d5c5');rect(78,98,118,44,'#fff19c');rect(80,100,114,40,'#488d9c');rect(82,102,110,36,'#337399');
  for(let x=86;x<192;x+=9)for(let y of [104,135]){rect(x-2,y,5,1,'#ffd474');rect(x,y-1,1,3,'#fff3ac')}
  plant(18,145);plant(w-21,148);framebox(w-54,81,45,10,'#cb4841','#893b43','#f99157');
 }else{
 for(let x=8;x<w;x+=64){
  panes(x,top-46,43,27);if(hot){rect(x+2,top-44,39,22,'#da533c');for(let j=0;j<8;j++)rect(x+2+j*5,top-33-round(noise(j)*11),4,11+round(noise(j)*11),'#ff933f')}
  if(n===4||n===6)for(let j=0;j<2;j++){let u=x+41+j*11;framebox(u,top-31,12,30,hot?'#895266':'#6295b7','#485476','#b0e2eb');for(let k=0;k<3;k++)rect(u+3,top-27+k*2,6,1,outline);rect(u+2,top-15,2,3,paper)}
 }
 if(n===5||n===14){framebox(57,9,107,38,'#2a655a','#174449','#a96c44');for(let i=0;i<6;i++)for(let j=0;j<6;j++)rect(63+i*14,15+j*4,round(3+noise(i+j)*10),1,'#b7d9b9');rect(93,43,9,1,paper);rect(153,11,8,8,paper)}
 if(n===5){dotdisc(186,21,10,10,outline);dotdisc(186,21,8,8,paper);rect(185,15,2,7,ink2);rect(186,21,5,1,ink2);rect(185,20,2,2,'#ed513b')}
 if(n===12)for(let j=0;j<3;j++)rect(0,6+3*j,w,3,['#198763',paper,'#f28534'][j]);
 if(n===15){framebox(107,12,22,21,paper,'#85adbd','#ffffff');rect(115,15,5,14,'#df3946');rect(110,20,15,4,'#df3946')}
 if(n===16){for(let i=0;i<3;i++){let x=85+i*27;framebox(x,12,21,28,['#4ba4be','#ea7370','#f2be46'][i],bark,paper);dotdisc(x+10,22,5,5,paper);rect(x+4,30,12,4,'#5b8e59')}}
 if(n!==6&&n!==5)for(let x=43;x<w;x+=138)plant(x,top+3)
 }
}
function courtyard(w,h,top){
 rect(0,0,w,h,'#993454');for(let i=0;i<6;i++)rect(0,i*11,w,11,['#6c305c','#903252','#be424b','#eb5b36','#ff9741','#ffc451'][i]);
 for(let x=0;x<w;x+=18){let y=15+round(noise(x)*22);rect(x,y,18,top-y,'#492742');rect(x,y,15,top-y,'#74394b');for(let i=0;i<3;i++)for(let j=0;j<3;j++){rect(x+2+i*5,y+4+j*8,3,6,'#41223d');if(noise(i*j+x)>.48)rect(x+2+i*5,y+6+j*8,3,4,'#ff8e40')}}
 pave(w,h,top,false,true);dotdisc(round(w/2),top+17,49,13,'#824457');dotdisc(round(w/2),top+17,38,10,'#4d2b46');
 for(let j=0;j<27;j++){let x=w/2,y=top+17;for(let i=0;i<55;i++){x+=cos(j*6.1)*1.8+sin(j*i);y+=sin(j*6.1)*.86+cos(j*i);if(y>=top)rect(x,y,2,1,'#523150')}}
}
function buildStage(scene){
 let c=document.createElement('canvas'),w=c.width=px(scene.w),h=c.height=Math.max(160,px(scene.h)),u=px(scene.top),old=g;
 g=c.getContext('2d');g.imageSmoothingEnabled=false;
 if(n===2)alleyArt(w,h,u);else if(scene.kind==='city')road(w,h,u);
 else if(scene.kind==='yard')courtyard(w,h,u);
 else flatroom(w,h,u,scene.kind);
 g=old;return c
}
function objectArt(o){
 let {x,y,k,name}=o;x=px(x);y=px(y);
 if(k==='tree'){treeAt(x,y,n===3);return}
 if(k==='exit'||k==='door'){
  if(scene.kind==='city')return;
  entry(x,y,n===0?'#ca7544':'#537a9b',n===0);
  if(n!==0)banner(x-17,y-42,35,name,'#247588');return
 }
 dotdisc(x+2,y,12,2,'#37244d5a');
 if(k==='bed'){
  framebox(x-19,y-36,38,37,'#cf794b','#8b4550','#ffc06b');framebox(x-17,y-33,34,29,paper,'#af95a4','#fffcef');
  framebox(x-12,y-34,24,10,'#fff5d9','#b5bcce','#fff');framebox(x-18,y-24,36,21,n===15?'#94ddd7':'#2983b7','#315886','#79dde1');
  rect(x-16,y-21,32,3,'#d1f8ef');rect(x-14,y-18,2,9,'#5dbbcb');rect(x+11,y-15,2,8,'#22618f');rect(x+10,y-7,4,1,'#22618f');
 }else if(k==='closet'||k==='shelf'||k==='altar'){
  let fr=n===0&&k==='shelf',a=k==='altar',w=fr?22:32;
  let q=x-w/2;
  framebox(q,y-34,w,35,fr?'#e1f5f4':a?'#694155':'#b56543',fr?'#82a7c2':bark,fr?'#fff':'#ffce76');
  framebox(q-1,y-36,w+2,5,fr?'#f4fbf5':'#cf7a42',fr?'#afc9db':bark,paper);
  if(fr){rect(q+1,y-22,w-2,2,'#587095');rect(q+3,y-29,2,5,'#3d6094');rect(q+3,y-18,2,6,'#3d6094');rect(q+9,y-28,4,4,'#e54f42');rect(q+12,y-16,5,7,'#ffcd57')}
  else if(k==='closet'){for(let i=0;i<2;i++){
    let u=q+2+i*14;framebox(u,y-30,14,27,'#d98247','#8f4242','#ffa952',bark);rect(u+3,y-26,8,13,'#b95937');rect(u+4,y-25,7,12,'#cb6b38');rect(u+2+i*8,y-11,3,2,'#ffea69')
  }}else if(a){
    rect(q+3,y-31,26,19,'#38243b');framebox(x-5,y-29,10,16,'#955f48','#503048','#ffbd37');
    for(let d of [-1,1]){let u=x+d*9;rect(u-1,y-20,3,8,'#ffeac4');rect(u,y-24,1,4,'#ffbd36');rect(u-1,y-22,3,2,'#ff793e')}
    framebox(q-1,y-12,34,5,'#bf5742',bark,'#ffcd62');rect(x-4,y-15,8,3,'#ffd059');rect(x-2,y-17,4,2,'#ffef9e')
  }else{for(let j=0;j<3;j++){rect(q+2,y-30+j*9,28,8,outline);for(let i=0;i<9;i++){let v=round(noise(j+i)*3);rect(q+3+i*3,y-29+j*9+v,2,7-v,['#ff8257','#57aab4','#ffdb77','#dce1ee','#8766a9'][(i+j)%5])}}}
 }else if(k==='desk'||k==='phone'||k==='table'){
  const bench=k==='table'&&scene.kind!=='wood',w=k==='phone'?18:bench?30:24;
  let u=x-w/2;for(let a of [u+2,u+w-5])framebox(a,y-10,4,11,'#8f5146','#4c3651',paper);
  if(bench){framebox(u,y-17,w,10,'#bb5f3e','#823e43','#ffab4b');rect(u+1,y-13,w-2,1,'#6d3b39')}
  framebox(u-1,y-12,w+2,10,'#de854c','#9e4a41','#ffdc84');rect(u+1,y-8,w-2,1,'#f0a44f');
  if(k==='desk'&&(n!==5||x%3===1)){framebox(x-9,y-13,11,7,paper,'#ccb7a3','#fff');rect(x-7,y-11,6,1,'#cc9880');rect(x+4,y-12,4,5,'#287d9d');rect(x+5,y-13,3,2,paper)}
  if(k==='phone'){framebox(x-3,y-14,7,10,'#38547d','#2a324b','#82f2ff');rect(x-2,y-12,5,5,'#59efff');rect(x,y-6,1,1,paper)}
 }else if(k==='rock'){
  sprite(x-11,y-12,'........XXXXXX......../......XXLLLHHHXX....../....XXLLLHHHHHMMX...../...XLLHHHHHMMMMMMX..../..XLLHHHHHMMMMMDDX..../.XLLHHHHMMMMMMDDDDXX../.XLHHHMMMMMMMDDDMMMDX./XHHHMMMMMMMMDDDDMMDDX./XHMMMMMMMDDDDDMMDDDDX./XMMMMMMDDDDDDDDDDDDDX./XMMDDDDDDDDDDDDDDDXX../.XXXXXXXXXXXXXXXXX....',{X:ink2,L:'#f2b38a',H:'#c47c71',M:'#9b5d6b',D:'#673e5b'});
 }else if(k==='page'||k==='photo'){framebox(x-4,y-8,9,9,paper,'#edb84e','#fff');rect(x-2,y-6,5,3,k==='photo'?'#51c6eb':'#d5824e')}
 else if(k==='clock'){dotdisc(x,y-8,8,8,ink2);dotdisc(x,y-8,7,7,paper);rect(x,y-14,1,7,ink2);rect(x-3,y-8,4,1,ink2)}
 else if(k==='rift'){for(let i=0;i<5;i++)dotdisc(x,y-20,round(10+2*sin(t*4+i))-i,21-i,['#70234e','#fa3859','#ffae63','#ae1b5c','#1d102c'][i])}
 else if(k==='pipe'){for(let i=0;i<18;i++){let v=y-2-round(i/3);rect(x-9+i,v-2,1,4,outline);rect(x-9+i,v-1,1,2,'#b6d9ed')}}
}
function pointer(a){
 let h={door:45,exit:45,closet:39,shelf:39,altar:39,npc:39,rift:42}[a.k]||17;
 if(scene.kind==='city'&&!a.id&&a.k!=='page'&&a.k!=='photo')h=27;
 if(!a.main&&!a.down&&a!==near&&a.k!=='page'&&a.k!=='photo')return;
 let x=px(a.x),y=px(a.y)-h+round(sin(5*t)*1.3);
 sprite(x-4,y-6,'XXXXXXXXX/XHHHHHHHX/.XMMMMMX./..XMMMX../...XDX.../....X....',{X:ink2,H:'#fffac2',M:a.main?'#ffcd24':a.down?'#ff684e':'#57ffdc',D:'#ef742d'})
}
let dragonFrames=[];
function renderBoss(x,y,flash){
 const k=flash>0?1:0;
 if(!dragonFrames[k]){
 let can=document.createElement('canvas');can.width=144;can.height=72;
 const prev=g;g=can.getContext('2d');
 wyrmRows.forEach((row,j)=>{for(let i=0;i<144;i++)if(row[i]!=='.')rect(i,j,1,1,k?'#fff7c3':wyrmColors[parseInt(row[i],16)])});
 dragonFrames[k]=can;g=prev
 }
 g.save();g.scale(1.6,1.6);g.translate(px(x),px(y)+round(sin(t*3)));
 dotdisc(0,-1,49,6,'#33162f80');
 let f=dragonFrames[k],v=round(sin(t*2)*3);
 for(let i=0;i<144;i++){let u=Math.max(0,Math.abs(i-72)-36)/36;g.drawImage(f,i,0,1,72,i-72,-72+round(v*u),1,72)}
 g.restore()
}
function titleArt(){
 let colors=['#231a4f','#382874','#513588','#73408a','#9f477f','#c65773','#ed7768','#ffa366','#ffcf74','#ffdf86'];
 for(let i=0;i<10;i++)rect(0,i*12,240,12,colors[i]);
 for(let i=0;i<42;i++)rect(round(noise(i*7)*240),round(noise(i)*58),1,1,i%3?'#9e89c7':'#fffad2');
 dotdisc(176,66,31,31,'#ffb458');dotdisc(176,66,28,28,'#ffed96');dotdisc(176,66,25,25,'#fff4ba');
 for(let i=0;i<16;i++){let x=round((t*3+i*79)%300)-45,y=round(noise(i+3)*68)+20;rect(x,y,round(noise(i+5)*42),2,'#ff9a86');rect(x+9,y-2,12,2,'#ff9a86')}
 for(let i=0;i<3;i++){
 let roof=['#945080','#57366e','#322655'][i];rect(0,116+i*12,240,45,roof);
 for(let x=0;x<240;x+=11){
 let y=round(81+i*12+noise(x+i)*34);rect(x,y,12,46,roof);rect(x+3,y-3,4,4,roof);
 for(let j=0;j<8;j++)for(let a=0;a<3;a++)if(noise(j*8+a+x)>.45)rect(x+1+a*3,y+2+j*4,2,2,['#f69279','#ffbd76','#6397c7'][i]);
 }}
 for(let i=0;i<60;i++){let d=round(i*i*.003);for(let s of [-1,1])rect(217+s*d,48+i,2,1,'#4e2256');if(i%8===0)rect(217-d,48+i,d*2+1,1,'#4e2256')}
 rect(216,37,2,17,'#4e2256');rect(216,37,2,2,'#ff483e');rect(209,79,17,4,'#481f4c');
 rect(0,143,240,17,ink2);rect(0,143,240,2,'#b56870');rect(0,125,240,2,ink2);for(let i=0;i<240;i+=15)rect(i,126,2,18,ink2);
 g.save();g.translate(178,144);g.scale(-2,2);avatar({id:'Shin',x:0,y:0,back:true});g.restore();
 for(let y=0;y<160;y++)for(let x=0;x<138;x+=2)if(x<80||noise(x+y*29)>.45)rect(x+(y%2),y,1,1,'#1c133a44')
}
function alleyArt(w,h,u){
 pave(w,h,u,false,false);
 rect(0,0,w,u,'#402d57');
 for(let y=1;y<u;y+=6)for(let x=-(y%2)*4;x<w;x+=13)rect(x,y,12,5,noise(x+3*y)>.5?'#786282':'#6d557b');
 for(let x of [12,74,190,252]){framebox(x,-3,7,u+4,'#8c8ead','#4c547f','#c7cde0');for(let j=0;j<3;j++)framebox(x-2,j*21+4,11,5,'#686b8c','#525473','#a3abc7')}
 for(let x of [30,w-60]){framebox(x,12,42,33,'#9096ac','#554b73','#cad5e3');for(let y=0;y<6;y++)rect(x+3,16+y*4,36,2,'#4e4766');framebox(x,43,37,23,'#337678','#21425a','#5b9e91');framebox(x-2,40,41,7,'#438b85','#254f62','#99c893')}
 framebox(100,6,70,61,'#4a405f','#654565','#d76767');for(let y=11;y<65;y+=4)rect(104,y,62,2,'#77617d');
 rect(0,0,w,h,'#280f4a5c')
}
function petals(w){
 for(let i=0;i<17;i++){
 let x=round((t*14+noise(4+i)*w+sin(t*1.3+i*5)*7+w)%w),y=round((noise(i)*175+t*12)%174);
 rect(x,y,2,1,'#ff8ba5');rect(x+1,y-1,1,1,'#fff0c8')
 }
}
