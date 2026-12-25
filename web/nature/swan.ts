// A mute swan carved in limewood and painted white, wings half raised as he does
// when he means to keep a pond for himself. Every feather of the wing is a piece of
// its own. He looks towards the fence (against x), z runs towards the rider. d as in great-fences.ts.
import {L,type C,type Kit,type P} from '../wild-houses'
import {lap,loft} from './carvings'
import {H,form} from './crafted'
import {round_} from './wings'
import {limb,mix3,tone} from './place-kit'

const {sin,cos,PI,max,min,floor,hypot}=Math,tau=2*PI
const of=<X>(d:number,...v:readonly [X,X,X])=>v[d]
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)},hash=(a:number,b:number)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-floor(v)}
// [x, y, half height, half width] from the tail over the back and up the neck to the bill.
const body=[[1.66,1.36,0,0],[1.54,1.32,.06,.11],[1.30,1.22,.16,.23],[.95,1.08,.31,.38],[.50,.94,.44,.50],[.02,.88,.50,.55],[-.40,.92,.47,.50],[-.70,1.06,.38,.40],[-.86,1.29,.275,.295],[-.88,1.56,.195,.205],[-.78,1.84,.150,.155],[-.65,2.12,.128,.130],[-.60,2.38,.118,.118],[-.68,2.60,.115,.112],[-.84,2.73,.122,.112],[-1.00,2.72,.128,.118],[-1.13,2.645,.100,.098],[-1.22,2.585,.068,.074],[-1.25,2.565,0,0]] as const
// One feather: a keel from its root to its round tip, both vanes falling away from it, a little hollow towards the end.
const feather=(k:Kit,d:number,o:P,dir:P,out:P,long:number,wide:number,curl:number,t:C)=>{
 const n=of(d,2,4,6),w=hypot(...dir)||1,D=dir.map(v=>v/w) as P,dot=D[0]*out[0]+D[1]*out[1]+D[2]*out[2],N0=out.map((v,i)=>v-dot*D[i]) as P,m=hypot(...N0)||1,N=N0.map(v=>v/m) as P,S:P=[D[1]*N[2]-D[2]*N[1],D[2]*N[0]-D[0]*N[2],D[0]*N[1]-D[1]*N[0]]
 const at=(v:number,s:number):P=>{const b=wide*(v<.55?.62+.38*sin(v/.55*PI/2):Math.sqrt(max(0,1-((v-.55)/.45)**2.4))),lift=.055*wide*2*(1-s*s*1.0)-curl*v*v*long-.16*wide*s*s*v;return [0,1,2].map(i=>o[i]+D[i]*v*long+S[i]*s*b+N[i]*lift) as P}
 form(k,2,n,(u,v)=>at(v,2*u-1),H.paint,(u,v)=>tone(t,(u===.5?1.06:.90)*(.80+.24*v)),false)
}
export const swan=(k:Kit,d:number,{white=[.80,.775,.70],bill=[.66,.215,.030],nest=[.34,.265,.130],seed=0}:{white?:C,bill?:C,nest?:C,seed?:number}={})=>{
 const lock=(a:number,v:number)=>{const fine=ease(.40,.58,v),x=a/tau*(fine>.5?14:18),y=v*(fine>.5?46:30),q=lap(x,y);return {q,own:hash(floor(x+.5*(floor(y)%2)),floor(y)+seed),deep:.024-.016*fine}}
 loft(k,of(d,10,22,44),of(d,16,40,84),body,H.paint,(a,v)=>{const {q,own}=lock(a,v),dusk=mix3(white,[.42,.36,.24],.30*ease(.5,1,cos(a))*(1-ease(.40,.55,v)));return tone(mix3(dusk,[.60,.47,.28],.22*ease(.72,.95,v)),(d?.80+.24*q:1)*(.94+.10*own))},(a,v)=>{if(!d)return 0;const {q,own,deep}=lock(a,v);return (deep*q-.4*deep)*(.7+.6*own)*(1-ease(.88,.96,v))})
 for(const f of [-1,1]){
  // The arm goes up from the shoulder and back; the feathers hang from it in three rows, the longest underneath.
  const arm=(u:number):P=>[-.46+.10*u+1.02*u*u,1.18+1.02*u-.42*u*u,f*(.40+.17*sin(PI*min(1,u*.8))-.10*u*u)],N=(u:number):P=>[-.10,.22+.10*u,f*.97]
  const rows=[[of(d,7,13,17),1.14,.125,.00],[of(d,0,11,15),.74,.110,.030],[of(d,0,9,14),.40,.088,.058]] as const
  rows.forEach(([n,long,wide,out],r)=>{for(let i=0;i<n;i++){const u=(i+.35)/n,h=hash(i+seed*7,r*5+f),o=arm(u),e=N(u),th=-.52+.86*u+.10*(h-.5)+.05*r,l=long*(.72+.42*sin(PI*min(1,u*.9+.12)))*(.94+.12*h);feather(k,d,[o[0]+e[0]*out,o[1]+e[1]*out-.02*r,o[2]+e[2]*out],[cos(th),sin(th),-f*(.10+.10*u)],e,l,wide*(.9+.2*h),.10+.10*u,tone(white,.94+.10*h))}})
  limb(k,Array.from({length:of(d,4,7,11)},(_,i)=>{const p=arm(i/of(d,3,6,10)),e=N(0);return [p[0]-.01,p[1]-.005,p[2]+e[2]*.030] as P}),.082,.040,of(d,5,9,14),white,.10,H.paint)
  if(d)for(let i=0;i<of(d,0,14,30);i++){const u=.96*hash(i,3+f+seed),v=hash(i,8+f+seed),o=arm(u),e=N(u);feather(k,1,[o[0]+e[0]*.10-.03+.08*v,o[1]+.05-.14*v,o[2]+e[2]*.092],[cos(-.5+.8*u),sin(-.5+.8*u),-f*.12],e,.15+.05*v,.048,.12,tone(white,.92+.14*v))}
  round_(k,-1.045,2.752,f*.098,.027,.027,.022,H.glass,[.006,.005,.005],of(d,6,9,14),of(d,4,6,9))
  // The black mask from the eye to the bill.
  limb(k,[[-1.045,2.745,f*.094],[-1.13,2.690,f*.086],[-1.215,2.625,f*.064]],.020,.036,of(d,4,6,9),[.016,.015,.015],.02,L.plain)
 }
 loft(k,of(d,7,14,24),of(d,3,8,14),[[-1.17,2.615,.074,.080],[-1.24,2.575,.066,.074],[-1.34,2.515,.047,.066],[-1.45,2.450,.033,.064],[-1.53,2.405,.024,.054],[-1.565,2.385,.010,.028],[-1.572,2.380,0,0]],L.plain,(a,v)=>mix3(tone(bill,.86+.20*sin(a+1)),[.018,.016,.016],max(ease(.12,.0,v),ease(.90,.97,v))))
 round_(k,-1.185,2.690,0,.052,.048,.045,L.plain,[.018,.016,.016],of(d,7,12,18),of(d,5,8,12))
 // He stands on his nest: reeds pulled together over many springs, grey below, this year's on top.
 form(k,of(d,10,20,34),of(d,3,6,9),(u,v)=>{const a=u*tau,r=(1.36-.62*v**1.7)*(1+.10*sin(a*3+seed)+.05*sin(a*7+v*5));return [.16+r*1.12*sin(a),-.75+1.32*v**.8+.05*sin(a*5+v*9),r*.92*cos(a)]},L.thatch,(_u,v)=>tone(nest,.30+.75*v))
 for(let i=0;i<of(d,8,70,150);i++){const a=i*2.39996,h=hash(i,1+seed),g=hash(i,2+seed),r=.62+.76*h,y=.50-.92*max(0,r-.74)**1.25,t=a+1.35*(g<.5?1:-1)+.5*(h-.5),l=.42+.55*g,p=(s:number):P=>[.16+r*1.12*sin(a)+s*l*sin(t),y+.05+.10*(hash(i,4)-.35)*Math.abs(s)*2-.10*s*s,r*.92*cos(a)+s*l*cos(t)];limb(k,[p(-.5),p(0),p(.5)],.013,.009,of(d,3,3,5),tone(nest,.55+1.0*hash(i,6)),.02,L.thatch)}
}
