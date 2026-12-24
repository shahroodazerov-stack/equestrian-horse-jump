// A loose horse on a line it does not leave, over a pole and three fences. All
// of it is written over the way that the body has come and not over time, so the
// feet stay where they stand whatever the pace does, and any place of a round
// can be drawn again, slowly. The canter is that of `run.ts`. The jump follows
// from what must be true: the body flies a parabola and turns evenly in the air,
// and the feet pass each rail as high as the rules say.
import {V,clip,mix} from '../../mesh'
import {ease,type Foot,type Wish} from '../loose'
import {paces} from './run'
import type * as T from 'three'

const {PI,sin,cos,max,min,abs,hypot,sqrt,round}=Math,g=9.81
export type Line=(p:number)=>{x:number,z:number,heading:number}
// Near hind, near fore, off hind, off fore, on the right lead.
const beat=[0,.29,.29,.55] as const,down=paces.canter.down,rest=[-.710,.699,-.710,.699] as const,side=[-.144,-.146,.144,.146] as const,spine=1.22
// How it jumps. `neat` folds the forelegs and rounds the back, `flat` comes from
// too much pace, `deep` and `long` from where it stood off, each from 0 to 1.
// Clearances are metres between a foot and the rail it is closest to.
export type Manner={neat:number,flat:number,deep:number,long:number}
export type Fence={at:number,high:number,wide:number,rise?:number}
type Stance={on:number,off:number,f:number,flex?:number}
type Key=[p:number,v:number,slope:number]
type Leap={J:number,leaves:number,lands:number,first:number,ends:number,air:number,fence:Fence,m:Manner,y:Key[],pitch:Key[],fold:{fore:readonly [number,number],hind:readonly [number,number],kick:readonly [number,number]},touch:[number,number][][]}
const soft=(u:number)=>{const x=clip(u);return x*x*x*(x*(6*x-15)+10)}
function along(k:readonly Key[],p:number){
 if(p<=k[0][0])return k[0][1];const e=k[k.length-1];if(p>=e[0])return e[1]
 let i=1;while(p>k[i][0])i++;const [a,y0,m0]=k[i-1],[b,y1,m1]=k[i],h=b-a,t=(p-a)/h,t2=t*t,t3=t2*t
 return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*y1+(t3-t2)*h*m1
}
export const takeOff=(high:number)=>1.28+.38*high,landing=(high:number)=>1.42+.36*high
export type Runway=ReturnType<typeof runway>
// `k` is the length of its legs, 1 for a grown horse. All places are metres.
export function runway(from:number,v:number,k=1){
 const feet:Stance[][]=[[],[],[],[]],strides:{p:number,L:number,jump?:Leap}[]=[],leaps:Leap[]=[],s={p:from,v,next:0,halt:undefined as number|undefined}
 const length=(v:number)=>(1.75+.345*v)*k
 function stride(p:number,L:number){strides.push({p,L});for(let i=0;i<4;i++){const on=p+beat[i]*L;feet[i].push({on,off:on+down*L,f:on+.5*down*L+rest[i]*k})}s.next=p+L}
 stride(from-length(v)*1.5,length(v));stride(s.next,length(v))
 // To the last touch before a fence, in strides that fit into the room that is left, all of the same length.
 function until(p:number,v:number){const room=p-s.next,n=max(room>1.5*k?1:0,round(room/length(v)));if(n>0)stride(s.next,room/n);if(n>1)return false
  // The hind feet are on their way to the take-off before the horse has made up its mind.
  for(const [i,on,f] of [[0,p-.03,p-.25*k],[2,p+.05,p-.09*k]] as const)feet[i].push({on,off:on+1,f});return true}
 // The last stance of a foot is changed only while it is still in the air.
 const swap=(i:number,q:Stance)=>{const l=feet[i],last=l[l.length-1];if(last&&last.on>=q.on-.35)l.pop();l.push(q)}
 // The body between the last touch behind and the first in front.
 function leap(q:Fence,off:number,m:Manner,front:number,hind:number,next?:number):Leap{
  const {at:R,high:h,wide:w}=q,fh=R-off,land=landing(h)+.25*m.flat-.20*m.deep+.10*m.long,f1=R+w+land,J=fh+.16*k,leaves=fh+1.18*k,lands=f1-1.02*k,ends=f1+1.0*k,len=lands-leaves
  const up=clip(.05+.37*h+.12*m.deep-.10*m.flat,.06,.68),dive=clip(.02+.30*h+.05*m.deep-.05*m.flat,.04,.60),y0=.735*k*sin(up)-.03,y1=.69*k*sin(dive)+.01
  // Belly and folded legs have to pass over it, but no horse hangs in the air, and one that lets its knees hang
  // needs more room for the same rail.
  const n=clip(m.neat-.55*m.flat-.50*m.deep),knees=mix(.36,.76,n),over=h+.05+mix(.46,spine-knees,.6)*k-spine*k+max(-.03,.55*front),apex=min(max(over-(y0+y1)/2,g/8*(len/max(4.4,s.v))**2),g/8*(len/3.9)**2),time=sqrt(8*apex/g),air=min(len/time,max(4.4,s.v)),lift=g/8*(len/air)**2,y=lift
  const a0=(y1-y0+4*y)/len,a1=(y1-y0-4*y)/len,turn=-(up+dive)/len
  const Y:Key[]=[[J-1.0*k,0,0],[J,-.055,.02],[leaves,y0,a0],...[.25,.5,.75].map(u=>[leaves+u*len,mix(y0,y1,u)+4*y*u*(1-u),(y1-y0+4*y*(1-2*u))/len] as Key),[lands,y1,a1],[f1-.12*k,-.045,-.02],[f1+.62*k,-.01,.05],[ends+1.4*k,0,0]]
  const P:Key[]=[[J-1.0*k,0,0],[J-.25*k,-.035,.10],[J+.12*k,.08*up/.5,.42*up/.5],[leaves,up,turn*.8],[lands,-dive,turn],[f1-.10*k,-dive*.62,.35*dive],[ends,.055,.05],[ends+1.4*k,0,0]]
  const l:Leap={J,leaves,lands,first:f1,ends,air,fence:q,m,y:Y,pitch:P,fold:{fore:[mix(.24,.50,n),knees],hind:[mix(-1.02,-1.20,n),mix(.40,.68,n)],kick:[mix(-1.12,-1.52,n),mix(.44,.86,n)]},touch:[[],[],[],[]]}
  // Two hind feet close together, far under the body. Then one forefoot, the
  // other a little further on, and the hind feet beside their prints.
  const hinds=[J-.03,J+.05],prints=[fh-.09*k,fh+.07*k];[0,2].forEach((i,j)=>swap(i,{on:hinds[j],off:leaves-.05+.07*j,f:prints[j],flex:.7}))
  feet[1].push({on:lands,off:f1-.26*k,f:f1});feet[3].push({on:f1-.36*k,off:f1+.44*k,f:f1+.62*k})
  leaps.push(l);strides.push({p:J,L:ends-J,jump:l});s.next=ends;if(next===undefined)stride(ends,length(s.v));else until(next,s.v)
  // The height at which each foot passes each of the two rails.
  const rise=q.rise??0,rails:[number,number][]=w>.2?[[R,h-rise],[R+w,h]]:[[R,h]]
  for(let i=0;i<4;i++){
   const fore=i%2===1,c=fore?front:hind,late=(i>1?.018:0),need=rails.map(([x,y],j)=>[x,y+.055+late+(fore?(c<0&&rails.length>1&&j===1?max(.03,c+.05):c):(j===0&&rails.length>1?max(c+.06,.03):c))] as const)
   for(const [x,y] of need){let p=lands,best=9;for(let a=J;a<ends;a+=.02){const q=swingAt(i,a,l,false);if(q&&q.y>.12&&abs(q.x-x)<best){best=abs(q.x-x);p=a}}const now=swingAt(i,p,l,false);if(now&&best<.10)l.touch[i].push([p,y-now.y])}
   l.touch[i].sort((a,b)=>a[0]-b[0])
  }
  return l
 }
 const leapAt=(p:number)=>{for(let i=leaps.length-1;i>=0;i--)if(p>=leaps[i].J-1.0*k&&p<=leaps[i].ends+1.4*k)return leaps[i];return undefined}
 // From the horse to the world and back, along the line.
 const placed=(x:number,y:number,p:number,yb:number,th:number)=>{const u=x*k,w=(y-spine)*k,c=cos(th),q=sin(th);return {x:p+u*c-w*q,y:spine*k+yb+u*q+w*c}}
 // Where a foot is that is on its way over a fence, along and above the line.
 function swingAt(i:number,p:number,l:Leap,exact=true){
  const list=feet[i];let n=list.length-1;while(n>0&&list[n].on>p)n--
  const a=list[n],b=list[n+1];if(!a||p<=a.off)return {x:a?.f??p,y:0,flex:0,u:0,air:0};if(!b)return undefined
  const u=(p-a.off)/(b.on-a.off),fore=i%2===1,over=b.on>l.lands-.1&&a.off<l.leaves+.2,yb=along(l.y,p),th=along(l.pitch,p);if(!over)return undefined
  const fold=l.fold
  let x:number,y:number,flex:number,w:number,d=0
  if(fore){
   // Up under the chest with the push, and out to the ground when the head goes down.
   const up=soft((p-a.off)/(l.J+.80*k-a.off)),out=soft((p-mix(l.leaves,l.lands,.46))/(b.on-mix(l.leaves,l.lands,.46)+.05)),q=placed(mix(fold.fore[0]+(i===3?.05:0),1.16,out),mix(fold.fore[1]+(i===3?.03:0),.36,out),p,yb,th),start=soft((p-a.off)/(.75*k)),end=soft((p-(b.on-.62*k))/(.62*k))
   x=mix(mix(a.f,q.x,start),b.f,end);y=mix(q.y*start,0,end);flex=mix(mix(.5,1.78,up),.10,soft(out*1.05));w=start*(1-end)
  }else{
   const mid=soft((p-l.leaves)/(.55*(l.lands-l.leaves))),open=soft((p-mix(l.leaves,l.lands,.62))/(l.first-.25-mix(l.leaves,l.lands,.62))),under=soft((p-(l.first-.12))/(b.on-l.first+.10)),
    far=[mix(-1.42,fold.hind[0],mid),mix(.22,fold.hind[1],mid)],kick=[mix(far[0],fold.kick[0],open),mix(far[1],fold.kick[1],open)],q=placed(mix(kick[0],-.48,under),mix(kick[1],.40,under),p,yb,th),start=soft((p-a.off)/(.62*k)),end=soft((p-(b.on-.50*k))/(.50*k))
   x=mix(mix(a.f,q.x,start),b.f,end);y=mix(q.y*start,0,end);flex=mix(mix(mix(.75,1.30,start),1.55,open),.15,soft(under*1.15));w=start*(1-end)
  }
  if(exact){const t=l.touch[i];if(t.length){const [p0,d0]=t[0],[p1,d1]=t[t.length-1];d=p<=p0?d0*soft((p-a.off)/(p0-a.off)):p>=p1?d1*soft((b.on-p)/(b.on-p1)):mix(d0,d1,ease((p-p0)/(p1-p0||1)))}}
  // It touches the ground only where it is going to stand.
  return {x,y:max(0,y+d,min(.12,.35*min(abs(x-a.f),abs(b.f-x)))),flex,u,air:w}
 }
 // One picture. `t` moves only what lives by itself.
 function wish(p:number,line:Line,ground:(x:number,z:number)=>number):{place:T.Vector3,heading:number,sway:NonNullable<Wish['sway']>,bend:NonNullable<Wish['bend']>,feet:[Foot,Foot,Foot,Foot],arch:[number,number],leap?:Leap,air:number}{
  let i=strides.length-1;while(i>0&&strides[i].p>p)i--
  const now=strides[i],L=now.L,phase=now.jump?0:(p-now.p)/L,l=leapAt(p),a=2*PI*phase,c=paces.canter
  // How much of the canter is in it: none from the last touch to the first stride after.
  const go=l?p<l.J?1-ease((p-(l.J-.8*k))/(.8*k)):ease((p-l.ends)/(1.2*k)):1,run=s.halt===undefined?go:go*ease((s.halt-p)/(1.1*k))
  const here=line(p),y=(run*c.rise*cos(a+.80)-.010*run)*k+(l?along(l.y,p):0),cp=run*c.pitch*cos(a-.75),jp=l?along(l.pitch,p):0,stop=s.halt===undefined?0:soft((p-(s.halt-1.0))/.95)
  const pitch=cp+jp-.075*stop,u=l?(p-l.leaves)/(l.lands-l.leaves):-1,crest=l?ease((u+.05)/.45)*ease((1.12-u)/.45):0,rise=l?ease((p-l.J)/(.7*k))*ease((.40-u)/.45):0,fall=l?ease((u-.70)/.35)*ease((l.ends+.2-p)/(.8*k)):0,m=l?.m,big=l?clip(l.fence.high/1.1):0
  // Neck and head: up with the push, long and down over the rail, up to catch
  // the landing. One that runs flat has its head up and its back down.
  const bend:[number,number,number,number]=[2.2*pitch+run*.075*cos(a+.75)+big*(.03*rise-crest*mix(.10,.40,m?.neat??0)*(1-.8*(m?.flat??0))+.16*fall)-.55*jp+.22*stop,0,0,-run*.070*cos(a-.70)+big*(crest*(.10+.22*(m?.flat??0))-.10*fall)-.10*stop]
  const arch:[number,number]=[big*(.05*rise+crest*.13*(m?.neat??0)*(1-.7*(m?.flat??0))-.10*ease((u-.62)/.3)*ease((l?l.first+.5-p:0)/.6)),big*crest*.030*(m?.neat??0)*(1-.7*(m?.flat??0))]
  const out=[0,1,2,3].map(i=>{
   const list=feet[i];let n=list.length-1;while(n>0&&list[n].on>p)n--
   const a=list[n],b=list[n+1],fore=i%2===1,world=(f:number,y:number)=>{const q=line(f),z=side[i]*k;return V(q.x+z*sin(q.heading),ground(q.x,q.z)+y,q.z+z*cos(q.heading))},yaw=(f:number)=>line(f).heading
   if(p<=a.off||!b){const late=ease(((p-a.on)/(a.off-a.on)-.68)/.32)*(s.halt===undefined||b?1:0);return {at:world(a.f,0),flex:(a.flex??c.heel)*late,yaw:yaw(a.f)}}
   const over=l&&b.on>l.lands-.1&&a.off<l.leaves+.2?swingAt(i,p,l):undefined
   if(over)return {at:world(over.x,over.y),flex:over.flex,yaw:yaw(over.x)}
   const u=clip((p-a.off)/(b.on-a.off)),e=soft(u)*.42+ease(u)*.58,h=(l&&b.on<l.J+.2&&!fore?.10:c.lift[+fore])*k*sin(PI*u**.82)**2,x=mix(a.f,b.f,e);let lift=h
   // Small things on the way are stepped over.
   for(const q of low)if(abs(x-q.at)<.35)lift=max(lift,(q.high+.06)*ease((.35-abs(x-q.at))/.2))
   return {at:world(x,lift),flex:(a.flex??c.heel)*(1-ease(u*1.1))+c.flex[+fore]*sin(PI*u**.70)-.12*c.flex[+fore]*ease((u-.70)/.16)*(1-ease((u-.9)/.1)),yaw:yaw(x)}
  }) as [Foot,Foot,Foot,Foot]
  return {place:V(here.x,ground(here.x,here.z),here.z),heading:here.heading,sway:[0,y,0,run*c.roll*-sin(a),pitch,run*-.05],bend,feet:out,arch,leap:l,air:l&&p>l.leaves&&p<l.lands?clip(u):0}
 }
 const low:Fence[]=[]
 return {state:s,feet,strides,leaps,low,stride,until,leap,wish,length,
  // How fast the body goes along the line at this place, if it canters at `v`.
  speed(p:number,v:number){const l=leapAt(p);if(!l||p<l.J-.2)return v;const k_=ease((p-l.J+.2)/(l.leaves-l.J+.2))*(1-ease((p-l.lands)/(l.ends-l.lands)));return mix(v,l.air,k_)},
  // It puts all four feet into the ground and stands before it.
  stop(at:number){
   const cut=(i:number,q:Stance)=>{const f=feet[i];while(f.length&&f[f.length-1].on>s.p)f.pop();const last=f[f.length-1];if(last&&last.off>q.on-.12)last.off=max(s.p,q.on-.30);f.push(q)}
   s.halt=at;cut(1,{on:at-.50,off:at+9,f:at+.70*k+.10});cut(3,{on:at-.26,off:at+9,f:at+.70*k+.26});cut(0,{on:at-.42,off:at+9,f:at-.71*k+.30});cut(2,{on:at-.30,off:at+9,f:at-.71*k+.42})
  }}
}
void hypot
