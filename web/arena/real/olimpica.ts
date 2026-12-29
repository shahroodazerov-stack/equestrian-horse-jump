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
 const n=low?10:20,iron=paint('steel',0x2a2624),ring=(q:number,t:number,p:T.Material,k:number)=>b.pipe(p,Array.from({length:n+1},(_,i)=>f.at(u+q*cos(2*PI*i/n),r+q*sin(2*PI*i/n),o)),t,k)
 ring(r-.022,.024,m,low?3:5);if(!low)ring(r-.004,.014,iron,4)
 const s=low?6:12,turn=lot([u,o,r])*PI;for(let i=0;i<s;i++){const a=turn+2*PI*i/s;b.pipe(m,[f.at(u+.05*cos(a),r+.05*sin(a),o),f.at(u+(r-.03)*cos(a),r+(r-.03)*sin(a),o)],.017,3,.012)}
 b.pipe(m,[f.at(u,r,o-.09),f.at(u,r,o+.10)],.062,low?5:8,.05,true);b.pipe(iron,[f.at(u,r,o+.09),f.at(u,r,o+.13)],.03,5,.024,true)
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
 // The body: a floor, sides that lean out a little, a panel of varnish at the back and a step below it.
 const side=(e:number):P3[]=>[f.at(-1.12,.84,e*.44),f.at(.62,.84,e*.44),f.at(.62,1.16,e*.52),f.at(-1.12,1.20,e*.52)]
 for(const e of [-1,1]){const [p,q,r,t]=side(e);b.leaf(P,p,q,r,t);b.bar(I,f.at(-1.13,1.20,e*.52),f.at(.62,1.17,e*.52),.035,.035)}
 f.box(W,-1.12,.62,.80,.85,-.44,.44,'');f.box(P,-1.15,-1.11,.82,1.18,-.47,.47,'');f.box(W,-1.17,-1.12,1.02,1.17,-.42,.42,'');f.box(I,-1.36,-1.16,.52,.55,-.20,.20,'');for(const e of [-1,1])b.pipe(I,[f.at(-1.15,.86,e*.18),f.at(-1.27,.56,e*.18)],.013,3)
 // The dash in front of the feet, of black leather, and the floor that climbs to it.
 b.leaf(P,f.at(.62,.86,-.44),f.at(1.16,1.0,-.42),f.at(1.16,1.0,.42),f.at(.62,.86,.44));b.leaf(L,f.at(1.16,1.0,-.43),f.at(1.34,1.42,-.43),f.at(1.34,1.42,.43),f.at(1.16,1.0,.43));b.pipe(I,[f.at(1.16,1.0,-.43),f.at(1.34,1.43,-.43),f.at(1.34,1.43,.43),f.at(1.16,1.0,.43)],.013,3)
 // One bench high at the front, one lower behind it, and the one at the back that lost its cushion.
 for(const [u,v,riser] of [[.42,1.50,W],[-.62,1.34,W]] as const){f.box(riser,u-.22,u+.20,1.02,v-.09,-.46,.46,'b');washed(b,[1,1,1.04],()=>f.box(L,u-.25,u+.24,v-.09,v,-.50,.50,''))
  const back=u-.27;for(const e of [-.47,-.24,0,.24,.47])b.pipe(I,[f.at(back+.02,v-.06,e),f.at(back-.07,v+.36,e)],.011,3);f.box(L,back-.10,back-.05,v+.20,v+.37,-.50,.50,'');for(const e of [-1,1])b.pipe(I,[f.at(back-.04,v+.24,e*.50),f.at(back+.20,v+.20,e*.50),f.at(back+.30,v-.02,e*.50)],.012,3)}
 // A brass lamp on either side of the box.
 for(const e of [-1,1]){const p=f.at(.72,1.26,e*.56);b.turn(paint('steel',0x8f6f30),p[0],p[2],[[.035,p[1]],[.048,p[1]+.02],[.048,p[1]+.13],[.02,p[1]+.17],[.02,p[1]+.21]],low?4:7)}
 void seed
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
 for(const [u,v,o] of [[-.12,1.20,.30],[-.1,1.26,-.25],[-1.0,1.24,.1],[-.95,1.22,-.34],[.12,1.18,.46]] as const){const p=f.at(u,v,o);dome(l,'ivy',p,[.26,.24,.24],low?5:15,.20,{from:-.5,tints:fresh});dome(l,'geraniums',[p[0],p[1]+.10,p[2]],[.18,.16,.18],low?2:5,.15,{bloom:true,from:.2,tints:red})}
}
export function inTheRing(k:Work,s:Stage){
 const {b,low}=k,l=new Leaves(low,3131,low?.5:.62),r=(i:number,j:number)=>lot([i,j,3103])
 const one=new Face(b,8.5,0,16.5,.42),two=new Face(b,-6,0,39,2.15)
 wagonette(k,one,0xa8662c,0x9c5a24,1);beds(k,l,one,31,gold);wagonette(k,two,0x8a4a22,0x7e1718,2);beds(k,l,two,32,lilac)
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
