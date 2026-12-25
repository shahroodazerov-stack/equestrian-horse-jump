// A red squirrel out of one piece of oak, sitting up with its acorn: fur cut in
// locks that lap over each other, a tail combed out with the gouge, ears with their
// winter tufts. It looks towards the fence (against x), z runs towards the rider. d as in great-fences.ts.
import type {C,Kit,P} from '../wild-houses'
import {lap,loft,stump} from './carvings'
import {H,form} from './crafted'
import {round_} from './wings'
import {limb,mix3,tone} from './place-kit'

const {sin,cos,PI,max,min,abs,floor}=Math,tau=2*PI
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)},hash=(a:number,b:number)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-floor(v)}
type Row=readonly [number,number,number,number]
// [x, y, half height, half width]: from the rump up to the neck, the head from behind out to the nose, the tail from its root to its tip.
const body:readonly Row[]=[[.60,.56,0,0],[.52,.64,.20,.22],[.36,.84,.40,.40],[.18,1.12,.47,.45],[.05,1.42,.43,.40],[-.05,1.70,.34,.335],[-.12,1.92,.265,.275],[-.18,2.08,.225,.240],[-.24,2.22,.15,.16],[-.27,2.29,0,0]]
const skull:readonly Row[]=[[-.09,2.25,0,0],[-.12,2.26,.13,.13],[-.22,2.30,.235,.225],[-.38,2.325,.275,.262],[-.53,2.295,.250,.248],[-.66,2.225,.185,.192],[-.77,2.155,.125,.132],[-.855,2.115,.088,.092],[-.905,2.100,.050,.056],[-.925,2.095,0,0]]
const brush:readonly Row[]=[[.42,.62,.08,.09],[.70,.58,.17,.15],[1.00,.76,.29,.23],[1.17,1.14,.40,.30],[1.13,1.58,.46,.33],[1.01,2.00,.46,.34],[.98,2.40,.42,.32],[1.08,2.72,.35,.27],[1.31,2.92,.26,.20],[1.55,2.88,.17,.14],[1.70,2.70,.09,.08],[1.75,2.54,0,0]]
export const squirrel=(k:Kit,d:number,{fur=[.34,.105,.034],belly=[.68,.46,.205],tail=[.44,.165,.058],bark=[.155,.115,.080],seed=0}:{fur?:C,belly?:C,tail?:C,bark?:C,seed?:number}={})=>{
 stump(k,d,.98,.47,bark,3.4+seed,.55,1.2)
 // Locks across and down, each a little different in depth and colour.
 const lock=(a:number,v:number,across:number,down:number)=>{const x=a/tau*across,y=v*down,row=floor(y),q=lap(x,y);return {q,own:hash(floor(x+.5*(row%2)),row+seed)}}
 const front=(a:number)=>max(0,cos(a))
 loft(k,of(d,12,22,46),of(d,12,22,46),body,H.wood,(a,v)=>{const {q,own}=lock(a,v,22,17);return tone(mix3(mix3(fur,[fur[0]*.62,fur[1]*.55,fur[2]*.6],ease(.55,1,-cos(a))*.55),belly,ease(.42,.70,front(a))*ease(.12,.26,v)),(d?.70+.42*q:1)*(.88+.24*own))},
 (a,v)=>{if(!d)return 0;const {q,own}=lock(a,v,22,17);return (.030*q-.012)*(.7+.6*own)})
 // The head: a broad forehead, full cheeks, a hollow in front of each eye, a pale chin and a dark nose.
 loft(k,of(d,10,20,38),of(d,8,16,32),skull,H.wood,(a,v)=>{const {q,own}=lock(a,v,24,12),chin=ease(.35,.75,front(a))*ease(.25,.45,v)*(1-ease(.93,.97,v)),c=mix3(mix3(fur,[fur[0]*.70,fur[1]*.62,fur[2]*.7],ease(.6,1,-cos(a))*.5),belly,chin);return mix3(tone(c,(d?.78+.30*q:1)*(.90+.20*own)),[.028,.018,.014],ease(.935,.965,v)*ease(.3,-.2,cos(a)))},
 (a,v)=>{if(!d)return 0;const {q,own}=lock(a,v,24,12),s=abs(sin(a)),side=s**6;return (.016*q-.006)*(1-ease(.70,.9,v))*(.6+.8*own)+side*(.030*Math.exp(-(((v-.50)/.10)**2))*ease(-.5,.3,cos(a))-.022*Math.exp(-(((v-.70)/.07)**2))*ease(.4,-.2,cos(a)))-.016*Math.exp(-(((v-.90)/.022)**2))*ease(.2,.9,cos(a))})
 // The tail: long locks from its root to its tip, and along both edges they stand out like flames.
 loft(k,of(d,10,22,42),of(d,12,34,68),brush,H.wood,(a,v)=>{const {q,own}=lock(a,v,15,17);return tone(mix3(tail,[tail[0]*1.25,tail[1]*1.55,tail[2]*1.6],.55*ease(.5,1,abs(cos(a)))*(.4+.6*q)),(d?.60+.58*q:1)*(.84+.32*own))},
 (a,v)=>{if(!d)return 0;const {q,own}=lock(a,v,15,17),edge=ease(.72,1,abs(cos(a))),wave=.012*sin(a*38+v*26);return ((.060+.085*edge)*q-.030)*(.6+.8*own)*ease(0,.10,v)*(1-.72*ease(.58,.90,v))+wave*(1-q)})
 for(const z of [-1,1]){
  // Haunch, foot and toes.
  const n=of(d,8,14,26),m=of(d,6,10,19);form(k,n,m,(u,v)=>{const a=u*tau,b=v*PI,{q,own}=lock(a,v,13,11),r=1+(d?(.075*q-.03)*(.6+.8*own)*sin(b):0);return [.20+.43*r*sin(b)*sin(a)-.10*cos(b),.93-.47*r*cos(b),z*(.27+.215*r*sin(b)*cos(a)*z)]},H.wood,(u,v)=>{const {q,own}=lock(u*tau,v,13,11);return tone(fur,(d?.70+.42*q:1)*(.88+.24*own))})
  limb(k,[[.30,.555,z*.33],[.02,.565,z*.36],[-.26,.555,z*.35],[-.40,.545,z*.33]],.115,.085,of(d,5,8,12),tone(fur,.86),.10,H.wood)
  for(let i=0;i<of(d,0,4,4);i++){const o=(i-1.5)*.052;limb(k,[[-.36,.565,z*.33+o],[-.47,.575,z*.33+o*1.25],[-.56,.525,z*.33+o*1.4]],.036,.022,of(d,4,5,8),tone(fur,.74),.08,H.wood);if(d>1)limb(k,[[-.55,.530,z*.33+o*1.4],[-.60,.518,z*.33+o*1.45],[-.625,.488,z*.33+o*1.45]],.016,.003,5,[.045,.036,.030],.02,H.horn)}
  // Arms, bent at the elbow, and the fingers that hold the acorn.
  limb(k,[[-.10,1.74,z*.27],[-.23,1.60,z*.35],[-.35,1.48,z*.36],[-.52,1.50,z*.29],[-.70,1.60,z*.205]],.135,.062,of(d,5,9,14),tone(fur,.96),.14,H.wood)
  for(let i=0;i<of(d,0,3,4);i++){const y=1.655-.062*i;limb(k,[[-.68,1.60-.012*i,z*.205],[-.79,y,z*.215],[-.885,y-.012,z*.185],[-.945,y-.03,z*.125]],.032,.020,of(d,4,5,8),tone(fur,.70),.06,H.wood)}
  // Ears that stand and look half forward, hollow in front, each with a tuft that ends like a brush.
  const w=of(d,6,12,20),h=of(d,4,9,16),ear=(v:number,o:number,f:number):P=>{const e=.80*o,g=f*.6;return [-.285+.05*v+e*.72+g*-.69,2.47+.40*v,z*(.135+.055*v+e*.69+g*.72)]}
  form(k,w,h,(u,v)=>{const a=u*tau,r=.185*(1-v**2.2)*(.80+.35*sin(PI*min(1,v*1.3)))+.010,f=sin(a)*z;return ear(v,r*cos(a),(f>0?-.25*f*(1-v):f)*r*.62)},H.wood,(u,v)=>{const f=sin(u*tau)*z;return f>.1?tone(mix3(fur,belly,.55),.50+.30*v):tone(fur,.84)})
  for(let i=0;i<of(d,2,5,11);i++){const s=hash(i,3+z)-.5,t=hash(i,9+z)-.5,c=ear(.82,.07*s,.03*t),e=ear(1.24+.24*hash(i,5),.10*s,.05*t);limb(k,[c,[(c[0]+e[0])/2+.015*s,(c[1]+e[1])/2,(c[2]+e[2])/2+.03*t],e],.024,.004,of(d,3,4,6),tone(fur,.42+.35*(s+.5)),.05,H.wood)}
  // The eye: black glass in a pale ring.
  const ex=-.575,ey=2.365,ez=z*.196;if(d)limb(k,Array.from({length:of(d,5,9,15)},(_,i)=>{const a=i/of(d,4,8,14)*tau;return [ex+.070*cos(a),ey+.064*sin(a),ez+z*(.026-.012*cos(a)*-1)] as P}),.017,.017,of(d,4,5,8),tone(belly,.95),.05,H.wood);round_(k,ex,ey,ez,.062,.058,.052,H.glass,[.006,.005,.004],of(d,7,14,22),of(d,5,9,14))
 }
 // Whiskers would break in the first winter; the carver left them out. The acorn is as large as its head.
 const m=of(d,8,14,26),low_=.14,sink=(r:readonly Row[])=>r.map(([x,y,a,b])=>[x-.03,y-low_,a,b] as const);loft(k,m,of(d,5,7,12),sink([[-.90,1.335,0,0],[-.90,1.355,.018,.018],[-.90,1.40,.060,.060],[-.90,1.50,.138,.138],[-.90,1.64,.182,.182],[-.90,1.78,.186,.186],[-.90,1.86,.160,.160]]),H.wood,(a,v)=>tone([.46,.285,.075],.84+.22*v+(d?.07*sin(a*23):0)))
 loft(k,m,of(d,6,10,20),sink([[-.90,1.735,.170,.170],[-.90,1.745,.212,.212],[-.90,1.80,.226,.226],[-.90,1.88,.208,.208],[-.90,1.96,.140,.140],[-.90,2.00,.045,.045],[-.89,2.05,.026,.026],[-.875,2.11,.022,.022],[-.87,2.15,.008,.008]]),H.wood,(a,v)=>{const {q,own}=lock(a,1-v,18,9);return tone([.170,.110,.050],(d?.60+.60*q:1)*(.85+.3*own))},(a,v)=>d&&v>.08&&v<.62?.018*lock(a,1-v,18,9).q:0)
}

