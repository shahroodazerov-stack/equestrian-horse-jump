// The boards of the fences at Baji Koen were printed or sprayed, not built: windows on a black skyline,
// the joints of a stone parapet, checks, cloth patterns round the columns, one red thread. In metres of the
// board, y upwards.
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos,min,max}=Math
const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const box=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const line=(c:Pen,k:string,w:number,p:readonly P[])=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
// Spray: many faint dots instead of a clean wash.
const mist=(c:Pen,r:()=>number,k:string,n:number,at:()=>P,s:number,a=.05)=>{c.fillStyle=k;for(let i=0;i<n;i++){const [x,y]=at();c.globalAlpha=a*(.4+r());c.beginPath();c.arc(x,y,s*(.3+r()),0,2*PI);c.fill()}c.globalAlpha=1}
// ---- the skyline ----
// Houses from left to right: width and height in metres. The saw follows the same list.
export const city:readonly P[]=[[.16,.20],[.10,.30],[.14,.16],[.20,.34],[.09,.24],[.16,.42],[.08,.30],[.22,.22],[.12,.38],[.10,.46],[.18,.28],[.13,.36],[.24,.40],[.10,.33],[.16,.50],[.12,.44],[.20,.31],[.14,.24],[.10,.40],[.19,.35],[.12,.20],[.16,.30],[.21,.44],[.11,.36],[.15,.26],[.18,.38],[.13,.22],[.20,.30]]
export const towers:readonly P[]=[[.34,1.62],[.26,.74],[.24,.50]]
const windows=(c:Pen,r:()=>number,x:number,w:number,h:number,s:number)=>{
 const nx=max(1,Math.round((w-.03)/s)),ny=Math.floor((h-.10)/(s*1.35)),dx=(w-.03)/nx
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(r()<.34)continue;const lit=r();c.globalAlpha=.55+.45*r();box(c,lit<.8?'#e9ecea':'#b9c4cc',x+.015+dx*(i+.24),h-.05-(j+1)*s*1.35+s*.3,dx*.52,s*.72);c.globalAlpha=1}
}
const houses=(c:Pen,r:()=>number,list:readonly P[],W:number,H:number,s:number)=>{
 box(c,'#14181d',0,0,W,H);let x=0
 for(const [w,h] of list){box(c,r()<.5?'#171c22':'#1f262d',x,0,w,h);line(c,'#0b0d10',.006,[[x,0],[x,h],[x+w,h],[x+w,0]]);windows(c,r,x,w,h,s);x+=w}
 mist(c,r,'#8d98a1',Math.round(W*420),()=>[W*r(),.09*r()*r()+.02*r()],.045,.05)
}
// ---- the stone parapet ----
// The arch in the panel: half its width, how high it stands at the middle and at the ends.
export const arch={half:1.42,top:.33,foot:.045}
export const archAt=(x:number)=>{const u=min(1,Math.abs(x)/arch.half);return arch.foot+(arch.top-arch.foot)*Math.sqrt(max(0,1-u*u*.98))}
const tones=['#a89c94','#9c8f88','#b3a79d','#93868a','#a3948a']
const stones=(c:Pen,r:()=>number,x0:number,y0:number,w:number,h:number,rows:number,size:number)=>{
 box(c,'#5d5350',x0,y0,w,h);const dh=h/rows
 for(let j=0;j<rows;j++)for(let i=-1;i<w/size+1;i++){const a=x0+(i+(j&1)*.5)*size+.02*(r()-.5),b=a+size-.006,y=y0+j*dh;const p=max(x0,a),q=min(x0+w,b);if(q-p<.02)continue
  box(c,tones[Math.floor(r()*5)],p,y+.003,q-p,dh-.006);c.globalAlpha=.30;box(c,'#d8cdc2',p,y+dh-.014,q-p,.009);c.globalAlpha=.34;box(c,'#4b4140',p,y+.004,q-p,.012);c.globalAlpha=1}
 mist(c,r,'#51474a',Math.round(w*h*900),()=>[x0+w*r(),y0+h*r()],.030,.06);mist(c,r,'#d6cbc0',Math.round(w*h*700),()=>[x0+w*r(),y0+h*r()],.022,.05)
}
// ---- one red thread ----
const cord=(c:Pen,p:readonly P[])=>{line(c,'#b9202a',.013,p);c.globalAlpha=.35;line(c,'#5e0f14',.004,p.map(([x,y])=>[x+.003,y-.005]));c.globalAlpha=1}
const run=(n:number,f:(t:number)=>P):P[]=>Array.from({length:n+1},(_,i)=>f(i/n))
const board=(c:Pen,r:()=>number,W:number,H:number)=>{box(c,'#f1f0ec',0,0,W,H);mist(c,r,'#b9b3a6',Math.round(W*H*60),()=>[W*r(),H*r()*r()],.05,.05)}
// ---- cloth round the columns ----
// The sheet is `U` round and `V` high.
const U=.86,V=1.36
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
// The sheet squeezes a cell that is wider than high into a square (fences-paint.ts).
const on=(W:number,fn:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number,w:number,h:number)=>{c.save();c.scale(1/W,max(1,w/h)/W);fn(c,r);c.restore()}
const crease=(c:Pen,r:()=>number)=>{for(let i=0;i<9;i++){const x=U*r(),y=V*r();c.globalAlpha=.10;line(c,'#1a1410',.006,run(8,t=>[x+.02*sin(t*5+i),y+.26*t]));c.globalAlpha=1}}
export const tokyoPrints:Record<string,Cell>={
 city:[0,0,8,1,on(4.1,(c,r)=>houses(c,r,city,4.1,.52,.030))],
 parapet:[0,1,8,1.2,on(4.1,(c,r)=>{
  stones(c,r,0,.44,4.1,.12,1,.62);stones(c,r,0,0,4.1,.44,3,.44)
  // The ring of the arch: narrow stones on edge, and the shade under them.
  for(let i=0;i<78;i++){const a=PI*(i+.5)/78,x=2.05-arch.half*1.02*cos(a),y=archAt((x-2.05)*.985),n:P=[-cos(a)*.5,1],l=Math.hypot(...n),e:P=[n[0]/l*.075,n[1]/l*.075];line(c,i%2?'#b6aaa0':'#998c86',.026,[[x,y+.006],[x+e[0],y+e[1]]])}
  line(c,'#4b4140',.007,run(60,t=>{const x=(t*2-1)*arch.half*.995;return [2.05+x,archAt(x)+.004]}));line(c,'#5a4f4c',.005,run(60,t=>{const x=(t*2-1)*arch.half*1.03;return [2.05+x,archAt(x*.965)+.084]}))})],
 thread:[0,2.2,8,.7,on(4,(c,r)=>{board(c,r,4,.35);cord(c,run(90,t=>[.55+2.9*t,.17+.055*sin(t*13)+.03*sin(t*31+1)]));cord(c,run(18,t=>[1.98+.09*sin(t*6.6),.14+.12*t]))})],
 tower:[0,2.9,1.5,3,on(.86,(c,r)=>houses(c,r,towers,.86,1.72,.050))],
 threadWing:[1.5,2.9,1.6,3,on(.92,(c,r)=>{board(c,r,.92,1.725);cord(c,run(70,t=>[.05+.62*t+.10*sin(t*8.4)*(1-t*.4),1.34-.98*t+.10*sin(t*11+.8)]));cord(c,run(26,t=>[.60+.10*cos(t*6.3+1),.42+.10*sin(t*6.3+1)]));cord(c,run(20,t=>[.68+.18*t,.36-.10*t+.03*sin(t*9)]))})],
 // Red squares with a small white figure, a white band at the head.
 red:[3.1,2.9,1.2,1.9,on(U,(c,r)=>{box(c,'#b8302c',0,0,U,V);for(let j=0;j<9;j++)for(let i=0;i<6;i++){const x=i*U/6,y=.02+j*.146,s=U/6;if((i+j)%2){box(c,'#c9443c',x,y,s,.146)}else{box(c,'#e9ddd0',x+s*.12,y+.018,s*.76,.110);box(c,'#a8272a',x+s*.24,y+.034,s*.52,.078);poly(c,'#efe5d8',[[x+s*.5,y+.050],[x+s*.66,y+.073],[x+s*.5,y+.096],[x+s*.34,y+.073]])}}crease(c,r)})],
 // Indigo in long uneven stripes, two white bands.
 indigo:[4.3,2.9,1.2,1.9,on(U,(c,r)=>{box(c,'#1f4f97',0,0,U,V);for(let i=0;i<34;i++){const x=U*(i+.5*r())/34;c.globalAlpha=.55;line(c,i%3?'#143b78':'#5f8cc6',.006+.010*r(),run(10,t=>[x+.004*sin(t*9+i),V*t]));c.globalAlpha=1}for(const y of [.40,.52,1.27]){box(c,'#eef0ee',0,y,U,.034);box(c,'#12305f',0,y+.012,U,.008)}for(let i=0;i<16;i++)poly(c,'#e6ebee',[[U*i/16,.434],[U*(i+.5)/16,.515],[U*(i+1)/16,.434]]);crease(c,r)})],
 // Yellow and white squares, a flower in every other one.
 yellow:[5.5,2.9,1.2,1.9,on(U,(c,r)=>{for(let j=0;j<12;j++)for(let i=0;i<8;i++){const s=U/8,x=i*s,y=j*V/12;box(c,(i+j)%2?'#e6b422':'#f1ecdc',x,y,s,V/12);if((i+j)%2===0&&(i*3+j)%4===0)for(let k=0;k<5;k++)poly(c,'#b5402c',Array.from({length:6},(_,q):P=>[x+s/2+.022*cos(k*1.257)+.013*cos(q*1.05),y+V/24+.022*sin(k*1.257)+.013*sin(q*1.05)]))}crease(c,r)})],
 // Green, banded near the foot.
 green:[6.7,2.9,1.2,1.9,on(U,(c,r)=>{box(c,'#1c7d3e',0,0,U,V);for(let i=0;i<20;i++){c.globalAlpha=.5;line(c,i%2?'#13602d':'#2f9450',.012,[[U*(i+r()*.4)/20,0],[U*(i+r()*.4)/20,V]]);c.globalAlpha=1}for(const [y,h,k] of [[.30,.05,'#efe9d6'],[.36,.05,'#a8302a'],[.42,.03,'#efe9d6'],[.47,.05,'#20211f'],[1.24,.04,'#efe9d6']] as const)box(c,k,0,y,U,h);for(let i=0;i<14;i++)poly(c,'#e2b63a',[[U*i/14,.37],[U*(i+.5)/14,.40],[U*(i+1)/14,.37]]);crease(c,r)})],
 // Checks of three different sizes, none of them quite square.
 checks:[0,6,2,2,(c,r)=>{box(c,'#f3f3f0',0,0,1,1);for(const [n,a,b] of [[6,0,.34],[8,.34,.62],[6,.62,1]] as const)for(let i=0;i<n;i++)for(let j=0;j<3;j++)if((i+j)%2){const s=1/n,h=(b-a)/3,x=i*s,y=a+j*h,q=.006*(r()-.5);poly(c,'#17275c',[[x+q,y],[x+s,y+q],[x+s-q,y+h],[x,y+h-q]])}}],
 pier:[2,6,2,1.4,on(.92,(c,r)=>{stones(c,r,0,0,.92,.52,3,.40);stones(c,r,0,.52,.92,.12,1,.48)})]
}
