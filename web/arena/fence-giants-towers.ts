// Geneva has a castle that stands with its feet in the lake: a gatehouse, a round tower, the bridge let down under
// the poles, and snow of last night.
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {arc,cos,max,min,PI,sin,steel,voussoirs,type Job} from './fences-parts'
import {dice,round_,sledge,spots} from './fence-giants-stone'
const black=iron(0x26282a,{rough:.6,wear:.9}),oak=M('wood',0x7c674b,{rough:.9,wear:.7}),pale=M('wood',0xa08a68,{rough:.9,wear:.7}),gold=M('brass',0xcfa349,{rough:.35,metal:1,wear:.4})
const lake=[0xa9a894,0xb7b29c,0x9b9c8b,0xc0b9a1,0xa39f8c].map(c=>M('stone',c,{rough:.94,wear:.7})),joint=M('stone',0xb9b19c,{rough:1,wear:.7}),tiles=M('shingle',0xb0684a,{rough:.85,wear:.7}),snow=M('plaster',0xf2f5f8,{rough:.8,wear:0}),red=painted(0x9c2a22,{rough:.7,wear:.6}),white=painted(0xe8e2d2,{rough:.7,wear:.6})
// A roof that swings out over its eaves, ring by ring of slates, each ring a hair out of true.
function spire(k:Craft,m:Mat,r:number,y:number,h:number,n:number){
 const N=k.low?3:11,R=(t:number)=>r*((1-t)**1.12+.16*(1-t)**6)+.006;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;k.turn(m,[[R(a)-.02,y+h*a-.004],[R(a)+.007,y+h*a-.006],[R(b)+.004,y+h*b+.004]],0,0,0,{n,ry:i*.37,rz:.006*(dice(i,3)-.5)})}
 k.turn(M('soil',0x1a1714,{rough:1,wear:0}),[[0,y+.012],[R(0)-.01,y-.002]],0,0,0,{n})
}
const vane=(k:Craft,y:number,h:number,turn:number)=>{k.rod(black,[0,y,0],[0,y+h,0],.008,.005,6);k.ball(gold,0,y+h*.35,0,.020,10);k.in(0,y+h*.72,0,()=>k.cut(gold,[[-.02,-.016],[.085,-.026],[.066,.0],[.090,.030],[-.02,.018]],0,.004,{b:0}),{ry:turn})}
// The broken end of the wall beside a tower, with the springing of an arch.
function curtain({k}:Job,tones:Mat[],x1:number,h:number,z:number){
 const x0=.262;let y=.09,c=0;while(y<h-.02){const t=min(h-y,.075+.055*dice(c,2,x1)),e=x0+(x1-x0)*(.10*dice(c,5)+(y>h*.62?.42*((y/h-.62)/.38)**2:0));let x=e;let i=0;while(x<x1-.01){const w=min(x1-x,.10+.12*dice(c,i,3));k.box(tones[(dice(c,i,9)*tones.length)|0],x+w/2,y+t/2,.014*(dice(c,i,1)-.5),w-.006,t-.006,2*z,{b:.012});x+=w;i++}y+=t;c++}
}
const cap=(k:Craft,x:number,y:number,z:number,a:number,b:number,h:number)=>k.ball(snow,x,y,z,[a,h,b],k.low?6:12)
// Dressed stones in courses round a square tower, the corners laid in turn from both sides.
function square(k:Craft,x:number,a:number,b:number,y0:number,y1:number,hole?:(y:number,z:number,u:number)=>boolean){
 k.box(joint,x,(y0+y1)/2,0,2*a-.03,y1-y0,2*b-.03,{b:0});let y=y0,c=0;while(y<y1-.02){const h=min(y1-y,(k.low?.22:.082)+.045*dice(c,1,x));for(const s of [-1,1]){
  const run=(L:number,put:(u:number,w:number,m:Mat)=>void,shift:number)=>{let u=-L,i=0;while(u<L-.01){let w=min(L-u,(i===0?shift:.12+.13*dice(c,i,s+4)));if(L-u-w<.05)w=L-u;put(u+w/2,w,lake[(dice(c,i,s+7)*5)|0]);u+=w;i++}}
  run(a,(u,w,m)=>{if(!hole?.(y+h/2,s,u))k.box(m,x+u,y+h/2,s*(b-.02+.006*dice(c,u)),w-.006,h-.006,.05,{b:.009})},c%2?.10:.19);run(b-.02,(u,w,m)=>k.box(m,x+s*(a-.02+.006*dice(c,u,2)),y+h/2,u,.05,h-.006,w-.006,{b:.009}),c%2?.19:.10)}
  y+=h;c++}
}
export function gatehouse(j:Job){
 const {k,H}=j,x=.900,a=.285,b=.255,y0=.093,top=H-.02;sledge(j,.54,1.25,.36)
 const door=(y:number,s:number,u:number)=>s>0&&Math.abs(u)<.155&&y<.86;square(k,x,a,b,y0,top,door)
 // The gate: dark behind, an arch, oak with nails, a wicket that stands open by a hand.
 k.box(M('soil',0x0e0d0c,{rough:1}),x,.47,b-.045,.30,.76,.02,{b:0});voussoirs(k,lake[1],x,.62,.135,.205,0,PI,9,b-.012,.075,.020);for(const s of [-1,1])for(let i=0;i<5;i++)k.box(lake[(i+2)%5],x+s*.170,y0+.055+i*.105,b-.008,.07,.10,.065,{b:.010})
 for(const s of [-1,1])k.in(x+s*.132,0,b-.028,()=>{for(let i=0;i<3;i++)k.box(oak,-s*(.022+.043*i),y0+.27+.03*(2-i)*0,0,.041,.52+.045*i,.020,{b:.003});for(const y of [.22,.48])k.box(black,-s*.062,y,.012,.125,.022,.006,{b:0})},{ry:s>0?.0:.55})
 // Slits, a shield, a window with a lamp in it: someone is at home.
 for(const [X,Y,w,h] of [[-.17,1.06,.034,.17],[.16,1.03,.034,.17]] as const){k.box(M('soil',0x0e0d0c,{rough:1}),x+X,Y,b+.004,w,h,.012,{b:0});for(const s of [-1,1])k.box(lake[3],x+X+s*(w/2+.014),Y,b+.004,.028,h+.02,.026,{b:.005})}
 k.cut(red,[[x-.075,1.30],[x+.075,1.30],[x+.075,1.19],[x+.045,1.12],[x,1.085],[x-.045,1.12],[x-.075,1.19]],b+.018,.022,{b:.005});k.cut(white,[[x-.018,1.27],[x+.018,1.27],[x+.018,1.225],[x+.055,1.225],[x+.055,1.19],[x+.018,1.19],[x+.018,1.13],[x-.018,1.13],[x-.018,1.19],[x-.055,1.19],[x-.055,1.225],[x-.018,1.225]],b+.031,.006,{b:0})
 // A gallery of timber round the top, and a steep hipped roof with the snow sliding off it.
 const y=top-.26;for(let i=0;i<(k.low?2:5);i++)for(const s of [-1,1])k.beam(oak,[x-a+.03+(2*a-.06)*i/(k.low?1:4),y-.03],[x-a+.031+(2*a-.06)*i/(k.low?1:4),y],s*(b+.03),.045,.09)
 for(const s of [-1,1]){const n=k.low?3:12;for(let i=0;i<n;i++){const w=(2*a+.10)/n;if(s>0&&!k.low&&(i===3||i===8))continue;k.box(i%4===1?pale:oak,x-a-.05+w*(i+.5),y+.115+.004*(dice(i,s)-.5),s*(b+.060),w-.004,.235,.018,{b:.002})}k.box(oak,x,y+.235,s*(b+.064),2*a+.12,.035,.035,{b:.004});k.box(oak,x,y-.004,s*(b+.060),2*a+.12,.030,.040,{b:.004});k.box(oak,x+s*(a+.052),y+.115,0,.018,.235,2*b+.11,{b:.002})}
 const e=y+.245,R=H+.66,A=a+.060,B=b+.105,roof=(m:Mat,g:number,o:number,t0:number,t1:number)=>{const at=(sx:number,sz:number,t:number):P3=>[x+sx*(A*(1-t)+.10*t)*g,e+(R-e)*(t+.10*t*(t-1))+o,sz*B*(1-t)*g];for(const [p,q] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)k.skin(m,k.low?1:6,k.low?1:9,(u,v)=>{const s=m===snow?t0+.17+.17*sin(u*9.4+p[0]*2+p[1])+.06*sin(u*23+p[1]*3):t0,t=s+(t1-s)*v,f=at(p[0],p[1],t),h=at(q[0],q[1],t);return [f[0]+(h[0]-f[0])*u,f[1]+(h[1]-f[1])*u-.006*sin(PI*u)+(m===snow?.007*sin(u*17+v*9+p[0]*3):.0035*((v*9)%1)),f[2]+(h[2]-f[2])*u]},{t:.006,back:false,scale:[.6,.8]})}
 roof(tiles,1,0,0,1);roof(snow,1.012,.014,.36,1);cap(k,x,R+.002,0,.115,.030,.022);if(!k.low)for(const [X,q] of [[-.2,.07],[.05,.10],[.24,.06]] as const)k.ball(snow,x+X,e+.02,B-.03,[q,.020,.05],9)
 k.box(M('soil',0x14110f,{rough:1}),x,e-.004,0,2*A-.04,.006,2*B-.04,{b:0});k.in(x+.07,0,0,()=>vane(k,R-.01,.09,-.5));chain(j,1)
}
// It came down by these; now they hang.
function chain({k}:Job,n:number){for(let i=0;i<n;i++){const z=i?-.24:.255,p=(t:number):P3=>[.50-.215*t,.96-.86*t-.13*sin(PI*t),z];const m=k.low?4:17;for(let q=0;q<m;q++){const a=p(q/m),b=p((q+1)/m),L=Math.hypot(b[0]-a[0],b[1]-a[1]);k.in((a[0]+b[0])/2,(a[1]+b[1])/2,z,()=>k.bar(black,arc(0,0,L*.66,.017,0,2*PI,k.low?5:9).slice(0,-1),0,.0085,0,true),{rz:Math.atan2(b[1]-a[1],b[0]-a[0]),rx:0,ry:0})}k.box(black,.285,.085,z,.05,.05,.05,{b:.006})}}
export function keep(j:Job){
 const {k,H}=j,cx=.890,y0=.093,top=H+.16,r=(y:number)=>.322-.046*((y-y0)/(top-y0))**.7;sledge(j,.46,1.255,.36)
 k.in(cx,0,0,()=>{round_(k,{r,y0,top,tones:lake,lime:joint,seed:5,size:1.05,holes:[[.30,y0+.86,y0+1.12,.060],[-.40,y0+.45,y0+.68,.044],[.0,top-.32,top-.12,.060],[1.6,top-.32,top-.12,.060],[3.5,top-.32,top-.12,.060]]})
  // Machicolations: a ring that stands out on small arches.
  const n=k.low?0:16;for(let i=0;i<n;i++)k.in(0,0,0,()=>{k.box(lake[i%5],0,top-.045,r(top)+.008,.036,.085,.050,{b:.008})},{ry:(i+.5)*2*PI/n});k.turn(lake[2],[[.25,top-.006],[.304,top+.002],[.306,top+.062],[.25,top+.066]],0,0,0,{n:24})
  spire(k,tiles,.265,top+.060,H+.66-top-.06,k.low?10:22);const R=(t:number)=>.265*((1-t)**1.12+.16*(1-t)**6)+.020,h=H+.66-top-.06;k.skin(snow,k.low?8:26,k.low?2:6,(u,v)=>{const a=-2*PI*u,t=.30+.10*sin(a*3+1)+.05*sin(a*7)+(.995-.30)*v*(1-(.10*sin(a*3+1)+.05*sin(a*7))/.695),q=R(min(1,t));return [q*cos(a),top+.066+h*t,q*sin(a)]},{t:0,back:false});vane(k,H+.655,.074,.9)
  if(!k.low)for(let i=0;i<7;i++){const a=i*2.4;k.ball(snow,.24*cos(a),top+.080,.24*sin(a),[.05,.012,.03],8)}
  spots(k,i=>{const a=2.4*i,y=y0+.05+.5*dice(i,2),q=r(y)+.016,s=sin(a),c=cos(a);return {p:[q*s,y,q*c],n:[s,.05,c]}},50,.018)
 });curtain(j,lake,.62,.98,.12);cap(k,.50,.985,0,.10,.10,.020);chain(j,1);void max
}
// The bridge: five beams of oak, planks across them that hooves have hollowed, iron at both ends.
export function bridge({k,w}:Job){
 const n=k.low?9:25,z0=-.27,z1=.235;for(const z of [-.20,.02,.18])k.box(oak,0,.022,z,2*w-.06,.044,.07,{b:.004});for(let i=0;i<n;i++){const a=-w+.03+(2*w-.06)*i/n,s=(2*w-.06)/n;if(!k.low&&i===17)continue;k.box(i%7===2?pale:oak,a+s/2,.057+.003*dice(i,2),(z0+z1)/2+.012*(dice(i,3)-.5),s-.006,.026,z1-z0-.02*dice(i,4),{b:.004,ry:.02*(dice(i,5)-.5)});if(!k.low)for(const z of [-.20,.18])k.ball(steel,a+s/2,.071,z,[.007,.004,.007],6)}
 for(const s of [-1,1])k.box(black,s*(w-.10),.074,(z0+z1)/2,.07,.008,z1-z0,{b:.002});if(!k.low)for(const [x,q] of [[-1.3,.25],[.4,.34],[1.55,.18]] as const)k.ball(snow,x,.072,-.18,[q,.014,.07],10)
}
export type {P2}
