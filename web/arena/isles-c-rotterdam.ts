// Rotterdam. A white drawbridge that has been pulled up for a barge full of tulips: its balance beams
// stand nine metres high against the clouds, one plank of the leaf is younger than the rest, and the
// keeper holds out his wooden shoe for the toll. In the far half the corner of a bulb field: the first row
// has lost its heads, as it must, a pollard willow, crates, and the grower's bicycle.
import * as T from 'three'
import {iron,M,painted,type Craft,type P2,type P3} from './fences-craft'
import {bicycle} from './gate-things'
import type {G} from './planters'
import {limb} from './planters-trees'
import {manned} from './ring-life'
import {dice,earthwork,ease,fringe,laid,round_,steps,still,sward,year,type Form} from './isles-b-ground'
import {aged,blend,C,fallen,fine,noise,rough,step,strap,tuftsAlong,weathered} from './isles-a-kit'
import {slack} from './isles-c-kit'
import type {Isle} from './isle'
const {PI,sin,cos,min,max,abs,round,hypot,floor}=Math
// ---- tulips: a cup of six petals on a stalk, all of a row in one piece
type Tulip={x:number,y:number,z:number,h:number,s:number,c:number,tip?:number,open?:number,lean?:number}
const tulips=(k:Craft,list:readonly Tulip[])=>{
 const pos:number[]=[],nor:number[]=[],uv:number[]=[],idx:number[]=[],tone:T.Color[]=[],n=k.low?4:5,green=C(0x6f8f4a)
 for(const [i,o] of list.entries()){
  if(k.low&&i%(list.length>400?5:3))continue;const big=k.low?1.75:1,a0=dice(i,41)*6.3,lx=(o.lean??.05)*cos(a0*3)*o.h,lz=(o.lean??.05)*sin(a0*3)*o.h,q=o.s*big,H=q*(2.05+.35*dice(i,42)),w=o.open??.25,rings:P2[]=k.low?[[.35,0],[1.0,.45],[.80,1]]:[[.34,0],[1.03,.42],[.78+w*.7,1]],b=pos.length/3,c=C(o.c).multiplyScalar(.86+.28*dice(i,43)),t=C(o.tip??o.c).multiplyScalar(.95+.2*dice(i,44))
  for(const [j,[r,y]] of rings.entries())for(let e=0;e<n;e++){const g=a0+2*PI*e/n,odd=e%2,R=r*q*(odd?.93:1.04),Y=y*H*(j===rings.length-1?odd?.86:1.06:1);pos.push(o.x+lx+R*cos(g),o.y+o.h+Y,o.z+lz+R*sin(g));nor.push(cos(g),.25-.5*(1-y),sin(g));uv.push(e/n,y);tone.push(j===0?c.clone().lerp(green,.45):c.clone().lerp(t,y**3.2))}
  for(let j=0;j<rings.length-1;j++)for(let e=0;e<n;e++){const p=b+j*n+e,u=b+j*n+(e+1)%n;idx.push(p,p+n,u,u,p+n,u+n);if(!k.low&&w>.28&&j===rings.length-2)idx.push(p,u,p+n,u,u+n,p+n)}
  if(k.low&&i%(list.length>400?10:6))continue;const m=pos.length/3,r=.0055*big;for(const y of [0,1])for(let e=0;e<3;e++){const g=2*PI*e/3;pos.push(o.x+lx*y+r*cos(g),o.y+(o.h+.004)*y,o.z+lz*y+r*sin(g));nor.push(cos(g),0,sin(g));uv.push(e,y);tone.push(green)}for(let e=0;e<3;e++){const p=m+e,u=m+(e+1)%3;idx.push(p,p+3,u,u,p+3,u+3)}
 }
 if(idx.length)laid(k,M('glaze',0,{rough:.62,wear:0}),pos,nor,uv,idx,i=>tone[i])
}
// ---- the bridge
const white=painted(0xe9e6da,{wear:.85,rough:.55}),fresh=M('oak',0xd9b27c,{rough:.7,wear:.05}),oak=M('oak',0x8d7455,{rough:.9,wear:.9}),tar=painted(0x23221f,{wear:.6,rough:.7}),black=iron(0x23272a,{wear:.7}),klinker=[0x8d4f3e,0x7c4538,0x9a5a45].map(c=>M('brick',c,{wear:.6,rough:.9})),pale=M('wood',0x6f6554,{rough:.95,wear:.9})
const B0=2.45,E=7.35,top=(x:number)=>1.02*(1-ease(B0+.25,E-.15,abs(x))),open_=.72,lx=2.42,ly=1.06,leaf=4.75,gate=5.95
const bankOf=(s:number):Form=>({xs:steps(s<0?-E:B0,s<0?-B0:E,14),half:x=>1.95+.95*Math.sqrt(max(0,1-max(0,(abs(x)-4.6)/(E-4.55))**2))-1.6*ease(E-.55,E+.02,abs(x)),h:(x,z)=>{const q=1.95+.95*Math.sqrt(max(0,1-max(0,(abs(x)-4.6)/(E-4.55))**2))-1.6*ease(E-.55,E+.02,abs(x));return top(x)*ease(q,min(q-.25,1.62),abs(z))+.02},bare:(x,z)=>1.2*ease(1.62,1.38,abs(z))+.5*ease(.35,.05,abs(abs(z)-1.62))})
const old=(p:P3,n:P3):P3=>{const a=rough(p[0]*1.6,p[1]*1.1,p[2]*1.6),run=noise(p[0]*6+n[0]*3,p[1]*.6,p[2]*6),t=.86+.24*a;return blend(blend([t,t,t*.98],[.55,.52,.44],.55*step(.60,.84,run*.7+a*.3)),[.46,.52,.34],.55*step(.9,.1,p[1])*step(.35,.7,a)+.25*step(.62,.8,noise(p[0]*3,p[1]*2,p[2]*3))*max(0,n[1]))}
const chain=(k:Craft,a:P3,b:P3,s=.055)=>{const L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(k.low){k.rod(black,a,b,.022,.022,4);return}const n=round(L/(s*2.2));for(let i=0;i<n;i++){const t=(i+.5)/n;k.in(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,()=>k.bar(black,[[-.42*s,-s],[-.42*s,s],[.42*s,s],[.42*s,-s]],0,s*.30,0,true),{ry:i%2?PI/2:0,rz:0})}}
const drawbridge=(g:G)=>{
 const {k,l,r}=g;fine(g)
 for(const s of [-1,1]){const f=bankOf(s);earthwork(g,f,{nz:k.low?10:22,green:0x456331,dry:0x5f6d3a,soil:0x574b3a});sward(g,f,k.low?60:900,{h:.13,w:.15,tint:0x86a35e,mown:.36})
  // The road goes up in clinkers laid on their edge, sunk where the carts have gone.
  aged(k,()=>{const nx=k.low?6:16;k.skin(klinker[0],nx,k.low?2:8,(u,v)=>{const x=s*(E-.35-(E-.35-B0)*u),z=s*(v-.5)*2.7;return [x,top(x)+.045-.03*Math.exp(-(((abs(z)-.72)/.16)**2))+.012*(noise(x*3,1,z*3)-.5),z]},{t:.02,back:false,scale:[4.6,2.7]});for(const e of [-1,1])for(let i=0,n=k.low?3:17;i<n;i++){const a=B0+(E-.5-B0)*(i+.5)/n;k.box(M('granite',0x8d8a80,{wear:.6}),s*a,top(a)+.02,e*1.40,(E-.5-B0)/n-.012,.12,.11,{b:.012,rz:-s*.20*ease(B0,3.4,a)*ease(E,6,a),ry:.02*(r()-.5)})}},([x,,z])=>{const a=.70+.55*rough(x*1.6,3,z*1.6),d=1-.25*Math.exp(-(((abs(z)-.72)/.2)**2));return blend([a*d,a*d,a*d],[.5,.6,.34],.5*step(1.0,1.35,abs(z))*step(.4,.7,rough(x*3,1,z*3)))})
  // The head of the bank at the water: brick below, a coping of blue stone, a wing of piles on either side.
  aged(k,()=>{k.box(klinker[1],s*(B0+.10),.49,0,.34,.98,3.3,{b:.004});k.box(M('granite',0x6f7478,{wear:.5}),s*(B0+.05),1.03,0,.46,.13,3.42,{b:.02});for(const e of [-1,1])for(let i=0;i<(k.low?2:7);i++)k.rod(pale,[s*(B0-.02),-.05,e*(1.72+i*(k.low?.7:.20))],[s*(B0-.02)+.02*sin(i*3),.80-.55*(i/6)**1.2+.05*sin(i*5),e*(1.72+i*(k.low?.7:.20))],.092,.085,k.low?5:8)},weathered({moss:.6,soot:.35,foot:1.3}))
  // White rails to both sides of the road, one of them mended with a length of larch.
  for(const e of [-1,1]){const n=4;for(let i=0;i<=n;i++){const x=s*(B0+.30+i*(E-1.3-B0)/n),y=top(x);k.box(white,x,y+.50,e*1.56,.10,1.06,.10,{b:.012});k.box(tar,x,y+.09,e*1.56,.104,.26,.104)}
   for(const v of [.55,.98])for(let i=0;i<n;i++){const a=s*(B0+.30+i*(E-1.3-B0)/n),b=s*(B0+.30+(i+1)*(E-1.3-B0)/n);if(s<0&&e>0&&i===2&&v<.6){k.rod(fresh,[a,top(a)+v,e*1.56],[b,top(b)+v-.03,e*1.56],.034,.030,6);continue}k.beam(white,[a,top(a)+v],[b,top(b)+v],e*1.56,.085,.055)}}
 }
 // The cut. It is black in the middle and green where the light goes down to the weed.
 const edge=(a:number,q:number):P3=>{const c=cos(a),s=sin(a),m=(abs(c/2.42)**6+abs(s/3.02)**6)**(-1/6);return [m*q*c,.125,m*q*s]};still(g,32,5,edge,(x,z)=>C(0x2b3a34).lerp(C(0x5a6a48),.5*step(1.4,2.4,abs(x))+.4*step(2.2,3,abs(z))))
 // Duckweed drifts to the sides and closes behind every boat.
 const weed=M('hedge',0x6d8038,{rough:1,wear:0});aged(k,()=>{k.skin(weed,k.low?20:64,k.low?1:3,(u,v)=>{const a=2*PI*u,[x,,z]=edge(a,1.0-((k.low?.36:.10)+.42*noise(cos(a)*2.2+3,sin(a)*2.2,4)**1.5+.05*sin(a*13))*(1-v));return [x,.133,z]},{t:.001,back:false,scale:[11,1]});for(let i=0;i<(k.low?4:15);i++){const a=i*2.4+.4,[x,,z]=edge(a,.50+.22*noise(i*3.1,1,2)),s=.10+.24*noise(i*1.7,2,2);k.skin(weed,k.low?6:11,1,(u,v)=>{const b=2*PI*u,q=s*v*(.6+.7*noise(cos(b)+i,sin(b),2));return [x+q*1.5*cos(b),.134,z+q*sin(b)]},{t:.001,back:false,scale:[1,.4]})}},([x,,z])=>{const t=.72+.55*noise(x*6,1,z*6);return [t,t,t*.9]})
 aged(k,()=>{for(const e of [-1,1]){for(let i=0;i<(k.low?3:11);i++){const x=-2.35+4.7*(i+.5)/(k.low?3:11);k.box(pale,x,.09+.03*sin(i*4),e*3.06,k.low?1.5:.40,.30+.05*sin(i*7),.05,{ry:.02*sin(i*5),rz:.01*sin(i*9)});if(!k.low&&i%2===0)k.rod(pale,[x-.2,-.05,e*3.12],[x-.2+.02*sin(i),.36+.06*sin(i*3),e*3.12],.05,.045,7)}}},weathered({moss:.8,soot:.3,foot:1.4}))
 // The gate: two posts, a head beam on knees, over it the rocker that carries both balances.
 const gx=lx+.12,Q=1.62
 aged(k,()=>{
  for(const e of [-1,1]){k.box(white,gx,(gate+1)/2,e*Q,.30,gate-1.0+.02,.28,{b:.02});k.box(tar,gx,1.30,e*Q,.31,.75,.29,{b:.02});for(const y of [2.4,4.9])k.box(black,gx,y,e*Q,.33,.07,.31);k.in(gx,0,0,()=>k.beam(white,[e*Q,gate-1.35],[e*(Q-.86),gate-.38],0,.15,.16),{ry:-PI/2,flip:false})
   k.beam(white,[gx+.12,2.7],[gx+1.55,1.12],e*(Q+.02),.15,.14)}
  k.in(gx,0,0,()=>{k.box(white,0,gate-.22,0,2*Q+.62,.32,.34,{b:.02});k.box(black,0,gate+.03,0,2*Q+.40,.10,.16);k.cut(white,[[-1.18,gate-.38],[-1.0,gate-.62],[-.55,gate-.50],[0,gate-.56],[.55,gate-.50],[1.0,gate-.62],[1.18,gate-.38]],.02,.09);year(k,painted(0x2a3a4c,{wear:.6}),'1742',0,gate-.32,-.18,.20)},{ry:-PI/2})
  // Everything that swings is turned by one angle about its axle.
  const c=cos(open_),s=sin(open_),P=(u:number,v=0):P2=>[gx-u*c+v*s,gate+.16+u*s+v*c]
  for(const e of [-1,1]){const z=e*(Q-.12),a=P(leaf+.1),b=P(-3.75);k.beam(white,a,b,z,.29,.24,.02);for(const u of [4.55,.0,-2.2])k.in(P(u)[0],P(u)[1],z,()=>k.box(black,0,0,0,.07,.32,.27),{rz:-open_});const t=P(leaf-.05,-.10),w:P2=[lx-(leaf-.15)*c,ly+(leaf-.15)*s];chain(k,[t[0],t[1],z],[w[0],w[1]+.05,z])}
  for(const [u,w] of [[leaf-.15,.20],[2.3,.17]])k.in(P(u)[0],P(u)[1],0,()=>k.box(white,0,0,0,w,w,2*Q-.4,{b:.01}),{rz:-open_});{const a=P(leaf-.3),b=P(2.4);for(const e of [-1,1])k.in(0,0,0,()=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=hypot(a[0]-b[0],a[1]-b[1]),W=2*(Q-.3);k.in(m[0],m[1],0,()=>k.box(white,0,0,0,hypot(L,W)-.1,.08,.10,{ry:e*Math.atan2(W,L)}),{rz:-open_})})}
  // The chest at its other end is filled with stone; every keeper has nailed something on it.
  k.in(P(-3.25)[0],P(-3.25)[1],0,()=>{for(let i=0;i<(k.low?1:5);i++)k.box(white,0,k.low?0:-.36+i*.18,0,1.05,k.low?.92:.172,2*Q+.02,{b:.008});for(const e of [-1,1])for(const x of [-.40,.40])k.box(white,x,0,e*(Q+.03),.10,.98,.05);k.box(black,0,.47,0,1.12,.05,2*Q+.10);k.turn(M('rust'),[[.0,.02],[.10,.0],[.12,.02],[.10,.05]],.1,-.05,Q+.07,{n:12,arc:PI*1.5,rx:PI/2})},{rz:-open_})
  // The leaf stands open. From below one sees its three bearers, and the plank that is new.
  k.in(lx,ly,0,()=>{for(const z of [-1.2,0,1.2])k.box(oak,-leaf/2,-.12,z,leaf-.1,.20,.15);const n=k.low?5:21;for(let i=0;i<n;i++)k.box(i===(k.low?3:13)?fresh:i===6?M('oak',0x7a6448,{wear:1}):oak,-(i+.5)*leaf/n,.03+.004*sin(i*7),.015*sin(i*3),leaf/n-.012,.065,2.86+.04*sin(i*5),{b:.006});for(const e of [-1,1]){k.box(white,-leaf/2,.12,e*1.46,leaf-.1,.13,.10);for(let i=0;i<4;i++)k.box(white,-.5-i*1.25,.56,e*1.46,.075,.90,.075);k.box(white,-leaf/2,1.0,e*1.46,leaf-.5,.09,.075)}k.box(black,-leaf+.02,.03,0,.05,.12,2.9)},{rz:-open_})
 },old)
 // What it is pulled with, and the lamp for the skippers.
 chain(k,[gx+3.75*cos(open_)-.25,gate-3.75*sin(open_)-.15,-Q+.35],[gx+3.75*cos(open_)-.30,1.75,-Q+.30],.045);k.in(gx-.32,3.55,Q+.05,()=>{k.rod(black,[.3,.34,0],[0,.34,0],.014,.014,5);k.turn(black,[[.02,.34],[.10,.24],[.095,.22],[.095,0],[.06,-.03]],0,0,0,{n:8});k.turn(M('glaze',0xb7352a,{rough:.1,glow:.5}),[[.085,.02],[.085,.20]],0,0,0,{n:8})})
 // The barge under it: tarred oak, a green rim, deep in the water with the best of the week in trays.
 const L=5.1,bz=.42,W=(t:number)=>.88*(1-.30*max(0,abs(2*t-1)-.55)**1.5/.30),H=(t:number)=>.50+.30*max(0,abs(2*t-1)-.45)**1.7/.36
 k.in(.12,.06,bz,()=>{const p=(t:number,v:number,s:number,o=0):P3=>{const q=.80+.20*v;return [s*(W(t)*q+o),.02+H(t)*v,-L/2+L*t]}
  aged(k,()=>{for(const s of [-1,1])for(const [a,b,m] of [[0,.52,tar],[.52,.84,M('oak',0x5a4430,{rough:.7,wear:.8})],[.84,1.02,painted(0x2f6148,{wear:.8})]] as const)k.skin(m,k.low?6:16,1,(u,v)=>p(s>0?1-u:u,a+(b-a)*v,s,a>.5?.012:0),{t:.03,scale:[5,.3]});for(const t of [0,1])k.skin(tar,2,3,(u,v)=>{const a=p(t,v,1);return [(t?1:-1)*(u*2-1)*a[0],a[1],a[2]+(t?-.0:.0)]},{t:.04});for(const s of [-1,1])strap(k,oak,Array.from({length:11},(_,i)=>{const a=p(i/10,1.02,s,.01);return [a[0],a[1]+.01,a[2]] as P3}),.032,5);k.box(oak,0,.52,2.05,1.45,.04,.62);k.box(oak,0,.52,-2.05,1.45,.04,.62)},weathered({moss:.35,soot:.3}))
  k.rod(pale,[.30,.52,2.15],[.30,.86,2.15],.045,.040,8);slack(k,M('wicker',0xb8a274),[.30,.78,2.15],[1.9,.72,2.35],.10,.012,8)
  k.rod(M('oak',0xb99a68),[-.62,.62,-2.3],[-.50,.76,2.4],.026,.022,7)
 },{ry:.03})
 const lots:Tulip[]=[],dyes:readonly [number,number|undefined][]=[[0xc8261f,undefined],[0xe8b62c,0xf0cc50],[0x57203f,0x7a3a5a],[0xe9a6b4,0xf6e4e2]]
 for(let i=0;i<5;i++)for(const s of [-1,1]){const [c,tip]=dyes[[0,1,0,3,2,0,1,1,3,0][i*2+(s>0?1:0)]],z=bz-1.42+i*.70,x=.12+s*.37;if(i===3&&s>0){for(let e=0;e<2;e++)k.box(M('oak',0xb99868,{wear:.6}),x,.66+e*.11,z,.62,.09,.56);continue}k.box(M('oak',0xa98a5c,{wear:.7}),x,.56,z,.68,.18,.62,{b:.006});for(let j=0;j<(k.low?21:34);j++){const a=j*2.39996,q=.31*Math.sqrt((j+.5)/34);lots.push({x:x+q*1.0*cos(a),y:.60,z:z+q*.92*sin(a),h:.27+.09*dice(j+i*40,3)-.05*(q/.3)**2,s:.034,c,tip,lean:.22})}l.tuft('strap',x,.60,z,.55,.30,k.low?2:4,{tint:C(0x9ab07a),sway:.1})}
 tulips(k,lots)
 // The keeper's rod with the painted shoe on its line: a coin goes in, the bridge comes down again.
 if(!k.low){strap(k,M('reed',0xb9a060,{wear:.1}),[[-3.05,1.55,1.92],[-2.2,2.25,2.05],[-1.35,2.75,2.18],[-.72,2.92,2.25]],.013,5);strap(k,black,[[-.72,2.92,2.25],[-.70,1.75,2.24]],.004,3);k.in(-.70,1.62,2.24,()=>{const y=painted(0xe0b53c,{wear:.6,rough:.4});k.ball(y,.02,0,0,[.135,.052,.050],12);k.ball(y,-.07,.035,0,[.065,.050,.047],10);k.ball(painted(0xb5352a,{wear:.4}),.07,.03,0,[.055,.030,.040],8);k.turn(M('soil',0x2b2018,{wear:0}),[[.036,0],[0,.002]],-.055,.080,0,{n:10,s:[1.35,1,1]})},{ry:-.5,rz:.12})}
 k.turn(oak,[[.17,0],[.18,.40],[.165,.44],[0,.44]],-3.25,top(3.25)-.02,1.98,{n:12})
 // Reed and flags at the foot of the piles, nettles where nobody mows, blown petals on the water.
 for(const [x,z,n] of [[-2.05,2.75,9],[2.12,2.62,7],[2.1,-2.5,8],[-2.1,-2.7,6]])for(let i=0;i<(k.low?3:n);i++)l.tuft(i%3?'reed':'strap',x+.5*(r()-.5),.08,z+.55*(r()-.5),.42,.85+.55*r(),3,{sway:.5,tint:C(i%3?0xc8cc94:0xa8c07c)});if(!k.low)for(let i=0;i<9;i++)l.tuft('cornflowers',-2.0+.35*r()+(i%2?4.05:0),.45,2.7+.3*(r()-.5),.12,.30,2,{bloom:true,tint:C(0xe3bf2f),sway:.4})
 fallen(g,'floretA',k.low?10:46,i=>[-.7+2.6*r()*r()*(i%2?1:-.8),.128,1.4+1.5*r()],.055,[0xc8261f,0xe8b62c,0xe9a6b4].map(C),true)
 for(const s of [-1,1])fringe(g,round_(s*4.9,0,2.52,2.86,16,s<0?PI*.42:-PI*.58,s<0?PI*1.58:PI*.58).map(([x,z])=>[x,z] as [number,number]),{h:.26,gap:.2,tint:0xb4c884,loose:true})
}
// ---- the field
const loam=M('soil',0x584a3c,{rough:1,wear:0}),rows:[number,number,number][]=[[1.95,-5.9,2.1],[.98,-6.05,3.3],[.02,-6.1,3.55],[-.94,-5.9,3.3],[-1.86,-5.2,2.6]]
const ridgeAt=(x:number,z:number)=>{let h=0;for(const [c,a,b] of rows)h=max(h,.17*ease(.40,.16,abs(z-c))*ease(a-.25,a+.12,x)*ease(b+.25,b-.12,x));return h}
const field=(g:G)=>{
 const {k,l,r}=g;fine(g);const X=-1.05,A=5.85,Z=2.88
 aged(k,()=>k.skin(loam,k.low?14:40,k.low?10:36,(u,v)=>{const a=2*u-1,b=1-2*v,c=a*Math.sqrt(1-b*b*.18),d=b*Math.sqrt(1-a**6*.42),x=X+A*c,z=Z*d*.98,e=min(1,(1-max(abs(a),abs(b)))*5);return [x,.012+e*(.035+ridgeAt(x,z)+.045*(noise(x*4.3,1,z*4.3)-.5)+.02*(noise(x*11,1,z*11)-.5)),z]},{t:.001,back:false,scale:[12,5.8]}),([x,y,z])=>{const a=rough(x*2.2,1,z*2.2),t=.62+.55*a+1.2*max(0,y-.10);return blend([t,t*.98,t*.94],[1.75,1.6,1.15],.5*step(.62,.8,noise(x*6,2,z*2)))})
 // Three sorts that know their height, in double lines, thinner where the hare has been. The first row is cut.
 const list:Tulip[]=[],sorts:readonly (readonly [number,number|undefined,number,number,number])[]=[[0,0,.26,0,0],[0xd02a1c,0xf0b03c,.36,.043,.45],[0xf0a8b8,0xfaf0ec,.42,.040,.60],[0x5a2046,0x7a3460,.46,.041,.10],[0xf0c838,0xf8e07a,.50,.043,.20]]
 rows.forEach(([z,a,b],e)=>{const [c,tip,h,s,o]=sorts[e],n=round((b-a)/(e?.050:.10));for(let i=0;i<n;i++){const x=a+(b-a)*(i+.5*dice(i,e))/n,d=((i*7)%5-2)*.066+.03*(dice(i,e+9)-.5),gap=noise(x*1.3,e*4,2);if(gap<.23)continue;const y=.035+ridgeAt(x,z+d)
   if(i%(e?k.low?12:4:k.low?6:2)===0)l.tuft('strap',x,y-.02,z+d,.26,h*(.70+.25*dice(i,e+3)),k.low?2:3,{sway:.25,tint:C(e===0?0xb4b878:0x9db584).multiplyScalar(.85+.25*dice(i,e+5)),ao:.9})
   if(e)list.push({x,y,z:z+d,h:h*(1.0+.24*dice(i,e+6)),s:s*(1.10+.30*dice(i,e+7)),c:i%71===37?0xd8362a:c,tip,open:o*dice(i,e+8),lean:.10});else if(!k.low&&i%2)strap(k,M('glaze',0x7f9a55,{rough:.7,wear:0}),[[x,y,z+d],[x+.02*sin(i),y+h*(.8+.3*dice(i,2)),z+d+.02]],.0055,3)}})
 tulips(k,list)
 // The heads of the first row lie in the furrow until the evening.
 const heads:Tulip[]=[];for(let i=0;i<(k.low?20:95);i++){const x=-5.7+7.4*dice(i,51)**.8,z=1.45+.30*(dice(i,52)-.5)+(i%9===0?.9:0);heads.push({x,y:.055+.03*dice(i,53),z,h:.004,s:.030,c:[0xe8742a,0xf0a040,0xd85a20][i%3],tip:0xf4c860,open:.9,lean:3})}tulips(k,heads);fallen(g,'floretA',k.low?12:80,i=>[-5.7+7.6*dice(i,54),.075,1.45+.42*(dice(i,55)-.5)],.07,[0xe8742a,0xf0a040,0xf4c860].map(C),true)
 // Stakes with the name of the sort. One has been drawn over by rain.
 for(const [i,[z,,b]] of rows.entries()){if(k.low&&i%2)continue;k.box(painted(0xe6e2d4,{wear:.7}),b+.30,.30,z+.05,.085,.42,.014,{rz:.06*sin(i*5),ry:.25});if(!k.low){k.box(M('soil',0x2b2a28,{wear:0}),b+.30,.41,z+.059,.055,.016,.004,{ry:.25});k.box(M('soil',0x2b2a28,{wear:0}),b+.295,.37,z+.060,.040,.012,.004,{ry:.25})}}
 // The willow at the ditch. It has lost its head every fourth winter for a hundred years.
 const wx=4.55,wz=-1.05,bark=M('bark',0x7d7060,{wear:.1}),F:P3=[wx+.16,2.62,wz+.05]
 aged(k,()=>{limb(k,bark,[[wx-.06,-.05,wz],[wx+.02,.55,wz],[wx-.05,1.25,wz+.04],[wx+.10,2.0,wz+.02],F],.44,.40,k.low?7:16,{roots:.55})
  for(let i=0;i<(k.low?4:15);i++){const a=i*2.39996,q=.30+.20*dice(i,61),y=F[1]+.08+.34*dice(i,62);k.ball(bark,F[0]+q*cos(a),y,F[2]+q*sin(a),[.22+.10*dice(i,63),.19+.10*dice(i,64),.21],k.low?5:9)}k.ball(bark,F[0],F[1]+.22,F[2],[.42,.36,.40],k.low?6:12);if(!k.low){k.ball(M('soil',0x1f1a15,{rough:1,wear:0}),wx-.02,1.42,wz+.37,[.10,.24,.05],10);for(let i=0;i<4;i++)limb(k,bark,[[wx+.30*sin(i*2),1.6+.3*i,wz+.28*cos(i*2)],[wx+.42*sin(i*2),1.66+.3*i,wz+.40*cos(i*2)]],.07,.05,6)}},([x,y,z],n)=>{const t=weathered({moss:.8,soot:.45,foot:.9,top:1.3})([x,y,z],n),cr=.65+.5*noise(Math.atan2(z-wz,x-wx)*5,y*.8,2);return [t[0]*cr,t[1]*cr,t[2]*cr]})
 for(let i=0,n=k.low?20:74;i<n;i++){const a=i*2.39996,t=(i+.5)/n,lean=.08+.74*t+.30*(dice(i,71)-.3),L=(2.1+1.35*dice(i,72))*(1-.18*t),p:P3=[F[0]+.36*Math.sqrt(t)*cos(a),F[1]+.40-.18*t,F[2]+.36*Math.sqrt(t)*sin(a)],q=(u:number):P3=>[p[0]+L*u*lean*cos(a)*(1+.55*u),p[1]+L*u*(1-.22*lean*u),p[2]+L*u*lean*sin(a)*(1+.55*u)];strap(k,M('bark',[0x9a8a4a,0x8a7a44,0xa8924e][i%3],{wear:0}),k.low?[p,q(1)]:[p,q(.5),q(1)],k.low?.016:.011,3)
  for(let j=0,m=k.low?2:9;j<m;j++){const u=(j+.8)/m,e=q(u),b=a+j*2.4;l.twig('oliveS',e[0],e[1],e[2],[cos(b)*.7+lean*cos(a),.9,sin(b)*.7+lean*sin(a)],(l.low?2.9:1.38)*(.7+.5*dice(i*7+j,73)),dice(i*7+j,74)*PI,{wide:.62,sway:.35+.3*u,ao:.60+.4*u,n:[cos(b)*.5,.7,sin(b)*.5],tint:new T.Color(1.05,1.30,.60).multiplyScalar(.82+.36*dice(i*7+j,75))})}}
 // Crates for the market, two on their side; a heap of straw against late frost; clogs, a hoe, a flat basket.
 const tray=(x:number,y:number,z:number,ry:number,rx=0,full=-1)=>k.in(x,y,z,()=>{const w=M('oak',[0xb59a6c,0xa5895c,0xc4a878][floor(abs(x*9+y*7))%3],{wear:.8,rough:.9});for(const s of [-1,1]){for(const v of k.low?[.10]:[.05,.145])k.box(w,0,v,s*.24,.74,k.low?.18:.08,.016,{b:0});k.box(w,s*.36,.10,0,.018,.19,.48,{b:0});if(!k.low)for(const t of [-1,1])k.box(w,s*.34,.14,t*.215,.035,.28,.035,{b:0})}k.box(w,0,.012,0,.72,.018,.46,{b:0});if(full>=0){const [c,tip,h,s]=sorts[full],q:Tulip[]=[];for(let j=0;j<(k.low?18:30);j++)q.push({x:-.30+.60*dice(j,81),y:.04,z:-.18+.36*dice(j,82),h:h*.62+.05*dice(j,83),s,c,tip,open:.2,lean:.25});tulips(k,q);l.casts=true}},{ry,rx})
 tray(3.32,.05,1.72,.22);tray(3.36,.33,1.70,.14);tray(3.30,.61,1.74,.30,0,2);tray(4.12,.04,1.35,-.35,0,1);tray(4.28,.30,.62,.8,1.45);if(!k.low)tray(2.72,.05,2.36,-.12,0,-1)
 {const was=k.fine;if(!k.low)k.fine=.45;k.in(5.02,.03,.02,()=>bicycle(0x1f2a26,0x9a8358)(g),{ry:1.9,rx:-.10});k.fine=was}
 if(!k.low){for(const [x,z,a] of [[2.55,1.62,.5],[2.75,1.52,.9]] as const)k.in(x,.10,z,()=>{const y=M('oak',0xd8bc84,{rough:.6,wear:.6});k.ball(y,.03,0,0,[.14,.055,.050],12);k.ball(y,-.07,.035,0,[.062,.050,.046],10);k.turn(M('soil',0x2b2018,{wear:0}),[[.036,0],[0,.002]],-.055,.083,0,{n:10,s:[1.35,1,1]})},{ry:a})
  k.rod(M('oak',0xb08c58),[3.02,.02,.98],[3.12,1.52,.72],.016,.014,7);k.box(black,3.02,.06,1.06,.20,.012,.14,{rx:.4})}
 const rim=round_(X,0,A+.05,Z+.05,34).map(([x,z])=>[X+(x-X),z] as [number,number]);fringe(g,rim,{h:.24,gap:.24,tint:0xb4c884,loose:true,out:-.12});tuftsAlong(g,'grass',k.low?5:16,t=>{const a=2*PI*t;return [wx+.62*cos(a),wz+.60*sin(a)]},.34,.40,{gap:.2,tint:C(0xb4c884)});if(!k.low)for(let i=0;i<14;i++){const a=i*2.4;l.tuft('daisies',wx+(.6+.4*r())*cos(a),0,wz+(.6+.4*r())*sin(a),.16,.18,2,{sway:.3})}
}
export const rotterdam:readonly Isle[]=[
 {name:'The drawbridge',out:true,feet:[[-5.1,0,2.5,4],[-1.9,0,3.2,9],[1.9,0,3.2,9],[5.1,0,2.5,4]],build:manned(drawbridge,[-3.25,1.98,.9,28,.60])},
 {name:'The bulb field',feet:[[-3.9,0,3.0,1],[-.8,0,3.1,1.2],[2.4,0,3.1,2],[4.1,-.2,1.9,6]],build:manned(field,[2.35,.62,-1.4,27])}
]
