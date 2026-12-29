// The three houses of Hickstead on the right of the ring, with the terrace before them. Measured on photograph 0026 (camera found from the
// corners of the low house to within three pixels) and on 0007, 0047, 0055 and 0118: the terrace lies in two steps above the grass, the
// first behind an old wall of stock brick one metre and a half high, the second behind a parapet of new orange brick; the balconies of all
// three stand four metres and a half above the lawn.
import type {Corner} from '../../../content/small'
import {along,type Body,type P3} from '../body'
import {courses,Face} from '../joinery'
import {crest,downpipe,lot,stack} from '../lived'
import {fence,P,words} from '../parts'
import {drift} from '../sward'
import {paint} from '../surfaces'
import {chair,parasol,rooms,table} from './bits'
import {nearest,type Line} from './bowl'
import {pavement} from './edge'
import {panes,type Pane} from './panes'
import {peaks} from './pavilion'
import type {Stage} from './stage'
import {stamp,works,type At,type Works} from './works'
import type * as T from 'three'
const {sin,cos,PI,min,max,round,abs,atan2,floor,ceil,hypot}=Math
const taupe=0xd2c7bb,slate=0x59616a,orange=0xa8937c,old=0x686a60
// Concrete tiles with one roll each, laid sixty years ago: every tile is there, a flat pan and a roll that throws its shade on the next,
// none of the colour of its neighbour, pale where lichen sits and dark where water runs. Corners as in courses(): eave left and right as
// one sees them, then ridge right and left.
function rolled(b:Body,m:T.Material,a:P3,c:P3,d:P3,e:P3,{step=.36,wide=.30,roll=.046,seed=0}:{step?:number,wide?:number,roll?:number,seed?:number}={}){
 const sub=(p:P3,q:P3):P3=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p:P3,q:P3)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],W=hypot(...sub(c,a)),U=sub(c,a).map(v=>v/W) as unknown as P3,E=sub(e,a),lean=dot(E,U),V0:P3=[E[0]-U[0]*lean,E[1]-U[1]*lean,E[2]-U[2]*lean],L=hypot(...V0),V=V0.map(v=>v/L) as unknown as P3
 const N:P3=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],far=dot(sub(d,c),U),n=max(1,round(L/step)),P_=(u:number,v:number,h:number):P3=>[a[0]+U[0]*u+V[0]*v+N[0]*h,a[1]+U[1]*u+V[1]*v+N[1]*h,a[2]+U[2]*u+V[2]*v+N[2]*h]
 // The felt under them, for wherever a tile is cut at a hip and one could look through.
 b.hue=[.30,.29,.28];b.quad(m,a,c,d,e,U);b.hue=undefined
 for(let i=0;i<n;i++){const v0=L*i/n,v1=L*(i+1)/n,t=(i+.5)/n,l=lean*t,r=W+far*t
  for(let k=floor(l/wide);k<ceil(r/wide);k++){const x0=max(l,k*wide),x1=min(r,(k+1)*wide),w=x1-x0;if(w<.05)continue
   const p=P_(x0,v0,0),q=lot([k,i,seed],1),moss=drift(p[0]*.7+p[2]*.7+seed,p[1]*1.3+seed*3),slip=lot([k,i,seed],2)<.03?.018:0
   // Soot in the joints near the eave, lichen in clouds, and one tile in fourteen put in new.
   let g=.56+.64*q+.72*(moss-.5);if(lot([k,i,seed],3)<.07)g*=q<.5?1.42:.60;b.hue=[g*(1+.09*(q-.5)+.05*moss),g*(1+.02*moss),g*(1-.13*moss-.09*(q-.5))]
   const lo=(x:number,h:number)=>P_(x,v0-slip,.052+h),hi=(x:number,h:number)=>P_(x,v1,.016+h),xa=x0+w*.50,xm=x0+w*.76
   b.quad(m,lo(x0,0),lo(xa,0),hi(xa,0),hi(x0,0),U);b.quad(m,lo(xa,0),lo(xm,roll),hi(xm,roll),hi(xa,0),U);b.quad(m,lo(xm,roll),lo(x1,.006),hi(x1,.006),hi(xm,roll),U)
   const old_=b.hue;b.hue=[g*.42,g*.41,g*.40];b.quad(m,P_(x0,v0-slip,.012),P_(x1,v0-slip,.012),lo(x1,.004),lo(x0,0),U);b.quad(m,lo(xa,0),lo(x1,.004),lo(xm,roll),lo(xm,roll),U);b.hue=old_}}
 b.hue=undefined
}
// `wrap`: the balcony goes round the right corner and so many metres along the side, and from there a stair leads down to the terrace.
// `ground`: how high the floor lies above the lawn. `first`: the lowest balcony above that floor, `storey`: from one to the next.
type House={x:number,z:number,yaw:number,w:number,d:number,ground:number,first:number,storey:number,floors:number,top:number,rise:number,front:number,roof?:'half',stack?:number,wrap?:number}
type Lay=(a:P3,c:P3,d:P3,e:P3,seen?:boolean)=>void
function house(k:Works,s:Stage,h:House,chairs:At[],sheets:Pane[]){
 const {b,low,r}=k,f=new Face(b,h.x,h.ground,h.z,h.yaw),W=paint('fibre',taupe),I=paint('steel',slate),K=paint('steel',0x23272b),hw=h.w/2,side=1.5,far=h.wrap?hw+side:hw+.2,{top,front:o}=h,white=paint('timber',0xecebe5),tone=h.wrap?0x867b75:0x755f51,tile=paint('precast',tone),plain=paint('tile',0x706860),deck=(j:number)=>h.first+(j-1)*h.storey
 const people=(u0:number,u1:number,v:number,o0:number,o1:number,n:number)=>{for(let i=0;i<n;i++)k.person(...f.at(u0+(u1-u0)*r(),v,o0+(o1-o0)*r()),false,h.yaw+(r()-.5)*.9)},sits=(u:number,v:number,q:number,turn=h.yaw+(r()-.5)*.6)=>{const p=f.at(u,v,q);k.person(...p,true,turn);if(!low)chairs.push([p[0],p[1],p[2],turn])}
 // Under a balcony little of the sky is left, most of it at the outer edge.
 k.shades.push((x,y,z)=>{const q=h.x-x,u=z-h.z,v=y-h.ground;if(q<-.3||q>o||u<-hw-.3||u>far)return undefined;for(let j=1;j<h.floors;j++)if(v<deck(j)-.05)return .24+.44*(q/o)**1.5;return h.floors===2&&v<top?.34+.44*(q/o)**1.5:undefined})
 f.box(W,-hw,hw,-h.ground,top,-h.d,0,'b')
 for(const e of [-1,1]){const g=f.turned(e*hw,0,-h.d/2,e*PI/2);if(h.wrap&&e>0){for(const u of [2.2,6.75])g.window(k,u-h.d/2,h.first+.86,1.2,1.38,{frame:white,bars:[4,4]});g.window(k,5.2-h.d/2,.05,1.3,2.0,{frame:white,bars:[2,4],sill:false});g.box(K,.55-h.d/2,.73-h.d/2,h.first+1.9,h.first+2.2,.02,.16,'');g.box(paint('fibre',0xf0eee8),4.2-h.d/2,4.4-h.d/2,h.first+2.1,h.first+2.35,.02,.22,'')}
  else for(let j=0;j<h.floors;j++)for(const u of [-h.d*.28,h.d*.24])g.window(k,u,(j?deck(j):0)+1.0,1.0,1.3,{frame:white,bars:[2,3]});downpipe(g,h.d/2-.2,-h.ground,top,.02,white)}
 {const g=f.turned(0,0,-h.d,PI);for(let j=0;j<h.floors;j++)for(let i=0,n=round(h.w/3.6);i<n;i++)g.window(k,-hw+(i+.5)*h.w/n,(j?deck(j):0)+1.0,1.1,1.3,{frame:white,bars:[2,2]})}
 // Below, under the balcony. In the low house garden doors, and over each a half round board with the name of the bar; lanterns between
 // them. In the others sliding doors of glass three metres wide in white frames.
 if(h.wrap){const sign=k.print.face('halfround',192,96,(c,w,H_)=>{c.fillStyle='#ece9df';c.fillRect(0,0,w,H_);c.fillStyle='#3a4136';c.textAlign='center';c.textBaseline='middle';c.font=`600 ${H_*.19}px Besley,Georgia,serif`;c.fillText('Marlowe',w/2,H_*.55);c.fillText('& Finch',w/2,H_*.78);c.beginPath();c.arc(w/2,H_*.27,H_*.10,0,7);c.fill()})
  for(const u of [4.85,1.66,-1.53,-4.72]){f.window(k,u,.05,1.35,1.92,{frame:white,bars:[2,4],sill:false});const at=(a:number):P3=>f.at(u+.70*cos(a),2.06+.62*sin(a),.07);for(let q=0,n=low?4:12;q<n;q++){const a=q*PI/n,e=(q+1)*PI/n,U=(t:number)=>sign[0]+(sign[2]-sign[0])*(.5+.5*cos(t)),V=(t:number)=>sign[1]+(sign[3]-sign[1])*sin(t);k.print.poly([at(a),at(e),f.at(u,2.06,.07)],[[U(a),V(a)],[U(e),V(e)],[(sign[0]+sign[2])/2,sign[1]]])}
   if(!low){f.box(K,u-1.69,u-1.49,1.72,1.76,.02,.24,'');f.box(K,u-1.70,u-1.48,2.08,2.14,.03,.25,'');f.box(paint('glass',0x54524a),u-1.66,u-1.52,1.76,2.08,.07,.21,'tb')}}}
 else{const n=round(h.w/3.7);for(let i=0;i<n;i++){const u=-hw+(i+.5)*h.w/n;rooms(k,f,u-1.5,u+1.5,.03,2.2,.03,1.5,0xeeeeea,.10,0x4a5a5f)}}
 for(let j=1;j<h.floors;j++){const v=deck(j),[a,c]=h.wrap?[-5.6,2.7]:[-hw*.66,hw*.66]
  // The rooms stand open to the balcony; behind the folded doors it is dark, with small lamps in the ceiling.
  rooms(k,f,a,c,v+.04,2.36,.03,2.1,h.wrap?0x7d7b68:0x3a4046,.1,0x1b2023);for(const u of h.wrap?[4.1,-6.5]:[-(hw*1.66)/2,(hw*1.66)/2])f.window(k,u,v+(h.wrap&&u>0?.06:.95),.95,h.wrap&&u>0?2.05:1.2,{frame:white,bars:[2,h.wrap&&u>0?3:2]});if(!low)for(let i=0;i<6;i++){const u=a+(i+.5)*(c-a)/6;f.box(paint('fibre',0xfff2d8),u-.06,u+.06,v+2.52,v+2.54,1.2,1.32,'')}
  // A balcony on steel: glass to the hip, a white edge over a deep beam, the joists one sees from below.
  f.box(I,-hw-.2,far,v-.36,v-.07,0,o,'k');f.box(paint('precast',0xeceae4),-hw-.22,far+.02,v-.07,v+.02,0,o+.03,'k');if(!low)for(let u=-hw+.4;u<far-.2;u+=1.2)f.box(K,u-.04,u+.04,v-.50,v-.36,.1,o-.06,'t')
  const m=j===1?[-hw-.08,-1.9,hw+.02]:[-hw-.08,far-.2];for(const u of m)f.box(I,u-.10,u+.10,j===1?-.75:deck(j-1),v-.36,o-.24,o-.04,'tb')
  // The sheets before the balcony take the sky: over the laps of those who sit behind them lies a pale veil, and no two sheets have the same (0026).
  fence(b,f.at(-hw-.15,v+.02,o-.05),f.at(far-.05,v+.02,o-.05),1.05,'glass',low);fence(b,f.at(-hw-.15,v+.02,.1),f.at(-hw-.15,v+.02,o-.05),1.05,'glass',low);fence(b,f.at(far-.05,v+.02,h.wrap?-h.wrap:.1),f.at(far-.05,v+.02,o-.05),1.05,'glass',low)
  sheets.push({f,a:-hw-.15,c:far-.05,v0:v+.10,v1:v+1.02,o:o-.05},{f:f.turned(-hw-.15,0,o/2,-PI/2),a:-o/2+.05,c:o/2-.05,v0:v+.10,v1:v+1.02,o:0});{const q=h.wrap?-h.wrap:.1;sheets.push({f:f.turned(far-.05,0,(q+o)/2,PI/2),a:-(o-q)/2+.05,c:(o-q)/2-.05,v0:v+.10,v1:v+1.02,o:0})}
  if(h.wrap){f.box(I,hw,far,v-.36,v-.07,-h.wrap,0,'');f.box(paint('precast',0xeceae4),hw,far+.02,v-.07,v+.02,-h.wrap,0,'');f.box(W,hw,far-.1,v-.62,v-.36,-h.wrap+.3,-h.wrap+.5,'')
   // The end of the canopy is closed with glass in the colour of the steel.
   f.turned(hw,0,o/2-.1,PI/2).window(k,0,v+.04,o-.5,2.42,{frame:I,bars:[2,1],sill:false,clear:true});people(hw+.25,far-.35,v+.02,-h.wrap+.4,o-.3,low?4:9)}
  // Lunch is served up here: two rows on chairs behind the glass, the rest on their feet with a glass in the hand.
  for(let q=0;q<2;q++)for(let u=-hw+.5;u<(h.wrap?hw-.4:far-.5);u+=low?1.5:.70)if(r()<.82)sits(u+.2*r(),v+.02,o-.78-q*1.0);people(-hw+.4,(h.wrap?hw:far)-.4,v+.02,.5,o-2.1,round((far+hw)*(low?.3:.7)))}
 // The stair from the end of the balcony, black steel with open treads, as steep as a ship's.
 if(h.wrap){const n=16,run=2.9,m=hw+side/2+.02,y0=.05,L=h.wrap,H=h.first,at=(i:number,e:number,up=0):P3=>f.at(m+e,H-(H-y0)*i/n+up,-L-run*i/n);for(let i=1;i<n;i++)f.box(K,m-.5,m+.5,H-(H-y0)*i/n-.05,H-(H-y0)*i/n,-L-run*i/n-.13,-L-run*i/n+.13,'');for(const e of [-.52,.52]){b.bar(I,at(0,e,-.12),at(n,e,-.12),.07,.27,false);b.pipe(K,[at(0,e,1.02),at(n,e,1.02)],.024,4);for(let i=0;i<=n;i+=low?8:1)b.pipe(K,[at(i,e),at(i,e,1.02)],i%8?.009:.022,4)}}
 // A canopy over the uppermost balcony of the low house: a deep band with a gutter, boards at its end. Parasols on the others.
 if(h.floors===2){const end_=hw+.10;f.box(I,-hw-.3,end_,top-.02,top+.40,-.3,o+.12,'k');b.quad(paint('render',0x8d8b7a),f.at(-hw-.3,top-.025,0),f.at(end_,top-.025,0),f.at(end_,top-.025,o+.1),f.at(-hw-.3,top-.025,o+.1),f.way(1,0));f.box(I,-hw-.36,end_+.06,top+.40,top+.46,-.3,o+.20,'');if(!low)for(const y of [.10,.24])for(const g of [f.turned(end_,top,o/2,PI/2)])g.box(K,-o/2-.05,o/2+.08,y,y+.012,.0,.004,'');for(const u of [-hw-.20,hw])f.box(I,u-.10,u+.10,h.first,top,o-.14,o+.06,'tb')}
 else parasol(s,[-.32,.05,.36].map(u=>{const p=f.at(u*h.w,deck(h.floors-1)+.02,o-1.2);return [p[0],p[1],p[2],0,.90,0xeceae2] as At}),1.3)
 const v=top,t=top+h.rise,u0=-hw-.5,u1=hw+.5,o0=-h.d-.55,o1=.55,om=(o0+o1)/2,half=(o1-o0)/2,A=(u:number,q:number,y:number)=>f.at(u,y,q)
 // What the ring can see is laid tile by tile, the back in courses.
 let seed=0;const lay:Lay=(a,c,d,e,seen=true)=>{seed++;if(seen&&!low)rolled(b,tile,a,c,d,e,h.wrap?{seed}:{seed,step:.33,wide:.27,roll:.036});else courses(b,plain,a,c,d,e,.4)}
 const gutter=(p:readonly [number,number],q:readonly [number,number],y=v)=>{b.pipe(K,[A(p[0],p[1],y-.03),A(q[0],q[1],y-.03)],.062,low?4:6);b.bar(K,A(p[0],p[1],y-.10),A(q[0],q[1],y-.10),.05,.16,false)},ridge=(p:P3,q:P3,w=.22)=>crest(b,paint('precast',h.wrap?0x9c9286:0x8b7c6e),p,q,w,.13),soffit=paint('render',0xcfc9bd)
 if(h.roof==='half'){
  // The largest has its ends cut off half way up: a wall below, a short slope of tiles over it (photographs 0006, 0084, 0090).
  const m=.56,vm=v+h.rise*m,q=2.3
  for(const e of [1,-1]){const a=e>0?[u0,u1]:[u1,u0],oe=om+e*half,oi=om+e*half*(1-m);lay(A(a[0]!,oe,v),A(a[1]!,oe,v),A(a[1]!,oi,vm),A(a[0]!,oi,vm),e>0);lay(A(a[0]!,oi,vm),A(a[1]!,oi,vm),A(a[1]!-e*q,om,t),A(a[0]!+e*q,om,t),e>0);gutter([u0,oe],[u1,oe])
   const ue=e>0?u1:u0,x=e*(hw+.02),h1=half*(1-m);lay(A(ue,om+e*h1,vm),A(ue,om-e*h1,vm),A(ue-e*q,om,t),A(ue-e*q,om,t));b.quad(W,A(x,om+e*(half-.55),v),A(x,om-e*(half-.55),v),A(x,om-e*h1,vm),A(x,om+e*h1,vm),f.way(0,1));for(const d of [-1,1]){b.bar(K,A(ue,om+d*half,v-.02),A(ue,om+d*h1,vm-.02),.08,.22);ridge(A(ue,om+d*h1,vm+.05),A(ue-e*q,om,t+.05))}b.bar(K,A(ue,om-h1,vm-.08),A(ue,om+h1,vm-.08),.08,.16)}
  ridge(A(u0+q,om,t+.07),A(u1-q,om,t+.07),.26);b.quad(soffit,A(u1,o1,v-.03),A(u0,o1,v-.03),A(u0,o0,v-.03),A(u1,o0,v-.03))
 }else{const q=h.wrap?5.7:half,i0=u0+q,i1=max(i0+.3,u1-q);lay(A(u0,o1,v),A(u1,o1,v),A(i1,om,t),A(i0,om,t));lay(A(u1,o1,v),A(u1,o0,v),A(i1,om,t),A(i1,om,t));lay(A(u1,o0,v),A(u0,o0,v),A(i0,om,t),A(i1,om,t),false);lay(A(u0,o0,v),A(u0,o1,v),A(i0,om,t),A(i0,om,t),!h.wrap)
  ridge(A(i0,om,t+.07),A(i1,om,t+.07),.26);for(const [p,i] of [[[u0,o1],i0],[[u1,o1],i1],[[u0,o0],i0],[[u1,o0],i1]] as const)ridge(A(p[0],p[1],v+.06),A(i,om,t+.06));for(const [p,g] of [[[u0,o1],[u1,o1]],[[u1,o1],[u1,o0]],[[u1,o0],[u0,o0]],[[u0,o0],[u0,o1]]] as const)gutter(p,g);b.quad(soffit,A(u1,o1,v-.05),A(u0,o1,v-.05),A(u0,o0,v-.05),A(u1,o0,v-.05))}
 // The chimney of the low house stands on the slope at its end, a mast with a wire beside it.
 if(h.stack){stack(f,hw-.75,top+.1,-4.75,.95,h.stack,1.0,paint('brick',0xa1978a),3);b.pipe(paint('steel',0xe7e7e2),[f.at(hw-.15,top-.2,-5.6),f.at(hw-.15,top+6.8,-5.6)],.045,6);for(const y of [1.5,2.9])f.box(K,hw-1.3,hw-.1,top+y,top+y+.05,-5.62,-5.56,'')}
}
export function houses(s:Stage,line:Line){
 const {k,end}=works(s,157,[1024,512]),{b,low,print,r}=k,N=(x:number,z:number)=>nearest(line,x,z),seats:At[]=[],sheets:Pane[]=[]
 house(k,s,{x:69.2,z:16,yaw:-PI/2,w:14.6,d:9.6,ground:.85,first:3.7,storey:2.7,floors:2,top:6.4,rise:3.25,front:3.7,stack:4.4,wrap:2.1},seats,sheets);house(k,s,{x:70.6,z:1.4,yaw:-PI/2-.02,w:11,d:10.5,ground:1.6,first:2.95,storey:2.95,floors:3,top:9.0,rise:3.6,front:3.4},seats,sheets);house(k,s,{x:71.6,z:-14,yaw:-PI/2+.02,w:15.6,d:11.5,ground:1.6,first:2.95,storey:2.95,floors:3,top:9.0,rise:4.4,front:3.4,roof:'half'},seats,sheets)
 panes(s.root,sheets,{dim:.30,wide:1.5,tint:0x59676a})
 chair(s,seats,0xb9a57f)
 // Names on the edges of the balconies: long boards of cream with the blue letters of the place, two in black.
 {const f=print.face('balcony',900,96,(c,w,h)=>{c.fillStyle='#eef0ea';c.fillRect(0,0,w,h);c.fillStyle='#27405f';c.font=`600 ${h*.62}px Besley,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.letterSpacing='7px';c.fillText('HICKSTEAD',w/2,h*.54);c.fillStyle='#c9a23c';for(const x of [.13,.87]){c.beginPath();c.arc(w*x,h*.5,h*.26,0,7);c.fill()}}),d=print.face('balcony2',900,96,words('MARLOWE & FINCH','#15181d','#ece6d6','600',.62))
  for(const [x,z,y,o,t] of [[70.6,1.4,4.36,3.58,d],[71.6,-16.6,4.36,3.60,f],[71.6,-10.4,7.31,3.60,d]] as const){const q=new Face(b,x,0,z,-PI/2);print.quad(q.at(-3.1,y-.33,o),q.at(3.1,y-.33,o),q.at(3.1,y+.33,o),q.at(-3.1,y+.33,o),t);b.quad(P.dark(),q.at(3.1,y-.33,o-.03),q.at(-3.1,y-.33,o-.03),q.at(-3.1,y+.33,o-.03),q.at(3.1,y+.33,o-.03))}}
 // The terrace. Its front wall is of old stock brick, grey with weather, as high as a horse's chest; tables stand right behind it. Before
 // the two tall houses a second step, a parapet of new orange brick with a rail of steel on it.
 const lower=.85,upper=1.6,a=N(58.8,28.3),c=N(63.6,-25),L=abs(c-a),at=(t:number,d:number)=>line.at(a+(c>a?1:-1)*t,d),n=low?12:28,O=paint('brick',orange),S=paint('brick',old),cap=paint('precast',0xb7ab98)
 const e0=at(0,.62);pavement(k,[[e0[0]+.3,e0[2]],[61.4,24.6],[60.9,4],[62.2,-14.4],[65.2,-25.6],[71.5,-25.6],[71.5,8.4],[74.6,8.4],[74.6,28.3]],'stone',0xa79c88,lower);pavement(k,[[67.2,8.4],[67.2,-5.6],[68.2,-5.6],[68.2,-25.4],[72,-25.4],[72,8.4]],'stone',0xb0a592,upper)
 const w=(p:P3,y:number):P3=>[p[0],y,p[2]],wall=(m:T.Material,p0:P3,p1:P3,q0:P3,q1:P3,y:number,h:number,back:number,i:number)=>{const t=.86+.24*lot([i,2,h],4);b.hue=[t,t*.985,t*.96];b.quad(m,w(p0,y),w(p1,y),w(p1,h),w(p0,h));b.quad(m,w(q1,back),w(q0,back),w(q0,h),w(q1,h));b.hue=undefined;b.quad(cap,w(p0,h),w(p1,h),w(q1,h),w(q0,h))}
 for(let i=0;i<n;i++){const u=L*i/n,v=L*(i+1)/n,Q0=at(v,.94),Q1=at(u,.94),h=1.50+.04*sin(i*2.1);wall(S,at(v,.62),at(u,.62),Q0,Q1,0,h,lower,i);if(Q0[2]>9||i%9===7){b.pipe(P.zinc(),[w(Q0,h),w(Q0,h+.55)],.022,5);b.pipe(P.zinc(),[w(Q0,h+.55),w(Q1,h+.55)],.024,5)}}
 for(const [x0,z0,x1,z1,m,h,y] of [[67.2,-5.6,67.2,8.4,O,2.28,lower],[68.2,-25.4,68.2,-5.6,O,2.28,lower],[67.2,8.4,71,8.4,O,2.28,lower],[68.2,-5.6,67.2,-5.6,O,2.28,lower],[e0[0],e0[2],66.2,28.3,O,1.46,0],[66.2,28.3,74.6,28.3,O,1.72,0],[74.6,28.3,74.6,8.4,O,1.72,0],[71.5,-25.6,64.9,-25.6,S,1.5,0]] as const){const l=hypot(x1-x0,z1-z0),q=low?1:max(1,round(l/2.3)),nx=(z1-z0)/l*.24,nz=-(x1-x0)/l*.24
  for(let i=0;i<q;i++){const p=(t:number):P3=>[x0+(x1-x0)*t/q,0,z0+(z1-z0)*t/q],g=(t:number):P3=>{const e=p(t);return [e[0]+nx,0,e[2]+nz]};wall(m,p(i),p(i+1),g(i),g(i+1),y,h,y,i+x0);if(m===O&&h>2){const e=g(i),v=g(i+1);b.pipe(P.zinc(),[w(e,h),w(e,h+.36)],.022,5);b.pipe(P.zinc(),[w(e,h+.36),w(v,h+.36)],.026,5)}}}
 // Tables of planks with their benches, one parasol to two of them: blue before the low house, red before the others.
 const T_:At[]=[],C:At[]=[],U:At[]=[],B_:At[]=[]
 for(let i=0,q=low?9:17;i<q;i++){const t=1.6+(L-3.4)*(i+.5)/q,p=at(t,2.55+.12*sin(i*2.3)),g=at(t+.4,2.55+.12*sin(i*2.3)),yaw=atan2(-(g[2]-p[2]),g[0]-p[0])+.06*sin(i*3.7);B_.push([p[0],lower,p[2],yaw]);U.push([p[0]+.2*sin(i),lower,p[2]+.3*cos(i*2),i,.97+.03*(i%3),p[2]>7?[0x34527f,0x304c78,0x3a5a8a][i%3]!:[0xa3262c,0xac2d31,0x96242a][i%3]!])
  for(const e of [-1,1])for(const u of [-.62,0,.62])if(r()<.80){const x=p[0]+cos(yaw)*u+sin(yaw)*e*.74,z=p[2]-sin(yaw)*u+cos(yaw)*e*.74;k.person(x,lower,z,true,r()<.72?-PI/2+(r()-.5)*.7:atan2(p[0]-x,p[2]-z))}}
 stamp(s,'Picnic tables',e=>{const m=paint('timber',0x8d7050),q=low?1:5;for(let i=0;i<q;i++)e.slab(m,0,.74,(i-(q-1)/2)*.15,1.85,.04,low?.72:.135,'');for(const z of [-.74,.74])for(const o of low?[0]:[-.075,.075])e.slab(m,0,.44,z+o,1.85,.04,low?.28:.135,'');for(const x of [-.62,.62]){e.slab(m,x,.40,0,.045,.09,1.66,'');for(const z of [-1,1])e.bar(m,[x+.05,0,z*.52],[x+.05,.72,z*.20],.045,.09,false)}},B_)
 parasol(s,U,1.12)
 // Those who found no table stand behind the wall, and in the door of the bar.
 for(let i=0;i<(low?26:130);i++){const p=at(1+(L-2)*r(),3.8+2.0*r());if(p[2]<27.3)k.person(p[0],lower,p[2],false,-PI/2+(r()-.5)*.9)}for(let i=0;i<(low?6:26);i++)k.person(60.9+12.6*r(),lower,24.4+2.5*r(),false,-PI/2-.5+(r()-.5)*.9);for(let i=0;i<(low?4:15);i++){const t=(i+.2+.6*r())/15;k.person(59.6+6.6*t+.5*r(),0,29.1+.5*r()+1.7*r()*(1-t),false,-PI/2-.35+(r()-.5)*.7)}
 for(let i=0;i<(low?4:9);i++){const z=6.6-i*(low?6.4:3.5),x=z>-5.6?68.45:69.45;if(abs(z+5.6)<1.2)continue;T_.push([x+.5,upper,z,0,.82]);for(const e of [-1,1]){C.push([x+.35,upper,z+e*.85,-PI/2-e*.5]);if(r()<.85)k.person(x+.35,upper,z+e*.85,true,-PI/2-e*.35)}if(r()<.7)k.person(x+.1,upper,z+1.7,false,-PI/2+(r()-.5))}
 table(s,T_,0x8f9290);chair(s,C,0x6f7678)
 // The terrace past the houses: a deck behind a rail, three white tents, parasols in white, tables for four.
 {const x0=70.4,x1=82.6,z0=-72.6,z1=-37.4,f=new Face(b,x0,.35,(z0+z1)/2,-PI/2);b.slab(paint('timber',0x9a8d79),(x0+x1)/2,.27,(z0+z1)/2,x1-x0,.16,z1-z0,'b');b.slab(paint('timber',0x5c5145),x0,.14,(z0+z1)/2,.08,.34,z1-z0,'');fence(b,f.at(-17.5,0,.05),f.at(17.5,0,.05),1.02,'tube',low);peaks(k,{x:76.8,z:-54,yaw:-PI/2,long:19.5,wide:6.4,eave:2.8,rise:3.0,n:3,ground:.35,guys:false,steep:1.5})
  const t:At[]=[],c:At[]=[],u:At[]=[];for(let i=0;i<(low?9:22);i++){const x=72.2+(i%3)*3.4,z=-39.6-floor(i/3)*4.3+(i%2)*.5;t.push([x,.35,z]);if(i%3===0)u.push([x,.35,z,i,1.05,i%2?0xeceae2:0xd9dfe6]);for(let q=0;q<4;q++){const w=q*PI/2+i*.7,X=x+.86*cos(w),Z=z+.86*sin(w);c.push([X,.35,Z,atan2(x-X,z-Z)]);if(r()<.82)k.person(X,.35,Z,true,-PI/2+(r()-.5)*2.4)}}table(s,t);chair(s,c);parasol(s,u,1.6);for(let i=0;i<(low?16:52);i++)k.person(71+1.2*r(),.35,z0+1+(z1-z0-2)*r(),false,-PI/2+(r()-.5)*.8)}
 end('Houses')
}
