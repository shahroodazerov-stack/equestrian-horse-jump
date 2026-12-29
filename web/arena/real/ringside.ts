// THE PEOPLE AND THE THINGS AT WORK ROUND A RING, in groups as one finds them in photographs of real shows: a television camera with
// its man, his cases and his cable; the corner where the course crew sits with spare poles, rakes and a barrow; photographers with
// their bags; the steward's chair; hoses, loudspeakers, a generator behind the tent. Every group takes a place and the way it looks
// (yaw 0 looks to +z, as everywhere) and says what it needs: people from the kit of the ring, models from gear.ts.
//
//   const G:Put[]=[]                       one list for the whole ring
//   tv(k,G,-23.4,12,PI/2,1)                a camera behind the rail on the left, looking into the ring
//   crewCorner(k,G,20,51,-2.4,2,{poles:[0xb01c26,0xf0efe8]})
//   ...
//   gear(s,G)                              at the very end: one draw
//
// `seed` only makes two groups of a kind differ. Nothing here knows the ring: keep clear of the tracks (tools/arena/room.mts prints
// where a ring of a venue is free in all its courses), and give what stands inside the rail to `things`.
import {aside} from './yard'
import type {Stage} from './stage'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'
import {gear,type Gear,type Put} from './gear'
import {round as rail,type Floor} from '../../../content/small'
import {parasol} from './marquee'

const {sin,cos,PI,max,round,hypot}=Math
export {gear,aside,type Put,type Stage}
const dark=()=>paint('steel',0x1b1d20),rubber=()=>paint('fibre',0x17181a),zinc=()=>paint('zinc',0xaeb4b6)
// Puts a thing beside the middle of a group: `u` to its right as it looks, `o` before it.
const spot=(x:number,z:number,yaw:number)=>(u:number,o:number):[number,number]=>[x+u*cos(yaw)+o*sin(yaw),z-u*sin(yaw)+o*cos(yaw)]
const three=([x,z]:readonly [number,number],y:number):P3=>[x,y,z]
// The cool box of each crew: red, blue, white or green under a white lid.
const icy=(r:number)=>r<.4?{}:{tint:[0x1d4f96,0xf4f3ee,0x23589f,0x2c6350][Math.floor(r*99)%4]}
const put=(G:Put[],kind:Gear,at:readonly [number,number],yaw:number,more:Partial<Put>={})=>{G.push({kind,x:at[0],z:at[1],yaw,...more})}

// A place at the rail: `d` metres along it, `by` metres outside (negative: inside). The yaw looks into the ring.
export function edge(f:Floor){const way=rail(f);return {long:way.length,at(d:number,by=0,turn=0):[number,number,number]{const p=way.at(d);return [p.x+p.out[0]*by,p.z+p.out[1]*by,Math.atan2(-p.out[0],-p.out[1])+turn]}}}
// A black cable as somebody let it run: it lies on the ground and never quite straight.
export function cable(k:Work,pts:readonly (readonly [number,number])[],o:{r?:number,y?:number,hue?:number,seed?:number}={}){
 const {b,low}=k,m=paint('fibre',o.hue??0x17181a),r=o.r??.011,seed=o.seed??1,line:P3[]=[]
 for(let i=1;i<pts.length;i++){
  const [a,c]=[pts[i-1],pts[i]],l=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(l/(low?3:.8))),nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l
  for(let j=i>1?1:0;j<=n;j++){const t=j/n,w=(j===0||j===n?.02:.10)*(lot([seed,i,j])-.5)*2+.10*sin(l*t*.9+seed)*sin(PI*t);line.push([a[0]+(c[0]-a[0])*t+nx*w,(o.y??0)+r*.8,a[1]+(c[1]-a[1])*t+nz*w])}
 }
 b.pipe(m,line,r,low?3:5)
}
// Black and yellow ramps of rubber over the cables where people and horses cross them.
export function ramp(k:Work,x:number,z:number,yaw:number,n=3){
 const f=new Face(k.b,x,0,z,yaw),Y=paint('fibre',0xd9a514),B=rubber()
 for(let i=0;i<n;i++){const u=(i-n/2)*.92,q=.004*lot([i,x,z]);for(const e of [-1,1])washed(k.b,[.8+.25*lot([i,e,3]),.8+.25*lot([i,e,3]),.8+.25*lot([i,e,3])],()=>k.b.quad(B,...(e>0?[f.at(u,0,.27),f.at(u+.90,0,.27),f.at(u+.90,.058+q,.10),f.at(u,.058+q,.10)]:[f.at(u+.90,0,-.27),f.at(u,0,-.27),f.at(u,.058+q,-.10),f.at(u+.90,.058+q,-.10)]) as [P3,P3,P3,P3]));f.box(Y,u,u+.90,.05,.064+q,-.10,.10,'b')}
}
// A camera behind the rail, the one who works it, and what came with it.
export function tv(k:Work,G:Put[],x:number,z:number,yaw:number,seed=1,o:{kind?:'camera'|'tripod',shade?:boolean,alone?:boolean,y?:number}={}){
 const at=spot(x,z,yaw),r=(i:number)=>lot([seed,i,round(x)]),kind=o.kind??(r(0)<.5?'camera':'tripod'),y=o.y??0,turn=yaw+.5*(r(1)-.5)
 put(G,kind,at(0,0),turn,{y});const back=spot(x,z,turn)(.06,-(kind==='camera'?1.02:.78));k.person(back[0],y,back[1],false,turn,'tv')
 if(!o.alone){const e=r(2)<.5?-1:1;put(G,r(3)<.6?'case':'trunk',at(e*1.15,-.9),yaw+PI/2*round(r(4))+.3*(r(5)-.5),{y});if(r(6)<.7)put(G,'case',at(e*(1.75+.2*r(7)),-.55),yaw+1.4*r(8),{y});put(G,'cable',at(-e*.8,-.5),r(9)*6,{y});if(r(10)<.6)put(G,'chair',at(-e*1.05,-1.25),yaw+.8*(r(11)-.5),{y})}
 if(o.shade)parasol(k,...three(at(-.5,-1.1),y),1.25,2.35,0x20242b,seed)
}
// A camera on a crane: a square arm of six metres over the rail, weights at its end, the operator at the screen below.
export function crane(k:Work,G:Put[],x:number,z:number,yaw:number,seed=1,o:{y?:number,long?:number,lift?:number}={}){
 const {b,low}=k,y=o.y??0,L=o.long??6.2,f=new Face(b,x,y,z,yaw),A=paint('zinc',0x2a2d31),h=1.55,up=o.lift??.30,p=(d:number,v=0):P3=>f.at(0,h+d*sin(up)+v*cos(up),d*cos(up)-v*sin(up))
 // The foot: three legs on wheels and a column.
 for(let i=0;i<3;i++){const a=yaw+PI/6+i*2*PI/3,q:P3=[x+.78*sin(a),y+.12,z+.78*cos(a)];b.bar(A,[x,y+.42,z],q,.07,.07);b.pipe(rubber(),[[q[0]-.05*cos(a),y+.10,q[2]+.05*sin(a)],[q[0]+.05*cos(a),y+.10,q[2]-.05*sin(a)]],.10,low?6:10,.10,true)}
 b.pipe(A,[[x,y+.38,z],[x,y+h-.05,z]],.075,low?6:10);b.slab(dark(),x,y+h-.02,z,.24,.20,.24,'')
 // The arm is a ladder of two tubes with cables stretched over a post.
 for(const v of [-.09,.09])b.bar(A,p(-1.7,v),p(L,v*.75),.05,.05);if(!low)for(let d=-1.4;d<L;d+=.62)b.bar(A,p(d,-.09),p(d+.31,.085),.02,.02,false);b.pipe(dark(),[p(-1.6,.08),p(1.2,.62),p(L-.2,.07)],.006,3);b.bar(A,p(1.2,.05),p(1.2,.63),.03,.03)
 for(let i=0;i<4;i++)b.pipe(paint('steel',0x33373b),[p(-1.45-i*.07,-.30),p(-1.40-i*.07,-.30)],.17,low?8:14,.17,true);b.bar(A,p(-1.55,-.32),p(-1.55,0),.05,.05)
 // The camera hangs under the end in its fork and looks where the ride is.
 const e=p(L,-.10),g=new Face(b,e[0],e[1],e[2],yaw+.35);g.box(dark(),-.14,.14,-.10,0,-.12,.12,'');for(const u of [-.17,.17])g.box(A,u-.02,u+.02,-.52,-.04,-.05,.05,'');g.box(rubber(),-.13,.13,-.52,-.26,-.24,.16,'');b.pipe(dark(),[g.at(0,-.39,.16),g.at(0,-.40,.36)],.068,low?6:12,.082,true)
 const s=f.at(.42,1.12,-.95);k.person(...f.at(.10,0,-1.95),false,yaw+.1,'tv');b.slab(dark(),s[0],s[1],s[2],.34,.24,.06,'');put(G,'case',spot(x,z,yaw)(1.3,-1.2),yaw+.4,{y});put(G,'case',spot(x,z,yaw)(1.25,-2.0),yaw+1.7,{y});put(G,'cable',spot(x,z,yaw)(-1.0,-1.1),seed,{y})
}
// A hired platform on a knuckled boom, for the camera that looks over a stand: a squat engine house on four wheels, two arms that
// fold like an elbow, a basket with rails and the man in it. `red` is the colour of the firm it was hired from.
export function lift(k:Work,x:number,z:number,yaw:number,o:{red?:number,up?:number,out?:number}={}){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),R=paint('steel',o.red??0xb8341f),D=dark(),H=o.up??11.2,far=o.out??5.4
 for(const u of [-1.02,1.02])for(const d of [-1.25,1.25])b.pipe(rubber(),[f.at(u-.17*Math.sign(u),.46,d),f.at(u+.17*Math.sign(u),.46,d)],.46,low?8:14,.46,true)
 f.box(D,-.85,.85,.42,.86,-1.9,1.9,'');f.box(R,-1.02,1.02,.88,1.72,-2.0,-.35,'');f.box(R,-1.0,-.32,.88,1.55,-.35,1.25,'');f.box(D,-.7,.7,1.05,1.5,-2.03,-1.99,'')
 // Lower arm up and back, a link, the long arm forward, a short jib that keeps the basket level.
 const a=f.at(.12,1.55,-1.2),e=f.at(.12,H*.60,-3.1),g=f.at(.12,H*.60+.55,-3.0),t=f.at(.12,H-.2,far-1.3),q=f.at(.12,H-.55,far-.2)
 b.bar(R,a,e,.24,.30);b.bar(D,[a[0],a[1]+.5,a[2]],f.at(.12,H*.42,-2.35),.09,.09);b.bar(R,e,g,.34,.34);b.bar(R,g,t,.20,.26);b.bar(R,f.at(.12,(g[1]+t[1])/2,(far-4.3)/2),f.at(.12,H-.1,far-1.25),.15,.19);b.bar(D,t,q,.12,.14)
 b.pipe(rubber(),[f.at(-.03,H*.60+.4,-3.2),f.at(-.03,(H*.60+H)/2+.25,-.6),f.at(-.03,H-.05,far-1.4)],.03,4)
 const B=(u0:number,u1:number,v0:number,v1:number,o0:number,o1:number)=>f.box(R,u0,u1,H-.72+v0,H-.72+v1,far+o0,far+o1,'')
 B(-.95,.95,0,.07,-.25,.65);for(const v of [.55,1.05]){B(-.95,.95,v,v+.045,-.25,-.21);B(-.95,.95,v,v+.045,.61,.65);for(const u of [-.95,.91])B(u,u+.04,v,v+.045,-.25,.65)}for(const u of [-.95,-.02,.91])for(const d of [-.25,.61])B(u,u+.04,0,1.09,d,d+.04)
 k.person(...f.at(-.2,H-.65,.10+far),false,yaw,'tv');const c=f.turned(.28,H+.34,far+.55,.1);c.box(D,-.09,.09,0,.24,-.34,.20,'');b.pipe(D,[c.at(0,.12,.19),c.at(0,.115,.52)],.075,low?6:12,.085,true);b.bar(D,c.at(0,0,0),c.at(0,-.35,0),.05,.05)
}
// A small camera without a man, clamped to the top of the boards, `h` metres up. Its cable runs down behind them.
export function remote(k:Work,x:number,z:number,yaw:number,h:number,seed=1){
 const {b,low}=k,f=new Face(b,x,h,z,yaw),a=(lot([seed,x,z])-.5)*.9,g=new Face(b,x,h,z,yaw+a),S=paint('sheet',lot([seed,3,z])<.5?0xdfe1df:0x25282c)
 f.box(zinc(),-.05,.05,-.24,.03,-.06,.03,'');b.pipe(zinc(),[[x,h,z],[x,h+.10,z]],.028,low?5:8);g.box(S,-.07,.07,.10,.15,-.06,.06,'');for(const u of [-.095,.095])g.box(S,u-.018,u+.018,.12,.33,-.045,.045,'')
 g.box(S,-.075,.075,.19,.34,-.13,.10,'');b.pipe(dark(),[g.at(0,.265,.10),g.at(0,.258,.18)],.050,low?6:12,.056,true);b.pipe(rubber(),[g.at(0,.22,-.13),f.at(.03,.02,-.16),f.at(.06,-h+.02,-.12)],.008,3)
}
// A microphone in its grey fur on a short stand, for the sound of the poles.
export function mike(k:Work,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),F=paint('canvas',0x8d8c88);for(let i=0;i<3;i++){const a=yaw+i*2*PI/3;b.pipe(dark(),[[x,.20,z],[x+.22*sin(a),.012,z+.22*cos(a)]],.008,3)}
 b.pipe(dark(),[[x,.18,z],[x,.82,z]],.009,4);const n=low?4:8;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,w=(q:number)=>.052*Math.sqrt(max(0,1-(2*q-1)**4))+.004;b.pipe(F,[f.at(0,.84+.05*t,-.20+.42*t),f.at(0,.84+.05*u,-.20+.42*u)],w(t),low?5:9,w(u))}
 cable(k,[[x,z],spot(x,z,yaw)(.3,-.7)],{r:.005,seed:x})
}
// Spare poles on the ground, thrown together rather than laid: two colours in five bands each.
export function poles(k:Work,x:number,z:number,yaw:number,n:number,two:readonly number[],seed=1,y=0){
 const {b,low}=k
 for(let i=0;i<n;i++){
  // The first ones lie side by side, the rest in the hollows between them.
  const foot=Math.ceil(n*.62),level=i<foot?0:1,u=((level?i-foot+.5:i)-(foot-1)/2)*.115+.02*(lot([seed,i,1])-.5),v=.052+level*.088,skew=.05*(lot([seed,i,2])-.5)*(level?3:1),slip=.5*(lot([seed,i,3])-.5),f=new Face(b,x+u*cos(yaw),y+v,z-u*sin(yaw),yaw+skew),L=lot([seed,i,5])<.2?3.0:3.5,m=low?5:9,plain=lot([seed,i,6])<.22,tone=.84+.2*lot([seed,i,7])
  for(let j=0;j<5;j++)washed(b,[tone,tone,tone],()=>b.pipe(paint('timber',plain?two[1]:two[j%2]),[f.at(0,0,slip-L/2+L*j/5),f.at(0,0,slip-L/2+L*(j+1)/5)],.049,m,.049,j===0||j===4))
 }
}
// The corner where the crew waits for the next rail to fall.
export function crewCorner(k:Work,G:Put[],x:number,z:number,yaw:number,seed=1,o:{poles?:readonly number[],people?:number,barrow?:boolean,y?:number}={}){
 const at=spot(x,z,yaw),r=(i:number)=>lot([seed,i,7]),e=r(0)<.5?-1:1,n=o.people??3,y=o.y??0
 for(let i=0;i<n;i++){const sit=i<2&&r(i+1)<.75,p=at(e*(-.9+i*.92+.2*r(i+3)),-.2-.25*r(i+6));if(sit)put(G,'chair',p,yaw+.5*(r(i+9)-.5),{y});k.person(p[0],y,p[1],sit,yaw+.4*(r(i+9)-.5),'crew')}
 if(o.poles)poles(k,...at(e*.3,-1.75),yaw+PI/2+.08*(r(12)-.5),7,o.poles,seed,y)
 put(G,'cart',at(e*2.5,-1.0),yaw+PI/2+.3*(r(13)-.5),{y});put(G,'crate',at(e*2.45,-1.05),yaw+.9,{y:y+.86,size:.9,tint:[0xffffff,0x7d9a5c,0xc8503a][round(2*r(14))]});put(G,'toolbox',at(e*2.75,-.15),yaw+r(15),{y})
 put(G,'broom',at(e*1.9,-1.45),yaw+1.2,{y,lean:[-.20,0]});put(G,'cooler',at(-e*1.75,-.75),yaw+.4*(r(16)-.5),{y,...icy(r(20))});put(G,'bag',at(-e*2.35,-1.2),r(17)*6,{y});if(o.barrow??r(18)<.7)put(G,'barrow',at(e*3.6,-.6),yaw+2.2+r(19),{y})
}
// Photographers: one kneels where the next stands, each with a case or a crate within reach.
export function press(k:Work,G:Put[],x:number,z:number,yaw:number,n:number,seed=1,o:{y?:number,back?:number}={}){
 const at=spot(x,z,yaw),y=o.y??0;for(let i=0;i<n;i++){const r=(j:number)=>lot([seed,i,j]),u=(i-(n-1)/2)*(.85+.25*r(1)),d=-.25*r(2),sit=r(3)<.55,p=at(u,d);k.person(p[0],y,p[1],sit,yaw+.5*(r(6)-.5),'lens');if(r(7)<.75)put(G,r(8)<.5?'crate':'toolbox',at(u+.42,d-.55),r(9)*6,{y:y+(o.back??0),tint:0x55585c})}
}
// The steward who counts them in: a white chair, a bottle within reach, a small shade.
export function steward(k:Work,G:Put[],x:number,z:number,yaw:number,seed=1,o:{shade?:number,y?:number}={}){
 const at=spot(x,z,yaw),y=o.y??0;put(G,'chair',[x,z],yaw,{y});if(lot([seed,2,2])<.7)k.person(x,y,z,true,yaw,'staff');else k.person(...three(at(.7,.1),y),false,yaw+.3,'staff');put(G,'cooler',at(-.75,-.1),yaw+.3,{y,size:.8,...icy(lot([seed,20,7]))});if(o.shade)parasol(k,...three(at(.55,-.5),y),1.15,2.3,o.shade,seed)
}
// What stands behind a tent: a generator, cases nobody unpacked, a hand truck, crates.
export function backstage(k:Work,G:Put[],x:number,z:number,yaw:number,seed=1,o:{y?:number,power?:boolean}={}){
 const at=spot(x,z,yaw),y=o.y??0,r=(i:number)=>lot([seed,i,11]);if(o.power??true){put(G,'generator',at(-1.2,0),yaw+.3*(r(1)-.5),{y});put(G,'can',at(-1.9,.15),r(2)*6,{y})}
 put(G,'trunk',at(.1,-.1),yaw+.15*(r(3)-.5),{y});put(G,'case',at(.12,-.08),yaw+PI/2+.2*(r(4)-.5),{y:y+.88});put(G,'trunk',at(1.15,.05),yaw+PI/2+.2*(r(5)-.5),{y});put(G,'truck',at(2.05,-.1),yaw+.4,{y});put(G,'crate',at(2.75,.1),yaw+r(6),{y});put(G,'crate',at(2.77,.12),yaw+r(7),{y:y+.25,tint:0xc65a3a});put(G,'carton',at(3.35,-.1),yaw+2*r(8),{y});cable(k,[at(-1.2,.3),at(.3,.9),at(2.4,1.4)],{seed})
}
// A loudspeaker on its stand, turned to the seats.
export function speaker(k:Work,G:Put[],x:number,z:number,yaw:number,h=1.75,y=0){
 const {b}=k;b.pipe(dark(),[[x,y+.55,z],[x,y+h+.04,z]],.018,6);b.pipe(dark(),[[x,y+.10,z],[x,y+1.0,z]],.024,6);for(let i=0;i<3;i++){const a=yaw+i*2*PI/3+.4;b.pipe(dark(),[[x,y+.72,z],[x+.52*sin(a),y+.015,z+.52*cos(a)]],.012,4)}G.push({kind:'speaker',x,y:y+h,z,yaw})
}
// Water for the ring: a hose rolled up at its tap, another left where it was used last.
export const tap=(G:Put[],x:number,z:number,yaw:number,y=0)=>{const at=spot(x,z,yaw);put(G,'hose',at(0,0),yaw,{y});put(G,'hose-flat',at(1.1,.35),yaw+2,{y});put(G,'can',at(-.6,.1),yaw+.8,{y})}
