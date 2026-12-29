// What stands in the ring of the Reial Club de Polo while the final is ridden, as one sees it from the
// stands: two old wagonettes with geraniums round their wheels and somebody of the crew on a green garden
// chair beside them, two low islands of clipped shrubs, a pair of white towers, and to the right of the
// gate the three letters on their strip of mat. Nobody rides where these stand: content/small.ts, `keep`.
import * as T from 'three'
import type {Body,P3} from '../body'
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {Work} from '../parts'
import {Leaves,type Sprig} from '../planters-leaves'
import type {Hedge} from '../../nature/hedge-face'
import {paint} from '../surfaces'
import type {Stage} from './stage'
import type {Plant} from '../../groves'
import {aside} from './yard'

const {PI,sin,cos,round,max}=Math,C=(r:number,g:number,b:number)=>new T.Color(r,g,b)
const fresh=[C(1.45,1.40,.62),C(1.25,1.28,.66),C(1.6,1.5,.55)],mid=[C(1.0,1.08,.80),C(1.12,1.14,.74),C(.88,.98,.78)],red=[C(.62,.03,.03),C(.74,.05,.04),C(.52,.02,.035)],gold=[C(.92,.62,.03),C(.98,.70,.06)],lilac=[C(.52,.34,.66),C(.60,.44,.72)]
// ---------------------------------------------------------------- the carriages
function wheel(b:Body,f:Face,u:number,o:number,r:number,m:T.Material,low:boolean){
 // The rim is sawn from ash and square, with a flat band of iron on it that has worn bright; from the saddle one stands two metres away.
 const n=low?12:36,iron=paint('steel',0x2a2624),band=paint('steel',0xb9b3a8),h=.021,p=(q:number,i:number,d:number)=>f.at(u+q*cos(2*PI*i/n),r+q*sin(2*PI*i/n),o+d)
 for(let i=0;i<n;i++){b.quad(m,p(r-.052,i,h),p(r-.006,i,h),p(r-.006,i+1,h),p(r-.052,i+1,h));b.quad(m,p(r-.006,i,-h),p(r-.052,i,-h),p(r-.052,i+1,-h),p(r-.006,i+1,-h));b.quad(m,p(r-.052,i,-h),p(r-.052,i,h),p(r-.052,i+1,h),p(r-.052,i+1,-h))
  b.quad(band,p(r+.004,i,h+.002),p(r+.004,i,-h-.002),p(r+.004,i+1,-h-.002),p(r+.004,i+1,h+.002));if(!low){b.quad(band,p(r-.006,i,h+.002),p(r+.004,i,h+.002),p(r+.004,i+1,h+.002),p(r-.006,i+1,h+.002));b.quad(band,p(r+.004,i,-h-.002),p(r-.006,i,-h-.002),p(r-.006,i+1,-h-.002),p(r+.004,i+1,-h-.002))}}
 const s=low?6:12,turn=lot([u,o,r])*PI;for(let i=0;i<s;i++){const a=turn+2*PI*i/s;b.pipe(m,[f.at(u+.05*cos(a),r+.05*sin(a),o),f.at(u+(r-.03)*cos(a),r+(r-.03)*sin(a),o)],.017,3,.012)}
 b.pipe(m,[f.at(u,r,o-.09),f.at(u,r,o+.10)],.062,low?5:8,.05,true);b.pipe(iron,[f.at(u,r,o+.09),f.at(u,r,o+.13)],.034,low?5:8,.026,true);if(!low)for(const q of [-.055,.075])b.pipe(iron,[f.at(u,r,o+q-.008),f.at(u,r,o+q+.008)],.066,8,.066,false)
}
// Body, box seat and two benches with their backs to one another, on leaf springs. `u` goes to the horses.
function wagonette(k:Work,f:Face,wood:number,panel:number,seed:number){
 const {b,low}=k,R=paint('steel',0x8e1b1c),W=paint('timber',wood),P=paint('steel',panel),L=paint('fibre',0x191818),I=paint('steel',0x232021)
 for(const e of [-1,1]){wheel(b,f,-.82,e*.70,.60,R,low);wheel(b,f,.98,e*.64,.45,R,low)
  for(const [u,v,w] of [[-.82,.66,.50],[.98,.54,.42]] as const){b.pipe(I,[-1,-.5,0,.5,1].map(t=>f.at(u+w*t,v+.13*(1-t*t)+.02,e*.40)),.018,low?3:4);b.pipe(I,[-1,-.5,0,.5,1].map(t=>f.at(u+w*t,v-.10*(1-t*t)+.02,e*.40)),.018,low?3:4)}
 }
 b.pipe(I,[f.at(-.82,.60,-.7),f.at(-.82,.60,.7)],.026,4);b.pipe(I,[f.at(.98,.45,-.64),f.at(.98,.45,.64)],.026,4);b.bar(R,f.at(-.85,.62,0),f.at(1.0,.52,0),.07,.07)
 // The shafts lie on the sand.
 for(const e of [-1,1])b.pipe(R,[f.at(1.15,.50,e*.34),f.at(1.9,.34,e*.33),f.at(2.75,.05,e*.30)],.026,low?3:5,.018)
 // The body: a floor, sides of four varnished boards that lean out a little, a lid of darker wood on top and yellow lines round the panels (0259).
 const r=(i:number,j:number)=>lot([seed+7*i,j,59]),Y=paint('steel',0xc98a1e),lean=(v:number)=>.44+.09*(v-.84)/.36,sideAt=(u:number,v:number,e:number,d=0)=>f.at(u,v,e*(lean(v)+d))
 for(const e of [-1,1]){
  for(let i=0;i<4;i++){const v0=.84+.09*i,v1=v0+.086,t=.80+.34*r(i,e+3),g=.92+.12*r(i,e+6),q=[sideAt(-1.12,v0,e),sideAt(.62,v0,e),sideAt(.62,v1,e,.004),sideAt(-1.12,v1,e,.004)] as const;washed(b,[t,t*g,t*g*g],()=>{b.leaf(P,...q);if(!low)b.leaf(P,sideAt(-1.12,v1,e,.004),sideAt(.62,v1,e,.004),sideAt(.62,v1+.004,e,-.008),sideAt(-1.12,v1+.004,e,-.008))})}
  b.bar(W,sideAt(-1.16,1.215,e,.012),sideAt(.66,1.205,e,.012),.06,.035)
  for(const u of [-1.10,-.52,.06,.60])b.bar(I,sideAt(u,.80,e,.012),sideAt(u,1.20,e,.014),.028,.012)
  if(!low){for(const [u0,u1] of [[-1.05,-.57],[-.47,.01],[.11,.55]] as const)for(const v of [.875,1.155])b.bar(Y,sideAt(u0,v,e,.008),sideAt(u1,v,e,.008),.008,.004)}
  // The iron rail that runs round the edge on short posts, and the step one climbs up by.
  b.pipe(I,[sideAt(-1.14,1.36,e,.02),sideAt(-.40,1.365,e,.02),sideAt(.14,1.355,e,.02)],.010,low?3:4);for(const u of [-1.12,-.76,-.38,0])b.pipe(I,[sideAt(u,1.21,e,.015),sideAt(u,1.36,e,.02)],.007,3)
  b.pipe(I,[sideAt(.36,.84,e),f.at(.40,.60,e*.60),f.at(.40,.44,e*.66)],.012,3);f.box(I,.31,.49,.425,.44,Math.min(e*.60,e*.74),Math.max(e*.60,e*.74),'')
  // A wing of leather over the front wheel, bent from one sheet.
  const wing=(a:number)=>[.98+.56*cos(a),.45+.56*sin(a)] as const,n=low?3:7;for(let i=0;i<n;i++){const [u0,v0]=wing(.55+1.7*i/n),[u1,v1]=wing(.55+1.7*(i+1)/n);b.leaf(L,f.at(u0,v0,e*.56),f.at(u0,v0,e*.76),f.at(u1,v1,e*.76),f.at(u1,v1,e*.56))}
 }
 f.box(W,-1.12,.62,.80,.85,-.44,.44,'');f.box(I,-1.36,-1.16,.52,.55,-.20,.20,'');for(const e of [-1,1])b.pipe(I,[f.at(-1.15,.86,e*.18),f.at(-1.27,.56,e*.18)],.013,3)
 // The door at the back: a frame, a sunk panel of the darker paint, its yellow line, two hinges and a handle.
 f.box(P,-1.15,-1.11,.82,1.18,-.47,.47,'');for(const [v0,v1,o0,o1] of [[.82,.87,-.48,.48],[1.13,1.19,-.51,.51],[.87,1.13,-.48,-.42],[.87,1.13,.42,.48]] as const)f.box(W,-1.175,-1.15,v0,v1,o0,o1,'');f.box(W,-1.24,-1.09,1.19,1.22,-.54,.54,'')
 if(!low){for(const [a,c] of [[[.885,-.405],[.885,.405]],[[1.115,-.405],[1.115,.405]],[[.885,-.405],[1.115,-.405]],[[.885,.405],[1.115,.405]]] as const)b.bar(Y,f.at(-1.154,a[0],a[1]),f.at(-1.154,c[0],c[1]),.008,.006);b.pipe(paint('steel',0x8f6f30),[f.at(-1.18,1.05,-.05),f.at(-1.205,1.045,-.03),f.at(-1.205,1.045,.05),f.at(-1.18,1.05,.07)],.007,4)}
 // The dash in front of the feet, of black leather, and the floor that climbs to it.
 b.leaf(P,f.at(.62,.86,-.44),f.at(1.16,1.0,-.42),f.at(1.16,1.0,.42),f.at(.62,.86,.44));b.leaf(L,f.at(1.16,1.0,-.43),f.at(1.34,1.42,-.43),f.at(1.34,1.42,.43),f.at(1.16,1.0,.43));b.pipe(I,[f.at(1.16,1.0,-.43),f.at(1.34,1.43,-.43),f.at(1.34,1.43,.43),f.at(1.16,1.0,.43)],.013,3)
 if(!low)for(const e of [-.14,.14])b.pipe(I,[f.at(1.155,1.0,e),f.at(1.335,1.42,e)],.007,3)
 // One bench high at the front, one lower behind it: a stuffed cushion that sags where people sat, and for a back a roll of leather on two irons.
 const roll=(u:number,v:number,t:number,w:number)=>{const m=low?2:6;b.pipe(L,Array.from({length:m+1},(_,i)=>{const o=-w+2*w*i/m;return f.at(u,v-.006*(1-(o/w)**2),o)}),t,low?5:9,t,true);for(const e of [-1,1])b.pipe(I,[f.at(u,v,e*w),f.at(u,v,e*(w+.012))],t*.55,low?4:7,t*.4,true)}
 for(const [u,v,riser] of [[.42,1.50,W],[-.62,1.38,W]] as const){f.box(riser,u-.22,u+.20,1.02,v-.10,-.46,.46,'b');f.box(riser,u-.25,u+.24,v-.10,v-.075,-.50,.50,'')
  const m=low?2:8,top=(i:number,a:number)=>{const o=-.49+.98*i/m,h=v-.012*(sin(PI*i/m)*(1+.5*r(i,9)))-(a<.02||a>.98?.03:0);return f.at(u-.25+.48*a,h,o)}
  for(let i=0;i<m;i++)for(const [a,c] of low?[[0,1]] as const:[[0,.12],[.12,.86],[.86,1]] as const){const g=.88+.3*r(i,11);washed(b,[g,g,g*1.05],()=>b.leaf(L,top(i,a),top(i+1,a),top(i+1,c),top(i,c)))}
  f.box(L,u-.25,u+.23,v-.075,v-.03,-.49,.49,'t')
  const back=u-.27;for(const e of [-.36,.36])b.pipe(I,[f.at(back+.02,v-.06,e),f.at(back-.02,v+.16,e),f.at(back-.07,v+.27,e)],.011,low?3:5);roll(back-.075,v+.30,.068,.50)
  for(const e of [-1,1])b.pipe(I,[f.at(back-.04,v+.25,e*.515),f.at(back+.12,v+.235,e*.52),f.at(back+.26,v+.17,e*.52),f.at(back+.31,v-.04,e*.51)],.010,low?3:4)}
 // A lamp on either side of the box: black tin, bevelled glass on two sides, a chimney with a lid.
 for(const e of [-1,1]){const g=f.turned(.74,1.24,e*.58,0),B=paint('steel',0x161517),A=paint('steel',0x9a7a3a);b.pipe(I,[f.at(.70,1.10,e*.50),f.at(.74,1.18,e*.58),f.at(.74,1.25,e*.58)],.010,3)
  g.box(B,-.050,.050,0,.018,-.050,.050,'');g.box(B,-.050,.050,.155,.175,-.050,.050,'');for(const a of [-1,1])for(const c of [-1,1])g.box(B,a*.044-.006,a*.044+.006,.018,.155,c*.044-.006,c*.044+.006,'');g.box(paint('fibre',0xd9d5c4),-.012,.012,.018,.085,-.012,.012,'');g.box(A,-.046,.046,.020,.028,-.046,.046,'')
  const p=g.at(0,.175,0);b.turn(B,p[0],p[2],[[.050,p[1]],[.030,p[1]+.035],[.022,p[1]+.045],[.022,p[1]+.085],[.034,p[1]+.09],[.010,p[1]+.115]],low?4:8);b.turn(A,p[0],p[2],[[.014,p[1]-.255],[.020,p[1]-.225],[.012,p[1]-.18]],low?3:6)}
}
// ---------------------------------------------------------------- chairs, towers, letters
const plastic=()=>paint('fibre',0x23432f)
function chair(b:Body,f:Face){
 const m=plastic();f.box(m,-.23,.23,.405,.435,-.23,.23,'');b.leaf(m,f.at(-.22,.43,-.21),f.at(.22,.43,-.21),f.at(.20,.86,-.31),f.at(-.20,.86,-.31))
 for(const e of [-1,1]){f.box(m,e*.25-.025,e*.25+.025,.61,.64,-.27,.20,'');b.pipe(m,[f.at(e*.25,.62,.18),f.at(e*.26,0,.24)],.02,4);b.pipe(m,[f.at(e*.22,.66,-.27),f.at(e*.25,0,-.30)],.02,4)}
}
// The white ones stand there like the models of two buildings: a frame of crosses with two lids, and a pile of slabs with air between them.
function models(k:Work,x:number,z:number,yaw:number){
 const {b}=k,f=new Face(b,x,0,z,yaw),W=paint('timber',0xf1efe9),S=paint('timber',0xdedbd2)
 f.box(S,-.40,.40,.05,1.78,-.40,.40,'b');for(let q=0;q<4;q++){const g=f.turned(0,0,0,q*PI/2);for(const v of [.03,.86,1.70])g.box(W,-.47,.47,v,v+.08,.40,.47,'');for(const e of [-1,1])g.box(W,e*.44-.035,e*.44+.035,.03,1.78,.40,.47,'b');for(const v of [.10,.94])for(const e of [-1,1])b.bar(W,g.at(-e*.41,v,.44),g.at(e*.41,v+.76,.44),.05,.04)}
 f.box(W,-.52,.52,1.78,1.90,-.52,.52,'');f.box(W,-.42,.42,1.90,2.02,-.42,.42,'')
 const g=f.turned(1.22,0,.18,.07);g.box(S,-.26,.26,0,1.70,-.26,.26,'b');for(let i=0;i<7;i++)g.box(W,-.46,.46,.04+.255*i,.20+.255*i,-.42,.42,'');g.box(W,-.30,.30,1.75,1.86,-.28,.28,'')
}
// Block letters 1.45 m high and as thick as a fist is long, cut from foam and painted.
type Q=[number,number]
const arc=(x:number,y:number,r:number,a0:number,a1:number,n:number):Q[]=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*PI/180;return [x+r*cos(a),y+r*sin(a)]})
function letters(k:Work,f:Face,at:readonly number[]){
 const {b,low}=k,m=paint('render',0xd8431c),n=low?4:9,D=.17,H=1.45
 const B:[Q[],Q[][]]=[[[0,0],...arc(.46,.40,.40,-90,63,n),...arc(.42,1.09,.36,-48,90,n),[0,H]],[[[.27,.25],[.27,.56],...arc(.44,.405,.155,90,-90,n)],[[.27,.95],[.27,1.21],...arc(.40,1.08,.13,90,-90,n)]]]
 const G:[Q[],Q[][]]=[[...arc(.46,H-.46,.46,20,180,n+3),...arc(.46,.46,.46,180,340,n+3),...arc(.46,.46,.18,340,180,n),...arc(.46,H-.46,.18,180,20,n)],[]]
 const N:[Q[],Q[][]]=[[[0,0],[.27,0],[.27,.86],[.65,0],[.94,0],[.94,H],[.67,H],[.67,.60],[.29,H],[0,H]],[]]
 ;[B,G,N].forEach(([line,holes],i)=>{
  const V=(q:readonly [number,number])=>new T.Vector2(q[0],q[1]),all=[line,...holes],pts=all.flat(),p=(q:Q,o:number)=>f.at(at[i]+q[0],q[1]+.02,o)
  for(const t of T.ShapeUtils.triangulateShape(line.map(V),holes.map(h=>h.map(V)))){const [a,c,d]=t.map(j=>pts[j]),ccw=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0])>0,[x,y,z]=ccw?[a,c,d]:[a,d,c];b.tri(m,p(x,D),p(y,D),p(z,D));b.tri(m,p(x,-D),p(z,-D),p(y,-D))}
  for(const h of all){let s=0;h.forEach((q,j)=>{const w=h[(j+1)%h.length];s+=q[0]*w[1]-w[0]*q[1]});const out=(h===line)===(s>0);h.forEach((q,j)=>{const w=h[(j+1)%h.length],[c,d]=out?[q,w]:[w,q];b.quad(m,p(c,D),p(c,-D),p(d,-D),p(d,D))})}
 })
}
// ---------------------------------------------------------------- what grows
type More=Parameters<Leaves['dome']>[5]
const dome=(l:Leaves,name:Sprig,p:P3,r:P3,n:number,size:number,o?:More)=>l.dome(name,[...p],[...r],n,size,o)
// One shrub: a dark heart, sprigs over it, sizes and heights by hand.
function shrub(k:Work,l:Leaves,p:P3,w:number,h:number,d:number,leaf:Sprig,tints:T.Color[],size=.20,n=46){
 k.b.turn(paint('canvas',0x24331a),p[0],p[2],[[Math.min(w,d)*.24,p[1]],[Math.min(w,d)*.33,p[1]+h*.42],[0,p[1]+h*.70]],k.low?4:6)
 dome(l,leaf,[p[0],p[1]+h*.42,p[2]],[w/2,h*.58,d/2],n,size,{from:-.62,shade:.42,tints})
}
const isles=[[-1.6,-32,.10,71],[18.5,49,2.86,72]] as const
// The clipped pieces of the islands go to the long hedges of the ring, one mesh for all of them.
export const clipped=():Hedge[]=>isles.flatMap(([x,z,yaw,seed])=>{
 const at=(u:number,o:number):[number,number]=>[x+cos(yaw)*u+sin(yaw)*o,z-sin(yaw)*u+cos(yaw)*o],row=(u0:number,u1:number,o:number,h:number,w:number,skew=0):Hedge=>[...at(u0,o),...at(u1,o+skew),0,h,w]
 return seed===71?[row(-2.9,.7,.95,.50,.70,.06),row(.95,2.7,.80,.44,.66,-.10)]:[row(-2.5,2.2,1.0,.48,.72,.12)]
})
// Behind the clipped piece stands what nobody clips: bushes of three ages grown into one another, grown twig by twig like the woods.
export const bushes=():Plant[]=>[...isles.flatMap(([x,z,yaw,seed])=>Array.from({length:11},(_,i):Plant=>{
 const r=(j:number)=>lot([seed,i,j]),u=-2.7+5.4*((i+.7*r(3))/11),o=.20-1.25*r(4)**.8,h=.80+.62*r(5)**1.3;return shrubAt(x+cos(yaw)*u+sin(yaw)*o,z-sin(yaw)*u+cos(yaw)*o,h,h*(1.05+.45*r(6)),i,r(7),r(8))})),
 // To the right of the gate, left and right of the letters.
 ...Array.from({length:12},(_,i):Plant=>{const r=(j:number)=>lot([i,j,3107]),u=i<6?-6.3+.62*i:3.5+.60*(i-6),o=-.45-.55*(i%2)-.2*r(1),h=(i%2?1.15:.72)+.35*r(2);return shrubAt(-35.60+o,51.9-u,h,h*(.95+.3*r(3)),i,r(4),r(5))})]
const shrubAt=(x:number,z:number,h:number,w:number,i:number,a:number,b:number):Plant=>({kind:'scrub',name:a<.62?'hazel0':a<.84?'briar0+':'hazel1',x,y:-.04,z,w,h,yaw:i*2.3+b*6,tint:.82+.66*b})
function island(k:Work,l:Leaves,x:number,z:number,yaw:number,seed:number){
 const f=new Face(k.b,x,0,z,yaw),r=(i:number,j:number)=>lot([seed,i,j])
 dome(l,'grass',f.at(1.1,.55,-.5),[.5,.5,.5],26,.30,{from:.0})
 for(let i=0;i<8;i++){const a=f.at((i<5?3.0:-3.05)+.42*(r(i,7)-.5)*2,.10,-.7+1.5*((i%5)/4));dome(l,'geranium',[a[0],a[1],a[2]],[.24,.20,.24],7,.18);dome(l,'geraniums',[a[0],a[1]+.10,a[2]],[.24,.20,.24],9,.16,{bloom:true,from:.1,tints:red})}
}
// Green trays of the gardener under and beside the wheels.
function beds(k:Work,l:Leaves,f:Face,seed:number,second:T.Color[]){
 const {b,low}=k,G=paint('fibre',0x1f4a30);let i=0
 for(const [u,o] of [[-1.55,.35],[-1.5,-.4],[-.75,1.12],[.15,1.16],[.95,1.05],[-.7,-1.14],[.2,-1.12],[1.0,-1.02],[.08,.0],[-.3,.35]] as const){const g=f.turned(u,0,o,.4*(lot([seed,i,1])-.5));g.box(G,-.40,.40,0,.13,-.17,.17,'b');const y=lot([seed,i,2])<.30
  for(const e of [-.22,.04,.24]){const p=g.at(e,.14,0);dome(l,'geranium',p,[.20,.15,.18],low?3:6,.17);dome(l,y?'marigolds':'geraniums',[p[0],p[1]+.10,p[2]],[.21,.15,.18],low?4:y?6:9,.16,{bloom:true,from:.05,tints:y?second:red})}
  i++}
 // Green trails over the benches and out of the body.
 // Most of what one sees up there is green: geraniums that were planted in May and have hung over the edge since (0259).
 for(const [u,v,o,w] of [[-.22,1.30,.44,.34],[-.05,1.22,-.46,.30],[.06,1.34,.05,.32],[-.95,1.34,.36,.30],[-1.02,1.30,-.18,.34],[.16,1.12,.52,.26],[-.30,1.06,.55,.24],[-.86,1.08,-.55,.26],[1.0,1.06,.12,.30],[.92,1.02,-.24,.26]] as const){const p=f.at(u,v,o);dome(l,'geranium',p,[w,w*.72,w*.86],low?6:22,.17,{from:-.7,tints:[...mid,fresh[1]],lift:.02});if(u*37%1>-.6&&v>1.2)dome(l,'geraniums',[p[0],p[1]+w*.45,p[2]],[w*.7,w*.4,w*.6],low?2:6,.15,{bloom:true,from:.0,tints:red})}
 for(const [u,v,o] of [[-.12,1.20,.30],[-.1,1.26,-.25],[-1.0,1.24,.1],[-.95,1.22,-.34],[.12,1.18,.46]] as const){const p=f.at(u,v,o);dome(l,'ivy',p,[.26,.24,.24],low?5:15,.20,{from:-.5,tints:fresh});dome(l,'geraniums',[p[0],p[1]+.10,p[2]],[.18,.16,.18],low?2:5,.15,{bloom:true,from:.2,tints:red})}
}
export function inTheRing(k:Work,s:Stage){
 const {b,low}=k,l=new Leaves(low,3131,low?.5:.62),r=(i:number,j:number)=>lot([i,j,3103])
 const one=new Face(b,8.5,0,16.5,.42),two=new Face(b,-6,0,39,2.15)
 wagonette(k,one,0x8e5a30,0x82502a,1);beds(k,l,one,31,gold);wagonette(k,two,0x8a4a22,0x7e1718,2);beds(k,l,two,32,lilac)
 // The crew sits where there is shade in the late afternoon, and one of them always stands.
 const sit=(f:Face,u:number,o:number,turn:number)=>{const g=f.turned(u,0,o,turn);chair(b,g);const p=g.at(0,0,.02);k.person(p[0],p[1]+.02,p[2],true,g.yaw)}
 sit(one,-.2,-2.0,PI+.3);sit(two,-.5,-1.95,PI-.2);sit(two,.35,-2.1,PI+.15);const e=new Face(b,2.6,0,-30.6,.2).turned(0,0,0,.5);sit(e,0,0,.1);chair(b,e.turned(.8,0,-.2,-.5))
 for(const [x,z,yaw,seed] of isles)island(k,l,x,z,yaw,seed);models(k,15.9,-39.4,.35)
 // To the right of the gate: low shrubs, the letters on green mat, and shrubs again.
 const g=new Face(b,-35.60,0,51.9,PI/2);b.quad(paint('canvas',0x2f8f3c),g.at(-3.0,.012,.42),g.at(3.05,.012,.42),g.at(3.05,.012,-.62),g.at(-3.0,.012,-.62));letters(k,g,[-2.75,-.72,1.35])
 for(let i=0;i<9;i++)dome(l,'oleander',g.at(-2.9+.72*i,.34,-.42),[.34,.34,.18],18,.20,{from:-.1,tints:fresh})
 aside(s).add(new T.Group().add(l.build()))
}
// Between the hedge and the ribbed wall of the clubhouse: oleanders, rosemary and grass that nobody has cut since July.
// `pots`: laurels in the tubs of the roof terrace, no two of one height.
export function planting(k:Work,s:Stage,f:Face,fields:readonly (readonly [number,number])[],pots:readonly P3[]=[]){
 const l=new Leaves(k.low,3132,k.low?.5:.58),r=(i:number,j:number)=>lot([i,j,3109]);let i=0
 for(const [a,c] of fields)for(let u=a+.6;u<c-.4;u+=1.35+1.5*r(i,1),i++){const q=r(i,2),h=q<.45?2.15+.85*r(i,3):1.75+.65*r(i,3);/* as tall as the slats behind them (0246) */shrub(k,l,f.at(u,0,-2.42+.25*(r(i,4)-.5)),1.45+.75*r(i,5),h,.95,q<.45?'oleander':q<.72?'boxT':'oliveT',q<.45||q>.86?fresh:mid,q<.45?.23:.21,max(24,round(98*h)));if(q>.62)dome(l,'grass',f.at(u+.75,.40,-2.3),[.42,.42,.36],18,.40,{from:0})}
 for(const [i,p] of pots.entries()){const h=.62+.34*r(i,6);shrub(k,l,p,.50+.14*r(i,7),h,.50,r(i,8)<.7?'boxT':'oliveT',mid,.17,34)}
 aside(s).add(new T.Group().add(l.build()))
}
