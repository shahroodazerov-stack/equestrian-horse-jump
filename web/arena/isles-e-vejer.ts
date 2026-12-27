// Vejer de la Frontera. A windmill of the ridge: rubble under two hundred coats of lime, a cap of dark wood,
// lattice sails with one canvas set. A donkey waits in its shade with oranges in the baskets.
// In the far half a cork oak, stripped to the fork this June, with the year painted on it and the bark stacked.
import * as T from 'three'
import {arc,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {loft} from './gate-things'
import type {Isle} from './isle'
import {aged,blend,C,fallen,fine,noise,rough,step,stone,strap,tuftsAlong} from './isles-a-kit'
import {thicket,year} from './isles-b-ground'
import {bougain} from './isles-c-bloom'
import {dice} from './isles-d-kit'
import {black,century,nopal} from './isles-e-kit'
import type {G} from './planters'
import {limb} from './planters-trees'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,min,sqrt}=Math
const night=M('soil',0x0d0d0e,{rough:1,wear:0}),lime=M('plaster',0xece7da,{rough:.95,wear:.55}),rubble=M('sandstone',0xb08d5e,{rough:.95,wear:.4}),dark=M('wood',0x4b3a2c,{rough:.95,wear:.9}),spar=M('oak',0x8a7358,{rough:.9,wear:.8}),blue=painted(0x3f6d9c,{rough:.7,wear:.9})
// Lime wash: warm where the sun stands, blue in the shade, thin over the stones, grey under every ledge, green at the foot.
const washed=(o:{foot?:number,band?:number}={})=>([x,y,z]:P3,n:P3):P3=>{const a=rough(x*.9,y*.9,z*.9),b=noise(x*3.7+2,y*.5,z*3.7),c=noise(x*9,y*9,z*9),t=.80+.26*a;let q:P3=[t,t*.985,t*.955];q=blend(q,[.55,.52,.46],.55*step(.60,.78,b)*step(-.2,.4,1-n[1]));q=blend(q,[.62,.68,.80],.35*max(0,-n[2]));q=blend(q,[.50,.52,.34],.75*step(o.foot??.55,0,y+.35*(c-.5)));if(o.band&&y<o.band+.03*sin(x*5+z*3))q=blend(q,[.20,.34,.55],.80*step(.70,.45,noise(x*5,y*4,z*5)*step(-.1,.5,y)+.1*c));return q}
const burro=(k:Craft,seed:number)=>{
 const coat=M('canvas',0x7d7369,{rough:1,wear:.1}),pale=M('canvas',0xc9bfae,{rough:1,wear:.1}),mane=M('canvas',0x2e2723,{rough:1,wear:.1}),L=(m:Mat,a:[number,number,number,number,number][],n:number,s=2)=>loft(k,m,a,k.low?5:n,k.low?1:s);void seed
 L(coat,[[-.56,.86,0,.03,.05],[-.52,.87,0,.14,.18],[-.36,.87,0,.20,.23],[-.05,.82,0,.215,.245],[.22,.84,0,.185,.235],[.38,.88,0,.12,.18],[.43,.90,0,.03,.05]],14);L(pale,[[-.30,.655,0,.12,.05],[0,.605,0,.14,.05],[.22,.645,0,.11,.05]],8,1)
 L(coat,[[.28,.94,0,.11,.19],[.46,1.06,0,.085,.150],[.62,1.18,0,.068,.115],[.68,1.20,0,.03,.05]],12);L(coat,[[.60,1.24,0,.04,.05],[.66,1.22,0,.078,.105],[.76,1.10,0,.082,.105],[.86,.95,0,.058,.075]],12);L(pale,[[.84,.975,0,.060,.074],[.91,.87,0,.060,.062],[.95,.81,0,.045,.045],[.965,.79,0,.01,.02]],10)
 for(const e of [-1,1]){L(coat,[[.62,1.27,e*.05,.028,.030],[.58,1.42,e*.10,.040,.026],[.53,1.55,e*.12,.034,.020],[.50,1.63,e*.125,.004,.004]],7);if(!k.low){k.ball(black,.755,1.13,e*.075,[.018,.018,.010],7);k.ball(pale,.75,1.13,e*.069,[.036,.036,.014],7);k.ball(black,.93,.845,e*.042,[.012,.018,.010],6)}}
 L(mane,[[.66,1.31,0,.018,.03],[.52,1.22,0,.020,.045],[.34,1.10,0,.020,.045],[.16,1.06,0,.012,.02]],6);L(mane,[[-.55,.98,0,.022,.03],[-.62,.84,0,.022,.025],[-.62,.62,.02,.018,.020],[-.60,.46,.03,.05,.05],[-.60,.32,.03,.01,.01]],6)
 for(const [x,z,b] of [[.28,.10,0],[.33,-.10,.03],[-.40,.11,0],[-.33,-.11,-.05]] as const){const h=x<0;L(coat,h?[[x,.80,z*.9,.10,.17],[x-.03,.60,z,.06,.10],[x-.09,.45,z,.042,.055],[x-.06+b,.24,z,.030,.034],[x-.03+b,.10,z,.036,.040]]:[[x,.78,z*.9,.08,.13],[x+.01,.56,z,.050,.066],[x+b*.5,.40,z,.042,.046],[x+b,.22,z,.028,.030],[x+b+.02,.10,z,.034,.036]],8);k.turn(mane,[[.050,0],[.042,.09],[.034,.11]],x+b+(h?-.03:.02),0,z,{n:k.low?5:8})}
 // Baskets of esparto over a striped blanket.
 const cloth=M('canvas',0xa8432f,{wear:.3}),reed=M('wicker',0xb99a5e,{rough:1,wear:.3});k.skin(cloth,k.low?6:12,k.low?1:3,(u,v)=>{const a=(u-.5)*3.0;return [-.24+.46*v,.835+.262*cos(a),.235*sin(a)]},{t:.012})
 for(const e of [-1,1])k.in(-.02,.62,e*.36,()=>{k.turn(reed,[[.05,0],[.15,.03],[.19,.16],[.205,.34],[.215,.35],[.19,.33],[.15,.22]],0,0,0,{n:k.low?7:14});for(let i=0;i<(k.low?3:9);i++)k.ball(M('clay',i%4?0xd9822b:0xc9701f,{rough:.6,wear:.1}),.11*cos(i*2.4)*sqrt((i+.4)/9)*1.2,.31+.05*dice(i,2),.11*sin(i*2.4)*sqrt((i+.4)/9)*1.2,.046,k.low?4:7)},{});strap(k,mane,[[.70,1.24,.085],[.80,1.02,.085],[.86,.94,.066]],.008,4);strap(k,reed,[[.86,.92,.05],[.80,.62,.18],[.74,.30,.30],[.92,.02,.42]],.010,4)
}
const mill=(g:G)=>{
 const {k,l,r}=g;fine(g);const H=6.7,rad=(y:number)=>2.62-.055*y-.10*sin(PI*min(1,y/H)),AX=.32,HUB:P3=[0,H+.95,0]
 // The yard: beaten earth and river stones, swept towards the door.
 aged(k,()=>k.skin(M('soil',0xb59a72,{rough:1,wear:0}),k.low?20:60,k.low?2:5,(u,v)=>{const a=2*PI*u,q=1-v;return [6.15*q*cos(a)+.05,.015+.10*step(0,.3,v),2.95*q*sin(a)*(1+.06*sin(a*5))+.05]},{t:.001,back:false,scale:[18,3]}),([x,,z])=>{const a=rough(x*1.1,1,z*1.1),t=.72+.50*a;return blend([t,t*.98,t*.94],[.50,.46,.40],.5*step(.6,.7,noise(x*3,2,z*3)))})
 // The tower, never quite round. Where the wash has fallen the rubble shows.
 aged(k,()=>k.skin(lime,k.low?18:64,k.low?5:26,(u,v)=>{const a=2*PI*u,y=H*v,q=rad(y)+.075*(noise(cos(a)*2.2,y*.9,sin(a)*2.2)-.5)+.035*(noise(cos(a)*7,y*3,sin(a)*7)-.5);return [q*sin(a),y,q*cos(a)]},{t:.001,back:false,scale:[16,H]}),washed({band:.95}))
 for(const [a,y,w,h,s] of [[.95,2.5,1.05,.75,1],[-.65,.95,.85,.55,2],[2.6,1.3,1.5,1.0,3],[-2.3,4.4,1.0,.6,4],[-1.15,5.3,.7,.4,5]] as const){const n=k.low?5:Math.round(w*h*26);for(let i=0;i<n;i++){const u=(dice(i,s)-.5)*w,v=(dice(i,s+9)-.5)*h;if((u/w*2)**2+(v/h*2)**2>.95)continue;const A=a+u/2.6,R=rad(y+v)+.015;stone(k,rubble,R*sin(A),y+v,R*cos(A),.20+.12*dice(i,3),.12+.07*dice(i,4),.09,{ry:A,rz:.3*(dice(i,5)-.5),b:.02,j:.02})}}
 // Moulding under the cap, cap of boards tarred every third year, a weather vane.
 aged(k,()=>k.turn(lime,[[rad(H-.34),H-.40],[rad(H)+.10,H-.28],[rad(H)+.16,H-.10],[rad(H)+.10,H]],0,0,0,{n:k.low?16:40}),washed({foot:-9}))
 aged(k,()=>{const n=k.low?11:34,Y=(t:number)=>H-.06+2.95*t,R=(t:number)=>2.86*(1-t)**.92*(1+.06*sin(PI*t))+.10;for(let i=0;i<n;i++){const a=2*PI*i/n,e=2*PI/n*.96;k.skin(dark,1,k.low?2:5,(u,v)=>{const A=a+e*(u-.5),q=R(v)+.02*dice(i,2)+(v<.05?.06*dice(i,5):0);return [q*sin(A),Y(v)-(v===0?.12*dice(i,4):0),q*cos(A)]},{t:.03})}if(!k.low)for(const t of [.30,.62])k.turn(black,[[R(t)+.05,Y(t)-.03],[R(t)+.05,Y(t)+.03]],0,0,0,{n:30});k.turn(dark,[[.22,H+2.72],[.20,H+2.98],[0,H+3.12]],0,0,0,{n:8})},([x,y,z],m)=>{const a=Math.atan2(x,z),t=.55+.75*noise(a*9,y*.5,1);void m;return blend([t,t,t],[1.7,1.6,1.45],.5*step(.62,.8,noise(a*17,y*.8,4)))})
 k.rod(black,[0,H+3.0,0],[0,H+3.75,0],.018,.012,5);k.cut(black,[[-.42,H+3.50],[-.10,H+3.56],[.30,H+3.50],[.30,H+3.42],[.55,H+3.60],[.30,H+3.76],[.30,H+3.66],[-.12,H+3.68],[-.42,H+3.74]],0,.012,{b:0})
 // ---- the wheel of sails, stopped a little out of true. Laths have gone from two of the arms.
 k.in(...HUB,()=>{k.rod(spar,[0,0,1.6],[0,.0,3.18],.20,.17,k.low?6:12);k.box(spar,0,0,3.02,.52,.52,.30,{b:.03});if(!k.low)for(const e of [-.14,.14])k.turn(black,[[.20,-.03],[.20,.03]],0,0,3.0+e*1.9,{n:14,rx:PI/2})
  for(let i=0;i<4;i++)k.in(0,0,3.02+.10*(i%2),()=>{const L=4.72;k.box(spar,L/2+.1,0,0,L,.15,.13,{b:.012});const m=k.low?5:15,W=1.22;for(let j=0;j<m;j++){const u=1.05+3.55*j/(m-1);if((i===2&&(j===6||j===7))||(i===3&&j===11))continue;k.box(spar,u,W/2-.08,.02+.10*j/m,.045,(i===2&&j===8?.55:1)*W+.1,.03,{b:0})}for(const v of k.low?[W]:[W*.36,W*.70,W])k.box(spar,2.85,v,.07,3.60,.04,.03,{b:0,rx:.05})
   // One canvas set, one rolled up and tied to its arm. The miller works with the wind he gets.
   if(i===0){aged(k,()=>k.skin(M('canvas',0xe4d8b8,{rough:1,wear:.3}),k.low?5:18,k.low?2:7,(u,v)=>{const x=1.10+3.45*u,b=sin(PI*v)*(.16+.10*sin(PI*u));return [x,.06+(W-.04)*v-.05*sin(u*PI*6)*step(.8,1,v),.12+b+.02*sin(u*31)*v]},{t:.008}),([x,y,z])=>{const t=.74+.40*rough(x*2,y*2,z*2);return blend([t,t*.98,t*.93],[.62,.40,.26],.5*step(.62,.72,noise(x*3,y*3,9)))});k.box(M('canvas',0xb5533a),2.2,.55,.30,.42,.36,.01,{rz:.2,b:0})}
   if(i===1)k.skin(M('canvas',0xd6caa8,{rough:1,wear:.3}),k.low?6:20,k.low?4:8,(u,v)=>{const a=2*PI*v,x=1.1+3.4*u,q=.075+.02*sin(u*40)*sin(a*2)-.02*abs(sin(u*PI*6));return [x,.14+q*sin(a),.12+q*cos(a)]},{t:.002});if(i===1&&!k.low)for(let j=0;j<6;j++)k.turn(M('wicker',0x9a7f50),[[.085,-.02],[.085,.02]],1.35+.58*j,.14,.12,{n:8,rz:PI/2})},{rz:AX+i*PI/2})
  // Ropes from tip to tip.
  if(!k.low){const p=[0,1,2,3].map(i=>[4.7*cos(AX+i*PI/2),4.7*sin(AX+i*PI/2),3.05] as P3);for(let i=0;i<4;i++)k.rod(M('wicker',0x9a7f50),p[i],p[(i+1)%4],.012,.012,4)}},{})
 // ---- door: a yard of wall, black behind it, planks once blue, a lintel of olive wood.
 k.in(0,0,0,()=>{const R=rad(1);k.box(night,0,1.08,R-.13,1.02,2.0,.34,{b:0});for(const s of [-1,1])aged(k,()=>stone(k,lime,s*.66,1.08,R+.02,.30,2.2,.34,{b:.05,j:.03,seg:k.low?undefined:.35}),washed({foot:.4}));k.box(dark,0,2.24,R+.03,1.75,.22,.38,{b:.02,rz:.015});stone(k,rubble,0,.09,R+.34,1.5,.18,.62,{b:.04,j:.03,seg:k.low?undefined:.3});stone(k,rubble,.05,.05,R+.78,1.7,.10,.46,{b:.03,j:.03})
  k.in(-.50,.12,R+.04,()=>{for(let i=0;i<4;i++)k.box(blue,.12+i*.245,.98,0,.235,1.90-.05*dice(i,3),.05,{b:.006});for(const y of [.35,1.55])k.box(dark,.48,y,.04,.92,.12,.035,{b:.004});if(!k.low){k.bar(black,arc(.82,1.0,.05,.05,0,2*PI,10).slice(0,-1),.05,.012,.012,true)}},{ry:-1.25})},{ry:.62})
 for(const [a,y,s] of [[-.45,3.55,1],[.75,5.25,.9],[2.75,3.2,1],[-2.1,2.2,.8]] as const)k.in(0,0,0,()=>{const R=rad(y);k.box(night,0,y,R-.05,.44*s,.62*s,.16,{b:0});for(const e of [-1,1])k.box(lime,e*.27*s,y,R+.02,.09,.72*s,.12,{b:.02});k.box(rubble,0,y-.37*s,R+.05,.70*s,.07,.20,{b:.015});k.box(lime,0,y+.36*s,R+.02,.62*s,.09,.12,{b:.02});if(s>.95&&a>-1)for(const e of [-.1,.1])k.rod(black,[e,y-.31,R+.02],[e,y+.31,R+.02],.012,.012,4);if(a===-.45)for(const e of [-1,1])k.box(blue,e*.46,y,R+.045,.24,.60,.03,{ry:e*.3,b:.004})},{ry:a})
 // The tail pole that turns the cap into the wind, tied to its stone.
 limb(k,spar,[[0,H+.45,-1.9],[-.7,H*.62,-2.35],[-1.9,1.2,-2.55],[-2.35,.42,-2.52]],.13,.09,k.low?5:9);stone(k,rubble,-2.45,.24,-2.50,.42,.48,.36,{b:.05,j:.04});if(!k.low)strap(k,M('wicker',0x9a7f50),[0,1,2,3,4,5].map(j=>[-2.38+.13*cos(j*1.05),.46+.03*j,-2.52+.13*sin(j*1.05)] as P3),.014,4,true)
 // Old millstones against the wall, sacks, a jar.
 for(const [x,z,ry,s,t] of [[-1.95,2.15,-.65,.62,.22],[-2.45,1.70,-.85,.54,.30]] as const)k.in(x,.05,z,()=>k.in(0,s*.96,0,()=>{aged(k,()=>k.turn(M('granite',0x9a9184,{rough:.95,wear:.5}),[[.10,-.11],[s,-.11],[s+.015,-.08],[s+.015,.08],[s,.11],[.10,.11],[.10,-.11]],0,0,0,{n:k.low?12:28,rx:PI/2}),([a,b,c])=>{const q=.75+.5*rough(a*4,b*4,c*4);return [q,q,q*.96]});k.turn(night,[[.10,.0],[0,.0]],0,0,.10,{n:10,rx:PI/2});if(!k.low)for(let i=0;i<10;i++){const a=i*PI/5;k.beam(night,[.16*cos(a),.16*sin(a)],[(s-.05)*cos(a+.25),(s-.05)*sin(a+.25)],.112,.016,.006)}},{rx:-t}),{ry})
 for(const [i,[x,z,h]] of ([[1.15,2.72,.62],[.72,2.86,.50]] as const).entries())k.turn(M('canvas',i?0xcabd9c:0xd9cdae,{rough:1,wear:.3}),[[.20,0],[.26,.08],[.27,h*.55],[.20,h*.84],[.07,h*.93],[.13,h*1.06]],x,.08,z,{n:k.low?7:14})
 // ---- the donkey, the only one who knows how long this will take
 k.in(-3.95,.06,.55,()=>burro(k,2),{ry:-.55,s:1.18})
 // Prickly pear on the left behind it, bougainvillea up the wall on the right, a trellis pole, an agave.
 nopal(k,-4.95,.05,-.85,1.35,3,k.low?9:15,0xb5432f);nopal(k,-4.05,.05,-1.45,1.05,8,k.low?7:10,0xc9702f);if(!k.low)nopal(k,-5.35,.05,.35,.75,5,6,0xb5432f);century(k,4.95,.08,.55,.92,4,{n:20,c:0x86a08a})
 for(const [x,y,z,s,d] of [[2.75,.15,1.05,2.1,0],[2.62,1.6,.55,1.9,0],[2.45,3.1,.35,1.65,1],[3.35,.10,.10,1.6,0]] as const)bougain(g,x,y,z,s,{canes:k.low?7:13,dye:d,up:1.05,fall:.75});for(const p of [[[2.9,.0,.9],[2.75,1.6,.75],[2.50,3.3,.45],[2.30,4.6,.35]],[[3.0,0,.7],[2.85,1.2,.35],[2.55,2.6,-.1]]] as P3[][])limb(k,M('bark',0x7a6650,{wear:.1}),p,.07,.02,k.low?4:7)
 fallen(g,'bracts',k.low?20:70,()=>[2.2+2.6*r(),.13,-.6+3.0*r()],.09,[C(0xc02a72),C(0xd2437f),C(0x9a4a5a)],true)
 // A bench of lime against the wall, a jar with water, a broom.
 aged(k,()=>stone(k,lime,-.95,.30,2.86,1.35,.44,.42,{ry:-.33,b:.06,j:.03,seg:k.low?undefined:.3}),washed({foot:.35}));k.turn(M('clay',0xb9774e,{rough:.85,wear:.6}),[[.10,0],[.17,.10],[.19,.26],[.12,.42],[.06,.48],[.085,.54],[.05,.52]],1.62,.10,2.45,{n:k.low?8:16});if(!k.low){k.rod(spar,[1.9,.1,2.55],[1.62,1.45,2.18],.014,.014,5);k.in(1.9,.12,2.55,()=>k.turn(M('wicker',0xa98c4e),[[.12,0],[.05,.30],[.015,.36]],0,0,0,{n:8}),{rz:.18})}
 tuftsAlong(g,'dune',k.low?12:52,t=>{const a=t*2*PI;return [5.95*cos(a),2.75*sin(a)]},.34,.36,{gap:.46,tint:C(0xaeab8c)});for(let i=0;i<(k.low?5:22);i++){const a=i*2.4,q=.86+.12*r();stone(k,rubble,5.9*q*cos(a),.05,2.75*q*sin(a),.12+.2*r(),.10+.1*r(),.12+.18*r(),{ry:r()*6,b:.02,j:.03})}
}
// ---- the cork oak
const cork=(g:G)=>{
 const {k,l,r}=g;fine(g);const bark=M('bark',0x6f6456,{rough:1,wear:0}),raw=M('sandstone',0x74412e,{rough:.85,wear:.15}),fork=2.95
 aged(k,()=>k.skin(M('soil',0xa98a5e,{rough:1,wear:0}),k.low?18:52,k.low?3:7,(u,v)=>{const a=2*PI*u,q=1-v,x=4.9*q*cos(a),z=2.85*q*sin(a);return [x,.015+.42*Math.exp(-((x+.5)**2+z*z)*.35)*step(0,.3,v)+.10*noise(x*.8,1,z*.8)*step(0,.4,v),z]},{t:.001,back:false,scale:[15,3]}),([x,,z])=>{const a=rough(x*1.2,3,z*1.2),t=.66+.55*a;return blend([t,t*.97,t*.90],[.40,.36,.30],.6*step(.55,.72,noise(x*2,4,z*2)))})
 // The trunk leans, turns and forks. Below the cut it is as red as a new brick.
 const trunk:P3[]=[[-.62,-.05,.05],[-.55,.55,.02],[-.40,1.35,-.03],[-.22,2.2,.02],[-.05,fork,.05]],ends:P3[]=[]
 aged(k,()=>limb(k,raw,trunk,.60,.52,k.low?9:20,{roots:.75}),([x,y,z])=>{const a=Math.atan2(z,x+.4),v=noise(a*5,y*.55,2),b=noise(a*13,y*1.4,7),t=.70+.55*v;let q:P3=blend([t,t,t],[.42,.30,.26],.7*step(.58,.70,b));q=blend(q,[1.45,1.25,1.0],.4*step(.62,.76,noise(x*5,y*3,z*5)));return blend(q,[.36,.30,.25],step(.55,.1,y+.2*b))})
 if(!k.low)for(let i=0;i<9;i++){const a=i*2.3,y0=.5+1.5*dice(i,2);strap(k,M('soil',0x55271a,{rough:1,wear:0}),[0,1,2,3].map(j=>{const y=y0+.32*j,t=(y+.05)/3,c:P3=[-.62+.57*t,y,.03],R=.575-.03*t;return [c[0]+R*cos(a+.05*sin(j*2)),y,c[2]+R*sin(a+.05*sin(j*2))] as P3}),.010,4)}
 // The lip of the old bark, three fingers thick, and the boughs under their cork.
 aged(k,()=>{k.turn(bark,[[.50,fork-.20],[.64,fork-.24],[.68,fork-.10],[.62,fork+.16]],-.07,0,.05,{n:k.low?9:18});const boughs:[P3[],number][]=[[[[-.05,fork-.1,.05],[-.95,3.75,.25],[-1.95,4.55,.55],[-2.95,5.75,.50]],.42],[[[-.05,fork-.1,.05],[.55,3.9,-.25],[1.45,4.85,-.60],[2.25,6.3,-.70]],.40],[[[0,fork,.05],[.25,4.2,.45],[.45,5.6,.75],[.35,7.4,.65]],.32],[[[-.95,3.75,.25],[-1.25,5.0,-.35],[-1.15,6.6,-.75]],.22],[[[1.45,4.85,-.6],[2.35,5.05,.10],[3.15,5.75,.45]],.20],[[[-1.95,4.55,.55],[-2.55,4.6,1.15],[-3.15,5.1,1.35]],.15]];for(const [p,w] of boughs){limb(k,bark,p,w,w*.38,k.low?5:11);ends.push(p[p.length-1])}},([x,y,z])=>{const t=.55+.75*noise(x*6,y*2.2,z*6),q=noise(x*2+4,y*2,z*2);return blend([t,t,t],[.72,.80,.58],.5*step(.55,.75,q))})
 // Crown in clouds, dark under each, old gold at the edges where the summer has been.
 const clouds:readonly [number,number,number,number,number][]=[[-3.05,6.35,.35,1.65,1.05],[-1.35,7.45,-.65,1.75,1.20],[.25,8.45,.55,1.95,1.35],[2.35,7.05,-.70,1.70,1.10],[3.05,6.15,.55,1.20,.80],[-3.05,5.45,1.30,.95,.60],[1.15,6.55,1.15,1.15,.75],[-.35,9.45,-.15,1.25,.90],[-2.35,8.05,.55,1.05,.75],[1.55,8.35,-.75,1.15,.85]]
 for(const [c,[x,y,z,R,h]] of clouds.entries()){const e=ends[c%ends.length];limb(k,bark,[e,[(e[0]+x)/2,(e[1]+y)/2-.1,(e[2]+z)/2],[x,y+.1,z]],.11,.03,k.low?3:6);for(let i=0;i<(k.low?2:5);i++){const a=i*2.4+c;limb(k,bark,[[x,y-.15,z],[x+.6*R*cos(a),y+.25*h,z+.6*R*sin(a)]],.035,.012,k.low?3:4)}
  const n=Math.round((k.low?46:310)*R*R/2.4);for(let i=0;i<n;i++){const t=(i+.5)/n,b=i*2.39996,v=1-1.72*t,q=sqrt(max(0,1-v*v)),d=.72+.34*dice(i,c),X=q*cos(b),Z=q*sin(b),f=(.70+.42*dice(i,c+3))*(v<-.2?.62:1),warm=dice(i,c+7);l.twig('oliveT',x+R*X*d*.88,y+h*v*d,z+R*Z*d*.88,[X+.5*(dice(i,1)-.5),v*.7+.45,Z+.5*(dice(i,2)-.5)],(k.low?1.65:1.0)*(.75+.45*dice(i,5)),dice(i,6)*PI,{ao:v<0?.45+.3*(1+v):.75+.25*v,sway:.3,n:[X*.85,v*.8+.3,Z*.85],tint:new T.Color(f*(.80+.34*warm),f*(.86+.10*warm),f*(.52+.08*warm))})}}
 year(k,M('plaster',0xf2ecdc,{rough:1,wear:0}),'26',-.42,1.42,.575,.42,.15);if(!k.low)k.beam(M('plaster',0xf2ecdc,{rough:1,wear:0}),[-.68,1.32],[-.12,1.35],.575,.03,.012)
 // Slabs of bark in a stack, hollow side down, tied, and two that were kept for a stool. The axe is still in the wood.
 const slab=(x:number,y:number,z:number,ry:number,L:number,W:number,i:number)=>k.in(x,y,z,()=>aged(k,()=>k.skin(bark,k.low?3:7,k.low?2:6,(u,v)=>{const a=(v-.5)*1.5;return [(u-.5)*L+.03*sin(v*9+i),.24*W*cos(a)-.17*W+.03*noise(u*6,v*5,i),W*.62*sin(a)*(1+.06*sin(u*8+i))]},{t:.045}),(p,n)=>n[1]<-.2?[1.05,.66,.44]:[.70+.3*dice(i,1),.66+.28*dice(i,1),.58]),{ry,rz:.03*(dice(i,2)-.5)})
 for(let i=0;i<(k.low?6:15);i++){const s=Math.floor(i/3),q=i%3;slab(2.35+.62*(q-1)*(1-.06*s)+.05*dice(i,3),.15+.155*s,.75+.12*(dice(i,4)-.5),PI/2+.07*(dice(i,5)-.5),1.55-.12*dice(i,6),.60,i)}for(const z of k.low?[]:[.30,1.20])strap(k,M('wicker',0xb59a5e),[[1.44,.10,z],[1.50,.80,z],[2.0,.93,z],[2.7,.93,z],[3.2,.80,z],[3.26,.10,z]],.014,4)
 slab(3.75,.12,-.55,.5,1.2,.55,21);slab(-2.65,.35,1.35,-.3,1.1,.5,33)
 k.in(.35,.12,1.35,()=>{k.turn(M('oak',0x8a6a48,{rough:.9,wear:.6}),[[.25,0],[.24,.42],[0,.43]],0,0,0,{n:k.low?8:14});k.rod(spar,[.02,.52,0],[.52,.86,.16],.017,.020,6);k.in(.0,.47,0,()=>k.cut(M('iron',0x596067,{rough:.4,metal:.8,wear:.5}),[[-.05,-.10],[.10,-.13],[.12,.10],[-.03,.07]],0,.03,{b:.006}),{ry:.3,rz:.4})})
 // Nets, a jug, a jacket on a broken twig; asphodel and thistles where the goats do not get in.
 k.turn(M('clay',0xc9a884,{rough:.85,wear:.4}),[[.08,0],[.13,.10],[.12,.22],[.05,.28],[.06,.34],[.03,.32]],-1.45,.22,1.25,{n:k.low?7:14})
 thicket(g,0,0,[[-3.35,.40,-1.05,.70,.48,.58],[-2.75,.28,-1.55,.48,.34,.40],[3.35,.30,-1.45,.52,.36,.44]],'lavender','lavenders',[0x8d6fae,0x9c82ba],{leaf:26,bloom:4,size:.22,head:.17,stems:1,shade:.4,tint:0xb9c0a0})
 tuftsAlong(g,'dune',k.low?14:64,t=>{const a=t*2*PI,q=.90+.08*sin(t*40);return [4.75*q*cos(a),2.75*q*sin(a),.03]},.40,.42,{gap:.40,tint:C(0xaeab8c)});tuftsAlong(g,'feathergrass',k.low?6:26,t=>{const a=t*2*PI+.4;return [3.7*cos(a),2.1*sin(a),.10]},.42,.55,{gap:.52,tint:C(0xe0cf96)})
 fallen(g,'oldleaf',k.low?14:60,()=>{const a=r()*6.3,q=sqrt(r());return [4*q*cos(a),.16,2.3*q*sin(a)]},.10,[C(0x9a7a48),C(0x7d6238),C(0xb5945a)])
}
export const vejer:readonly Isle[]=[
 {name:'The windmill',out:true,feet:[[0,.05,3.35,12],[-3.95,-.05,2.35,3.4],[3.9,.05,2.3,5.4]],build:manned(mill,[-.95,2.86,.25,7,.52])},
 {name:'The cork oak',feet:[[-2.3,0,2.75,4],[.1,0,2.9,10.8],[2.5,0,2.6,4]],build:manned(cork,[1.35,1.55,-.6,13])}
]
