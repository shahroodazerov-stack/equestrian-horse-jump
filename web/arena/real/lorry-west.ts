// The wings that travel with the big tour from ring to ring, and those that stand in Wellington all winter.
// Drawn after photographs of New York 2019 and 2022, Miami Beach 2016 and 2024 and the Winter Equestrian
// Festival. lorry.ts puts them among its forms; the lots that use them are in lots.ts.
import {M,painted,type Craft,type P2} from '../fences-craft'
import {arc,cos,feet,max,PI,round,sin,type Job} from '../fences-parts'
import {nameOf,type Lot,type WestForm} from './lots'

type Pic=(name:string,part?:readonly [number,number,number,number])=>readonly [number,number,number,number]
type Wing=(j:Job,l:Lot,seed:number,pic:Pic)=>void
type Four=[number,number,number,number]
const coat=(c:number,wear=.10)=>painted(c,{wear}),dark=()=>coat(0x1d2226,.4)
const tone=(c:number,f:number)=>[16,8,0].reduce((a,q)=>a|Math.min(255,Math.round((c>>q&255)*f))<<q,0),min_=Math.min
const ring=(x:number,y:number,r:number,n:number):P2[]=>arc(x,y,r,r,0,2*PI,n).slice(0,-1)
// The square with the figure, and the long one with the name, on the face and on the back.
// The left wing is the right one in a mirror: what is written on it has to be turned back.
const turned=(k:Craft)=>k.m.determinant()<0
const both=(k:Craft,art:Four,x:number,y:number,z:number,w:number,h:number,up=false)=>{const m=M('paint',0xffffff,{art,rough:.4,wear:.05});for(const s of [1,-1])k.in(x,y,s*z,()=>k.face(m,0,0,0,w,h,up?{rz:PI/2}:{}),{ry:s<0?PI:0,flip:turned(k)})}
const mark=(k:Craft,pic:Pic,l:Lot,x:number,y:number,z:number,s:number)=>both(k,pic('mark '+nameOf(l)) as Four,x,y,z,s,s),name=(k:Craft,pic:Pic,l:Lot,x:number,y:number,z:number,w:number,up=false)=>both(k,pic('line '+nameOf(l)) as Four,x,y,z,w,w/4,up)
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
  if(!k.low){const m=M('paint',0xffffff,{art:pic('line '+nameOf(l)) as Four,rough:.4,wear:.05});k.in(x+w/2+.0012,h*.55,0,()=>k.face(m,0,0,0,h*.80,.22,{rz:PI/2}),{ry:PI/2,flip:turned(k)})}
  if(seed%3===0){k.box(b,x+.36,.52,-.05,.24,1.04,.24,{b:.006});k.box(coat(l.edge),x+.36,.03,-.05,.28,.06,.30,{b:.004})}
 },
 // Horseshoes of cast aluminium, taller than the poles, let into white boards: the one fence that everybody knows from Wellington. The heels
 // point up, the shoe leans away from the poles, and through the holes for the nails one sees the other side.
 shoe({k,H},l,seed){
  const c=.76,y0=.98,R=.465,top=min_(H+.04,1.70),b=coat(l.body,.22),m=M('zinc',l.edge,{rough:.34,metal:.62,wear:.5}),d=M('zinc',0x5b5a55,{rough:.6,metal:.4,wear:.4}),n=k.low?10:26,lean=(q:P2):P2=>[q[0]+.075*(q[1]-y0),q[1]]
  // Round below, then up both sides, drawn in a little towards the heels. t from -1, the heel beside the poles, to 1.
  const line=(t:number,r:number):P2=>{const s=Math.sign(t)||1,a=Math.abs(t),e=.56;if(a<e){const w=a/e*PI/2;return lean([c+s*r*sin(w),y0-r*cos(w)])}const u=(a-e)/(1-e);return lean([c+s*(r-.055*u*u),y0+(top-y0)*u])}
  const U=(r:number,from=-1,to=1):P2[]=>Array.from({length:n+1},(_,i)=>line(from+(to-from)*i/n,r)),thick=.115
  k.cut(m,[...U(R),...U(R-.215).reverse()],0,thick,{b:k.low?0:.016});if(!k.low)for(const s of [1,-1])k.bar(d,U(R-.105,-.88,.88),s*(thick/2-.002),.085,.012)
  for(const s of [-1,1]){const q=line(s,R-.10);k.box(m,q[0],q[1]-.035,0,.25,.125,thick+.05,{b:k.low?0:.018,rz:-.07-.05*s})}
  if(!k.low)for(const s of [-1,1])for(let i=0;i<6;i++){const t=s*(.20+.115*i),p=line(t,R-.105),q=line(t+.01,R-.105);k.box(dark(),p[0],p[1],0,.030,.062,thick+.012,{b:0,rz:Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2})}
  // The board: high at the poles, cut out along the shoe, an arch between its feet.
  const x0=.27,x1=1.19,h=min_(H-.03,1.62),arch=arc(c,.05,.27,.27,PI,0,k.low?6:14),cut_=U(R-.10,.44,-.86).filter(q=>q[1]<h-.06)
  k.cut(b,[[x0,.05],...arch,[x1,.05],[x1,.70],...cut_.filter(q=>q[0]<x1-.02),[x0+.075,h],[x0,h]],0,.055,{b:.004});feet(k,b,[x0+.09,x1-.09],.64,.09,.10);void seed
 },
 // Scales in white, one over the other, falling away from the poles like a fan.
 shells({k,H},l,seed){
  const b=coat(l.body,.18),r=.195,n=k.low?5:9,h=H-.03,rows=[4,3,3,2,2,1,1],t=(h-.10-r)/6
  k.box(b,.30,h/2,0,.07,h,.09,{b:.004});rows.forEach((c,j)=>{for(let i=0;i<c;i++){const x=.46+.285*i+(j%2?.1425:0)-(j>4?.10:0),y=.10+t*j;for(const [q,w] of [[r,.05],[r*.66,.036],[r*.34,.030]] as const)k.bar(b,arc(x,y,q-w/2,q-w/2,-.05,PI+.05,n),j%2?.012:-.012,w,.042)}})
  k.box(b,.84,.075,0,1.12,.06,.06,{b:.004});feet(k,b,[.32,1.28],.62,.08,.07);void seed;void l
 },
 // A disc over a board with the name, on a trestle of white laths.
 medal({k,H},l,seed,pic){
  const h=H-.01,x0=.29,x1=.97,c=(x0+x1)/2,b=coat(l.body),e=coat(l.edge),r=.345,y=h-r,n=k.low?16:32
  k.cut(e,ring(c,y,r,n),0,.075,{b:.005});k.cut(b,ring(c,y,r-.032,n),0,.082,{b:0});for(let i=0,m=k.low?0:14;i<m;i++){const a=-.45+(PI+.9)*i/(m-1),p=(q:number,o:number):P2=>[c+q*cos(a+o),y-.10+q*sin(a+o)*.92];k.cut(e,[p(.09,-.06),p(.33,-.022),p(.33,.022),p(.09,.06)],0,.086,{b:0})}
  k.box(e,c,y-r-.045,0,x1-x0+.06,.27,.09,{b:.005});k.in(0,0,0,()=>{const m=M('paint',0xffffff,{art:pic('line '+nameOf(l)) as Four,rough:.4,wear:.05});for(const s of [1,-1])k.in(c,y-r-.045,s*.0462,()=>k.face(m,0,0,0,.66,.165),{ry:s<0?PI:0,flip:turned(k)})})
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
 },
 // A white board, drawn in at its waist, with a dark disc and its hands in the middle; the name stands over it and under it.
 dial({k,H},l,seed,pic){
  const h=H-.02,x0=.28,x1=1.12,c=(x0+x1)/2,b=coat(l.body),e=coat(l.edge),n=k.low?14:32,r=.285,y=h*.52,m=k.low?3:8,side=(s:number):P2[]=>Array.from({length:m+1},(_,i)=>{const t=i/m;return [c+s*((x1-x0)/2-.10*sin(t*PI)),s>0?.36+(h-.62)*t:.36+(h-.62)*(1-t)]})
  k.cut(e,[[x0,.05],[x1,.05],...side(1),[x1,h],[x0,h],...side(-1)],0,.10,{b:.005});for(const v of [h-.155,.215]){k.box(b,c,v,0,x1-x0-.05,.235,.112,{b:.003});name(k,pic,l,c,v,.0572,.70)}
  k.cut(b,ring(c,y,r,n),0,.124,{b:.004});k.bar(e,ring(c,y,r-.030,n),0,.012,.128,true);for(const s of [1,-1])k.in(c,y,s*.0635,()=>{if(!k.low)for(let i=0;i<12;i++)k.box(e,.215*sin(i*PI/6),.215*cos(i*PI/6),0,i%3?.012:.024,i%3?.012:.024,.004,{b:0});k.bar(e,[[0,-.03],[-.115,.075]],0,.020,.006);k.bar(e,[[0,-.03],[.075,.165]],0,.014,.008)},{ry:s<0?PI:0});feet(k,e,[x0+.10,x1-.10],.62,.08,.06);void seed
 },
 // A fan of broad leaves, carved and painted: every leaf leaves the foot upright, turns over at the tip and is edged in gold on
 // the side of the light, the way it stands in Miami Beach.
 agave({k,H},l,seed){
  const n=k.low?5:12,b=coat(l.body,.24),d=coat(tone(l.body,.74),.24),e=coat(l.edge,.3),h=H+.02
  // Outline of one leaf: x, y of the foot, where it points to, how far it bows out, half its width. The tip is round and hangs a little.
  const leaf=(x:number,y:number,X:number,Y:number,bow:number,w:number,in_:number):P2[]=>{
   const L:P2[]=[],R:P2[]=[],l_=Math.hypot(X-x,Y-y),nx=(Y-y)/l_,ny=-(X-x)/l_;for(let i=0;i<=n;i++){const t=i/n,q=bow*sin(PI*t**1.5)*l_,s=max(.004,w*(.42+.58*sin(PI*min_(1,.10+t*.80)))*(t>.80?Math.sqrt(max(0,1-((t-.80)/.20)**2)):1)-in_),c:P2=[x+(X-x)*t-nx*q+(t**3)*nx*bow*l_*.9,y+(Y-y)*t-ny*q+(t**3)*ny*bow*l_*.9];L.push([c[0]-nx*s,c[1]-ny*s]);R.push([c[0]+nx*s,c[1]+ny*s])}return [...R,...L.reverse()]}
  const all:readonly (readonly [number,number,number,number,number,number])[]=[[.36,.10,.36,h,.03,.095],[.44,.10,.60,h*.955,.10,.115],[.52,.10,.80,h*.83,.15,.12],[.60,.10,.97,h*.66,.19,.12],[.66,.10,1.10,h*.47,.22,.11],[.70,.09,1.18,h*.29,.24,.09]]
  for(const [i,[x,y,X,Y,bow,w]] of all.entries()){const z=.034-.013*i;k.cut(i%2?d:b,leaf(x,y,X,Y,bow,w,0),z,.040,{b:k.low?0:.006});k.cut(e,leaf(x+.012,y+.02,X+.006,Y-.006,bow,w,.012).map(([a,c],j,o):P2=>j<o.length/2?[a,c]:[(a+(o[o.length-1-j]?.[0]??a)*2.2)/3.2,(c+(o[o.length-1-j]?.[1]??c)*2.2)/3.2]),z,.045,{b:0});if(!k.low)k.cut(i%2?b:d,leaf(x+.004,y+.02,X-.02,Y-.05,bow,w*.60,0),z,.049,{b:0})}
  k.box(b,.72,.055,0,1.0,.09,.12,{b:.004});feet(k,b,[.36,1.12],.66,.07,.07);void seed
 },
 // Three waves behind each other, the highest at the poles, each with the white curl of its crest.
 surf({k,H},l,seed){
  const h=min_(H-.04,1.32),b=coat(l.body,.15),d=coat(tone(l.body,.78),.15),e=coat(l.edge,.2),n=k.low?5:12
  for(const [i,[x,w,y]] of ([[.27,.50,h],[.55,.48,h*.76],[.84,.46,h*.54]] as const).entries()){
   const r=w*.36,cx=x+w*.62,cy=y-r,crest:P2[]=[[x,.05],[x+w*1.12,.05],[x+w*1.02,y*.34],[x+w*.70,y-r*2.05],...arc(cx,cy,r*.55,r*.55,-PI*.62,PI*.55,n),...arc(cx-.02,cy,r*1.08,r,PI*.30,PI*.95,n),[x+w*.10,y*.52]];k.cut(i%2?d:b,crest,.02-.026*i,.040,{b:.003})
   k.bar(e,[...arc(cx-.02,cy,r*1.03,r*.95,PI*.88,PI*.14,n),...arc(cx+.012,cy,r*.80,r*.78,PI*.10,-PI*.42,n)],.02-.026*i,.034,.048);if(!k.low)for(const q of [.42,.62])k.bar(e,[[x+w*.16,y*q*.62],[x+w*.40,y*q*.86],[x+w*.62,y*q*.80]],.02-.026*i,.018,.045)
  }
  k.box(e,.76,.05,0,1.08,.07,.12,{b:.004});feet(k,e,[.34,1.20],.62,.07,.07);void seed
 },
 // A dark box with the mark and the name, and over it, bellied outwards, a quarter of a white disc.
 fin({k,H},l,seed,pic){
  const h=H-.02,x0=.27,x1=.83,c=(x0+x1)/2,y=h-.56,b=coat(l.body,.16),e=coat(l.edge,.1),n=k.low?6:16
  k.box(b,c,y/2+.02,0,x1-x0,y-.02,.16,{b:.006});k.cut(e,[[x0+.01,y+.015],...arc(x0+.01,y+.015,x1-x0-.01,.545,0,PI/2,n)],0,.10,{b:.006});k.cut(b,[[x0+.03,y+.06],...arc(x0+.03,y+.06,.17,.17,0,PI/2,n>>1)],0,.108,{b:0})
  mark(k,pic,l,c,y*.62,.0812,.44);feet(k,b,[x0+.08,x1-.08],.64,.10,.06);void seed
 },
 // A knight as on a chess board, looking away from the poles, with the mane, the bridle and the eye laid on.
 knight({k,H},l,seed,pic){
  const h=H-.01,b=coat(l.body,.1),e=coat(l.edge,.1),P=(q:readonly (readonly [number,number])[]):P2[]=>q.map(([x,y])=>[x,y+(y>.6?h-1.6:0)])
  k.cut(b,P([[.27,.05],[1.02,.05],[1.02,.20],[.90,.36],[.76,.62],[.665,.84],[.655,.96],[.72,.93],[.80,.86],[.86,.80],[.925,.79],[.965,.83],[.98,.90],[.945,.99],[.86,1.12],[.79,1.25],[.72,1.37],[.62,1.47],[.575,1.50],[.565,1.60],[.51,1.575],[.475,1.49],[.40,1.45],[.33,1.36],[.285,1.20],[.27,1.00]]),0,.075,{b:.007})
  for(let i=0,m=k.low?4:8;i<m;i++){const t=i/(m-1),y=1.40-.78*t;k.bar(e,P([[.30+.06*(1-t),y],[.40+.05*(1-t),y-.07],[.385+.05*(1-t),y-.15]]),0,.026,.083)}
  for(const q of [[[.60,1.45],[.60,1.20],[.64,1.02]],[[.62,1.13],[.76,1.06],[.87,1.09]],[[.58,1.36],[.72,1.35]]] as const)k.bar(e,P(q),0,.022,.083);k.cut(e,ring(.695,1.265+h-1.6,.021,k.low?5:10),0,.085,{b:0});k.box(e,.645,.155,0,.70,.17,.085,{b:.003});name(k,pic,l,.645,.155,.0436,.62);feet(k,b,[.34,.95],.66,.08,.08);void seed
 },
 // One board with squares cut through it, a smaller square held in each by four pegs.
 lattice({k,H},l,seed){
  const h=H-.03,x0=.27,x1=1.05,b=coat(l.body,.16),cols=k.low?2:4,rows=k.low?4:7,w=(x1-x0-.06)/cols,t=(h-.16)/rows
  for(const x of [x0+.02,x1-.02])k.box(b,x,h/2,0,.05,h,.08,{b:.004});for(const y of [.08,h-.025])k.box(b,(x0+x1)/2,y,0,x1-x0,.05,.07,{b:.004})
  for(let i=1;i<cols;i++)k.box(b,x0+.03+w*i,h/2,0,.024,h-.12,.04,{b:0});for(let j=1;j<rows;j++)k.box(b,(x0+x1)/2,.09+t*j,0,x1-x0-.06,.024,.04,{b:0})
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=x0+.03+w*(i+.5),y=.09+t*(j+.5),q=.27*Math.min(w,t),o=(i+j)%2?.6:1;k.bar(b,[[x-q*o,y-q*o],[x+q*o,y-q*o],[x+q*o,y+q*o],[x-q*o,y+q*o]],0,.022,.036,true);for(const [u,v] of k.low?[]:[[1,0],[-1,0],[0,1],[0,-1]])k.bar(b,[[x+u*q*o,y+v*q*o],[x+u*w*.5,y+v*t*.5]],0,.018,.032)}
  feet(k,b,[x0+.05,x1-.05],.66,.08,.08);void seed;void l
 },
 // The letters of the town, as high as the fence, sawn out of thick board with a dark edge and rows of rubber studs on the face.
 letter({k,H},l,seed){
  const h=H-.02,x0=.33,x1=1.03,y0=.13,s=.20,b=coat(l.body,.2),d=coat(0x191b1e,.25),e=coat(l.edge,.14),left=turned(k),w=x1-x0,q=(p:P2[]):P2[]=>left?p.map(([x,y]):P2=>[x0+x1-x,y]).reverse():p
  const N=(i:number):P2[]=>[[x0+i,y0+i],[x0+s-i,y0+i],[x0+s-i,y0+.62*(h-y0)-i*1.6],[x1-s+i*.4,y0+i],[x1-i,y0+i],[x1-i,h-i],[x1-s+i,h-i],[x1-s+i,h-.62*(h-y0)+i*1.6],[x0+s-i*.4,h-i],[x0+i,h-i]]
  const c=(x0+x1)/2,m=y0+(h-y0)*.46,Y=(i:number):P2[]=>[[c-s/2+i,y0+i],[c+s/2-i,y0+i],[c+s/2-i,m-.03],[x1-i*.6,h-i],[x1-s*1.12+i*1.1,h-i],[c,m+.21+i],[x0+s*1.12-i*1.1,h-i],[x0+i*.6,h-i],[c-s/2+i,m-.03]]
  const form=(i:number)=>left?q(N(i)):Y(i);k.cut(d,form(0),0,.17,{b:.006});k.cut(b,form(.030),0,.182,{b:0})
  // Studs in rows, only where the board is.
  if(!k.low){const p=form(.055),inside=(X:number,Z:number)=>{let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,c_]=p[i],[u,v]=p[j];if(c_>Z!==v>Z&&X<(u-a)*(Z-c_)/(v-c_)+a)on=!on}return on};for(let y=y0+.07;y<h-.05;y+=.075)for(let x=x0+.05;x<x1;x+=.075)if(inside(x,y))k.box(d,x,y,0,.032,.032,.190,{b:0})}
  k.box(e,.285,h/2,0,.055,h,.10,{b:.004});k.box(e,x1+.055,h*.30,0,.045,h*.60,.09,{b:.004});k.box(e,(x0+x1)/2+.01,.085,0,w+.16,.09,.13,{b:.005});feet(k,e,[.30,x1+.02],.70,.08,.08);void seed
 },
 // Four floors of brick with stone sills, a black cornice on brackets, the stoop with its red door, and ivy up one side.
 house({k,H},l,seed){
  const h=H-.02,x0=.27,x1=.98,c=(x0+x1)/2,B=M('brick',l.body,{wear:.35,size:.42}),K=coat(l.edge,.2),S=coat(0xcdbfa8,.4),G=coat(0x27384a,.1),t=h-.17,rows=3,up=(t-.36)/rows
  k.box(B,c,t/2+.02,0,x1-x0,t-.04,.17,{b:.004});k.box(K,c,t+.045,0,x1-x0+.08,.09,.25,{b:.004});k.box(K,c,t+.115,0,x1-x0+.12,.045,.29,{b:.005});for(let i=0,n=k.low?4:7;i<n;i++)k.box(K,x0+.05+(x1-x0-.10)*i/(n-1),t-.03,0,.035,.075,.225,{b:.003})
  for(let j=0;j<rows;j++)for(const x of [x0+.15,c,x1-.15]){const y=.42+up*(j+.42),w=.125,v=up*.60;for(const z of [.0855,-.0855]){k.box(G,x,y,z,w,v,.010,{b:0});k.box(coat(0xe9e6dd,.1),x,y,z*1.05,.010,v,.010,{b:0});k.box(coat(0xe9e6dd,.1),x,y+.01,z*1.05,w,.010,.010,{b:0});k.box(S,x,y-v/2-.016,z*1.08,w+.045,.026,.030,{b:.002});k.box(S,x,y+v/2+.018,z*1.05,w+.045,.034,.018,{b:.002})}}
  for(const z of [.0855,-.0855]){k.box(S,c,.385,z,x1-x0,.022,.022,{b:.002});k.box(coat(0xa02a24,.2),x0+.17,.20,z,.13,.28,.012,{b:0});k.box(S,x0+.17,.355,z*1.05,.19,.034,.03,{b:.002});for(const x of [c+.05,x1-.12])k.box(G,x,.22,z,.13,.17,.010,{b:0});for(let i=0;i<3;i++)k.box(S,x0+.17,.02+.028*i,z*(1.75-.28*i),.21,.03,.06,{b:.002})}
  // The ivy is cut leaf by leaf out of thin board, dark under light, and climbs the right side: two shoots that fork, with bare
  // brick between them.
  const r=(i:number)=>{const v=Math.sin(i*127.1+seed*3.7+9)*43758.5453;return v-Math.floor(v)},leaf=(x:number,y:number,q:number,a:number):P2[]=>([[0,-.9],[.55,-.62],[.95,-.05],[.42,.12],[.30,.62],[0,1.05],[-.30,.62],[-.42,.12],[-.95,-.05],[-.55,-.62]] as const).map(([u,v])=>[x+q*(u*cos(a)-v*sin(a)),y+q*(u*sin(a)+v*cos(a))] as P2)
  const shoots=[[x1-.10,.08,1.62,.92,0],[x1-.19,.08,1.80,.55,1],[x1-.12,.46,2.25,.42,2],[x1-.05,.62,1.40,.30,3]] as const
  for(const z of [1,-1])for(const [X,Y,A,L,q] of shoots){let x=X,y=Y,a=A;const n=k.low?6:round(L*44);for(let i=0;i<n;i++){const s=L/n;a+=.55*(r(i+q*61)-.5)+(A-a)*.12;x+=s*cos(a)*.8;y+=s*sin(a);if(y>t-.06||x>x1-.01||x<x0+.03)break;const w=(.032-.012*i/n)*(k.low?2:1);for(let e=-1;e<=1;e+=2){const j=i*2+(e>0?1:0)+q*90;if(r(j)<.16)continue;k.cut(coat([0x274d22,0x38682d,0x4f7f38,0x6b9647][Math.floor(r(j+7)*4)],.1),leaf(x+e*w*.8+.02*(r(j+3)-.5),y+.03*(r(j+5)-.5),w*(.75+.5*r(j+9)),a-PI/2-e*.9+(r(j+11)-.5)),z*(.093+.012*r(j+13)),.004,{b:0})}}}
  feet(k,K,[x0+.08,x1-.08],.66,.09,.07)
 },
 // The front of a yellow cab, three times.
 cab({k,H},l,seed){
  const h=H-.03,x0=.29,w=.80,c=x0+w/2,b=coat(l.body,.18),d=coat(l.edge,.1),e=coat(0xc9ced1,.1),g=coat(0x8fa3ad,.05),each=(h-.10)/3,n=k.low?8:16
  k.box(b,x0+.02,h/2,-.03,.05,h,.07,{b:.004});k.box(b,x0+w-.12,h*.40,-.03,.05,h*.8,.07,{b:.004})
  for(let i=0;i<3;i++){const y=.09+each*i,f=each/.50,X=c-.035*i,P=(p:readonly (readonly [number,number])[]):P2[]=>p.map(([u,v])=>[X+u*f,y+v*f])
   k.cut(b,P([[-.36,.06],[.36,.06],[.385,.14],[.37,.235],[.29,.27],[.215,.405],[.15,.43],[-.15,.43],[-.215,.405],[-.29,.27],[-.37,.235],[-.385,.14]]),0,.15,{b:.008})
   for(const s of [1,-1])k.in(0,0,s*.0765,()=>{k.cut(g,P([[-.235,.275],[.235,.275],[.180,.390],[.14,.405],[-.14,.405],[-.180,.390]]),0,.006,{b:0});k.cut(d,P([[-.20,.115],[.20,.115],[.215,.205],[-.215,.205]]),0,.008,{b:0});if(!k.low)for(let q=0;q<4;q++)k.box(e,X,y+(.130+.021*q)*f,.003,.39*f,.007*f,.008,{b:0});for(const q of [-1,1]){k.cut(e,ring(X+q*.285*f,y+.165*f,.054*f,n),0,.016,{b:0});k.cut(coat(0xf3f1e6,.02),ring(X+q*.285*f,y+.165*f,.040*f,n),0,.024,{b:0})}k.box(e,X,y+.075*f,.008,.76*f,.040*f,.030,{b:.004});k.box(coat(0xf4f3ee,.05),X,y+.078*f,.026,.15*f,.05*f,.004,{b:0})})
   for(const q of [-1,1])k.box(d,X+q*.275*f,y+.035*f,0,.11*f,.085*f,.12,{b:.006});k.box(coat(0xf6efcf,.05),X,y+.452*f,0,.20*f,.05*f,.08,{b:.005})}
  k.box(d,c,.03,0,w,.05,.16,{b:.004});feet(k,d,[x0+.08,x0+w-.12],.68,.08,.06);void seed
 }
}
void max;void round
