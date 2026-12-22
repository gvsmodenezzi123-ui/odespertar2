'use strict';
const $=s=>document.getElementById(s),ctx=$('screen').getContext('2d'),W=384,H=256,ink='#141a34',cream='#fff2ca',gold='#ffcd62',mint='#65ffd7',purple='#cb99ff',pi=Math.PI;
let g=ctx,t=0;
const round=Math.round,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sin=Math.sin,cos=Math.cos,noise=n=>{let z=sin(78.423*n+3.14)*10004;return z-Math.floor(z)};
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,c,outline=0){g.beginPath();g.ellipse(round(x),round(y),Math.abs(w),Math.abs(h),0,0,2*pi);if(outline){g.lineWidth=outline;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(round(a[i]),round(a[i+1]));g.closePath();g.fill()}
function line(c,x,y,u,v,w=1){let d=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=d;i++)box(x+(u-x)*i/d,y+(v-y)*i/d,w,w,c)}
function type(s,x,y,c=cream,size=7){g.font='bold '+size+'px monospace';g.textAlign='center';g.fillStyle=c;g.fillText(s,round(x),round(y))}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x+r*0,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,f)}
