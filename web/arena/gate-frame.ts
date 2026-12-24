// The first second of every ride: what stands at the gate, right and left of the
// way in, so that the place frames its own picture. On the right hangs one thing of
// the place in the upper corner, below it lie the things of a groom who waits. On
// the left stands one mast. All of it goes into the lot of the ring: no draw call
// but the printed boards. Metres from the middle of the gate, x to the right as one
// rides in, z away from the ring. Nothing stands within 2.9 m of the middle.
import {entryOf} from './entry'
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {attend,cast} from '../crowd'
import {dyes} from '../flora'
import {arc,Craft,gilt,iron,lamp,M,painted,spiral,type Mat,type P2,type P3} from './fences-craft'
import {prism} from './fences-parts'
import {identity} from './identity'
import {Print} from './parts'
import {planter,type G} from './planters'
import {Leaves,type Sprig} from './planters-leaves'
import {ringLot} from './planters-lot'
import {bales,cypresses,hedge,put} from './ring-props'

const {PI,sin,cos,round,abs,min}=Math
type Art={print:Print,city:string,site:number}
type Top='awning'|'sign'|'lantern'|'basket'|'noren'|'pennants'|'paper'|'lanterns'|'bulbs'|'bough'
type Mast='banner'|'lamp'|'basket'|'lanterns'|'torch'|'pennon'|'column'
type Thing='trunk'|'saddle'|'boots'|'box'|'bucket'|'hay'|'stool'|'jars'
type Row={top:Top[],mast:Mast,things:[Thing,Thing,Thing],over:'jacket'|'rug',coat:number,wood:number,metal:number,leaf?:Sprig,flower?:Sprig}
const row=(top:Top[],mast:Mast,things:[Thing,Thing,Thing],over:'jacket'|'rug',coat:number,wood=0x9a6d43,metal=0x23282b,leaf?:Sprig,flower?:Sprig):Row=>({top,mast,things,over,coat,wood,metal,leaf,flower})
// In the order of `stops`. A place is changed in its line.
const rows:Row[]=[
 row(['bough'],'banner',['jars','saddle','box'],'jacket',0x1b2a4a,0xa88a62,0x2a4a72,'olive','bracts'),
 row(['awning'],'banner',['trunk','boots','box'],'jacket',0x20283a,0x6d4a30),
 row(['sign'],'basket',['hay','saddle','bucket'],'rug',0x9b2f28,0xb07a48,0x2a2622),
 row(['basket'],'lamp',['boots','box','bucket'],'jacket',0x1f4a38,0x7a5a3e,0x17352a),
 row(['bough','lantern'],'column',['trunk','jars','box'],'jacket',0x8c1f28,0x8a6a48,0x3a3a34,'oleander','oleanders'),
 row(['lantern'],'lamp',['trunk','box','boots'],'jacket',0x23364a,0x8a6a48,0x4f6f62),
 row(['awning'],'pennon',['trunk','stool','boots'],'jacket',0xa82430,0x8c4a26,0xb8934a),
 row(['lanterns'],'torch',['saddle','trunk','jars'],'rug',0x6d1836,0x5d3a26,0xb58a42),
 row(['basket'],'banner',['trunk','boots','box'],'jacket',0xb3222b,0xc09058,0x2a2e33),
 row(['sign','basket'],'lamp',['saddle','trunk','boots'],'jacket',0x1c2946,0x5a3e2a,0x16191c),
 row(['sign'],'basket',['box','boots','bucket'],'jacket',0xa0242b,0xe9e6da,0x1f2a33),
 row(['awning'],'torch',['trunk','saddle','jars'],'jacket',0x24407a,0x8d6b46,0xb8923c),
 row(['lantern','basket'],'banner',['saddle','boots','trunk'],'jacket',0x5a1c30,0x6d5038,0x2b2b2c),
 row(['awning'],'pennon',['stool','box','bucket'],'rug',0x2a68b0,0xd0b48a,0xe8e6de),
 row(['sign'],'lamp',['box','boots','hay'],'jacket',0x24402f,0x6a4c34,0x202624,'rhodo','rhodos'),
 row(['lantern'],'banner',['trunk','bucket','boots'],'jacket',0x234f8f,0x6d4a34,0x26282a),
 row(['basket'],'basket',['hay','bucket','saddle'],'rug',0xa3352c,0xb5834c,0x3a2c22),
 row(['pennants'],'pennon',['box','bucket','boots'],'jacket',0xd9701e,0xb58a5a,0x22405f),
 row(['pennants'],'banner',['box','bucket','stool'],'rug',0xc23a32,0xb4aa98,0x4a5a62),
 row(['awning'],'banner',['trunk','saddle','boots'],'jacket',0x1f5a46,0xa07850,0xe6e2d6),
 row(['awning'],'pennon',['stool','trunk','bucket'],'rug',0xe58f86,0xe2d6c2,0x6fc0bb),
 row(['sign','bulbs'],'lamp',['trunk','boots','box'],'jacket',0x20304c,0x6b4a34,0x22262a),
 row(['paper'],'basket',['jars','saddle','trunk'],'rug',0xd1562c,0x8f5a34,0x2c2a28),
 row(['pennants'],'basket',['jars','bucket','box'],'jacket',0x1b7a50,0x6d4630,0x24282a,'jungle','heliconia'),
 row(['lanterns'],'lanterns',['jars','trunk','box'],'jacket',0xa8242a,0x6a2a22,0x2b2a28),
 row(['noren'],'lanterns',['saddle','box','bucket'],'jacket',0x28324a,0xc49a64,0x2c2622),
 row(['sign'],'pennon',['saddle','bucket','hay'],'rug',0x2f5a72,0x9a7450,0x6f7a7c),
 row(['bulbs'],'torch',['jars','saddle','bucket'],'rug',0xb0552f,0x6d4630,0x5a3a28),
 row(['bough','bulbs'],'pennon',['jars','stool','box'],'rug',0x2f7aa8,0xd2bd98,0x8a8f8e,'trail','bracts'),
 row(['bough','lantern'],'banner',['jars','trunk','boots'],'jacket',0x274f9c,0xb0895c,0x24303c,'trail','bracts'),
 row(['bough','lantern'],'basket',['jars','saddle','hay'],'jacket',0x8c2a24,0x8a5a38,0x26282a,'geranium','geraniums'),
 row(['pennants'],'lamp',['jars','trunk','bucket'],'jacket',0x1f6f86,0x8f6844,0x24282a)
]
const linen=0xfaf6ea,leather=(c=0x5a2f1c)=>M('glaze',c,{rough:.38,wear:.15}),cloth=(c:number,glow=.05)=>M('canvas',c,{rough:.85,wear:.12,glow})
const bright=(c:number)=>new T.Color(c).getHSL({h:0,s:0,l:0}).l
// Of the paints of a show the one that shows on white, and one that shows on that.
const strong=([a,b,c]:number[])=>bright(a)<.72?a:bright(b)<.72?b:c,mate=([a,b,c]:number[])=>bright(b)>.72?b:bright(a)>.72?a:linen
const swag=(a:P3,b:P3,sag:number)=>(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*sag*t*(1-t),a[2]+(b[2]-a[2])*t]

// ---------------------------------------------------------------- what a groom has with him
const things:Record<Thing,(g:G,q:Row)=>void>={
 // A chest in the paints of the show, a folded rug and four bandages on its lid.
 trunk({k,paint},q){
  const a=painted(strong(paint),{rough:.3}),b=painted(mate(paint)),m=gilt()
  k.box(a,0,.27,0,.92,.42,.50,{b:.012});for(const s of [-1,1]){k.box(b,s*.30,.27,0,.05,.424,.504);k.box(leather(),s*.30,.44,.262,.045,.20,.012);k.box(m,s*.30,.40,.272,.06,.05,.01)}
  k.box(a,0,.525,0,.95,.09,.53,{b:.014});k.box(b,0,.478,0,.955,.014,.535);for(const s of [-1,1])for(const e of [-1,1]){k.box(m,s*.455,.525,e*.245,.05,.095,.05,{b:.008});k.box(m,s*.44,.085,e*.23,.06,.05,.06,{b:.008});k.box(wood(q.wood),s*.36,.03,e*.17,.10,.06,.08)}
  k.in(0,.27,.255,()=>k.turn(b,[[.115,0],[.115,.006],[0,.007]],0,0,0,{n:22,rx:PI/2}));k.in(0,.27,.263,()=>k.bar(m,arc(0,.005,.055,.065,-.6,PI+.6,14),0,.020,.008))
  for(let i=0;i<3;i++)k.box(cloth([q.coat,mate(paint),q.coat][i]),-.16,.592+i*.034,0,.46-.02*i,.032,.38-.012*i,{b:.014,ry:.03*i});for(let i=0;i<4;i++)k.turn(cloth(i%2?linen:strong(paint)),[[0,-.075],[.052,-.07],[.055,0],[.052,.07],[0,.075]],.24+(i%2)*.12,.622+(i>1?.095:0),i%2?.02:-.03,{n:14,rx:PI/2,ry:.2*i})
 },
 // A saddle over its pad on a wooden horse.
 saddle({k,paint,r},q){
  const w=wood(q.wood),hide=leather(0x4a2516),dark=leather(0x2c1710),n=M('zinc',0xd8dcde,{metal:.9,rough:.2,wear:.05})
  for(const s of [-1,1])for(const e of [-1,1])k.rod(w,[s*.27,0,e*.27],[s*.08,.92,e*.22],.024,.022,7);for(const e of [-1,1])k.box(w,0,.34,e*.255,.42,.05,.03);k.box(w,0,.18,0,.40,.025,.44);k.rod(w,[0,.90,-.36],[0,.90,.36],.085,.085,10)
  const back=(x:number)=>.985-.9*x*x-.9*abs(x)**3
  k.skin(cloth(mate(paint),0),12,8,(u,v)=>{const x=(u-.5)*.60,z=-.33+.62*v;return [x*.78,back(x)-.03*sin(PI*v)-.18*abs(x),z]},{t:.018,scale:[.6,.6]})
  k.skin(cloth(strong(paint),0),12,1,(u,v)=>{const x=(u-.5)*.61;return [x*.79,back(x)-.18*abs(x)+.004,.255+.045*v]},{t:.026})
  // Seat, flaps, leathers and irons.
  k.skin(hide,10,12,(u,v)=>{const a=(u-.5)*2,W=.085+.085*sin(PI*min(1,v*.62+.12)),z=.23-.44*v;return [W*a,1.035+.085*(1-v)**4+.075*v**5-.045*sin(PI*v)-.06*a*a-.04*a**4,z]},{t:.04,scale:[.4,.5]})
  for(const s of [-1,1]){k.skin(hide,6,8,(u,v)=>{const z=.20-.30*u+.05*sin(PI*v)*(1-u),y=1.0-.46*v+.05*(1-v)*(1-u);return [s*(.11+.115*sin(PI*.5*min(1,v*1.3))),y,z]},{t:.012,scale:[.4,.5]});k.box(dark,s*.245,.70,.03,.006,.30,.028,{rx:.05});k.in(s*.250,.50,.025,()=>k.bar(n,[...arc(0,0,.055,.075,0,PI,10),[-.062,-.02],[.062,-.02],[.055,0]],0,.012,.018,true),{ry:PI/2})}
  if(r()<.7){k.rod(dark,[.05,.92,.41],[.16,.42,.43],.008,.008,5);k.bar(dark,arc(.0,.66,.10,.22,0,2*PI,16).slice(0,-1),.42,.016,.006,true)}
 },
 // Two pairs of polished boots, and whips in a tall case.
 boots({k,paint},q){
  const w=wood(q.wood);for(const z of [-.15,.15])k.box(w,0,.035,z,.95,.045,.06);for(let i=0;i<5;i++)k.box(w,(i-2)*.22,.066,0,.05,.018,.42);for(const s of [-1,1])k.box(w,s*.46,.42,-.17,.045,.84,.045);k.box(w,0,.80,-.17,.96,.05,.04)
  const boot=(x:number,z:number,c:number,top:number|undefined,ry:number)=>k.in(x,.075,z,()=>{const m=leather(c);k.turn(m,[[.046,.08],[.050,.14],[.058,.28],[.064,.38],[.060,.455],[.052,.46],[.045,.36]],0,0,-.02,{n:14,s:[.92,1,1.06]});k.skin(m,10,8,(u,v)=>{const a=(u-.5)*2,z=-.075+.265*v,W=.040+.010*sin(PI*v*1.05)-.018*Math.max(0,v-.8)*5*.5;return [W*a*(1+.1*(1-a*a)),.022+(.092-.055*v**.7)*Math.sqrt(Math.max(0,1-a*a*.96)),z]},{t:.006});k.box(M('rust',0x17110d,{rough:.8}),0,.010,.055,.082,.020,.262,{b:.006});k.box(M('rust',0x17110d),0,.004,-.045,.072,.03,.07);if(top!==undefined)k.turn(leather(top),[[.0625,.385],[.0665,.39],[.0625,.462]],0,0,-.02,{n:14,s:[.92,1,1.06]})},{ry})
  boot(-.34,.0,0x15110f,undefined,.08);boot(-.22,.01,0x15110f,undefined,-.05);boot(-.04,-.01,0x3a1d12,undefined,.1);boot(.08,.0,0x3a1d12,undefined,-.06)
  k.turn(leather(0x4a2516),[[.055,.07],[.060,.09],[.060,.56],[.064,.58],[.056,.58],[.054,.20]],.31,0,-.02,{n:16});for(let i=0;i<6;i++){const a=i*1.05,x=.31+.03*cos(a),z=-.02+.03*sin(a);k.rod(M('rust',[0x1a1512,0x3a2418,0x1a1512][i%3],{rough:.4}),[x,.12,z],[x+.10*cos(a),1.04+.05*(i%3),z+.06*sin(a)],.007,.005,5);k.ball(i%2?gilt():painted(strong(paint)),x+.10*cos(a),1.05+.05*(i%3),z+.06*sin(a),.015,7)}
 },
 // An open box of brushes on a folding stool.
 box({k,paint,r},q){
  stool(k,q,strong(paint));const w=wood(q.wood);k.in(0,.50,0,()=>{for(const e of [-1,1])k.box(w,0,.10,e*.145,.50,.19,.016);for(const s of [-1,1])k.cut(w,[[-.145,0],[.145,0],[.145,.19],[.04,.33],[-.04,.33],[-.145,.19]],0,.018,{b:.003});for(const s of [-1,1])k.in(s*.25,0,0,()=>k.cut(w,[[-.15,0],[.15,0],[.15,.19],[.045,.34],[-.045,.34],[-.15,.19]],0,.018),{ry:PI/2});k.box(w,0,.012,0,.50,.02,.29);k.rod(w,[-.26,.295,0],[.26,.295,0],.014,.014,8)
   for(let i=0;i<4;i++)k.in(-.17+i*.105,.155+.02*(i%2),(i%2?-.05:.05),()=>{k.box(wood([0xc08a50,0x7a3b28,0xd9b078,0x5a3a26][i]),0,.03,0,.075,.032,.19,{b:.014});k.box(M('reed',[0xe8dcc0,0x2a211b,0xb8925a,0xf0ead8][i],{rough:1}),0,-.008,0,.068,.05,.18,{b:.004})},{rx:.35*(i%2?-1:1),rz:.1*(r()-.5)*4})
   k.turn(M('glaze',0x2f7a9c,{rough:.25}),[[.032,0],[.034,.01],[.034,.13],[.014,.17],[.014,.20],[0,.20]],.20,.03,.06,{n:12});k.box(cloth(linen),.05,.185,.13,.20,.012,.12,{rx:.9,b:.004})})
 },
 // Two pails, a sponge on the rim, a hose in its loops.
 bucket({k,paint},q){
  const pail=(x:number,z:number,m:Mat,s:number)=>k.in(x,0,z,()=>{k.turn(m,[[.115,0],[.118,.012],[.150,.29],[.158,.295],[.158,.31],[.146,.31],[.142,.24]],0,0,0,{n:20});k.turn(M('glaze',0x233f4c,{rough:.04}),[[.141,.235],[0,.236]],0,0,0,{n:18});k.in(0,.29,0,()=>k.bar(iron(0x9aa2a6,{metal:.6}),arc(0,0,.150,.150,.25,PI-.25,12),0,.010,0),{rx:1.15})},{s})
  pail(-.24,.02,M('zinc',0xb9c1c5,{metal:.7,rough:.4,wear:.5}),1);pail(.14,-.06,painted(strong(paint),{rough:.3}),1.08);k.ball(M('plaster',0xe3b34a,{rough:1,wear:.6}),-.12,.33,.08,[.075,.045,.055],9)
  for(let i=0;i<4;i++)k.in(.30,.03+i*.028,.26,()=>k.bar(M('glaze',0x2c6a4c,{rough:.5}),arc(0,0,.20-.012*i,.18,0,2*PI,18).slice(0,-1),0,.028,0,true),{rx:PI/2});k.rod(wood(q.wood),[.44,0,-.16],[.48,1.28,-.22],.014,.013,7);k.box(M('reed',0xc9a765,{rough:1}),.435,.10,-.155,.30,.18,.045,{b:.01})
 },
 hay(g,q){put(g,bales(3),0,0,.25,.78);g.k.in(-.05,.36,.42,()=>{g.k.skin(cloth(q.coat),8,4,(u,v)=>[(u-.5)*.55,.02-.34*v+.012*sin(u*17),.02+.03*sin(u*9)*v],{t:.012});},{});},
 stool({k,paint},q){
  stool(k,q,strong(paint));k.in(0,.50,0,()=>{// Helmet, gloves and a rolled programme.
   k.turn(M('glaze',0x16181c,{rough:.42}),[[.125,0],[.128,.03],[.118,.085],[.085,.13],[.04,.152],[0,.156]],0,.012,0,{n:20,s:[.86,1,1.06]});k.skin(M('glaze',0x101114,{rough:.3}),8,3,(u,v)=>{const a=(u-.5)*2;return [.095*a,.030-.012*v+.012*(1-a*a),.115*Math.sqrt(1-a*a*.8)+.055*v*(1-a*a*.8)]},{t:.006});k.box(painted(strong(paint)),0,.085,0,.022,.146,.255,{b:.01});for(const s of [-1,1])k.box(leather(0xe9e2d0),.20+.03*s,.012+.012*(s+1),-.04,.075,.014,.16,{ry:.3*s,b:.005})})
 },
 // Two great vessels of the place's own earth, one with cut branches.
 jars({k,l,d,site},q){
  const c=[0xc98a5c,0xb9653c,0xf3efe6,0x2c5aa0][site===29||site===22?3:site===28||site===30?2:site===24?1:0],m=M(site===29||site===22||site===24?'glaze':'clay',c,{rough:site===24?.3:.75,wear:.3}),jar=(x:number,z:number,s:number,m:Mat)=>k.in(x,0,z,()=>k.turn(m,[[.12,0],[.13,.02],[.21,.22],[.245,.42],[.22,.60],[.13,.74],[.115,.80],[.155,.86],[.16,.88],[.13,.88],[.10,.78]],0,0,0,{n:24}),{s})
  jar(-.14,-.02,1,m);jar(.32,.16,.66,M('clay',0xa9643c,{wear:.4}));const leaf=q.leaf??'olive',f=q.flower
  for(let i=0;i<16;i++){const a=i*2.4,t=.35+.5*((i*.618)%1);l.twig('oliveT',-.14+.05*cos(a),.80,-.02+.05*sin(a),[cos(a)*t,1,sin(a)*t],.8+.7*((i*.37)%1),i,{})}
  l.dome(leaf,[.32,.62,.16],[.19,.17,.19],26,.20,{from:-.1});if(f)l.dome(f,[.32,.66,.16],[.21,.19,.21],24,.17,{from:-.05,bloom:true,tints:d[0],shade:.65})
 }
}
const wood=(c:number)=>M(bright(c)>.8?'paint':'oak',c,{rough:.6,wear:.45})
function stool(k:Craft,q:Row,c:number){const w=wood(q.wood);for(const e of [-1,1]){k.rod(w,[-.21,0,e*.17],[.21,.49,e*.17],.016,.016,7);k.rod(w,[.21,0,e*.145],[-.21,.49,e*.145],.016,.016,7)}for(const s of [-1,1])k.rod(w,[s*.21,.485,-.19],[s*.21,.485,.19],.014,.014,6);k.rod(w,[0,.245,-.18],[0,.245,.18],.009,.009,6);k.skin(cloth(c),6,3,(u,v)=>[(u-.5)*.44,.492-.03*sin(PI*u),(v-.5)*.34],{t:.008,scale:[.4,.4]})}

// ---------------------------------------------------------------- on the rail of the lane
// The rail runs along local x at the height 0, the lane lies on the side of +z.
function jacket(k:Craft,q:Row){
 const m=M('canvas',q.coat,{rough:.9,wear:.05}),dark=M('canvas',new T.Color(q.coat).multiplyScalar(.55).getHex(),{rough:.7,wear:0}),fold=(u:number,v:number)=>.022*sin(u*11+1)*v+.012*sin(u*23)*v
 for(const s of [1,-1]){const L=s>0?.60:.44;k.skin(m,14,8,(u,v)=>{const x=(s>0?u-.5:.5-u)*(.42+.10*v);return [x,.055-.02*abs(x)-L*v,s*(.045+.035*v+fold(u,v))]},{t:.012,scale:[.6,.6]})}
 k.skin(m,14,3,(u,v)=>[(u-.5)*.42,.055-.02*abs(u-.5)*.42+.03*sin(PI*v),.045-.09*v],{t:.012});k.box(dark,0,.075,.02,.20,.045,.10,{b:.014})
 for(const s of [-1,1])k.skin(m,8,6,(u,v)=>{const a=u*2*PI,R=.050-.012*v;return [s*(.235+.05*v)+R*cos(a),.03-.56*v,.055+.02*v+R*.7*sin(a)]},{t:.004,back:false});for(let i=0;i<3;i++)k.ball(gilt(),.03,-.12-.13*i,.085+.02*i*.4,.014,8);k.box(dark,-.13,-.34,.088,.12,.03,.012,{b:.004})
}
function rug(k:Craft,q:Row,paint:number[]){
 const a=cloth(q.coat,.03),b=cloth(mate(paint),.03);for(const s of [1,-1]){const L=s>0?.66:.50,at=(u:number,v:number):P3=>[(s>0?u-.5:.5-u)*.98,.062-L*v,s*(.050+.03*v+.018*sin(u*9+s)*v+.010*sin(u*21)*v)];for(const [u0,u1,m] of [[0,.06,b],[.06,.94,a],[.94,1,b]] as const)k.skin(m,u1-u0>.5?14:2,7,(u,v)=>at(u0+(u1-u0)*u,v*.93),{t:.014,scale:[.9*(u1-u0),.7]});k.skin(b,14,1,(u,v)=>at(u,.93+.07*v),{t:.016});k.skin(b,14,1,(u,v)=>{const p=at(u,.72+.05*v);return [p[0],p[1],p[2]+s*.006]},{t:.012})}k.box(a,0,.062,0,.98,.022,.11,{b:.009})
}

// ---------------------------------------------------------------- the upper right corner
// The pier of the gate has its inner face at x 4.7, its front at z 3.05.
const wall=4.68,front=3.12
const tops:Record<Top,(g:G,q:Row,a:Art)=>void>={
 // Striped canvas on two poles, a scalloped valance, ropes to pegs.
 awning({k,paint},q){
  const n=8,z0=2.15,z1=3.95,A=strong(paint),B=mate(paint),x0=3.30,x1=5.0,y0=3.22,y1=3.98,at=(u:number,v:number):P3=>[x0+(x1-x0)*v,y0+(y1-y0)*v-.045*sin(PI*v)-.02*sin(PI*u*n)**2*(1-v),z0+(z1-z0)*u]
  for(let i=0;i<n;i++){const c=cloth(i%2?B:A,.10);k.skin(c,3,6,(u,v)=>at((i+u)/n,v),{t:.006,scale:[.24,1.8]});k.skin(cloth(i%2?A:B,.10),4,2,(u,v)=>{const p=at((i+u)/n,0),h=.24+.075*sin(PI*u);return [p[0]-.012-.015*v,p[1]-h*(1-v),p[2]]},{t:.005,scale:[.24,.3]})}
  // The end towards the ring has its own strip of valance.
  for(let i=0;i<7;i++)k.skin(cloth(i%2?B:A,.10),4,2,(u,v)=>{const p=at(0,(i+u)/7);return [p[0],p[1]-(.24+.075*sin(PI*u))*(1-v),p[2]-.012]},{t:.005,scale:[.24,.3]})
  const w=wood(q.wood),m=iron(q.metal);for(const z of [z0,z1])k.rod(w,[x0+.02,0,z],[x0+.02,y0-.01,z],.034,.028,10);k.rod(w,[x0+.02,y0-.03,z0-.05],[x0+.02,y0-.03,z1+.05],.022,.022,8);for(const z of [z0,z1])k.ball(gilt(),x0+.02,y0+.05,z,.045,10)
  k.rod(w,[x0,y0-.03,z0],[x1,y1-.04,z0],.02,.02,8);const rope=M('reed',0xe6dcc0,{rough:1});k.rod(rope,[x0,y0-.04,z0],[x0-.02,.02,z0-1.05],.008,.008,5);k.rod(m,[x0-.02,-.05,z0-1.02],[x0-.02,.16,z0-1.10],.014,.014,5);k.box(m,x0+.02,.02,z0,.16,.04,.16)
 },
 sign({k,paint},q,{print,city,site}){
  const m=iron(q.metal),X=3.42,Y=4.06,z=front+.18;k.bar(m,[[wall+.1,Y],[X-.05,Y]],z,.035,.035);k.bar(m,[[wall+.05,Y-.62],[wall-.25,Y-.34],[wall-.62,Y-.03]],z,.026,.026);k.bar(m,spiral(wall-.16,Y-.17,.11,1.1,0),z,.018,.02);k.ball(gilt(),X-.08,Y,z,.04,9);k.box(m,wall,Y-.3,z,.05,.86,.12)
  const w=1.0,h=.66,x=X+.56,y=Y-.17-h/2;for(const s of [-1,1])k.rod(m,[x+s*.36,Y,z],[x+s*.36,y+h/2,z],.007,.007,4)
  const o=wood(q.wood);k.box(o,x,y,z,w,h,.05,{b:.008});for(const s of [-1,1]){k.box(painted(paint[2]),x,y+s*(h/2-.02),z,w+.03,.045,.075);k.box(painted(paint[2]),x+s*(w/2-.02),y,z,.045,h+.03,.075)}
  const f=print.face('sign',400,264,(c,W,H)=>{const A='#'+new T.Color(strong(paint)).getHexString(),B='#'+new T.Color(mate(paint)).getHexString();c.fillStyle=A;c.fillRect(0,0,W,H);c.strokeStyle=B;c.lineWidth=3;c.strokeRect(12,12,W-24,H-24);c.fillStyle=B
   // A horse's head in profile, drawn by hand.
   c.save();c.translate(W/2,92);c.scale(1.12,1.12);c.beginPath();c.moveTo(-34,62);c.bezierCurveTo(-30,30,-28,8,-8,-22);c.lineTo(-6,-46);c.lineTo(4,-32);c.bezierCurveTo(22,-26,28,-10,40,8);c.bezierCurveTo(50,20,54,28,44,36);c.bezierCurveTo(34,42,26,34,16,24);c.bezierCurveTo(10,30,8,44,22,62);c.closePath();c.fill();c.fillStyle=A;c.beginPath();c.arc(16,-8,3.4,0,7);c.fill();c.restore()
   c.textAlign='center';c.textBaseline='middle';c.font='700 58px "Barlow Condensed",sans-serif';c.fillText(city.toUpperCase(),W/2,H-52,W*.84)})
  print.board(x,y,z+.028,w-.07,h-.07,f)
 },
 lantern({k},q){
  const m=iron(q.metal),X=3.98,Y=4.16,z=front+.16;k.box(m,wall,Y-.12,z,.05,.62,.13);k.bar(m,[[wall,Y],[X+.24,Y+.10],...arc(X+.12,Y-.02,.12,.12,PI/2,PI,6)],z,.030,.030);k.bar(m,spiral(wall-.20,Y-.16,.13,1.2,.4),z,.018,.022);k.rod(m,[X,Y,z],[X,Y-.14,z],.010,.010,5)
  k.in(X,Y-.92,z,()=>{prism(k,m,[[.02,-.06],[.12,0],[.13,.03]],6,0,0,0);prism(k,lamp(0xffdca8,.55),[[.115,.03],[.175,.50]],6,0,0,0);for(let i=0;i<6;i++){const a=i*PI/3;k.rod(m,[.12*cos(a),.03,.12*sin(a)],[.182*cos(a),.50,.182*sin(a)],.010,.010,4)}prism(k,m,[[.215,.50],[.20,.54],[.10,.68],[.05,.72],[.06,.76],[0,.80]],6,0,0,0)})
 },
 // A basket on a bracket, full of what flowers here.
 basket({k,l,d,site},q){
  const m=iron(q.metal),two=q.top.length>1,X=two?4.02:3.86,Y=two?3.0:3.96,z=front+.1;k.bar(m,[[wall+.05,Y],[X,Y+.04]],z,.028,.030);k.bar(m,[[wall+.05,Y-.44],[wall-.34,Y-.10],[X+.10,Y+.02]],z,.020,.024);k.box(m,wall,Y-.2,z,.05,.55,.10)
  for(let i=0;i<3;i++){const a=i*2.094+.4;k.rod(m,[X,Y,z],[X+.25*cos(a),Y-.42,z+.25*sin(a)],.005,.005,4)}k.turn(M('wicker',undefined,{rough:.9}),[[.06,-.70],[.18,-.62],[.27,-.44],[.28,-.41],[.24,-.42]],X,Y,z,{n:18})
  const [leaf,f]=blooms(site,q);l.dome(leaf,[X,Y-.38,z],[.34,.22,.34],46,.24,{from:-.55,shade:.4});l.trail(leaf,X,Y-.42,z,.29,.29,.46,14,{});l.dome(f,[X,Y-.34,z],[.37,.25,.37],62,.20,{from:-.6,bloom:true,tints:d[0].concat(d[1]??[]),shade:.62});l.trail(f,X,Y-.46,z,.31,.31,.30,9,{bloom:true,tint:d[0][0],w:.2})
 },
 noren({k,paint},q){
  const o=wood(q.wood),Y=4.0,z=front+.12,x0=3.34;k.rod(o,[x0-.1,Y,z],[wall+.1,Y,z],.026,.026,8);k.box(o,wall-.02,Y-.1,z,.08,.44,.12);const n=4,w=(wall-.12-x0)/n;for(let i=0;i<n;i++){const ink=M('canvas',0x25304a,{rough:.9,wear:.1,glow:.08}),at=(u:number,v:number,e=0):P3=>[x0+(i+u)*w+.006*(u-.5),Y-.01-.78*(1-v),z+.012+.03*sin(u*4+i)*(1-v)+e];k.skin(ink,5,5,at,{t:.005,scale:[w,.8]})
   // Half of a ring on each cloth: two circles across the four.
   for(const e of [1])k.skin(M('canvas',linen,{wear:.05,glow:.1}),1,12,(u,v)=>{const s=i%2?1:-1,a=-PI/2+PI*v,R=.225-.045*(s>0?1-u:u),X=s>0?0:1;return at(X+s*R*cos(a)/w,.52+R*sin(a)/.78,.007*e)},{t:.001,back:false})}
  void paint
 },
 pennants({k,paint},q){for(const [a,b,g] of [[[2.35,5.02,3.2],[wall,3.62,front],.16],[[1.1,5.3,3.35],[wall,4.35,front-.02],.22]] as [P3,P3,number][]){const p=swag(a,b,g),n=11,rope=M('reed',0xe6dcc0,{rough:1});for(let i=0;i<14;i++)k.rod(rope,p(i/14),p((i+1)/14),.006,.006,4);for(let i=0;i<n;i++){const t=(i+.7)/n,[x,y,z]=p(t),c=[strong(paint),mate(paint),paint[2]][i%3];k.skin(cloth(c,.12),3,4,(u,v)=>[x+(u-.5)*.20*v,y-.34*(1-v)-.01,z+.02*sin(v*5+i)*(1-v)],{t:.004,scale:[.2,.34]})}}void q},
 // Cut paper: each sheet has its own holes.
 paper({k},q){const dye=[0xe2447a,0xf2b430,0x35a878,0x4a72c8,0xe8662c,0x8a48a8];for(const [a,b,g,o] of [[[2.35,5.05,3.2],[wall,3.55,front],.14,0],[[1.1,5.35,3.35],[wall,4.35,front-.02],.2,2]] as [P3,P3,number,number][]){const p=swag(a,b,g),n=8;for(let i=0;i<12;i++)k.rod(M('reed',0xe6dcc0),p(i/12),p((i+1)/12),.005,.005,4);for(let i=0;i<n;i++){const [x,y,z]=p((i+.6)/n),holes:P2[][]=[];for(const u of [-1,0,1])for(const v of [0,1])holes.push(arc(u*.095,-.12-.13*v,u?.026:.036,u?.036:.030,0,2*PI,6).slice(0,-1));const edge:P2[]=[[-.16,0],[-.16,-.34]];for(let j=0;j<6;j++)edge.push([-.16+(j+.5)*.32/6,-.40],[-.16+(j+1)*.32/6,-.34]);edge.push([.16,0]);k.in(x,y-.01,z,()=>k.cut(M('canvas',dye[(i+o)%6],{rough:.7,wear:0,glow:.22}),edge,0,.004,{b:0,holes}),{rx:.08*sin(i*2),ry:-.25})}}void q},
 lanterns({k,site},q){const p=swag([1.9,5.1,3.2],[wall,3.75,front],.22),m=iron(q.metal);for(let i=0;i<14;i++)k.rod(m,p(i/14),p((i+1)/14),.007,.007,4);for(let i=0;i<4;i++){const [x,y,z]=p((i+1.05)/4.6);k.rod(m,[x,y,z],[x,y-.12,z],.005,.005,4)
   if(site===7){const b=M('brass',0xc9974c,{rough:.3,metal:1,wear:.1});k.in(x,y-.5,z,()=>{prism(k,lamp(0xffb868,1.5),[[.09,.02],[.13,.17],[.09,.31]],8,0,0,0);prism(k,b,[[.02,-.05],[.09,0],[.095,.03]],8,0,0,0);for(let j=0;j<8;j++){const a=PI/8+j*PI/4;k.rod(b,[.097*cos(a),.02,.097*sin(a)],[.140*cos(a),.17,.140*sin(a)],.008,.008,4);k.rod(b,[.140*cos(a),.17,.140*sin(a)],[.097*cos(a),.31,.097*sin(a)],.008,.008,4)}prism(k,b,[[.10,.31],[.07,.37],[.02,.40]],8,0,0,0)})}
   else{const red=M('canvas',0xd0282a,{glow:.42,wear:0});k.turn(red,[[.075,-.17],[.17,-.09],[.19,0],[.17,.09],[.075,.17]],x,y-.32,z,{n:16});for(const s of [-1,1])k.turn(gilt(),[[.08,-.02],[.08,.02]],x,y-.32+s*.18,z,{n:12});k.rod(gilt(),[x,y-.52,z],[x,y-.70,z],.014,.022,6)}}},
 bulbs({k},q){for(const [a,b,g] of [[[2.2,5.05,3.2],[wall,3.8,front],.20],[[.7,5.35,3.35],[wall,4.5,front],.26]] as [P3,P3,number][]){const p=swag(a,b,g),n=9;for(let i=0;i<14;i++)k.rod(iron(0x1d2022),p(i/14),p((i+1)/14),.007,.007,4);for(let i=0;i<n;i++){const [x,y,z]=p((i+.6)/n);k.turn(iron(0x1d2022),[[.020,-.06],[.022,0]],x,y,z,{n:8});k.ball(lamp(0xffd9a0,1.2),x,y-.105,z,.048,9)}}void q},
 // Something that grows over the pier and hangs into the picture.
 bough({k,l,d},q){
  const leaf=q.leaf??'olive',f=q.flower,b=M('bark',0x6d5642,{wear:.1}),pts:P3[]=[[wall+.1,2.2,front+.05],[wall-.02,3.4,front],[wall-.2,4.25,front+.02],[3.95,4.72,front+.06],[3.25,4.86,front+.12]];for(let i=1;i<pts.length;i++)k.rod(b,pts[i-1],pts[i],.040-.006*i,.034-.006*i,7);k.rod(b,[4.35,4.5,front],[4.0,4.0,front+.1],.018,.010,6);k.rod(b,[3.8,4.75,front],[3.5,4.35,front+.1],.016,.008,6)
  const tuft=(x:number,y:number,r:number,n:number)=>{leaf==='olive'?((m:number)=>{for(let i=0;i<m;i++){const a=i*2.4,h=1-2*(i+.5)/m,c=Math.sqrt(1-h*h);l.twig('oliveT',x+r*.35*c*cos(a),y+r*.3*h,front+r*.35*c*sin(a),[c*cos(a),h*.7-.45,c*sin(a)],.95+.5*l.r(),i*1.7,{sag:.12})}})(round(n*.75)):l.dome(leaf,[x,y,front+.05],[r,r*.62,r*.8],n,.26,{from:-.8,shade:.4});if(f)l.dome(f,[x,y+.01,front+.05],[r*1.08,r*.70,r*.88],round(n*(leaf==='olive'?.55:1.15)),.21,{from:-.85,bloom:true,tints:d[0],shade:.6})}
  tuft(4.55,4.35,.46,46);tuft(4.10,4.62,.44,44);tuft(3.62,4.72,.40,38);tuft(3.18,4.80,.30,24);tuft(4.05,4.02,.26,24);tuft(3.52,4.36,.22,18);tuft(4.62,3.55,.25,22)
  l.trail(leaf==='olive'?'trail':leaf,4.0,4.1,front+.05,.42,.22,.55,12,{});if(f)l.trail(f,3.95,4.15,front+.08,.44,.22,.5,12,{bloom:true,tint:d[0][0],w:.24})
 }
}
const blooms=(site:number,q:Row):[Sprig,Sprig]=>q.leaf&&q.flower?[q.leaf,q.flower]:([['geranium','geraniums'],['rose','roses'],['trail','bracts'],['rose','lantana']] as [Sprig,Sprig][])[[2,8,16,1,10,14,18,30].includes(site)?0:[3,9,11,12,5].includes(site)?1:[4,6,20,28,29,0].includes(site)?2:3]

// ---------------------------------------------------------------- the left edge
const mastX=-3.16,mastZ=.02
const lefts:Record<Mast,(g:G,q:Row)=>void>={
 // A tall cloth in the paints of the show, turned to whoever rides in.
 banner({k,paint},q){
  const m=bright(q.metal)>.6?painted(q.metal):iron(q.metal),H=4.05,A=strong(paint),B=mate(paint),w=.54;k.turn(m,[[.12,0],[.12,.05],[.06,.12],[.045,.2],[.034,H]],0,0,0,{n:12});k.turn(gilt(),[[.03,0],[.06,.03],[.03,.07],[.055,.12],[.02,.24],[0,.26]],0,H,0,{n:12});k.rod(m,[-w/2-.04,H-.12,.02],[w/2+.04,H-.12,.02],.014,.014,6);for(const s of [-1,1])k.ball(gilt(),s*(w/2+.05),H-.12,.02,.028,8)
  const at=(u:number,v:number,e=0):P3=>[(u-.5)*w,H-.14-1.75*(1-v)-(v<.02?.16*(1-abs(u-.5)*2):0),.10+(.045*sin(v*6+u*2.5)+.018*sin(u*8))*(1-v)+e]
  for(const [v0,v1,c] of [[.90,1,paint[2]],[.84,.90,B],[.10,.84,A],[0,.10,B]] as const)k.skin(cloth(c,.10),7,v1-v0>.3?9:2,(u,v)=>at(u,v0+(v1-v0)*v),{t:.006,scale:[w,1.75*(v1-v0)]})
  // A horseshoe sewn on it.
  k.skin(cloth(B,.12),22,1,(u,v)=>{const a=PI/2+.62+(2*PI-1.24)*(1-u),R=.19-.066*v;return at(.5+R*cos(a)*(1-.12*Math.max(0,sin(a)))/w,.50+R*1.16*sin(a)/1.75,.012)},{t:.001,back:false})
 },
 lamp({k,l,d,site},q){
  const m=iron(q.metal),h=3.5;k.turn(m,[[.17,0],[.18,.06],[.12,.14],[.10,.34],[.12,.38],[.055,.50],[.048,h*.55],[.066,h*.57],[.04,h*.60],[.032,h-.55],[.07,h-.50]],0,0,0,{n:16});k.in(0,h-.5,0,()=>{prism(k,m,[[.05,0],[.12,.03]],6,0,0,0);prism(k,lamp(0xffe6bc,.6),[[.11,.03],[.17,.42]],6,0,0,0);for(let i=0;i<6;i++){const a=i*PI/3;k.rod(m,[.112*cos(a),.03,.112*sin(a)],[.175*cos(a),.42,.175*sin(a)],.009,.009,4)}prism(k,m,[[.21,.42],[.15,.52],[.05,.60],[.045,.64],[0,.72]],6,0,0,0)});k.box(m,0,h-.78,0,.50,.026,.026)
  const [leaf,f]=blooms(site,q);l.dome(leaf,[0,h*.60,0],[.25,.20,.25],34,.20,{from:-.7,shade:.4});l.dome(f,[0,h*.60+.02,0],[.27,.22,.27],46,.17,{from:-.7,bloom:true,tints:d[0],shade:.6})
 },
 basket({k,l,d,site},q){
  const o=wood(q.wood),m=iron(q.metal),h=3.35;k.box(o,0,h/2,0,.15,h,.15,{b:.012});k.box(M('stone',0x9a948a,{wear:.4}),0,.10,0,.26,.20,.26,{b:.02});prism(k,o,[[.12,h],[.10,h+.05],[0,h+.15]],4,0,0,0,PI/4);for(const s of [-1,1]){k.beam(o,[0,h-.42],[s*.36,h-.10],0,.06,.07);k.rod(m,[s*.34,h-.14,0],[s*.34,h-.42,0],.006,.006,4)}k.box(o,0,h-.08,0,.86,.09,.09,{b:.008})
  const [leaf,f]=blooms(site,q);for(const s of [-1,1]){const x=s*.34,y=h-.70;k.turn(M('wicker',undefined,{rough:.9}),[[.05,-.16],[.15,-.08],[.19,.06],[.17,.07]],x,y,0,{n:16});l.dome(leaf,[x,y+.08,0],[.23,.16,.23],26,.18,{from:-.5});l.trail(leaf,x,y+.04,0,.19,.19,.32,9,{});l.dome(f,[x,y+.10,0],[.25,.18,.25],38,.16,{from:-.5,bloom:true,tints:d[0],shade:.62})}
 },
 lanterns({k,site},q){
  const o=site===25?wood(q.wood):painted(0x2b2a28,{rough:.3}),h=3.45;k.box(M('stone',0x8f8c86,{wear:.4}),0,.12,0,.40,.24,.40,{b:.02});k.box(o,0,h/2+.1,0,.10,h-.2,.10,{b:.008});for(const s of [-1,1])k.box(M('shingle',0x3a3c40),s*.17,h+.06,0,.42,.035,.34,{rz:-s*.42});k.box(o,0,h-.12,0,.78,.055,.055)
  const c=site===25?0xf6efdc:0xd0282a,n=site===25?1:2;for(let i=0;i<n;i++){const y=h-.52-i*.62,x=.0;for(const s of site===25?[-1,1]:[-1,1]){const X=x+s*.30;k.rod(iron(0x1d2022),[X,h-.14,0],[X,y+.2,0],.005,.005,4);if(i&&s>0)continue;site===25?k.turn(M('canvas',c,{glow:.4,wear:0}),[[.09,-.24],[.135,-.20],[.145,0],[.135,.20],[.09,.24]],X,y-.06,0,{n:16}):k.turn(M('canvas',c,{glow:.42,wear:0}),[[.08,-.18],[.18,-.09],[.20,0],[.18,.09],[.08,.18]],X,y,0,{n:16});for(const e of [-1,1])k.turn(site===25?painted(0x1d1c1a):gilt(),[[.09,-.02],[.09,.02]],X,y+(site===25?-.06:0)+e*(site===25?.25:.19),0,{n:12})}}
 },
 torch({k,paint,site},q){
  const m=site===27?M('sandstone',0xc98a58):site===11?M('stone',0xe6dcc4,{wear:.3}):M('marble',0xe9e2d4,{rough:.3}),b=site===27?M('rust',0x8a5236,{rough:.7}):M('brass',0xc9974c,{rough:.3,metal:1,wear:.1});prism(k,m,[[.24,0],[.24,.14],[.18,.18],[.13,2.30],[.18,2.34],[.18,2.42]],site===27?4:8,0,0,0,PI/4)
  k.turn(b,[[.05,2.42],[.07,2.50],[.22,2.66],[.26,2.82],[.235,2.82],[.18,2.70],[0,2.68]],0,0,0,{n:20});for(let i=0;i<9;i++){const a=i*2.4,r=.10*((i*.37)%1);k.turn(lamp(i%3?0xff9a3c:0xffd27a,2.2),[[0,0],[.055,.05],[.035,.16],[0,.27+.07*(i%3)]],r*cos(a),2.72,r*sin(a),{n:7})}void paint;void q
 },
 pennon({k,paint},q){
  const H=4.35,A=strong(paint),B=mate(paint),pole=painted(0xf6f3ea,{wear:.2});k.turn(iron(q.metal),[[.13,0],[.13,.04],[.05,.10],[.05,.22]],0,0,0,{n:12});k.rod(pole,[0,.05,0],[0,H,0],.042,.026,12);for(let i=0;i<4;i++)k.turn(painted(A),[[.0435-.0015*i,-.10],[.0435-.0015*i,.10]],0,.75+i*.62,0,{n:12});k.ball(gilt(),0,H+.05,0,.055,12);k.rod(pole,[-.42,H-.62,0],[.42,H-.62,0],.018,.018,6)
  for(const s of [-1,1])k.rod(M('reed',0xe6dcc0),[s*.40,H-.62,0],[0,H-.05,0],.005,.005,4)
  // Two swallow-tailed cloths from the yard.
  for(const s of [-1,1]){const at=(u:number,v:number):P3=>[s*.23+(u-.5)*.33,H-.64-(1.05+.16*(abs(u-.5)*2)-.16)*(1-v),.02+(.04*sin(v*6+s)+.02*sin(u*7))*(1-v)];for(const [u0,u1,c] of [[0,.33,s>0?A:B],[.33,.67,s>0?B:A],[.67,1,s>0?A:B]] as const)k.skin(cloth(c,.10),3,7,(u,v)=>at(u0+(u1-u0)*u,v),{t:.005,scale:[.11,1.05]})}
 },
 // Half of an old column with ivy.
 column({k,l},q){
  const m=M('travertine',0xd8c6a4,{wear:.4});k.box(m,0,.10,0,.52,.20,.52,{b:.015});k.turn(m,[[.24,.20],[.25,.25],[.21,.31],[.20,.36],[.185,2.55],[.205,2.58],[.20,2.63],[.26,2.74],[.27,2.78]],0,0,0,{n:24});k.box(m,0,2.82,0,.56,.09,.56,{b:.012});k.turn(M('clay',0xb0633c),[[.12,0],[.20,.20],[.225,.22],[.22,.27],[.19,.26]],0,2.865,0,{n:18})
  for(let i=0;i<22;i++){const a=i*2.4,t=.45+.4*l.r();l.twig('oliveT',.05*cos(a),3.10,.05*sin(a),[t*cos(a),.9,t*sin(a)],.9+.6*l.r(),i,{})}for(let i=0;i<26;i++){const t=i/26,a=.6+t*5,y=.3+2.2*t;l.card('ivy',.205*sin(a),y,.205*cos(a),.24,.24,{yaw:a,roll:i,n:[sin(a),.3,cos(a)]})}void q
 }
}
// The list of starters: numbers, a colour for the nation, a name in chalk that nobody can read.
function order(k:Craft,q:Row,paint:number[],print:Print,x:number,z:number,ry:number){
 const w=.74,h=1.0,o=wood(q.wood);k.in(x,0,z,()=>{for(const s of [-1,1]){k.box(o,s*(w/2+.03),.92,0,.055,1.84,.05,{b:.006});k.box(o,s*(w/2+.03),.03,0,.07,.06,.62);k.beam(o,[s*(w/2+.03),.06],[s*(w/2+.03),.7],0,.04,.05)}for(const y of [.72,1.80])k.box(painted(strong(paint)),0,y,0,w+.12,.09,.06,{b:.008});k.box(o,0,1.26,-.012,w,h,.03)
 },{ry})
 const f=print.face('order',300,400,(c,W,H)=>{let a=site_+3;const r=()=>(a=(a*16807)%2147483647)/2147483647;c.fillStyle='#20302a';c.fillRect(0,0,W,H);c.fillStyle='#f3efe2';c.textBaseline='middle';c.textAlign='center';c.font='700 34px "Barlow Condensed",sans-serif';c.fillText('START',W/2,28);c.textAlign='left';c.font='600 24px "Barlow Condensed",sans-serif';for(let i=0;i<12;i++){const y=66+i*27;c.fillStyle='#f3efe2';c.fillText(String(i+1),18,y);const d=['#b8283a','#2a5aa8','#e2b33a','#f3efe2','#2f7d4a','#23262b'];c.fillStyle=d[(r()*6)|0];c.fillRect(48,y-8,9,16);c.fillStyle=d[(r()*6)|0];c.fillRect(57,y-8,9,16);c.strokeStyle='rgba(243,239,226,.85)';c.lineWidth=1.8;c.beginPath();let x=78;c.moveTo(x,y);const e=170+90*r();while(x<e){const s=6+7*r();c.quadraticCurveTo(x+s*.4,y-9*r()-1,x+s,y+4*r()-2);x+=s+(r()<.18?7:0);c.moveTo(x,y)}c.stroke();if(i<3){c.strokeStyle='#e9c25a';c.beginPath();c.moveTo(74,y+1);c.lineTo(e,y-1);c.stroke()}}})
 const c=cos(ry),s=sin(ry),P=(u:number,y:number):P3=>[x+u*c+.012*s,y,z-u*s+.012*c];print.quad(P(-w/2,.76),P(w/2,.76),P(w/2,1.76),P(-w/2,1.76),f)
}
// What the way in is paved with at the threshold, flush with the ground: stone, setts, tiles or planks.
const sills:Record<number,[Mat,number]>={0:[M('marble',0xe6e2d8,{rough:.5}),3],1:[M('granite',0xa8a49a,{wear:.4}),9],2:[M('oak',0x8d6644,{wear:.6}),2],3:[M('granite',0x8f8f8c,{wear:.4}),9],4:[M('travertine',0xd8c6a4,{wear:.5}),3],5:[M('stone',0xd6ccb4,{wear:.4}),4],6:[M('stone',0xe2dccb,{wear:.3}),4],7:[M('marble',0xd9c9a8,{rough:.35}),4],8:[M('iron',0x7d848a,{metal:.4}),2],9:[M('stone',0xc2b69c,{wear:.6}),4],10:[M('brick',0x9a5a44,{wear:.5}),12],11:[M('stone',0xe4d8bc,{wear:.4}),3],12:[M('stone',0xd8caa8,{wear:.5}),4],13:[M('oak',0xb9a78c,{wear:.6}),2],14:[M('brick',0x8a4432,{wear:.5}),12],15:[M('granite',0x9c968e,{wear:.4}),9],16:[M('oak',0x9a7450,{wear:.6}),2],17:[M('brick',0x8f4f3c,{wear:.4}),12],18:[M('oak',0xa89f90,{wear:.6}),2],19:[M('coral',0xe0cfae),4],20:[M('oak',0xcbb692,{wear:.5}),2],21:[M('granite',0x85827c,{wear:.5}),9],22:[M('clay',0xb8603c,{wear:.4}),7],23:[M('pebble',0xe8e4da),5],24:[M('granite',0x8f8a82,{wear:.3}),5],25:[M('granite',0x8d8b84,{wear:.3}),3],26:[M('oak',0x86634a,{wear:.7}),2],27:[M('sandstone',0xc98a58),3],28:[M('oak',0xcdbb98,{wear:.6}),2],29:[M('stone',0xeeeadd,{wear:.4}),10],30:[M('clay',0xb9653c,{wear:.5}),8],31:[M('stone',0xb9b2a4,{wear:.4}),7]}
function sill(k:Craft,site:number){
 const [m,n]=sills[site],w=5.3,long=n===2,rows_=long?6:n>8?5:n>4?3:2,deep=long?1.05:n>8?.80:1.0
 for(let j=0;j<rows_;j++){const c=long?1:n>8?26:n>4?12:n===3?5:7,d=deep/rows_;for(let i=0;i<c;i++){const s=w/c,o=long||n<=4?0:(j%2-.5)*.5*s,x=-w/2+(i+.5)*s+o;if(abs(x)>w/2)continue;k.box(m,x,.004+.003*k.r(),.18+(j+.5)*d,s-(long?0:.012),.030,d-.012,{b:.004})}}
}
let site_=0
export function frameGate(sc:T.Scene,c:Course,low:boolean){
 const lot=ringLot(sc);if(!lot)return
 const site=c.circuit?.site??0,q=rows[site]??rows[0],entry=entryOf(c),id=identity(site),k=new Craft(low,site+501,low?.35:.8),l=new Leaves(low,site+503,low?.4:.8),print=new Print(768,512),at=new T.Matrix4().makeTranslation(entry,0,60)
 site_=site
 const indoor=stops[site].scene==='hall'||stops[site].scene==='glass'
 // Whatever is made about its own middle is set down with its leaves.
 const set=(fn:(g:G)=>void,x:number,z:number,ry:number,s=1)=>{const own=new Leaves(low,site*7+round(x*10),low?.4:.8);k.in(x,0,z,()=>fn({k,l:own,size:'wing',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:k.r}),{ry,s});l.take(own,new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,0,z))}
 const art={print,city:stops[site].city,site}
 set(g=>{for(const t of q.top)tops[t](g,q,art)},0,0,0)
 set(g=>lefts[q.mast](g,q),mastX,mastZ,.42)
 sill(k,site);const [a,b,e]=q.things;set(g=>things[a](g,q),4.02,1.95,-.42);set(g=>things[b](g,q),3.52,1.05,-.30);set(g=>things[e](g,q),4.52,.92,-.55)
 // What grows beside the piers of some gates (gate-kinds.ts), in their plane.
 if(site===4)for(const s of [-1,1])set(cypresses([0,0,6.4],[s*1.3,.4,5.2]),s*7.6,3.7,0)
 if(site===10)for(const s of [-1,1]){set(hedge(4.4,2.2,'plain'),s*7.3,3.9,0);set(hedge(3.2,1.7,'plain'),s*11.2,3.9,0)}
 k.in(2.86,1.135,2.35,()=>q.over==='jacket'?jacket(k,q):rug(k,q,id.paint),{ry:-PI/2})
 // The list of starters does not hang at the same nail everywhere.
 const nail=[[5.62,1.02,-.62],[6.35,1.55,-.80],[5.05,.55,-.55]][site%4];if(nail)order(k,q,id.paint,print,nail[0],nail[1],nail[2])
 lot.craft.take(k,at);lot.leaves.take(l,at)
 planter(sc,site,{x:entry+5.55,z:62.15,yaw:-.12,size:'bed',seed:site+3,low,fine:.8});planter(sc,site,{x:entry-3.75,z:61.3,yaw:.5,size:'wing',seed:site+5,low,fine:.8})
 const root=new T.Group();root.name='Gate boards';root.position.set(entry,0,60);sc.add(root);print.into(root,'Gate boards')
 // Who waits here: a groom with the things, and guests at the rail.
 const p=(x:number,z:number,yaw:number,who?:number)=>attend(sc,new T.Vector3(entry+x,0,60+z),yaw,{phase:(x*1.7+z+site)%6.28,stand:true,size:.95+.08*((site*.37+x)%1),...(who===undefined?{}:{who})})
 const place=[[5.0,1.55],[4.95,.62],[5.0,1.5],[5.4,.7]][site%4];if(site%3!==2)p(place[0],place[1],PI-.35,site%5===0?cast.official[site%3]:site%5<3?cast.crew[site%2]:undefined);p(site%4===1?5.6:6.35,.72,PI+.15);if(site%3!==1)p(6.95,.78,PI-.1);if(!indoor)p(-4.3,.75,PI+.25)
}
