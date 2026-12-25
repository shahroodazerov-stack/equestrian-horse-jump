// One fence of every course is the one people talk about on the way home. It
// has a figure as tall as a house on its left and its small answer on the
// right. Each is built three times: for the last strides, for the run-up, and
// for the eye that finds it from the last bend. x runs outwards from the flag,
// z towards the rider, as in wings.ts; the figure looks at the fence.
import {Kit,L,type C,type P} from '../wild-houses'
import {noise} from '../wild-relief'
import {round_,soft,sweep,board,type Site} from './wings'
import {H} from './crafted'
import * as K from './carvings'
import * as A from './beasts'
import {limb,stone,turned,blades,tone,mix3,cask,arched,lime,oak,fresh,grey,iron,ivy} from './place-kit'

const {sin,cos,PI,max,min,abs,floor}=Math,tau=2*PI
export type Great={num:number,name:string,big:(s:Site,d:number)=>void,small:(s:Site,d:number)=>void}
// d: 0 from afar, 1 in the run-up, 2 beside the lens.
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
const ball=(k:Kit,d:number,x:number,y:number,z:number,a:number,b:number,c:number,l:number,t:C)=>round_(k,x,y,z,a,b,c,l,t,of(d,8,14,24),of(d,5,9,15))
// Everything a part has put into the kit since `from`, painted over by a rule: position in, colour out.
const paint=(k:Kit,from:number,f:(x:number,y:number,z:number,c:C)=>C)=>{for(let i=from;i<k.p.length;i+=3){const c=f(k.p[i],k.p[i+1],k.p[i+2],[k.c[i],k.c[i+1],k.c[i+2]]);k.c[i]=c[0];k.c[i+1]=c[1];k.c[i+2]=c[2]}}
// Turned about the upright through x and z, then moved.
const swing=(k:Kit,from:number,a:number,x:number,z:number)=>{const c=cos(a),s=sin(a);for(const v of [k.p,k.n])for(let i=from;i<v.length;i+=3){const X=v[i]-(v===k.p?x:0),Z=v[i+2]-(v===k.p?z:0);v[i]=X*c+Z*s+(v===k.p?x:0);v[i+2]=-X*s+Z*c+(v===k.p?z:0)}}

// —— Burghley: the lion of the bridge ——
// He lies on a pier of the old bridge at the water and looks at whoever jumps in. Three hundred years of rain in his mane.
const lion=(s:Site,d:number)=>{
 const S:C=[.50,.43,.315]
 s.put(3.55,-.4,0,k=>{
  // The pier: courses of ashlar with open joints, a moulded cap, wet and green where it stands in the lake.
  const w=4.9,h=2.1;k.box(0,-.65,0,w+.5,1.9,2.9,L.stucco,tone(S,.72));for(let j=0;j<of(d,1,4,4);j++){const n=of(d,1,4,4),y=.30+(h-.30)*(j+.5)/n;k.box(0,y,0,w,(h-.30)/n-of(d,0,.035,.035),2.4,L.stucco,S,0,.86+.2*noise(j*2.3,1.7));if(d)k.box(0,y,0,w-.09,(h-.30)/n+.01,2.31,L.plain,tone(S,.28))
   if(d>1)for(let i=0;i<4;i++)k.box(-w/2+w*(i+.5+(j%2)*.5)/4.5,y,1.205,.022,(h-.30)/n,.02,L.plain,tone(S,.25))}
  k.box(0,h+.07,0,w+.26,.16,2.64,L.stucco,S,0,1.05);k.box(0,h+.22,0,w+.52,.16,2.90,L.stucco,S,0,1.10);k.box(0,h+.37,0,w-.1,.16,2.2,L.stucco,S)
  const from=k.p.length,y=h+.45,n=of(d,9,18,30),q=of(d,1,3,6)
  sweep(k,[[2.02,y+.62],[1.72,y+.78],[1.05,y+.80],[.25,y+.86],[-.55,y+1.08],[-1.05,y+1.42]],[[.10,.12],[.62,.62],[.64,.56],[.60,.58],[.80,.66],[.60,.50]],n,L.stucco,S,q)
  // Haunch, shoulder, legs laid out before him, every paw with its toes.
  for(const e of [-1,1]){ball(k,d,1.45,y+.62,e*.50,.74,.66,.34,L.stucco,S);ball(k,d,-.62,y+.78,e*.50,.44,.72,.30,L.stucco,S);limb(k,[[1.65,y+.20,e*.62],[1.0,y+.17,e*.76],[.52,y+.17,e*.78]],.20,.17,of(d,5,9,14),S,.04,L.stucco);ball(k,d,.38,y+.17,e*.78,.30,.17,.19,L.stucco,S)
   limb(k,[[-.55,y+.48,e*.46],[-1.0,y+.24,e*.48],[-1.9,y+.19,e*.47]],.25,.18,of(d,6,10,16),S,.04,L.stucco);ball(k,d,-2.05,y+.19,e*.47,.34,.19,.23,L.stucco,S)
   if(d)for(const [x,z] of [[-2.32,.47],[.12,.78]] as const)for(let i=-1;i<2;i++)ball(k,1,x,y+.13,e*z+i*.125,.10,.11,.066,L.stucco,S)}
  // The tail comes round the haunch and ends in a tassel.
  limb(k,[[2.05,y+.55,.0],[2.35,y+.30,.35],[2.15,y+.15,.86],[1.55,y+.12,1.02],[1.0,y+.20,1.06]],.09,.075,of(d,4,7,10),S,.05,L.stucco);ball(k,d,.82,y+.23,1.05,.26,.13,.12,L.stucco,S)
  // The head. He has turned it a little towards the rider.
  const head=k.p.length,X=-1.28,Y=y+2.02;ball(k,d,X,Y,0,.52,.55,.47,L.stucco,S);ball(k,d,X-.42,Y-.16,0,.40,.29,.29,L.stucco,S);ball(k,d,X-.36,Y+.06,0,.36,.17,.15,L.stucco,S);ball(k,d,X-.40,Y-.42,0,.28,.13,.20,L.stucco,S);k.box(X-.79,Y-.03,0,.07,.13,.20,L.plain,tone(S,.36));k.box(X-.58,Y-.32,0,.40,.035,.40,L.plain,tone(S,.18))
  for(const e of [-1,1]){ball(k,d,X-.34,Y+.24,e*.20,.18,.075,.12,L.stucco,S);ball(k,min(d,1),X-.42,Y+.135,e*.215,.07,.055,.06,L.plain,tone(S,.22));ball(k,min(d,1),X-.56,Y-.20,e*.15,.20,.15,.14,L.stucco,S);ball(k,d,X+.06,Y+.52,e*.40,.13,.16,.09,L.stucco,S)}
  // The mane: lock over lock from the brow down to the chest, each with a curl of its own.
  const rows=of(d,3,6,8);for(let j=0;j<rows;j++){const v=j/(rows-1),m=of(d,9,15,21);for(let i=0;i<m;i++){const a=(i+.5*(j%2))/m*tau,r=.50+.36*v,x0=X+.02+.62*v,y0=Y+.03-.42*v,up=cos(a),o=sin(a),l=.40+.32*v+.10*sin(i*2.7+j),p:P=[x0,y0+r*up*1.02,r*o*.92],drop=.22+.30*v,e:P=[x0+l*.72,y0+(r+.10)*up*1.02-drop*l*1.5,(r+.13)*o*.92];limb(k,[p,[(p[0]+e[0])/2-.05,(p[1]+e[1])/2+.10+.05*up,(p[2]+e[2])/2+.05*o],e],of(d,.21,.145,.115),.035,of(d,4,5,6),tone(S,.84+.30*noise(i*1.9,j*2.7)),.10,L.stucco)}}
  swing(k,head,.42,X+.5,0)
  // Rain has washed his back pale and left the hollows dark. Lichen on the shoulders, algae at the water.
  paint(k,from,(x,y_,z,c)=>{const g=.80+.42*noise(x*1.6+3,y_*1.9+z*1.3)*(.75+.5*noise(x*6.1,y_*5.3+z*4)),li=max(0,noise(x*2.3+11,z*2.9+y_)*1.7-1.15);return mix3(tone(c,g),[.46,.40,.17],li*.8)})
  paint(k,0,(_x,y_,_z,c)=>y_<.75?mix3([.045,.055,.030],c,max(0,min(1,(y_-.05)/.70))):c)
  if(d>1)for(let i=0;i<26;i++)blades(k,(s.q()-.5)*4.6,h+.30,1.32,.24,[.12,.16,.05],s.q,4)
 })
 // What is left of the parapet runs back to the bank.
 for(let i=0;i<4;i++)s.put(6.9+i*.95,-.55-.10*i*i,.09*i,k=>{const h=1.45-.22*i;k.box(0,h/2-.7,0,.97,h+1.4,.72,L.rubble,S,0,.92);k.box(0,h+.07,0,1.0,.15,.92,L.stucco,S,0,1.08)})
}
// The parapet of the old bridge goes on in the water: a footing of ashlar, vases turned from one stone each, a moulded rail between two piers.
const steps_=(s:Site,d:number)=>{
 const S:C=[.50,.43,.315],wet=(k:Kit,from=0)=>paint(k,from,(x,y,z,c)=>{const g=.84+.34*noise(x*2.3+5,y*2.7+z*2.1)*(.7+.6*noise(x*9.1,y*8.3+z*6)),li=max(0,noise(x*3.1+17,z*3.7+y*2)*1.8-1.2)*(y>.9?1:.3);return mix3([.050,.060,.032],mix3(tone(c,g),[.46,.41,.19],li*.8),max(0,min(1,(y-.02+.18*noise(x*4.1,z*3))/.42)))})
 const vase=[[.150,.30],[.150,.36],[.165,.385],[.150,.41],[.085,.445],[.072,.475],[.100,.50],[.152,.565],[.178,.65],[.170,.73],[.128,.84],[.088,.95],[.074,1.03],[.080,1.065],[.112,1.085],[.082,1.11],[.120,1.145],[.140,1.17],[.140,1.21]] as const
 for(let i=0;i<of(d,4,8,8);i++)s.put(.86+i*of(d,1.02,.555,.555),-.25,.05*(s.q()-.5),k=>{turned(k,0,0,d?vase:vase.filter((_,j)=>j%3===0||j===vase.length-1),of(d,6,12,26),L.stucco,tone(S,.88+.24*s.q()));wet(k)})
 s.put(2.85,-.25,0,k=>{
  // The footing in blocks with open joints, half under water.
  for(let i=0;i<of(d,1,4,5);i++){const n=of(d,1,4,5),w=5.0/n;k.box(-2.5+w*(i+.5),-.32,0,w-of(d,0,.02,.02),1.10,.66,L.stucco,tone(S,.86+.2*noise(i*3.1,2)));k.box(-2.5+w*(i+.5),.265,0,w-of(d,0,.012,.012),.085,.52,L.stucco,S,0,1.04)}
  if(d)k.box(0,-.32,0,4.98,1.08,.63,L.plain,tone(S,.25))
  // The rail: a flat band, a hollow under the weather edge, a top that lets the rain run off.
  k.box(0,1.245,0,4.9,.07,.36,L.stucco,S,0,.92);k.box(0,1.305,0,4.9,.055,.44,L.stucco,S);k.box(0,1.375,0,4.9,.09,.54,L.stucco,S,0,1.08);k.box(0,1.435,0,4.9,.035,.44,L.stucco,S,0,1.12)
  for(const [x,e] of [[2.72,1],[-2.62,.84]] as const){k.box(x,.34*e,0,.68*e,2.3*e,.68*e,L.stucco,S);if(d)for(const f of [-1,1]){k.box(x,.92*e,f*.345*e,.44*e,.70*e,.02,L.stucco,tone(S,.72));k.box(x+f*.345*e,.92*e,0,.02,.70*e,.44*e,L.stucco,tone(S,.72))}k.box(x,1.52*e,0,.78*e,.07,.78*e,L.stucco,S,0,1.04);k.box(x,1.59*e,0,.86*e,.09,.86*e,L.stucco,S,0,1.10);k.box(x,1.66*e,0,.64*e,.08,.64*e,L.stucco,S)
   turned(k,x,0,[[.20*e,1.69*e],[.12*e,1.73*e],[.10*e,1.78*e],[.17*e,1.82*e]],of(d,7,12,22),L.stucco,S);ball(k,d,x,2.05*e,0,.27*e,.27*e,.27*e,L.stucco,S)}
  wet(k)
 })
}

// —— Montana: the bear that fishes ——
// Cut with a chainsaw from one Douglas fir, five metres high, a trout across his jaws.
const bear=(s:Site,d:number)=>{
 s.put(3.0,-.3,1.02,k=>A.bear(k,d))
 s.put(.95,1.3,.3,k=>stone(k,0,-.5,0,.9,.95,.8,[.21,.21,.20],3,0,0,of(d,6,8,12)));s.put(5.35,.6,1.2,k=>stone(k,0,-.6,0,1.7,1.35,1.3,[.23,.225,.21],5.5,0,0,of(d,6,9,14)))
}
const catch_=(s:Site,d:number)=>{s.put(2.1,-.2,.22,k=>{for(const a of [-1,1]){k.beam([a*1.2,-.8,0],[a*1.12,1.75,0],.13,L.boards,grey);k.beam([a*1.2,-.4,.6],[a*1.12,1.5,.02],.10,L.boards,grey)}limb(k,[[-1.5,1.72,0],[0,1.66,0],[1.5,1.73,0]],.07,.055,of(d,5,7,10),fresh);for(let i=0;i<of(d,4,5,6);i++){const x=-.95+i*.40,l=.62+.22*s.q(),t:C=i%2?[.36,.31,.24]:[.27,.30,.25];sweep(k,[[x,1.66-l*1.35],[x,1.66-l*1.1],[x,1.66-l*.6],[x,1.66-l*.2],[x,1.62]],[[.10,.015],[.025,.03],[.085,.055],[.09,.06],[.03,.03]],of(d,6,9,14),L.shingle,t,of(d,1,2,4))}})}

// —— Deodoro: the toucan ——
const toucan=(s:Site,d:number)=>{
 s.put(2.55,-.3,.42,k=>{
  // It sits on the bough of a tree that the river has taken, buttresses in the water, moss and orchids where the rain stands.
  const y=2.1;K.stump(k,d,.80,1.74,[.150,.112,.074],4.2,1.35,1.6,7)
  limb(k,[[-1.42,1.60,.10],[-.6,1.78,.04],[.4,1.86,0],[1.5,2.02,-.12],[2.3,2.42,-.30],[2.75,3.05,-.42]],.30,.10,of(d,6,14,24),[.165,.122,.080],.16,H.wood,true);limb(k,[[1.55,2.05,-.10],[2.2,1.98,.35],[2.75,2.20,.62]],.13,.05,of(d,4,8,12),[.165,.122,.080],.16,H.wood)
  K.toucan(k,d,y)
  if(d>1)for(let i=0;i<34;i++){const a=s.q()*tau,r=.80+.35*s.q();blades(k,r*cos(a),i%3?1.76:.55+.5*s.q(),r*sin(a),.36,[.06,.15,.03],s.q,5)}
  // Two orchids and a fern that nobody planted.
  if(d)for(const [x,h,z] of [[.75,1.62,.62],[-.78,1.30,.50],[1.55,2.18,.10]] as const){for(let j=0;j<of(d,0,5,9);j++){const a=j*2.4,l=.30+.16*s.q();k.tri([x,h,z],[x+l*.6*cos(a)-.05*sin(a),h+.14,z+l*.6*sin(a)+.05*cos(a)],[x+l*cos(a),h-.06,z+l*sin(a)],L.plain,tone([.07,.17,.035],.7+.6*s.q()))}for(let j=0;j<of(d,0,3,7);j++){const u=j/6,X=x+.42*u,Y=h+.20+.42*u-.40*u*u,Z=z+.24*u;round_(k,X,Y,Z,.052,.042,.052,L.plain,tone([.55,.10,.30],.8+.5*s.q()),6,4)}}
 });s.bed(.55,1.2,.85,0,1.3);s.bed(4.9,.4,1.1,0,1.5)
}
// Fruit it has not eaten yet.
const papayas=(s:Site,d:number)=>{s.put(1.9,-.15,.15,k=>{for(const [x,z,r,a,c] of [[-.72,.1,.42,.3,[.62,.30,.03]],[.18,-.12,.48,-.5,[.42,.34,.045]],[1.02,.22,.38,1.1,[.66,.22,.025]]] as const){const f=k.p.length;ball(k,d,x,r*.86,z,r*1.45,r*.92,r*.92,L.plain,c);swing(k,f,a,x,z)}
 // One is cut open, black seeds in orange flesh.
 const f=k.p.length,n=of(d,10,18,28),q=(r:number,o:number,a:number):P=>[2.25+r*.40*cos(a),.62+r*.62*sin(a),.40+o];for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;for(const [r0,r1,o0,o1,c] of [[1.06,1,0,.05,[.40,.32,.05]],[1,.52,.05,.03,[.76,.25,.03]],[.52,.02,.03,-.10,[.60,.14,.02]]] as const)k.face(q(r1,o1,a),q(r0,o0,a),q(r0,o0,b),q(r1,o1,b),L.plain,c);k.tri(q(1.06,0,a),q(.55,-.36,a),q(1.06,0,b),L.plain,[.42,.33,.05]);k.tri(q(1.06,0,b),q(.55,-.36,a),q(.55,-.36,b),L.plain,[.42,.33,.05])}for(let i=0;i<of(d,0,18,34);i++){const a=i*2.4,r=.42*Math.sqrt(i/34);ball(k,0,...q(r,.0,a),.05,.05,.04,L.plain,[.014,.012,.012])}swing(k,f,-.25,2.25,.4)})}

// —— Norfolk: the wreck ——
// The ribs of a collier that came ashore in some winter gale. The tide has worked at her ever since.
const wreck=(s:Site,d:number)=>{
 const W:C=[.105,.088,.070],n=of(d,5,8,11)
 s.put(5.7,-1.1,.16,k=>{
  const f=k.p.length,N=of(d,8,12,12),len=9.8,at=(u:number)=>-len/2+len*u,half=(u:number)=>1.75*Math.pow(sin(PI*(.10+.80*u)),.7),full=(u:number,e:number)=>e>0?2.9+1.1*u-1.6*noise(u*9,2)+(u>.55&&u<.72?-1.6:0):1.7+.9*u-1.1*noise(u*7,9)
  limb(k,[[at(-.02),-.35,0],[at(.5),-.42,0],[at(1),-.12,0]],.21,.19,n,W,.1,L.boards,true);limb(k,[[at(0),-.3,0],[at(-.055),1.5,0],[at(-.10),3.75,0]],.21,.12,n,W,.12);limb(k,[[at(.98),-.2,0],[at(1.07),1.4,0],[at(1.17),2.35,0]],.20,.10,n,W,.16)
  for(let i=0;i<N;i++){const u=(i+.5)/N,w=half(u);for(const e of [-1,1]){const h=max(.5,full(u,e)*(.86+.24*s.q())),p=(v:number):P=>[at(u)+.10*sin(i*3+v*2),-.4+h*v**1.35,e*w*Math.pow(min(1,v*1.45),.62)*(1-.10*max(0,v-.7))],m=of(d,4,6,9);limb(k,Array.from({length:m},(_,j)=>p(j/(m-1))),.155,.075,n,tone(W,.75+.6*s.q()),.24)}}
  // Planks that still hold to the ribs at the turn of the bilge, sprung at one end.
  for(const e of [-1,1])for(let j=0;j<of(d,2,4,5);j++){const v=.30+.105*j,a=.04+.10*j*s.q(),b=min(.98,a+.38+.4*s.q()),p=(u:number,o=0):P=>{const w=half(u);return [at(u),-.4+3.0*v**1.35,e*(w*Math.pow(min(1,v*1.45),.62)+.17+o)]},m=of(d,2,5,8);for(let i=0;i<m;i++)k.beam(p(a+(b-a)*i/m),p(a+(b-a)*(i+1)/m,i===m-1?.28:0),.055,L.boards,tone(W,.8+.6*noise(i,j*3.1)),.25)}
  limb(k,[[at(.30),-.2,.1],[at(.36),2.6,.35],[at(.44),5.55,.75]],.20,.11,n,tone(W,1.5),.10);limb(k,[[at(.18),3.15,-.9],[at(.41),3.95,.52],[at(.66),4.55,1.9]],.075,.05,of(d,4,6,8),tone(W,1.3),.1)
  if(d)for(const [a,b] of [[[at(.44),5.4,.74],[at(-.09),3.6,0]],[[at(.44),5.4,.74],[at(.95),1.9,.5]]] as [P,P][]){const m=9,g=(i:number):P=>{const u=i/m;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-1.5*u*(1-u),a[2]+(b[2]-a[2])*u]};for(let i=0;i<m;i++)k.beam(g(i),g(i+1),.028,L.plain,[.05,.045,.035])}
  // She lies over on her side.
  for(const v of [k.p,k.n])for(let i=f;i<v.length;i+=3){const y=v[i+1],z=v[i+2],c=cos(.20),t=sin(.20);v[i+1]=y*c-z*t;v[i+2]=y*t+z*c}
  // Weed and barnacles up to the tide mark, salt above it. Iron has bled from every bolt.
  paint(k,f,(x,y,z,c)=>{const m=1.05+.4*noise(x*1.1,z*2),low=max(0,min(1,(m-y)/.45)),g=noise(x*3.3,y*3.9+z),salt=max(0,min(1,(y-2.0)/1.8))*.55;return mix3(mix3(tone(c,.7+.7*g),[.30,.28,.25],salt),g>.62?[.27,.27,.24]:[.030,.046,.016],low*.75)})
  if(d>1)for(let i=0;i<110;i++){const u=s.q(),e=s.q()<.5?1:-1,w=half(u),x=at(u),y=.45+.55*s.q(),z=e*w*.72,l=.35+.45*s.q();k.tri([x-.04,y,z],[x+.04,y,z],[x+.12*(s.q()-.5),y-l,z+e*.14],L.plain,tone([.045,.060,.016],.7+.8*s.q()))}
 })
}
const flotsam=(s:Site,d:number)=>{const W:C=[.15,.125,.10];s.put(1.5,-.1,.30,k=>{const n=of(d,5,8,12);limb(k,[[-.3,-.35,0],[.1,.95,.05],[.75,1.55,.0],[1.3,1.62,-.05]],.15,.08,n,W,.22);limb(k,[[.8,.10,.55],[2.0,.16,.30],[3.1,.12,.62]],.14,.10,n,tone(W,1.35),.16,L.boards,true);cask(k,2.35,-.22,-.55,.36,.86,of(d,10,16,22),tone(oak,.8))});s.put(3.6,.65,1,k=>{ball(k,d,0,.27,0,.33,.33,.33,L.plain,[.66,.17,.02])
  for(let i=0;i<of(d,0,12,20);i++){const u=i/20;k.beam([.3+u*1.5,.05,.4*sin(u*7)],[.3+(u+.05)*1.5,.05,.4*sin((u+.05)*7)],.05,L.thatch,[.40,.31,.18])}})}

// —— Karuizawa: the folded crane ——
// One sheet of white, folded along forty lines, waves printed on the back of its wings (carvings.ts).
const crane_=(s:Site,d:number)=>{s.put(3.75,-.5,.34,k=>{K.crane(k,d,1.42,[.74,.72,.66],[.040,.075,.20],[.42,.030,.022],true)});s.put(3.5,-.4,0,k=>{for(const [x,z,w] of [[-1.7,.7,1.5],[.4,.95,1.1],[1.9,-.2,1.7],[-.4,-1.0,1.3]] as const)stone(k,x,-.55,z,w,.80,w*.75,[.17,.175,.165],x*3+z,0,0,of(d,6,9,14))})}
const chicks=(s:Site,d:number)=>{for(const [x,z,e,a,c,p_] of [[1.15,.35,.34,.4,[.62,.050,.032],[.80,.62,.28]],[2.35,-.35,.42,-.2,[.035,.085,.26],[.72,.70,.64]],[3.75,.25,.30,.7,[.66,.42,.055],[.55,.04,.03]]] as const)s.put(x,z,a,k=>{const o=k.p.length;K.crane(k,min(d,1),e,c,p_,[.62,.60,.54]);for(let i=o+1;i<k.p.length;i+=3)k.p[i]+=.30;stone(k,0,-.75,0,.95,1.08,.8,[.19,.195,.18],x*2,0,0,of(d,6,9,14))})}

// —— Pratoni: the aqueduct that stops in the pond ——
const aqueduct=(s:Site,d:number)=>{
 const R:C=[.40,.225,.135],T_:C=[.47,.375,.26],n=of(d,8,14,22)
 s.put(6.1,-1.5,.13,k=>{
  const f=k.p.length,tops=[6.35,6.15,4.3];let x0=-4.9
  for(let i=0;i<3;i++){const w=3.55,c=x0+w/2+.15,broken=i===2,top=(x:number)=>broken?tops[2]-(x-x0)*.95+.7*noise(x*2.7,3)-.2:tops[i]+.22*noise(x*3.1+i,5)-(i===1?max(0,x-(x0+2.4))*.55:0)
   if(!broken)arched(k,{x0,x1:x0+w,c,a:1.16,spring:2.55,rise:1.16,foot:-1.6,top,z:0,d:1.55,l:L.rubble,t:tone(R,.92+.12*i),ring:T_,n,ends:true})
   else{k.box(x0+.42,1.15,0,.86,5.5,1.55,L.rubble,R,0,.96);for(let j=0;j<of(d,2,5,7);j++){const u=j/7*1.05,p=(r:number,a:number):P=>[x0+.60+1.16-(1.16+r)*cos(a),2.75+(1.16+r)*sin(a),0];k.beam(p(.24,u),p(.24,u+.16),.5,L.stucco,T_,1.5)}}
   // Piers have a foot of travertine and a band where the arch springs.
   k.box(x0+.37,-.35,0,1.15,1.5,1.95,L.stucco,T_,0,.95);k.box(x0+.37,2.50,0,1.0,.20,1.78,L.stucco,T_,0,1.08);x0+=w}
  k.box(-4.9+1.6,6.75,0,3.2,.55,1.05,L.rubble,R,0,.9)
  // Weather: black where water ran, ochre where the plaster was, plants in every joint.
  paint(k,f,(x,y,z,c)=>{const g=.62+.72*noise(x*1.9+2,y*2.4+z*3),run=max(0,noise(x*3.7,1.3)-.55)*max(0,y-2.5)*.55;return mix3(mix3(tone(c,g),[.10,.085,.065],min(.7,run)),[.050,.062,.030],max(0,min(.8,(.55-y)*1.3)))})
  // Ivy climbs both faces in mats that overlap, thick where it began and in tongues towards the top, and hangs over the broken edge.
  if(d)for(let i=0;i<of(d,0,40,96);i++){
   const u=s.q(),x=-4.8+6.5*u,y=5.9-3.7*s.q()*(1-u*.5),e=s.q()<.75?1:-1;if(noise(x*1.1+9,y*.7)<.44)continue
   const w=(.42+.38*s.q())*of(d,1.5,1.35,1),h=w*(1+.35*s.q()),a=(s.q()-.5)*1.1,ca=cos(a),sa=sin(a),z=.790+.055*s.q(),out=.05+.07*s.q(),p=(i:number,j:number):P=>{const dx=i*w,dy=j*h;return [x+dx*ca-dy*sa,y+dx*sa+dy*ca,e*(z+(j<0?out:0)+(i?0:out*.6))]},c=tone(ivy,.75+.8*s.q())
   for(const o of [-1,0]){const q=[p(o,-1),p(o+1,-1),p(o+1,1),p(o,1)] as const,v=[[(o+1)/2,0],[(o+2)/2,0],[(o+2)/2,1],[(o+1)/2,1]] as const;k.tri(q[0],q[1],q[2],L.ivy,c,[...v[0]],[...v[1]],[...v[2]]);k.tri(q[0],q[2],q[3],L.ivy,c,[...v[0]],[...v[2]],[...v[3]])}
  }
  if(d>1)for(let i=0;i<36;i++)blades(k,-4.8+6.2*s.q(),6.25,(s.q()-.5)*1.2,.55,[.22,.23,.08],s.q,7)
 })
 for(const [x,z,w,e] of [[1.0,1.0,1.0,2],[9.4,.4,1.35,5],[8.4,-2.2,1.0,8]] as const)s.put(x,z,s.q()*3,k=>{stone(k,0,-.75,0,w,1.05,w*.8,R,e,0,.1,of(d,5,8,12))})
}
const column=(s:Site,d:number)=>{const T_:C=[.56,.49,.38],n=of(d,10,20,32),drum=(k:Kit,h:number)=>{const o=new Kit(),rows:[number,number][]=[[.44,-h/2],[.46,-h/2+.05],[.44,h/2-.05],[.42,h/2]];turned(o,0,0,rows,n,L.stucco,T_,.2);if(d)for(let i=0;i<o.p.length;i+=3){const a=Math.atan2(o.p[i],o.p[i+2]),r=1-.045*(cos(a*n/2)>0?1:0);o.p[i]*=r;o.p[i+2]*=r}for(const e of [-1,1])for(let i=0;i<n;i++){const a=i/n*tau,b=(i+1)/n*tau;o.tri([0,e*h/2,0],[.43*sin(a),e*h/2,.43*cos(a)],[.43*sin(b),e*h/2,.43*cos(b)],L.stucco,tone(T_,.9))}for(let i=0;i<o.p.length;i+=3){k.p.push(o.p[i+1],o.p[i]+.40,o.p[i+2]);k.n.push(o.n[i+1],o.n[i],o.n[i+2])}k.m.push(...o.m);k.c.push(...o.c)}
 s.put(1.5,.0,.12,k=>drum(k,1.55));s.put(3.15,-.30,.42,k=>drum(k,1.05))
 // The capital has rolled a little further: two rows of leaves under a square slab.
 s.put(4.6,.45,-.5,k=>{const f=k.p.length;turned(k,0,0,[[.40,-.1],[.44,.45],[.60,.80]],n,L.stucco,T_);k.box(0,.88,0,1.24,.16,1.24,L.stucco,T_,0,1.08);for(let j=0;j<2;j++)for(let i=0;i<of(d,4,8,8);i++){const a=(i+.5*j)/8*tau,y=.02+.34*j,r=.47+.05*j,p=(u:number,o:number,h:number):P=>[(r+o)*sin(a+u),y+h,(r+o)*cos(a+u)];k.face(p(-.32,0,0),p(.32,0,0),p(.24,.07,.34),p(-.24,.07,.34),L.stucco,T_,.95);k.tri(p(-.24,.07,.34),p(.24,.07,.34),p(0,.24,.36),L.stucco,T_,[0,0],[.3,0],[.1,.2],1.1)}for(const v of [k.p,k.n])for(let i=f;i<v.length;i+=3){const y=v[i+1],z=v[i+2];v[i+1]=y*.94-z*.34+(v===k.p?.16:0);v[i+2]=y*.34+z*.94}})}

// —— Blair Atholl: the water horse ——
// Every child there knows not to climb on its back. Laid of driftwood, stick by stick, by somebody who knows horses.
const loch=(s:Site,d:number)=>{s.put(2.7,-.75,.36,k=>A.kelpie(k,d,1.18,s.q))}
const young=(s:Site,d:number)=>{s.put(1.75,-.62,.42,k=>A.kelpie(k,min(d,1),.52,s.q,0))}

// —— Kentucky: the mallard and her three ——
// They are pinned to posts under water and lie in it as deep as a duck does, not on it.
const drake:A.Feather={head:[.010,.060,.032],ring:[.56,.55,.50],breast:[.145,.062,.034],flank:[.40,.38,.33],back:[.20,.155,.11],rump:[.028,.030,.032],bill:[.46,.34,.055]},down:A.Feather={head:[.56,.37,.075],ring:[.6,.45,.1],breast:[.56,.37,.075],flank:[.56,.37,.075],back:[.235,.145,.050],rump:[.24,.15,.05],bill:[.36,.20,.06]}
const mallard=(s:Site,d:number)=>{s.put(3.5,-.35,.46,k=>{A.duck(k,d,1.52,-.50,drake);for(const x of [-.5,1.0])k.beam([x,-1.7,0],[x,.35,0],.26,L.boards,grey)});for(const [x,z,w] of [[.8,1.0,.9],[6.7,.4,1.3]] as const)s.put(x,z,1,k=>stone(k,0,-.6,0,w,.88,w*.8,[.30,.29,.26],x,0,0,of(d,6,9,13)));for(let i=0;i<of(d,20,60,130);i++){const a=i*2.4,r=.7*Math.sqrt(s.q());s.put(7.4+r*cos(a),-.4+r*sin(a),0,k=>{const h=1.3+.9*s.q(),o=.30*(s.q()-.3);k.tri([-.028,-.8,0],[.028,-.8,0],[o,h,.1*(s.q()-.5)],L.plain,tone([.13,.19,.05],.7+.7*s.q()));if(i%5===0)turned(k,o*.9,0,[[.03,h-.35],[.042,h-.3],[.042,h-.08],[.01,h-.04]],6,L.plain,[.16,.075,.03])})}}
const ducklings=(s:Site,d:number)=>{for(const [x,z,e,a] of [[1.25,.25,.46,.55],[2.85,-.45,.42,.10],[4.45,.20,.39,.38]] as const)s.put(x,z,a,k=>{A.duck(k,min(d,1),e,-.34*e,down,true);k.beam([0,-1.5,0],[0,.15,0],.14,L.boards,grey)})}

// The water of each course is where the crowd stands, so most of them are there. In Norfolk it lies on the open beach.
export const greats:Record<string,Great>={
 autumn:{num:7,name:'The lion of the bridge',big:lion,small:steps_},
 alps:{num:8,name:'The fishing bear',big:bear,small:catch_},
 jungle:{num:7,name:'The toucan',big:toucan,small:papayas},
 shore:{num:7,name:'The wreck',big:wreck,small:flotsam},
 blossom:{num:7,name:'The folded crane',big:crane_,small:chicks},
 lavender:{num:7,name:'The broken aqueduct',big:aqueduct,small:column},
 heather:{num:7,name:'The water horse',big:loch,small:young},
 bluegrass:{num:7,name:'The mallard',big:mallard,small:ducklings}
}
export {soft,lime,iron}
