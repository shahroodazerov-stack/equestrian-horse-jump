// The wings that travel with the big tour from ring to ring, and those that stand in Wellington all winter.
// Drawn after photographs of New York 2019 and 2022, Miami Beach 2016 and 2024 and the Winter Equestrian
// Festival. lorry.ts puts them among its forms; the lots that use them are in lots.ts.
import {M,painted,type Craft,type P2} from '../fences-craft'
import {arc,cos,feet,max,PI,round,sin,type Job} from '../fences-parts'
import type {Lot,WestForm} from './lots'

type Pic=(name:string,part?:readonly [number,number,number,number])=>readonly [number,number,number,number]
type Wing=(j:Job,l:Lot,seed:number,pic:Pic)=>void
type Four=[number,number,number,number]
const coat=(c:number,wear=.10)=>painted(c,{wear}),dark=()=>coat(0x1d2226,.4)
const ring=(x:number,y:number,r:number,n:number):P2[]=>arc(x,y,r,r,0,2*PI,n).slice(0,-1)
// The square with the figure, and the long one with the name, on the face and on the back.
// The left wing is the right one in a mirror: what is written on it has to be turned back.
const turned=(k:Craft)=>k.m.determinant()<0
const both=(k:Craft,art:Four,x:number,y:number,z:number,w:number,h:number,up=false)=>{const m=M('paint',0xffffff,{art,rough:.4,wear:.05});for(const s of [1,-1])k.in(x,y,s*z,()=>k.face(m,0,0,0,w,h,up?{rz:PI/2}:{}),{ry:s<0?PI:0,flip:turned(k)})}
const mark=(k:Craft,pic:Pic,l:Lot,x:number,y:number,z:number,s:number)=>both(k,pic('mark '+l.name) as Four,x,y,z,s,s),name=(k:Craft,pic:Pic,l:Lot,x:number,y:number,z:number,w:number,up=false)=>both(k,pic('line '+l.name) as Four,x,y,z,w,w/4,up)
export const west:Record<WestForm,Wing>={
 // A narrow white board with a slanted field of the firm's colour, its cap, and outside it a disc as high as the wing is wide.
 disc({k,H},l,seed,pic){
  const h=H-.02,b=coat(l.body),e=coat(l.edge),n=k.low?16:36,x=.80,y=.68,r=.43
  k.box(e,.44,(h-.10)/2+.05,-.01,.34,h-.10,.05,{b:.003});for(const s of [1,-1])k.cut(b,s>0?[[.275,.35],[.605,.62],[.605,1.02],[.275,1.22]]:[[.275,.20],[.605,.52],[.605,.86],[.275,1.04]],-.01+s*.0275,.004,{b:0})
  k.box(b,.445,h-.075,0,.42,.13,.16,{b:.005});k.box(e,.445,h-.075,.0815,.30,.018,.003,{b:0})
  k.cut(b,ring(x,y,r,n),.02,.085,{b:.005});k.bar(e,ring(x,y,r-.012,n),.02,.018,.092,true);k.in(0,0,.02,()=>mark(k,pic,l,x,y,.0435,.54))
  k.box(b,.72,.075,0,.92,.13,.20,{b:.006});feet(k,dark(),[.42,1.06],.66,.07,.05);void seed
 },
 // Two posts under a box with the name on it, and a shield between them.
 head({k,H},l,seed,pic){
  const h=H-.02,b=coat(l.body),e=coat(l.edge),x0=.275,x1=.935,c=(x0+x1)/2,s=(d:number):P2[]=>[[x0+.10+d,h-.44-d],[c,h-.38-d*1.3],[x1-.10-d,h-.44-d],[x1-.10-d,.52+d*.4],[c,.26+d*1.5],[x0+.10+d,.52+d*.4]]
  for(const x of [x0+.045,x1-.045])k.box(b,x,(h-.2)/2,0,.09,h-.2,.10,{b:.005});k.box(b,c,(h-.30)/2+.08,-.012,x1-x0-.18,h-.46,.022,{b:0})
  k.cut(e,s(0),0,.034,{b:.002});k.cut(b,s(.035),0,.040,{b:0});k.cut(e,[[c-.20,.62],[c-.02,.98],[c+.16,1.10],[c+.08,.86],[c+.19,.70],[c+.02,.58],[c-.02,.40]],0,.046,{b:0});k.cut(b,[[c-.10,.60],[c+.01,.84],[c+.07,.90],[c+.01,.70],[c+.03,.62],[c-.02,.54]],0,.050,{b:0})
  k.box(b,c,h-.16,0,x1-x0+.05,.30,.17,{b:.006});name(k,pic,l,c,h-.16,.0862,.62);feet(k,b,[x0+.05,x1-.05],.64,.09,.07);void seed
 },
 // Sawn out of one board: high at the poles, running out low, with the pattern cut through it.
 fret({k,H},l,seed){
  const h=H-.03,n=k.low?6:12,b=coat(l.body,.2),x0=.265,line:P2[]=[[x0,.03],[1.20,.03],[1.20,.24],...Array.from({length:n+1},(_,i):P2=>{const t=i/n;return [1.20-.52*t**.62-.045*sin(t*3*PI)*(1-t),.24+(h-.60)*t**1.45+.05*sin(t*3*PI)]}),[.63,h-.30],[.55,h-.24],[.52,h],[x0,h]]
  const slot=(x:number,y:number,r:number,a:number,s:number,w:number):P2[]=>[...arc(x,y,r,r,a,a+s,k.low?4:8),...arc(x,y,r-w,r-w,a+s,a,k.low?4:8)]
  const holes=[ring(.40,h-.13,.045,k.low?6:12),slot(.44,h-.47,.13,-.4,2.6,.05),slot(.44,h-.47,.13,2.9,2.3,.05),slot(.52,.92,.17,.3,2.5,.055),slot(.50,.86,.12,3.3,2.3,.05),slot(.72,.52,.20,.2,2.3,.06),slot(.68,.46,.14,3.2,2.5,.055),slot(1.00,.24,.13,.1,2.6,.05),ring(.42,.55,.05,k.low?6:12),ring(.42,.22,.06,k.low?6:12),ring(.76,.17,.05,k.low?6:12)]
  k.cut(b,line,0,.045,{b:.004,holes});k.box(b,x0+.03,h/2,0,.06,h,.09,{b:.004});feet(k,b,[x0+.06,1.10],.62,.07,.07);void seed;void l
 },
 // A garden gate: a frame with a rounded head and laths across it.
 gate({k,H},l,seed){
  const h=H-.03,x0=.29,x1=.99,c=(x0+x1)/2,b=coat(l.body,.3),n=k.low?5:10,top=(x:number)=>h-.16*((x-c)/(x1-c))**2
  for(const x of [x0,x1])k.box(b,x,(top(x)+.02)/2,0,.075,top(x)-.02,.085,{b:.005});k.bar(b,Array.from({length:n+1},(_,i):P2=>{const x=x0+(x1-x0)*i/n;return [x,top(x)]}),0,.095,.085)
  for(const y of [.12,.78,h-.30])k.box(b,c,y,0,x1-x0,.055,.05,{b:.003})
  const lath=(p:P2[])=>k.bar(b,p,0,.042,.034),w=x1-x0
  lath([[x0+.04,.14],[c,.46],[x1-.04,.14]]);lath([[x0+.04,.76],[c,.46],[x1-.04,.76]]);lath([[c-.15,.78],[c-.15,h-.30]]);lath([[c+.15,.78],[c+.15,h-.30]])
  lath([[x0+.04,.82],[c,1.12],[x1-.04,.82]]);lath([[x0+.04,h-.32],[c,1.12],[x1-.04,h-.32]]);for(let i=1;i<5;i++)lath([[x0+w*i/5,h-.28],[x0+w*i/5,top(x0+w*i/5)-.03]])
  feet(k,b,[x0,x1],.66,.08,.08);void seed;void l
 },
 // One deep box from the ground to over the cups, the name written up on it.
 plank({k,H},l,seed,pic){
  const h=H-.01,b=coat(l.body,.18),x=.50,w=.44
  k.box(b,x,h/2+.03,0,w,h-.06,.30,{b:.006});k.box(coat(l.edge),x,.03,0,w+.06,.06,.36,{b:.004});name(k,pic,l,x-.01,h*.55,.1512,h*.86,true)
  if(!k.low){const m=M('paint',0xffffff,{art:pic('line '+l.name) as Four,rough:.4,wear:.05});k.in(x+w/2+.0012,h*.55,0,()=>k.face(m,0,0,0,h*.80,.22,{rz:PI/2}),{ry:PI/2,flip:turned(k)})}
  if(seed%3===0){k.box(b,x+.36,.52,-.05,.24,1.04,.24,{b:.006});k.box(coat(l.edge),x+.36,.03,-.05,.28,.06,.30,{b:.004})}
 },
 // Scales in white, one over the other, falling away from the poles like a fan.
 shells({k,H},l,seed){
  const b=coat(l.body,.18),r=.205,n=k.low?5:9,h=H-.03,rows=[4,3,3,2,2,1,1],t=(h-.10-r)/6
  k.box(b,.30,h/2,0,.07,h,.09,{b:.004});rows.forEach((c,j)=>{for(let i=0;i<c;i++){const x=.47+.31*i+(j%2?.155:0)-(j>4?.10:0),y=.10+t*j;for(const [q,w] of [[r,.05],[r*.66,.036],[r*.34,.030]] as const)k.bar(b,arc(x,y,q-w/2,q-w/2,-.05,PI+.05,n),j%2?.012:-.012,w,.042)}})
  k.box(b,.84,.075,0,1.12,.06,.06,{b:.004});feet(k,b,[.32,1.28],.62,.08,.07);void seed;void l
 },
 // A disc over a board with the name, on a trestle of white laths.
 medal({k,H},l,seed,pic){
  const h=H-.01,x0=.29,x1=.97,c=(x0+x1)/2,b=coat(l.body),e=coat(l.edge),r=.345,y=h-r,n=k.low?16:32
  k.cut(e,ring(c,y,r,n),0,.075,{b:.005});k.cut(b,ring(c,y,r-.032,n),0,.082,{b:0});for(let i=0,m=k.low?0:14;i<m;i++){const a=-.45+(PI+.9)*i/(m-1),p=(q:number,o:number):P2=>[c+q*cos(a+o),y-.10+q*sin(a+o)*.92];k.cut(e,[p(.09,-.06),p(.33,-.022),p(.33,.022),p(.09,.06)],0,.086,{b:0})}
  k.box(e,c,y-r-.045,0,x1-x0+.06,.27,.09,{b:.005});k.in(0,0,0,()=>{const m=M('paint',0xffffff,{art:pic('line '+l.name) as Four,rough:.4,wear:.05});for(const s of [1,-1])k.in(c,y-r-.045,s*.0462,()=>k.face(m,0,0,0,.66,.165),{ry:s<0?PI:0,flip:turned(k)})})
  const t=y-r-.19;for(const x of [x0+.03,x1-.03])k.box(e,x,t/2+.03,0,.07,t-.02,.07,{b:.004});for(const [p,q] of [[[x0+.05,.12],[x1-.05,t-.02]],[[x1-.05,.12],[x0+.05,t-.02]]] as [P2,P2][])k.bar(e,[p,q],0,.055,.045);k.box(e,c,.12,0,x1-x0,.05,.05,{b:.003});k.box(e,c,t*.55,0,.05,t*.9,.04,{b:.003})
  feet(k,e,[x0+.03,x1-.03],.68,.09,.08);void seed
 },
 // A sail of coloured board in a white frame, open in the middle.
 sweep({k,H},l,seed){
  const h=H-.03,n=k.low?6:14,line=(a:number,b:number,c:number,d:number,p:number):P2[]=>[[a,d],[a,h-c],[b,h-c],...Array.from({length:n},(_,i):P2=>{const t=(i+1)/n;return [b+(1.16-c*2.1-b)*t**p,h-c-(h-c-d-.12)*(1-(1-t)**1.7)]}),[1.16-c*2.1,d]]
  k.box(coat(l.edge),.30,h/2,0,.07,h,.09,{b:.004});k.cut(coat(l.edge),line(.33,.47,.02,.12,1.5),0,.05,{b:.004,holes:[line(.445,.475,.24,.30,1.6)]});k.cut(coat(l.body),line(.35,.455,.045,.145,1.5),0,.062,{b:.002,holes:[line(.425,.49,.215,.275,1.6)]})
  k.box(coat(l.edge),.76,.10,0,.90,.05,.09,{b:.004});feet(k,coat(l.edge),[.32,1.10],.70,.10,.09);void seed
 },
 // One broad board with a round head.
 slab({k,H},l,seed,pic){
  const h=H-.03,x0=.28,x1=.90+.03*(seed%2),r=(x1-x0)/2,c=(x0+x1)/2,o=(d:number):P2[]=>[[x0+d,.05+d],[x1-d,.05+d],...arc(c,h-r,r-d,r-d,0,PI,k.low?8:20)]
  k.cut(coat(l.body),o(0),0,.12,{b:.006});for(const s of [1,-1])k.bar(coat(l.edge),o(.022),s*.0605,.014,.006,true);mark(k,pic,l,c,h-.58,.0612,.56);feet(k,coat(l.body),[x0+.08,x1-.08],.60,.08,.06)
 }
}
void max;void round
