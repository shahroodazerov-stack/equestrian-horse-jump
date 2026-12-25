// What lies and leans about at a ring that is used every day. Nothing of it stands
// on a line: it is outside the rail, or in the corners that no course needs.
import * as T from 'three'
import {Craft,M,iron,painted,type Mat,type P3} from '../arena/fences-craft'
import {rand} from '../mesh'
import {tractor} from '../arena/machines'
import {heap,lorry,walker} from './plan'
import {snowHeap} from './winter'
const {cos,sin,PI}=Math
type Ground=(x:number,z:number)=>number
const oak=(c:number,wear=.7)=>M('oak',c,{wear}),wood=(c:number,wear=.7)=>M('wood',c,{wear}),dark=iron(0x26241f,{rough:.6,wear:.8}),zinc=M('zinc',0x8a8f8d,{rough:.5,metal:.6,wear:.6})
// Paint that has been in the sun for some years, and no two tins the same.
export const faded=[0x86443a,0x4e6680,0x5f7258,0xa58543,0x3d4046,0x77684f] as const
// Corners of the ring that are taken: for whoever runs through it after a round.
export const things=[
 // Along the left rail, where somebody has been at work this morning.
 {x:-43.4,z:37.7,r:1.4,h:1.3},{x:-42.5,z:34.1,r:1.2,h:.9},{x:-43.6,z:29.6,r:2.0,h:.9},{x:-44.0,z:24.6,r:1.3,h:1.7},
 // Jumps that nobody needs today, and the tractor at the end of its lanes. Nothing
 // may stand further in: a practised line comes to x 34 and to z -46.
 {x:-42.3,z:16.9,r:2.0,h:1.5},{...snowHeap},{x:-39.6,z:11.4,r:2.9,h:2.1},{x:42.4,z:22.4,r:2.0,h:1.4},{x:42.7,z:15.8,r:2.0,h:1.5},{x:9.4,z:-56.6,r:2.1,h:1.4},{x:-10.2,z:-53.6,r:2.4,h:1.8},
 {x:42.8,z:-57.4,r:1.6,h:1.7},{x:-43,z:-57.8,r:1.3,h:.5}]
// Posts with a lamp, x and z, which way they look and how they lean, and where their light falls.
const posted=[[-46.05,-21.5,PI/2,.012],[46.1,24.6,-PI/2,-.018],[-46.2,33.4,PI/2,-.010]] as const
export const lampsAt=posted.map(([x,z,turn])=>[x+.98*sin(turn),z+.98*cos(turn)] as const)
export function gear(near:Craft,far:Craft,ground:Ground,low:boolean,posts:readonly {x:number,z:number}[]=[],on=false){
 const q=rand(9041),pole=(k:Craft,x:number,y:number,z:number,l:number,c:number,yaw:number)=>k.in(x,y,z,()=>{const n=5,p=l/n;for(let i=0;i<n;i++)k.rod(painted(i%2?c:0xc4bca8,{wear:.95,rough:.6}),[-l/2+p*i,0,0],[-l/2+p*(i+1),0,0],.0505,.0505,low?8:14)},{ry:yaw})
 // --- the mounting block: three steps of old boards, the top one renewed
 near.in(-43.25,0,38.25,()=>{const k=near
  for(let i=0;i<3;i++){const h=.22*(i+1),x=-.36*i;for(let j=0;j<2;j++)k.box(oak(i===2&&j?0xa08a68:[0x6d5c48,0x77664f,0x645443][(i+j)%3],.85),x+.09-.18*j,h-.018,0,.172,.036,.70);k.box(wood(0x5a4d3f,.8),x+.17,h-.13,0,.024,.19,.66)}
  for(const s of [-1,1]){k.box(wood(0x54483b,.8),-.36,.10,s*.32,1.06,.18,.03);k.box(wood(0x5e5143,.8),-.54,.32,s*.32,.70,.20,.03);k.box(wood(0x51453a,.8),-.72,.53,s*.32,.36,.18,.03)}
  k.box(oak(0x6a5945),-.90,.80,.30,.06,.92,.06);k.box(oak(0x7b6950),-.72,1.24,.30,.46,.05,.06,{rz:-.04});
  // The rug that he had on, thrown over it. It hangs down on the side of the ring.
  const rug=(c:number,x0:number,x1:number,z0:number,z1:number,up:number)=>k.skin(M('canvas',c,{wear:.55,rough:.95}),low?8:16,low?8:18,(u,v)=>{
   const x=x0+(x1-x0)*u,s=z0+(z1-z0)*v,edge=-.355,out=Math.max(0,edge-s),step=1/(1+Math.exp((x+.53)*46)),top=.452+.222*step,wave=.030*sin(x*9+s*4)+.018*sin(x*23+2)
   return out>0?[x+.035*sin(s*7+x*3),Math.max(.03,top-out*(1+.09*sin(x*5+1)))+up,edge-.020-.05*Math.min(1,out*3)*(1+wave*22)-up]:[x,top+up+.006*sin(x*17+s*11)+.012*Math.exp(-(((s-.05)*6)**2)),s]
  },{t:.007,scale:[2,3]})
  rug(0x54302c,-.98,-.16,.24,-.86,.006);for(const [a,b] of [[-.985,-.945],[-.195,-.155]])rug(0x7d6a48,a,b,.245,-.865,.010);rug(0x7d6a48,-.98,-.16,-.825,-.865,.011);rug(0x40332f,-.61,-.55,.24,-.86,.010)
 },{ry:-1.46})
 // --- a bucket beside it, half full, with the brush over the edge
 near.in(-43.9,0,36.55,()=>{const k=near;k.turn(M('soil',0x20221f,{rough:.6}),[[0,.012],[.125,.012],[.165,.27],[.178,.275],[.178,.29],[.158,.285],[.118,.03]],0,0,0,{n:22});k.turn(M('glaze',0x2b332f,{rough:.05}),[[0,.19],[.146,.19]],0,0,0,{n:18});k.bar(dark,Array.from({length:9},(_,i)=>[.172*cos(PI*i/8),.02+.16*sin(PI*i/8)]) as [number,number][],0,.008,.008);k.in(.10,.29,.06,()=>{k.box(oak(0x9a7b52,.5),0,.012,0,.21,.026,.062,{b:.012});k.box(M('reed',0x4a3c28,{wear:.2}),0,-.014,0,.19,.030,.052)},{ry:.7,rz:.28})})
 // --- somebody's coat on a post, and the cap on top of it
 {const at=posts.filter(p=>p.x<-44.9).sort((a,b)=>Math.abs(a.z-36.2)-Math.abs(b.z-36.2))[0]??{x:-45,z:36.2};hangs(near,at.x,at.z,1.37)}
 // --- poles on two trestles, and one that was too short for them
 near.in(-43.55,0,29.6,()=>{const k=near
  for(const x of [-1.15,1.10])k.in(x,0,0,()=>{for(const s of [-1,1])for(const e of [-1,1])k.rod(oak(0x6b5a47),[e*.10,0,s*.30],[e*.03,.50,s*.10],.026);k.box(oak(0x74634d),0,.52,0,.085,.075,.92)},{ry:(q()-.5)*.1})
  ;[[0,.61,-.30,0],[.05,.61,-.18,1],[-.12,.61,-.06,3],[.10,.61,.07,2],[-.02,.61,.20,4],[.03,.70,-.20,5],[.14,.70,-.02,0]].forEach(([x,y,z,c])=>pole(k,x,y,z,3.6-.3*Number(c===5),faded[c],(q()-.5)*.05))
  pole(k,.3,.052,.78,2.9,faded[3],.12)
 },{ry:-1.52})
 // --- three wings against the rail, one of them with its foot off
 near.in(-44.05,0,24.6,()=>{const k=near;[[.02,.16,faded[1],0],[.17,.21,0xa39a86,1],[.33,.27,faded[0],0]].forEach(([z,lean,c,kind],i)=>k.in(.09*(i%2)-.35,0,z,()=>wing(k,kind,c,1.52+.06*i,i===2),{rx:-lean,ry:.05*(i-1)}))},{ry:PI/2-.08})
 // --- jumps that nobody needs today: along the rails, for the duels and the lines
 // that are practised at home cross every other part of the ring
 const spare=(k:Craft,x:number,z:number,ry:number,a:number,b:number,white:number,down:number)=>k.in(x,0,z,()=>{
  for(const s of [-1,1])k.in(s*1.72,0,0,()=>wing(k,a%3,faded[b],1.46+.05*s,s<0),{ry:.10*s,rz:.012*s})
  pole(k,.02,.86,.03,3.5,faded[b],0);if(!down)pole(k,-.02,.52,.04,3.5,faded[(b+2)%6],0);else{pole(k,.25,.052,.55,3.5,faded[(b+2)%6],.16);pole(k,-.2,.052,.78,3.5,faded[(b+3)%6],-.05)}
  // A second pair, one behind the other, waits for its poles.
  for(let i=0;i<2;i++)k.in(-1.05+.10*i,0,-.62-.17*i,()=>wing(k,(a+2)%3,white,1.38+.08*i,false),{rx:-.05-.05*i,ry:.12+.06*i})
 },{ry})
 spare(near,-42.3,16.9,-PI/2+.11,0,1,0x9c9482,1);spare(far,42.4,22.4,PI/2+.07,1,0,0x8f8876,0);spare(far,42.7,15.8,PI/2-.05,0,2,0xa79f8c,1);spare(far,9.4,-56.6,.05,1,3,0xb5ad9a,0)
 // --- the old tractor with its chain harrow, where the lanes end
 far.in(-10.2,0,-53.4,()=>tractor(far,'grey',0x6f7f86,0x8a4334,'chain',1),{ry:-PI/2-.16})
 // --- wings that lean together, one with its foot off
 near.in(42.9,0,-57.6,()=>{const k=near;[[0,.20,0x8d877a],[.13,.24,faded[1]],[.29,.17,0x716049],[.42,.27,faded[2]]].forEach(([z,lean,c],i)=>k.in(.06*(i%2),0,z,()=>wing(k,i%3,c,1.55+.05*i,false),{rx:lean,ry:.05*(i-1)}))},{ry:-.78})
 // --- blocks of plastic and a stack of cones
 near.in(-43,0,-57.8,()=>{const k=near;const block=(x:number,y:number,z:number,c:number,ry:number)=>k.in(x,y,z,()=>{k.box(painted(c,{wear:.9,rough:.55}),0,.15,0,.62,.30,.20,{b:.03});for(const s of [-1,1])k.box(painted(c,{wear:.9,rough:.6}),s*.27,.325,0,.07,.05,.20,{b:.012})},{ry});block(0,0,0,0xa9a397,.1);block(.10,.34,.03,faded[3],-.16);block(.85,0,.22,faded[1],.62);cones(k,-.55,0,.42,4);cones(k,-.20,0,.72,1)},{ry:.74})
 // --- the trainer's things: a chair, a coat and a flask at the rail on the right
 near.in(46.2,ground(46.2,-9),-9,()=>{const k=near;for(const s of [-1,1]){k.rod(oak(0x7d6a50),[s*.24,0,.22],[s*.24,.62,-.22],.017);k.rod(oak(0x7d6a50),[s*.24,0,-.22],[s*.22,.95,.26],.017)}k.skin(M('canvas',0x596b52,{wear:.8}),4,5,(u,v)=>[(u-.5)*.46,.47-.05*sin(PI*v),(v-.5)*.42],{t:.006});k.skin(M('canvas',0x5e7056,{wear:.8}),4,4,(u,v)=>[(u-.5)*.44,.62+.30*v,.12+.11*v+.03*sin(PI*u)],{t:.006})},{ry:-1.35})
 coat(near,45.0,-6.35);near.in(45,1.31,-11.9,()=>{const k=near;k.turn(painted(0x4d6654,{wear:.6,rough:.4}),[[0,0],[.040,0],[.041,.20],[.030,.225],[.030,.235]],0,0,0,{n:16});k.turn(M('zinc',0xb3b6b4,{rough:.3,metal:.8}),[[.034,.235],[.036,.29],[.030,.30],[0,.30]],0,0,0,{n:16})})
 // --- rake, fork and barrow by the gate
 near.in(-42.55,0,34.25,()=>{barrow(near,q);near.rod(oak(0x94774f,.6),[-.30,.42,.10],[.86,1.05,-.16],.015);near.box(dark,.93,1.09,-.175,.05,.02,.24,{ry:.2});for(let i=0;i<4;i++)near.rod(dark,[.94,1.09,-.28+.07*i],[1.20,1.17,-.30+.07*i],.005,.003,5)},{ry:.95});near.in(-36.6,ground(-36.6,60.2),60.16,()=>{const k=near;k.rod(oak(0x927653),[0,.02,.34],[.10,1.62,.02],.015);for(let i=0;i<10;i++)k.rod(dark,[-.27+.06*i,.06,.38],[-.27+.06*i,.0,.41],.004,.003,5);k.box(oak(0x7d6547),0,.06,.37,.62,.04,.04)})
 // --- the hose, let fall where it was needed last
 hose(near,-46.4,51.5,ground)
 // --- two lamps for the winter evenings
 for(const [x,z,turn,lean] of posted)far.in(x,ground(x,z)-.2,z,()=>{const k=far;k.turn(M('oak',0x5a4c3e,{wear:.8}),[[.115,0],[.095,3.2],[.080,6.5],[0,6.52]],0,0,0,{n:9});k.rod(dark,[0,6.1,0],[0,6.45,.95],.022);k.in(0,6.43,.98,()=>{k.turn(iron(0x4d5a55,{wear:.8,rough:.5}),[[.03,.12],[.06,.10],[.10,.03],[.26,-.06],[.27,-.07]],0,0,0,{n:16});k.ball(on?M('glaze',0xffc98a,{rough:.4,glow:9}):M('glaze',0xd9d5c8,{rough:.25}),0,-.02,0,on?.085:.065,10)},{rx:.18});k.box(dark,0,1.5,.12,.16,.24,.09);k.rod(dark,[0,1.62,.09],[0,6.1,.085],.008,.008,5)},{ry:turn,rz:lean})
 // --- droppings, raked to the side and forgotten
 for(const [x,z] of [[46.0,-34],[-46.1,37.2],[45.9,8.4]] as const)for(let i=0;i<(low?5:12);i++){const a=q()*6.3,r=.22*Math.sqrt(q());near.ball(M('soil',0x4b3f22,{rough:1,wear:0}),x+r*cos(a),ground(x,z)+.03+.05*q()*(1-r*3),z+r*sin(a),[.034,.028,.032],7)}
 // --- leaves of the last autumn in the far left corner, and some along the boards
 const leaf=(x:number,y:number,z:number)=>{const a=q()*6.3,s=.026+.022*q(),c=cos(a)*s,d=sin(a)*s,u=.012*q(),t=.010*q();near.raw(M('canvas',[0x6b4a28,0x7d5a30,0x5a3f26,0x8a6b3a][Math.floor(q()*4)],{wear:.1,rough:.9}),[x-1.6*c,y+u,z-1.6*d,x+d,y+.004,z-c,x+1.6*c,y+t,z+1.6*d,x-d,y+.012,z+c],[0,1,0,0,1,0,0,1,0,0,1,0],[0,2,1,0,3,2])}
 if(!low){for(let i=0;i<420;i++){const r=3.4*q()*q(),a=q()*PI/2;leaf(-44.75+r*cos(a)*1.5,.004,-59.75+r*sin(a))}for(let i=0;i<230;i++){const z=-58+48*q();leaf(-44.86+.5*q()*q(),.004,z)}for(let i=0;i<150;i++)leaf(-40+34*q(),.004,-59.85+.5*q()*q())}
 yardSide(far,ground,q,low)
}
export function cones(k:Craft,x:number,y:number,z:number,n:number,c=0xa8573a){for(let i=0;i<n;i++){k.box(painted(c,{wear:.9,rough:.6}),x,y+.012+.045*i,z,.24,.024,.24,{ry:.3*i,b:.006});k.turn(painted(c,{wear:.85,rough:.6}),[[.092,.02],[.030,.30],[.024,.31],[0,.31]],x,y+.045*i,z,{n:14});k.turn(painted(0xcfc8b8,{wear:.9,rough:.6}),[[.071,.12],[.054,.19]],x+.0,y+.045*i,z,{n:14,s:[1.03,1,1.03]})}}
// A wing of three generations: slats in a frame, a ladder with a kink, a plain post on a cross.
export function wing(k:Craft,kind:number,c:number,h:number,flip:boolean){
 const s=flip?-1:1,bare=kind===2,paint=(d=0):Mat=>bare?oak([0x6f604d,0x7b6b55,0x635543][d%3],.85):painted(c,{wear:.97,rough:.62}),box=(x:number,y:number,z:number,w:number,t:number,d:number,o={})=>k.box(paint(Math.round(y*7)),s*x,y,z,w,t,d,o)
 box(.045,h/2,0,.09,h,.085)
 if(kind===0){box(.60,h*.42,0,.075,h*.84,.07);for(const y of [.20,.46,.72,.98])if(y<h*.8)box(.32,y,0,.50,.085,.026);box(.32,h*.80,.0,.58,.075,.03,{rz:-s*.22})}
 else if(kind===1){box(.52,h*.36,0,.07,h*.72,.07,{rz:s*.05});for(const y of [.28,.62,.93])box(.28,y,0,.44,.075,.05);k.beam(paint(2),[s*.08,.16],[s*.50,.86],-.03,.06,.022)}
 else{k.beam(paint(1),[s*.08,.72],[s*.52,.10],0,.065,.05);box(.30,.07,0,.56,.075,.075)}
 // Feet that have been moved about for years.
 for(const x of kind===2?[.045]:[.045,.56])box(x,.040,0,.085,.075,.70);for(let i=0;i<5;i++)if(.44+.18*i<h-.06)k.ball(iron(0x1c1b19,{rough:.8}),s*.045,.44+.18*i,.043,[.008,.008,.004],6)
}
function coat(k:Craft,x:number,z:number){const m=M('canvas',0x3e4f43,{wear:.6});k.in(x+.09,1.30,z,()=>k.skin(m,9,9,(u,v)=>{const a=(u-.5),w=.17+.16*v+.02*sin(v*9);return [.03+.05*v*(1-v)+.035*cos(a*15+v*2)*v+.02,.02-.86*v-.03*cos(a*6),a*2*w]},{t:.02}));k.ball(m,x+.05,1.31,z,[.09,.05,.12],9)}
// Hung over the post by its collar: two flaps, two sleeves, and a flat cap.
function hangs(k:Craft,x:number,z:number,h:number){
 const m=M('canvas',0x4a4a38,{wear:.7}),lining=M('canvas',0x7c4a36,{wear:.6})
 k.in(x,h,z,()=>{
  k.skin(m,14,12,(u,v)=>{const a=(u-.5)*2,w=.10+.15*Math.min(1,v*2.2)+.03*v,fold=.030*cos(a*9+1)*v+.018*cos(a*21)*v;return [.085+.035*sin(PI*Math.min(1,v*1.3))+fold+.03*(1-a*a),.02-.92*v+.035*a*a*(1-v)-.03*cos(a*4)*v,a*w]},{t:.016,back:lining})
  for(const s of [-1,1])k.skin(m,6,9,(u,v)=>{const a=u*2*PI,r=.052-.012*v;return [.10+.02*sin(v*5+s)+r*cos(a)*.7,-.10-.58*v,s*(.17+.05*v)+r*sin(a)]},{t:.002})
  k.ball(m,.02,.015,0,[.085,.035,.115],10)
  k.ball(M('canvas',0x3a3a34,{wear:.6}),0,.062,0,[.125,.042,.115],14);k.ball(M('canvas',0x34342f,{wear:.6}),.115,.046,0,[.065,.010,.080],10)
 })
}
function barrow(k:Craft,q:()=>number){
 const tub=M('zinc',0x6f7f78,{rough:.6,metal:.35,wear:.95});k.skin(tub,6,5,(u,v)=>{const x=(u-.5),z=(v-.5),e=Math.max(Math.abs(x),Math.abs(z))*2;return [x*(.56+.30*e),.36+.30*e**2.6,z*(.40+.30*e)]},{t:.008})
 for(const s of [-1,1]){k.rod(oak(0x8a7253),[.52,.30,s*.10],[-.86,.52,s*.29],.020);k.rod(dark,[-.24,.40,s*.20],[-.30,.02,s*.24],.012)}
 k.in(.62,.19,0,()=>{k.turn(M('soil',0x1d1c1a,{rough:.9}),[[.13,-.035],[.175,-.030],[.185,0],[.175,.030],[.13,.035]],0,0,0,{n:20,rx:PI/2});k.rod(dark,[0,0,-.10],[0,0,.10],.011)})
 // Wet straw and what lay in it, heaped up by somebody who did not want to walk twice.
 k.skin(M('soil',0x4a3c26,{wear:.1,rough:1}),18,9,(u,v)=>{const a=u*2*PI,r=.42*v,h=(1-v*v)*.24+.045*sin(a*3+v*7)*(1-v)*2+.030*sin(a*7-v*12)*(1-v*.6);return [r*cos(a)*(1.02+.10*sin(a*4)),.60+h,r*sin(a)*.80]},{t:.002,scale:[4,2]})
 for(let i=0;i<46;i++){const a=q()*6.3,r=.38*Math.sqrt(q()),l=.07+.09*q(),t=q()*6.3,y=.62+.24*(1-(r/.42)**2);k.rod(M('reed',[0x9a8248,0x806a3a,0xa8925a][i%3],{wear:.1}),[r*cos(a),y,r*sin(a)*.8],[r*cos(a)+l*cos(t),y+.05*(q()-.35),r*sin(a)*.8+l*sin(t)],.0042,.003,4)}
}
function hose(k:Craft,x:number,z:number,ground:Ground){const p:P3[]=[];for(let i=0;i<96;i++){const t=i/95,a=t*17,r=.30+.10*sin(t*7)+.05*sin(a*.7);p.push(t<.8?[x+r*cos(a),ground(x,z)+.03+.022*Math.floor(a/6.28)%.09,z+r*sin(a)]:[x+.3+(t-.8)*9,ground(x,z)+.03,z+.3+(t-.8)*3.4+.3*sin((t-.8)*30)])}for(let i=1;i<p.length;i++)k.rod(M('canvas',0x5a7a4e,{rough:.55,wear:.4}),p[i-1],p[i],.0125,.0125,5)}
// The right side: the heap between its boards, the walker, and the lorry of the yard.
function yardSide(k:Craft,ground:Ground,q:()=>number,low:boolean){
 const h=ground(heap.x,heap.z)
 k.in(heap.x,h,heap.z,()=>{for(let i=0;i<4;i++)for(const [x,z,l,ry] of [[1.9,0,4.4,PI/2],[0,-2.15,3.9,0],[-.2,2.15,3.4,0]] as const)k.box(wood([0x54493c,0x4a4036,0x5f5344][(i+Math.round(l))%3],.9),x,.16+.27*i,z,l,.25,.06,{ry});for(const [x,z] of [[1.95,-2.2],[1.95,0],[1.95,2.2],[-1.8,-2.2],[-1.7,2.2]])k.box(oak(0x4a4035),x,.62,z,.14,1.4,.14)
  for(let i=0;i<(low?26:80);i++){const a=q()*6.3,r=1.75*Math.sqrt(q()),e=1-r/1.95;k.ball(M(i%3?'reed':'soil',[0x5b4a28,0x6e5b34,0x44371f][i%3],{wear:.15,rough:1}),r*cos(a)*.95,.10+1.15*e*(.6+.5*q()),r*sin(a),[.34+.2*q(),.22+.12*q(),.34+.2*q()],7)}
  k.rod(oak(0x8a7050),[-.5,.75,.4],[-1.0,1.95,.75],.017)})
 // The walker: a round of rails, four arms under a hub, and the path in between.
 const w=walker,y=ground(w.x,w.z),tube=M('zinc',0x7f8683,{rough:.55,metal:.5,wear:.8});k.in(w.x,y,w.z,()=>{
  k.turn(tube,[[.16,0],[.16,2.55],[.30,2.6],[.30,2.85],[.10,3.0],[0,3.0]],0,0,0,{n:14})
  for(let i=0;i<4;i++){const a=.35+i*PI/2,r=w.r-.7;k.rod(tube,[.2*cos(a),2.75,.2*sin(a)],[r*cos(a),2.52,r*sin(a)],.035);k.rod(tube,[0,2.98,0],[r*.72*cos(a),2.62,r*.72*sin(a)],.010,.010,5);for(const h of [1.02,1.42,1.82])k.rod(tube,[(r-1.95)*cos(a),h,(r-1.95)*sin(a)],[(r-.1)*cos(a),h,(r-.1)*sin(a)],.018,.018,6);for(const e of [.1,1.95])k.rod(tube,[(r-e)*cos(a),.95,(r-e)*sin(a)],[(r-e)*cos(a),2.55,(r-e)*sin(a)],.020,.020,6);k.box(M('soil',0x1d1e1b,{rough:.95,wear:.2}),(r-1.02)*cos(a),1.16,(r-1.02)*sin(a),1.75,.46,.02,{ry:-a})}
  const n=low?18:26;for(let i=0;i<n;i++){const a=2*PI*i/n,b=2*PI*(i+1)/n,r=w.r+.03*(q()-.5);k.rod(oak(0x5c4e3e),[r*cos(a),-.2,r*sin(a)],[r*cos(a),1.5+.05*q(),r*sin(a)],.055,.050,7);if(i===3)continue;for(const h of [.55,.98,1.40])k.rod(wood(0x5f5344,.8),[r*cos(a),h+.02*q(),r*sin(a)],[r*cos(b),h+.02*q(),r*sin(b)],.038,.036,6)}})
 k.in(lorry.x,ground(lorry.x,lorry.z),lorry.z,()=>truck(k,q,low),{ry:lorry.yaw})
}
// A horse box for four, twenty years old: grey green, dented, and dirty up to the lamps.
function truck(k:Craft,q:()=>number,low:boolean){
 const body=painted(0x4d5a50,{wear:.95,rough:.5}),cab=painted(0x46544b,{wear:.95,rough:.45}),rubber=M('soil',0x191817,{rough:.95}),glass=M('glaze',0x141a1c,{rough:.06,metal:.2}),mud=M('soil',0x51463a,{rough:1,wear:0})
 k.box(body,0,2.02,.9,2.36,2.45,5.3,{b:.05});for(let i=0;i<9;i++)for(const s of [-1,1])k.box(body,s*1.19,2.02,-1.5+.6*i,.03,2.35,.05);k.box(painted(0x8d9084,{wear:.9}),0,3.27,.9,2.40,.06,5.36,{b:.02})
 // The cab, with a sloping screen, and what looks out of it.
 k.box(cab,0,1.18,-2.75,2.24,.95,1.75,{b:.08});k.in(0,1.62,-2.58,()=>k.cut(cab,[[-.86,0],[.80,0],[.80,1.05],[-.48,1.05]],0,2.16,{b:.05}),{ry:-PI/2*0+PI/2});k.in(0,2.10,-3.27,()=>k.box(glass,0,0,0,1.92,.78,.03),{rx:-.36});for(const s of [-1,1])k.box(glass,s*1.10,2.14,-2.50,.02,.62,.86);k.box(iron(0x23241f,{rough:.7}),0,.62,-3.66,2.26,.30,.16,{b:.03});k.box(iron(0x1a1b19,{rough:.7}),0,1.06,-3.63,1.20,.34,.03);for(const s of [-1,1]){k.ball(M('glaze',0xc9cabb,{rough:.15}),s*.84,1.06,-3.62,[.13,.11,.05],12);k.rod(dark,[s*1.12,1.9,-3.1],[s*1.36,2.02,-3.16],.012);k.box(dark,s*1.40,1.98,-3.16,.05,.34,.20,{b:.015})}
 for(const s of [-1,1])for(const z of [-2.7,1.6,2.55]){k.in(s*.98,.46,z,()=>{k.turn(rubber,[[0,-.12],[.26,-.13],[.44,-.12],[.46,-.08],[.46,.08],[.44,.12],[.26,.13],[0,.12]],0,0,0,{n:22,rz:PI/2});k.turn(iron(0x57564e,{wear:.95,rough:.7}),[[.27,.135],[.20,.142],[.12,.150],[0,.155]],0,0,0,{n:18,rz:-s*PI/2})})}
 k.box(iron(0x24231f,{rough:.8}),0,.74,.4,1.0,.16,6.0);for(const s of [-1,1]){k.box(iron(0x2f352f,{rough:.8,wear:.9}),s*1.15,.80,.9,.05,.30,5.1);for(const z of [-2.7,1.6,2.55]){k.box(mud,s*1.185,.98+.03*q(),z+.55,.018,.30+.10*q(),.34,{rx:.12});k.box(mud,s*1.18,.93,z-.52,.016,.18,.22)}}
 // Two small windows under the roof, the groom's door, and the ramp at the side let down on a brick.
 for(const z of [.2,1.5,2.7])k.box(glass,-1.195,2.72,z,.02,.28,.62);k.box(iron(0x4b524b,{rough:.6}),-1.20,1.98,-1.35,.015,1.85,.68)
 k.box(M('soil',0x0b0a09,{rough:1}),-1.196,1.95,1.75,.02,2.06,2.0);k.in(-1.24,.86,1.75,()=>{k.box(wood(0x5a4f42,.9),-1.0,0,0,2.05,.05,1.95);for(let i=0;i<7;i++)k.box(oak(0x6e5e49),-.18-.28*i,.04,0,.05,.03,1.9)},{rz:.41});if(!low)k.box(M('brick',0x7d4836),-2.95,.05,1.2,.22,.10,.12)
}
