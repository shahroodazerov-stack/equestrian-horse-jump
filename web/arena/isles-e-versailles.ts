// Versailles. An arc of the colonnade in the groves: seven columns of three marbles, a basin that runs over
// in every opening but one, and the last arch on its centring while the masons change the stones.
// In the far half the horses of the sun come up out of a round pool, gilded, and worn to the red ground.
import {arc,M,spiral,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {loft} from './gate-things'
import type {Isle} from './isle'
import {aged,blend,C,fallen,fine,noise,over,rough,step,stone,strap,tuftsAlong,weathered} from './isles-a-kit'
import {still,thicket} from './isles-b-ground'
import {dice,fall,wetRock} from './isles-d-kit'
import {black,crag as rubble,gull,type Crag} from './isles-e-kit'
import type {G} from './planters'
import {manned} from './ring-life'
const {PI,sin,cos,abs,max,hypot}=Math
const white=M('marble',0xd3c8b0,{rough:.55,wear:.6}),pale=M('travertine',0xd6c8a8,{rough:.85,wear:.6}),rose=M('marble',0x7c4a40,{rough:.34,wear:.7}),slate=M('marble',0x686e74,{rough:.36,wear:.7}),plum=M('marble',0x675250,{rough:.36,wear:.7}),gold=M('brass',0xd6a548,{rough:.34,metal:.92,wear:.25}),night=M('soil',0x0e100d,{rough:1,wear:0}),bole=over(0xd6a548,0x7c3320)
// Gold leaf: gone on every edge that rain and hands reach, red clay under it, grey lime where water dries.
const gilded=(line=-9)=>([x,y,z]:P3,n:P3):P3=>{const a=rough(x*4.1,y*4.1,z*4.1),b=noise(x*17,y*17,z*17),t=.72+.5*a,w=step(.60,.73,a*.72+b*.26+.09*max(0,n[1]));let q=blend([t,t,t],bole,w*.92);q=blend(q,[.42,.40,.46],.55*step(line+.34,line+.02,y+.10*b));return blend(q,[.30,.30,.24],.5*max(0,-n[1]))}
const R=9.4,Z0=-1.25,STEP=.222,F=.32
const on=(a:number,r=R):P2=>[r*sin(a),Z0+R-r*cos(a)]
const colonnade=(g:G)=>{
 const {k,l,r}=g;fine(g)
 const at=(a:number,q:number,fn:()=>void,up=0)=>{const [x,z]=on(a,q);k.in(x,up,z,fn,{ry:-a})},old=weathered({moss:.40,soot:.95,ochre:.45,foot:1.2,top:.4})
 // Two steps up, the inner floor of old slabs, moss where nobody walks.
 aged(k,()=>{const A=3.38*STEP,n=k.low?6:14;k.skin(pale,n,k.low?1:4,(u,v)=>{const [x,z]=on(-A+2*A*u,R-.85+2.45*(1-v));return [x,F+.012*sin(u*19)*sin(v*5),z]},{t:.002,back:false,scale:[12,2.4]})
  for(let i=0;i<n;i++){const a=-A+2*A*(i+.5)/n,w=2*A/n;at(a,R-.90,()=>stone(k,pale,0,F/2+.01,0,(R-.9)*w-.008,F,.30,{b:.03,j:.016,seg:k.low?undefined:.5}));at(a,R-1.86,()=>stone(k,white,0,.13,0,(R-1.86)*w-.008,.26,.26,{b:.03,j:.012,seg:k.low?undefined:.5}));at(a,R+1.62,()=>stone(k,pale,0,F/2,0,(R+1.62)*w-.008,F-.01,.26,{b:.02,j:.014}))}
  for(const s of [-1,1])at(s*(A+.012),R-1.38,()=>stone(k,white,0,.13,0,.24,.26,1.2,{b:.03,j:.012}))},([x,y,z],n)=>{const t=old([x,y,z],n),q=noise(x*3.1,1,z*3.1);return blend(t,[.42,.50,.30],.55*step(.52,.72,q)*step(R-.2,R+1.2,hypot(x,z-Z0-R)))})
 // The gutter that all basins empty into.
 {const A=3.37*STEP;k.skin(M('glaze',0x33443c,{rough:.03,wear:0}),k.low?8:26,1,(u,v)=>{const [x,z]=on(-A+2*A*u,R-1.74+.72*(1-v));return [x,.19,z]},{t:.001,back:false})}
 const shafts=[rose,slate,plum,rose,slate,rose,plum],top=F+5.15
 aged(k,()=>{for(let i=0;i<7;i++){const a=(i-3)*STEP
   at(a,R,()=>{stone(k,white,0,F+.30,0,.74,.60,.74,{b:.02,j:.01,seg:k.low?undefined:.4});k.turn(white,[[.36,F+.60],[.385,F+.65],[.36,F+.71],[.315,F+.74],[.335,F+.79],[.30,F+.84]],0,0,0,{n:k.low?8:18})
    // Ionic, with a garland between the volutes.
    k.turn(white,[[.25,top-.42],[.285,top-.38],[.25,top-.34],[.29,top-.22],[.33,top-.14]],0,0,0,{n:k.low?8:16});k.box(white,0,top-.05,0,.74,.11,.74,{b:.012});if(!k.low)for(const e of [0,1,2,3])k.in(0,top-.22,0,()=>{for(const s of [-1,1])k.bar(white,spiral(s*.265,0,.13,1.3,PI/2,s>0?-1:1,.2,9),.335,.045,.07);k.box(white,0,.075,.345,.46,.05,.06,{b:0});for(const x of [-.1,0,.1])k.ball(gold,x,.02-.05*(x?0:1),.35,.035,5)},{ry:e*PI/2})
    stone(k,white,0,top+.22,0,.62,.42,.62,{b:.015,j:.008})})
   // Behind each column a pier of plain stone, and a beam that ties the two.
   at(a,R+1.22,()=>{stone(k,pale,0,F+2.6,0,.44,5.2,.40,{b:.02,j:.012,seg:k.low?undefined:.9});k.box(white,0,F+5.25,0,.56,.16,.52,{b:.02});k.box(white,0,F+.18,0,.54,.36,.50,{b:.02})});at(a,R+.6,()=>stone(k,pale,0,top+.26,0,.42,.40,.90,{b:.012,j:.01}))}},old)
 // Shafts polished once. Where the lime of the basins has dried on them they have gone blind.
 aged(k,()=>{for(let i=0;i<7;i++)at((i-3)*STEP,R,()=>k.turn(shafts[i],[[.30,F+.84],[.272,F+.90],[.272,F+1.9],[.262,F+3.2],[.240,top-.50],[.262,top-.46],[.25,top-.42]],0,0,0,{n:k.low?9:22}))},([x,y,z],n)=>{const a=rough(x*2,y*.7,z*2),v=noise(x*5,y*2.1+3*noise(x*2,y,z*2),z*5),t=.66+.60*a;let q=blend([t,t,t],[2.3,2.4,2.3],.50*step(.60,.70,v));q=blend(q,[2.0,2.0,1.9],.40*step(2.2,.9,y)*step(.4,.7,a));q=blend(q,[.42,.36,.36],.7*step(.62,.74,noise(x*3+9,y*1.4+2*noise(x*3,y*2,z*3),z*3)));void n;return q})
 const spring=top+.44,RAD=.80,mouth=(i:number)=>i===5
 aged(k,()=>{for(let i=0;i<6;i++){const a=(i-2.5)*STEP,w=R*sin(STEP/2)
  at(a,R,()=>{
   const ring=arc(0,spring,RAD,RAD,PI,0,k.low?5:12);if(!mouth(i))k.cut(white,[[w,spring],[w,spring+1.10],[-w,spring+1.10],[-w,spring],...ring],0,.44,{b:0})
   // The last arch: three old stones on the right still sit, the new ones wait, and one sees how it is made.
   const n=k.low?5:9;for(let j=0;j<n;j++){const q=PI*(j+.5)/n;if(mouth(i)&&j>2&&j<n-2)continue;stone(k,mouth(i)&&j>n-3?M('travertine',0xeee4cf,{rough:.9,wear:.1}):white,(RAD+.12)*cos(q),spring+(RAD+.12)*sin(q),0,.25,PI*(RAD+.12)/n-.010,.56,{rz:q,b:.012,j:.008})}
   if(mouth(i)){for(const s of [-1,1])stone(k,white,s*(w-.10),spring+.32,0,.22,.60+.1*s,.42,{b:.02,j:.03,rz:.02*s});return}
   // Heads of river gods over the arches. No two were in the same mood.
   k.in(0,spring+RAD+.20,.30,()=>{if(k.low){k.ball(white,0,0,.02,[.17,.24,.13],6);return}const d=dice(i,4),e=.03*(d-.5);k.ball(white,0,.02,.0,[.145,.19,.13],10);k.ball(white,0,-.01,.13,[.030,.060,.045],6);for(const s of [-1,1]){k.ball(white,s*.058,.045,.105,[.045,.014,.03],6);k.ball(night,s*.055,.018,.112,[.020,.012,.012],5);k.ball(white,s*.075,-.04,.09,[.045,.040,.04],6);for(let j=0;j<4;j++)k.ball(white,s*(.05+.05*j),.17-.05*j*j*.6,.03+.02*(j%2),[.055,.05,.06],6)}k.ball(night,0,-.085+e,.105,[.040,.014+.014*d,.02],6);for(let j=0;j<5;j++)loft(k,white,[[(j-2)*.045,-.10,.09,.030,.035],[(j-2)*.062,-.22,.08,.030,.030],[(j-2)*.05+.02*sin(j*2+i),-.34-.04*dice(j,i),.05,.008,.010]],6)})
   // Reeds and a shell in the spandrels.
   if(!k.low)for(const s of [-1,1]){for(let j=0;j<4;j++)k.beam(white,[s*.70+s*j*.075,spring+.78],[s*.92+s*j*.02,spring+.40+.09*j],.225,.030,.03);k.ball(gold,s*.93,spring+.94,.225,[.065,.065,.02],8)}})}},old)
 // Cornice, a lid of lead over the walk, and what stands on top of it.
 aged(k,()=>{for(let i=0;i<6;i++){const a=(i-2.5)*STEP;if(!mouth(i))at(a,R,()=>{stone(k,white,0,spring+1.17,.03,2*R*sin(STEP/2)+.04,.15,.72,{b:.02,j:.012,seg:k.low?undefined:.5});stone(k,white,0,spring+1.32,.05,2*(R-.2)*sin(STEP/2)+.12,.15,.92,{b:.03,j:.014,seg:k.low?undefined:.5});if(!k.low)for(let j=0;j<9;j++)k.box(white,-.92+.23*j,spring+1.215,.42,.11,.07,.09,{b:0})});at(a,R+1.22,()=>stone(k,pale,0,F+5.50,0,2*(R+1.22)*sin(STEP/2)+.02,.36,.50,{b:.02,j:.014,seg:k.low?undefined:.5}))}},old)
 {const A=2.98*STEP;for(const [a0,a1] of [[-A,2*STEP]])k.skin(M('zinc',0x77807f,{rough:.7,wear:.7}),k.low?6:20,1,(u,v)=>{const [x,z]=on(a0+(a1-a0)*u,R+1.40-1.25*v);return [x,F+5.72+(spring+1.22-F-5.72)*v,z]},{t:.05})}
 aged(k,()=>{for(let i=0;i<6;i++){if(i===1)continue;at((i-3)*STEP,R,()=>k.turn(i%2?white:gold,i%2?[[.20,spring+1.40],[.20,spring+1.50],[.09,spring+1.56],[.07,spring+1.64],[.21,spring+1.84],[.25,spring+2.02],[.20,spring+2.16],[.12,spring+2.20],[.17,spring+2.26],[.05,spring+2.46],[0,spring+2.60]]:[[.17,spring+1.40],[.17,spring+1.48],[.07,spring+1.54],[.17,spring+1.70],[.205,spring+1.86],[.16,spring+2.08],[.07,spring+2.24],[0,spring+2.32]],0,0,0,{n:k.low?7:13}))}},(p,n)=>blend(old(p,n),[1,1,1],.4))
 // ---- the basins: a baluster, a wide bowl with a gilded lip, water that leaves it in strings.
 const water=M('glaze',0xcfdcd8,{rough:.12,wear:0}),lip=F+1.26
 for(let i=0;i<6;i++){const a=(i-2.5)*STEP,dry=i===3;at(a,R-.62,()=>{if(i===5)return
  aged(k,()=>{k.box(white,0,F+.10,0,.54,.20,.54,{b:.02});k.turn(white,[[.20,F+.20],[.22,F+.26],[.12,F+.34],[.10,F+.46],[.19,F+.72],[.16,F+.88],[.09,F+.98],[.14,F+1.04],[.38,F+1.12],[.56,lip-.02],[.585,lip+.02]],0,0,0,{n:k.low?9:20})},([x,y,z],n)=>{const t=old([x,y,z],n);return blend(t,dry?[1.1,1.05,.95]:[.42,.50,.30],dry?.3:.60*step(.44,.66,noise(x*6,y*1.4,z*6)))})
  aged(k,()=>{k.turn(gold,[[.585,lip+.02],[.60,lip+.045],[.575,lip+.065],[.54,lip+.05],[.40,lip-.06],[0,lip-.13]],0,0,0,{n:k.low?9:22})},gilded(lip-.14))
  if(dry)return
  k.turn(M('glaze',0x35463d,{rough:.03,wear:0}),[[.56,lip+.052],[0,lip+.056]],0,0,0,{n:k.low?8:18})
  // A low jet that stands in the middle and falls back.
  k.rod(water,[0,lip+.02,0],[0,lip+.36,0],.022,.030,5);if(!k.low)for(let j=0;j<6;j++){const q=j*1.05+i;strap(k,water,[0,1,2,3].map(e=>{const t=e/3;return [.20*t*cos(q),lip+.36+.10*t-.40*t*t,.20*t*sin(q)] as P3}),.011,4)}
  if(k.low){for(let j=0;j<5;j++){const q=PI/2+(j-2)*.40+.16*(dice(j,i)-.5);strap(k,water,[0,.55,1].map(t=>{const o=.59+.17*t;return [o*cos(q),lip+.045-(lip-.21)*t*t,o*sin(q)] as P3}),.013+.012*dice(j,i+3),3)}return}
  if(i===2||i===1)fall(k,[[0,lip+.055,.50],[0,lip+.045,.60],[0,lip-.45,.72],[0,.22,.80]],.50,i+3)
  else for(let j=0;j<11;j++){const q=PI/2+(j-5)*.21+.1*(dice(j,i)-.5),h=.7+.5*dice(j,i+3);strap(k,water,[0,1,2,3,4].map(e=>{const t=e/4,o=.59+.17*t;return [o*cos(q),lip+.045-(lip-.21)*t*t*(.6+.4*t),o*sin(q)] as P3}),.006+.008*h,4)}
 })}
 // Leaves have lain in the dry one since the pipe froze.
 {const [x,z]=on(.5*STEP,R-.62);fallen(g,'oldleaf',44,()=>{const a=r()*6.3,q=.46*r()**.6;return [x+q*cos(a),lip-.09+.12*q+.05*r(),z+q*sin(a)]},.13,[C(0xb0763a),C(0x8a4f2a),C(0xc79a4c)])}
 // ---- the masons: a centring of fir under the arch, poles tied with rope, a ladder, new stones in a row.
 const fir=M('wood',0xb08a58,{rough:.9,wear:.8}),dark=M('wood',0x7c6244,{rough:.9,wear:.8}),rope=M('wicker',0xa98a58,{wear:.2})
 at(2.5*STEP,R,()=>{for(const z of [-.24,.24]){const p=arc(0,spring-.02,RAD-.05,RAD-.05,0,PI,k.low?4:8);k.bar(fir,p,z,.12,.05);k.box(fir,0,spring-.06,z,1.62,.12,.05,{b:0});if(!k.low){k.beam(fir,[0,spring],[0,spring+.72],z,.10,.05);for(const s of [-1,1])k.beam(fir,[0,spring+.05],[s*.52,spring+.54],z,.09,.05)}}for(let j=0,n=k.low?4:9;j<n;j++){const q=PI*(j+.5)/n;k.box(fir,(RAD-.0)*cos(q),spring+(RAD-.0)*sin(q)-.02,0,.03,.20,.66,{rz:q,b:0})}
  for(const s of [-1,1])for(const z of [-.24,.24])k.rod(dark,[s*.70,F,z*1.2],[s*.72,spring-.10,z],.050,.042,k.low?4:7)
  // Platform of planks, a trestle rail.
  for(const s of [-1,1])for(const z of [.80,1.75])k.rod(dark,[s*1.02,.2,z],[s*1.0,spring+(s>0?1.7:1.3),z],.055,.040,k.low?4:7);for(const z of [.80,1.75]){k.rod(dark,[-1.35,top-.80,z],[1.4,top-.76,z],.042,.042,5);k.rod(dark,[-1.3,2.1,z],[1.32,2.16,z],.038,.038,5)}for(let j=0;j<4;j++)k.box(fir,.02*j,top-.70,.90+.245*j,2.5+.2*dice(j,3),.05,.235,{b:0,ry:.01*(j-1.5)});k.rod(dark,[-1.25,top+.25,1.76],[1.3,top+.28,1.76],.032,.032,5);if(!k.low)for(const s of [-1,1])for(const z of [.80,1.75])for(const y of [top-.78,2.13])strap(k,rope,[0,1,2,3,4,5].map(j=>[s*1.01+.065*cos(j*1.05),y+.03*(j%2)-.01*j,z+.065*sin(j*1.05)] as P3),.012,4,true)
  // The next stone hangs on its rope, turning a little.
  k.rod(dark,[1.0,spring+1.5,.80],[.15,spring+1.62,1.0],.040,.036,5);k.rod(rope,[.20,spring+1.58,.98],[.20,spring+.72,.98],.010,.010,4);stone(k,M('travertine',0xeee4cf,{rough:.9,wear:.1}),.20,spring+.42,.98,.27,.36,.42,{rz:.12,ry:.5,b:.012,j:.006});if(!k.low){k.bar(rope,[[.03,spring+.62],[.20,spring+.76],[.37,spring+.62]],.98,.014,.014)}
  k.in(-.35,F-.16,2.05,()=>{for(const s of [-1,1])k.rod(fir,[s*.20,.10,.25],[s*.17,top-.95,-.32],.030,.028,k.low?4:6);if(!k.low)for(let j=0;j<13;j++){const t=(j+1)/14;k.rod(fir,[-.195+.025*t,.10+(top-1.05)*t,.25-.57*t],[.195-.025*t,.10+(top-1.05)*t,.25-.57*t],.016,.016,5)}},{ry:-.06})})
 // Beside the masons' ladder: numbered blocks on battens, the urn that must go back up, a bucket.
 for(const [i,[x,z,h,ry]] of ([[5.35,1.92,.36,.3],[4.75,2.20,.34,.1],[5.95,1.52,.30,.7]] as const).entries())if(!k.low||i<2)stone(k,M('travertine',0xeee4cf,{rough:.9,wear:.1}),x,h/2+.05,z,.44,h,.36,{ry,b:.012,j:.006})
 k.in(3.65,0,2.02,()=>{aged(k,()=>k.turn(gold,[[.17,0],[.17,.08],[.07,.14],[.17,.30],[.205,.46],[.16,.68],[.07,.84],[0,.92]],0,0,0,{n:k.low?7:14}),gilded(.0))},{rz:.22,ry:.4})
 // A low hedge of box behind the piers, clipped by eye, with one bush that has died in it.
 {const A=3.3*STEP,n=k.low?10:40;k.skin(M('hedge',0x4c6236,{rough:1,wear:0}),n,k.low?3:6,(u,v)=>{const w=k.low?0:.05,q=v<.36?[-.24,v/.36*.62]:v>.64?[.24,(1-v)/.36*.62]:[-.24+.48*(v-.36)/.28,.62+.02*sin(v*9)],[x,z]=on(-A+2*A*u,R+2.0+q[0]*(1+w*sin(u*90))+w*(noise(u*50,v*7,1)-.5));return [x,q[1]*(1+.10*(noise(u*23,2,3)-.5)),z]},{t:.001,back:false,scale:[12,1.6]});for(let i=0;i<(k.low?12:64);i++){const [x,z]=on(-A+2*A*((i+.6*r())/(k.low?12:64)),R+1.78+.44*r()),d=noise(i*.21,2,2);l.tuft('box',x,.50+.08*r(),z,.22*(k.low?2:1),.24,3,{ao:.85,tint:C(d>.66?0xb98f4e:0xb2c492)})}}
 tuftsAlong(g,'grass',k.low?8:36,t=>{const [x,z]=on((t*2-1)*3.35*STEP,R-2.06);return [x,z]},.20,.15,{gap:.42,tint:C(0xaeb97a)})
 fallen(g,'oldleaf',70,()=>{const [x,z]=on((r()*2-1)*3.2*STEP,R-.6+1.9*r());return [x,F+.02,z]},.12,[C(0xb0763a),C(0x8a4f2a),C(0xc79a4c)])
}
// ---- the horses of the sun
const courser=(k:Craft,m:Mat,o:{neck:number,tuck:number,legs:[number,number],side:number},seed:number)=>{
 const L=(a:[number,number,number,number,number][],n:number,s=2)=>loft(k,m,a,k.low?5:n,k.low?1:s)
 L([[-.62,-.74,0,.12,.12],[-.48,-.52,0,.205,.215],[-.24,-.27,0,.205,.225],[.02,-.10,0,.195,.240],[.20,.02,0,.172,.250],[.33,.09,0,.115,.180],[.385,.115,0,.035,.055]],16)
 const px=.50-.10*o.neck,py=.46+.42*o.neck,q=-1.05+o.tuck,at=(d:number,s=0):P2=>[px+d*cos(q)-s*sin(q),py+d*sin(q)+s*cos(q)]
 L([[.10,.02,0,.15,.25],[.28,.26,0,.112,.205],[(.28+px)/2+.09,(.26+py)/2+.04,0,.088,.160],[px-.02,py-.05,0,.076,.112],[px-.01,py+.02,0,.03,.05]],16,3)
 const h=(d:number,z:number,y:number,s=0):[number,number,number,number,number]=>{const p=at(d,s);return [p[0],p[1],0,z,y]};L([h(-.07,.03,.04),h(-.03,.072,.088),h(.08,.084,.116,-.01),h(.19,.068,.090,-.005),h(.31,.048,.060),h(.40,.056,.060,-.004),h(.445,.046,.046,-.006),h(.465,.018,.02,-.008)],14)
 for(const e of [-1,1]){const a=at(-.045,.075),b=at(-.14,.10),c=at(-.21,.08);L([[a[0],a[1],e*.045,.022,.030],[b[0],b[1],e*.055,.022,.030],[c[0],c[1],e*.048,.004,.005]],7);if(k.low)continue;const i=at(.085,.036),n=at(.425,.020),j=at(.43,-.045);k.ball(night,i[0],i[1],e*.078,[.022,.018,.010],7);k.ball(m,i[0]-.006,i[1]+.024,e*.074,[.036,.014,.018],7);k.ball(night,n[0],n[1],e*.046,[.018,.022,.010],7);k.ball(m,at(.17,-.04)[0],at(.17,-.04)[1],e*.062,[.060,.050,.022],7);k.ball(night,j[0],j[1],e*.030,[.030,.010,.016],6)}
 const poses:P2[][]=[[[.40,.02],[.60,.10],[.69,.10],[.72,-.10],[.66,-.21]],[[.38,-.12],[.56,-.20],[.63,-.24],[.56,-.42],[.46,-.50]],[[.42,-.02],[.64,.00],[.74,-.02],[.88,-.17],[.94,-.28]]],w=[[.070,.098],[.047,.060],[.050,.052],[.031,.034],[.037,.040]]
 for(const [i,z] of [[0,.12],[1,-.12]] as const){const p=poses[o.legs[i]];L([[.20,-.06,z*.8,.09,.16],...p.map(([x,y],j)=>[x,y,z*1.05,w[j][0],w[j][1]] as [number,number,number,number,number])],10);const e=p[4],f=p[3],l=hypot(e[0]-f[0],e[1]-f[1]),dx=(e[0]-f[0])/l,dy=(e[1]-f[1])/l;k.rod(m,[e[0],e[1],z*1.05],[e[0]+dx*.095,e[1]+dy*.095,z*1.05],.040,.060,k.low?5:9)}
 // Manes full of wind and water: long locks, each with its own end.
 const n=k.low?4:11;for(let i=0;i<n;i++){const t=i/(n-1),x=px-.05-(px-.12)*t,y=py+.10-(py-.16)*t**.85,d=dice(i,seed),e=dice(i,seed+9)-.5,s=k.low?1.7:1,R=.20+.42*d,f=i%3?o.side:-o.side*.7;L([[x+.03,y-.02,0,.030*s,.050*s],[x-.35*R,y+.05+.06*e,f*.06*(1+d),.036*s,.060*s],[x-.75*R,y+.02-.10*t+.20*e,f*(.12+.10*d),.027*s,.048*s],[x-1.10*R,y+.03-.20*t+.42*e,f*(.07+.20*d),.006,.010]],7)}
 {const a=at(-.05,.09),b=at(.05,.17),c=at(.16,.14);L([[a[0],a[1],0,.028,.030],[b[0],b[1],o.side*.02,.032,.032],[c[0],c[1],o.side*.05,.006,.008]],7)}
}
const sun=(g:G)=>{
 const {k,l,r}=g;fine(g);const Y=.50,RW=3.98,old=weathered({moss:.36,soot:.55,ochre:.35,foot:1.1,top:.35}),n=k.low?20:56
 // Gravel, a step, a kerb with a round moulding: the inner side wet and green.
 aged(k,()=>{k.skin(M('pebble',0xc2ab82,{rough:1,wear:0}),n,1,(u,v)=>{const a=2*PI*u,q=4.45+v*(.42+.05*sin(a*9));return [q*cos(a),.05*(1-v)+.012,q*sin(a)]},{t:.001,back:false,scale:[26,.5]});k.turn(pale,[[4.62,0],[4.62,.13],[4.58,.15],[4.36,.155]],0,0,0,{n})},([x,,z])=>{const t=.75+.45*rough(x*2,1,z*2);return [t,t*.98,t*.93]})
 aged(k,()=>{k.turn(white,[[4.36,.15],[4.33,.20],[4.27,.24],[4.27,.44],[4.33,.48],[4.40,.53],[4.42,.58],[4.38,.62],[3.98,.63],[3.92,.60],[3.92,.44]],0,0,0,{n});if(!k.low)for(let i=0;i<22;i++){const a=i*2*PI/22+.03*dice(i,2);k.in(4.17*sin(a),.60,4.17*cos(a),()=>{k.box(night,0,.032,0,.008,.012,.44,{b:0});k.box(night,0,-.20,.115,.008,.24,.012,{b:0})},{ry:a})}},([x,y,z],m)=>{const t=old([x,y,z],m),q=hypot(x,z);return blend(t,[.34,.42,.24],.8*step(4.0,3.9,q)+.35*step(.58,.76,noise(x*2,1,z*2)))})
 // The water: green over the lead, dark towards the middle, white where things break it.
 const deep=C(0x0f1a16),green=C(0x35493a),foam=C(0xb9c9bd),t=C(0),herd=[[.15,1.55,.10,1.0],[-1.75,.62,-.62,.93],[1.85,.45,.78,.95],[.10,-1.75,PI+.2,.90]] as const
 still(g,48,7,(a,q)=>[RW*q*cos(a),Y,RW*q*sin(a)],(x,z)=>{const q=hypot(x,z),e=noise(x*1.6,3,z*1.6);t.copy(deep).lerp(green,.75*step(1.4,3.9,q+.9*(e-.5)));let f=0;for(const [X,Z] of herd)f=max(f,step(1.15,.35,hypot(x-X,z-Z)+.5*(e-.5)));return t.lerp(foam,.45*f)})
 // Four of them, the first already half out, the last still turning against the rein.
 const ways=[{neck:.95,tuck:-.10,legs:[0,2] as [number,number],side:1},{neck:.62,tuck:.34,legs:[1,0] as [number,number],side:-1},{neck:.80,tuck:-.30,legs:[2,1] as [number,number],side:1},{neck:.70,tuck:.50,legs:[0,1] as [number,number],side:-1}]
 aged(k,()=>{for(const [i,[x,z,yaw,s]] of herd.entries())k.in(x,Y+1.10*s+(i?0:.14),z,()=>k.in(0,0,0,()=>courser(k,gold,ways[i],i*5+3),{ry:-PI/2,rz:0,s:2.15*s}),{ry:yaw,rx:[-.20,-.05,-.12,-.08][i]})
  // The rim and the spokes of the chariot, broken since the great frost, and rays on a pole of iron behind it.
  k.in(-.55,Y+.42,-.35,()=>{const N=k.low?9:22;k.bar(gold,arc(0,0,1.02,1.02,-.35,PI*1.42,N),0,.15,.13);for(let i=0;i<8;i++){if(i===5)continue;const a=i*PI/4+.2;k.rod(gold,[.1*cos(a),.1*sin(a),0],[.98*cos(a),.98*sin(a),0],.040,.052,k.low?4:7)}k.ball(gold,0,0,0,[.17,.17,.15],k.low?6:12)},{ry:.75,rx:-.35,rz:.3})
  k.in(.25,Y+3.05,-.30,()=>{k.ball(gold,0,0,0,[.40,.40,.16],k.low?8:18);for(let i=0;i<(k.low?10:20);i++){const a=i*2*PI/(k.low?10:20)+.05,L=i%2?.62:.95-.12*dice(i,3);if(i===7)continue;const w=k.low?.11:.075;k.in(0,0,0,()=>k.cut(gold,i%2?[[-w,.34],[w,.34],[w*.5,.42+L*.4],[w*1.1,.42+L*.7],[0,.40+L],[-.01,.42+L*.7],[-w*.7,.42+L*.4]]:[[-w,.34],[w,.34],[0,.40+L]],0,.04,{b:0}),{rz:a})}},{})
 },gilded(Y))
 // The rock they break out of, black and green with the water that runs down it, and the pole of the sun.
 aged(k,()=>{for(const [i,o] of ([{p:[.20,-.1,-.32],r:[1.02,2.35,.92],seed:4.1,bed:.46,dip:.35,lean:[.15,.1],square:.6},{p:[-.75,-.1,-.75],r:[.72,1.25,.66],seed:7.7,bed:.36,dip:-.3},{p:[1.05,-.1,-.95],r:[.62,1.0,.70],seed:2.9,bed:.34,dip:.2}] as Crag[]).entries())rubble(k,M('stone',0x6b6a5c,{rough:.7,wear:.4}),o,[40,26,24][i],[20,12,10][i],1.3)},wetRock({moss:.9,run:.95,pale:.25,wet:p=>step(1.9,.4,p[1])}))
 aged(k,()=>k.rod(gold,[.30,2.1,-.30],[.25,Y+2.75,-.30],.10,.07,8),gilded(Y))
 if(!k.low){fall(k,[[.35,2.05,.45],[.40,1.95,.62],[.42,1.2,.78],[.42,Y+.02,.86]],.42,5);fall(k,[[-.75,1.15,-.05],[-.80,1.05,.05],[-.84,.8,.12],[-.86,Y+.02,.16]],.30,8)}
 // Water leaves the mouths in long bows and lands white.
 const jet=M('glaze',0xd6e2de,{rough:.10,wear:0});for(const [i,[x,z,yaw,s]] of herd.entries()){const N=k.low?5:12,o=1.75*s,h=Y+2.35*s,D=[.95,1.35,1.25,1.30][i];for(const e of k.low?[0]:[-.05,.0,.055]){strap(k,jet,Array.from({length:N+1},(_,j)=>{const q=j/N,a=yaw+e*1.6*q,d=o+D*q*(1+2*abs(e))*.72;return [x+d*sin(a)+.01*sin(j*2),h+(.30)*q*1.5-(h-Y+.42)*q*q,z+d*cos(a)] as P3}),k.low?.028:.013,4)}
  const a=yaw,d=o+D*.74;if(!k.low)for(let j=0;j<9;j++){const q=j*2.4,e=.20*Math.sqrt(j/9);k.ball(M('plaster',0xe9eeec,{rough:.6,wear:0}),x+d*sin(a)+e*cos(q),Y+.012,z+d*cos(a)+e*sin(q),[.06,.022,.05],6)}
  if(!k.low)for(let j=0;j<16;j++){const q=j*2.4,e=.46*s+.20*dice(j,i);k.ball(M('plaster',0xe9eeec,{rough:.6,wear:0}),x-.35*sin(a)+e*cos(q),Y+.006,z-.35*cos(a)+e*sin(q),[.07+.05*dice(j,2),.018,.06],5)}}
 // Reins of iron, one of them still held by nobody.
 strap(k,black,[[-1.35,2.55,1.2],[-.7,2.15,.5],[-.2,2.35,-.1]],.016,5);strap(k,black,[[.35,2.95,1.85],[.35,2.35,.9],[.25,2.45,.0]],.016,5)
 // Leaves on the water, a toy boat that has gone aground, a gull on the kerb, a rake across it.
 fallen(g,'oldleaf',46,()=>{const a=2.2+2.4*r(),q=3.1+.8*r();return [q*cos(a),Y+.014,q*sin(a)]},.13,[C(0xb0763a),C(0xc79a4c),C(0x8a4f2a)]);k.in(-3.35,Y,1.55,()=>{loft(k,M('paint',0xb5322c,{wear:.5}),[[-.20,.03,0,.03,.03],[-.10,.03,0,.065,.045],[.08,.03,0,.060,.045],[.22,.05,0,.005,.01]],k.low?5:9);k.rod(M('oak',0x9a7648),[.02,.05,0],[.02,.50,0],.007,.005,4);k.cut(M('canvas',0xf0e8d2,{wear:.1}),[[.03,.10],[.20,.13],[.03,.48]],0,.004,{b:0});k.cut(M('canvas',0xf0e8d2,{wear:.1}),[[.01,.10],[.01,.45],[-.16,.12]],0,.004,{b:0})},{ry:.7,rz:.14})
 if(!k.low){gull(k,3.35,.63,-2.45,2.2);const w=M('wood',0xa9875a,{wear:.8});k.rod(w,[4.45,.02,.75],[3.55,1.02,1.55],.018,.016,6);k.in(4.46,.05,.72,()=>{k.box(w,0,0,0,.62,.035,.045);for(let j=0;j<10;j++)k.box(w,-.27+.06*j,-.03,.02,.012,.08,.012,{b:0})},{ry:.8})}
 tuftsAlong(g,'grass',k.low?10:52,t=>{const a=t*2*PI;return [4.72*cos(a),4.72*sin(a)]},.17,.13,{gap:.50,tint:C(0xaeb97a)});thicket(g,0,0,[[-3.9,.30,-2.55,.30,.26,.30],[-3.45,.26,-3.10,.28,.22,.28]],'box',undefined,[],{leaf:18,size:.16,stems:0,shade:.4,tint:0xb7c79a});
}
export const versailles:readonly Isle[]=[
 {name:'The colonnade',feet:[[-4.35,.05,2.85,8.6],[0,-.70,3.05,8.8],[4.35,.05,2.85,8.4]],build:manned(colonnade,[4.95,1.55,-2.4,13],[-1.55,2.0,3.0,9])},
 {name:'The horses of the sun',feet:[[0,0,4.85,4.9]],build:manned(sun,[-1.2,4.24,.25,18,.62],[4.62,.10,-1.75,6])}
]
