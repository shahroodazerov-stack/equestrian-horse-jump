// Where the last minute of a horse in the ring takes place and where the lenses stand.
// Pure geometry on the course and what is planted in the ring, so every ring can be tried
// without a picture. Points on the ground are (u, v) as in a course, z of the world is -v.
import type {Course,P} from '../../../content/courses'
import {floorOf,inside as within} from '../../../content/small'
import {entryOf,signTall} from '../../arena/entry'
import {free,open} from '../../show/ground'
import {beside,eyeAt,parade,type Side,type Stand} from '../../show/honour/place'
import {sight as over,type Eye} from '../../show/replay/shots'
import type {At} from '../../show/replay/stock'
import {mix,smooth} from './body'
const {abs,atan,hypot,max,min,PI}=Math
export type Name='alone'|'face'|'saddle'|'rug'|'walk'|'beside'|'gate'
export type Cut={shot:Name,long:number}
export const cuts:readonly Cut[]=[{shot:'alone',long:6.5},{shot:'face',long:6.5},{shot:'saddle',long:9.5},{shot:'rug',long:8},{shot:'walk',long:6.5},{shot:'beside',long:5.5},{shot:'gate',long:11.5}]
export const lasts=(l:readonly Cut[])=>l.reduce((t,c)=>t+c.long,0)
export const pace=1.42
const sight=(c:Course,a:At,b:At)=>min(over(c,a,b),open(c,a,b)),room=(c:Course,p:P)=>free(c,p[0],p[1]),gap=(a:At,b:At)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// The angle that shows so many metres above and below the middle, and to each side.
export const angle=(tall:number,wide:number,away:number,aspect:number)=>2*atan(max(tall,wide/aspect)/away)*180/PI
// The cells of the clock and the flags beside them stand on both sides of the start and the
// finish. A white pole between the lens and them is the first thing one sees.
const posts=(c:Course):P[]=>c.g.filter(g=>!g.k&&Math.abs(g.p[0])<50).flatMap(g=>[-1,1].flatMap(k=>[.14,1.75].map((o):P=>[g.p[0]+k*(g.w/2+o)*g.d[1],g.p[1]-k*(g.w/2+o)*g.d[0]])))
const wide=.27
function poles(list:P[],a:At,b:At){
 const x=b[0]-a[0],z=b[2]-a[2],long=hypot(x,z);let n=0
 for(const [u,v] of list){const dx=u-a[0],dz=-v-a[2],d=hypot(dx,dz);if(d>long+1)continue;const off=Math.abs(Math.atan2(dx*z-dz*x,dx*x+dz*z));if(off<wide+.15/max(.5,d))n+=min(3,8/max(1,d))}
 return n
}
// The outer one of each pair is a board with a word on it (web/arena/ring-line.ts), up to a metre and a
// half wide with the frame round it, and nobody looks through that. No lens stands in one, and none has
// one between itself and the pair: how many metres are free beside it, or above it.
const broad=1
export const boards=(c:Course)=>posts(c).filter((_,i)=>i%2===1).map(([u,v]):[number,number,number]=>[u,v,signTall(c.circuit?.site)??2.2])
// A board of the start or the finish that stands closer to the lens than this fills the picture.
const NEAR=1.25
export function clears(list:readonly (readonly [number,number,number])[],a:At,b:At){
 const x=b[0]-a[0],z=b[2]-a[2],long=x*x+z*z||1;let out=9
 for(const [u,v,high] of list){const t=max(0,min(1,((u-a[0])*x-(v+a[2])*z)/long)),side=hypot(a[0]+x*t-u,a[2]+z*t+v)-broad;out=min(out,t?max(side,a[1]+(b[1]-a[1])*t-high):side)}
 return out
}
type Found={at:At,room:number}
// `see` has to be free. What lies around it, `near`, only makes a place better or worse. In a narrow ring no
// place at all may lie inside the rail: then there is no room, and they look elsewhere.
function best(c:Course,list:[At,number][],see:At[],need=.35,near:At[]=[]):Found{
 const thin=posts(c),solid=boards(c),to=see[see.length>>1];let out:Found={at:list[0]?.[0]??to,room:-9},least=Infinity
 for(const [at,price] of list){if(price>=least)continue;const r=min(room(c,[at[0],-at[2]])-.55,...see.map(q=>min(sight(c,at,q),clears(solid,at,q)))),around=near.length?min(...near.map(q=>sight(c,at,q))):need;const cost=price+30*max(0,need-r)+3*max(0,min(1.5,need-around))+poles(thin,at,to)+30*max(0,NEAR-min(...solid.map(([u,v])=>hypot(u-at[0],v+at[2]))));if(cost<least){least=cost;out={at,room:r}}}
 return out
}
const inside=(c:Course,p:At)=>{const f=floorOf(c);return f.outline?within(f,p[0],p[2])>2.5:abs(p[0])<f.half-2&&p[2]>1.5-f.north&&p[2]<f.south-1.5}
const list=(c:Course,q:Stand,ahead:number[],left:number[],up:number[],price:(a:number,l:number,u:number)=>number):[At,number][]=>ahead.flatMap(a=>left.flatMap(l=>up.map((u):[At,number]=>[eyeAt(q,a,l,u),price(a,l,u)]))).filter(([p])=>inside(c,p))
// `turn` is the way he walks. The leader goes on the left of the horse, and that is where
// the lens is, so the stand is behind both of them.
export type Way={from:P,yaw:number}
export type Set={side:Side,slot:Stand,walk:Way,out:Way,eyes:Record<Name,At>,rooms:Record<Name,number>}
// Where the pair stands, and the four lenses round it. The place of the prize-giving is the first choice.
// If the board of a finish hides them there, they stand some metres further along the side.
function stood(c:Course,first:Stand){
 const f=floorOf(c)
 let out:{slot:Stand,alone:Found,face:Found,saddle:Found,rug:Found}|undefined,most=-Infinity
 for(const aside of [0,5,-5,9,-9,13,-13]){
  const to=eyeAt(first,0,aside,0),slot:Stand={at:[to[0],-to[2]],yaw:first.yaw}
  if(aside&&(!inside(c,to)||min(...[1.4,0,-1.4].map(a=>{const q=eyeAt(slot,a,0,0);return room(c,[q[0],-q[2]])}))<1))continue
  const horse=[-1.2,.3,1.4].map(a=>eyeAt(slot,a,0,1.5))
  const alone=best(c,list(c,slot,[17,20,14,23,12,26],[-6,6,-9,9,-3,3,-12,12,-16,16],[1.8,2.4,3.2,4.4,6],(a,l,u)=>.10*abs(a-17)+.05*abs(abs(l)-6)+.35*(u-1.8)),horse,.6,[-3.2,-1.6,0,1.6,3.2].flatMap(k=>[eyeAt(slot,.2,k,.4),eyeAt(slot,.2,k,1.6)]))
  const face=best(c,list(c,slot,[3.7,3.3,4.1,2.9,2.6],[-1.9,-1.5,-2.3,-2.7,-1.1,-.6,0],[1.55,1.75,2.05,2.4],(a,l)=>abs(a-3.7)+abs(l+1.9)),[eyeAt(slot,1.5,.2,1.6)],.05)
  const saddle=best(c,list(c,slot,[3.6,4.6,2.6,5.6,1.6,6.6],[6.2,5.4,7,4.8,8,4.2,3.4],[1.6,1.95,2.5,3.2],(a,l,u)=>.3*abs(a-3.6)+.3*abs(l-6.2)+(u-1.6)),[...horse,eyeAt(slot,0,1,1.3)],.15)
  const rug=best(c,list(c,slot,[-1.9,-1.2,-2.7,-.4,.5,1.4,3.6,4.6],[5.4,4.8,6.2,4.2,7.2,3.7],[1.6,1.9,2.4],(a,l,u)=>.4*abs(a+1.9)+.3*abs(l-5.4)+(u-1.6)),horse,.15)
  const least=min(alone.room,face.room,saddle.room,rug.room)
  if(least>most){most=least;out={slot,alone,face,saddle,rug}}
  if(least>0)break
 }
 return out!
}
export function setOf(c:Course,side:Side):Set{
 const f=floorOf(c),{slot,...eyes}=stood(c,parade(c,side,1).slots[0]),long=pace*12,dir=side===1?0:PI,s=side===1?1:-1
 // Eighteen metres beside the boards on that side: every place with what is against it.
 const ways:{way:Way,cost:number,mid:number}[]=[]
 for(let mid=-30;mid<=min(30,f.north-long/2-4);mid+=2){
  let least=Infinity,way:Way={from:[side*(f.half-6),-s*long/2],yaw:dir}
  for(let x=f.half-(f.outline?24:11);x<=f.half-3;x+=.5){
   // Beside the boards, not down the middle of a narrow ring.
   if(f.outline&&within(f,side*x,-mid)>13)continue
   let r=9;for(let k=-3;k<=long+3;k+=1)r=min(r,room(c,[side*x,mid+s*(k-long/2)]))
   const cost=30*max(0,(f.half<20?.95:1.5)-r)+.10*abs(f.outline?within(f,side*x,-mid)-6.5:x-f.half+5.5)+.012*abs(mid);if(cost<least){least=cost;way={from:[side*x,mid-s*long/2],yaw:dir}}
  }
  ways.push({way,cost:least,mid})
 }
 ways.sort((a,b)=>a.cost-b.cost)
 const on=(w:Way,d:number,up=1.5):At=>{const p=beside(w.from,w.yaw,d,0);return [p[0],up,-p[1]]}
 const out:Way={from:[entryOf(c),-52.5],yaw:PI}
 const {alone,face,saddle,rug}=eyes
 // The lens there has to see all of it. If it cannot, they walk somewhere else.
 let walk=ways[0].way,tripod:Found={at:[0,2,0],room:-9},least=Infinity
 for(const {way,cost} of ways.filter((w,i)=>!ways.slice(0,i).some(o=>abs(o.mid-w.mid)<6)).slice(0,6)){
  const mid:Stand={at:beside(way.from,way.yaw,pace*3.6,0),yaw:way.yaw},seen=[0,.5,1].map(t=>on(way,-3+t*(pace*6.5+4)))
  const f=best(c,list(c,mid,[1,3,-1,5,-3,7,-5,9,-8,11],[17,14.5,20,12,23,10,26,8,6.5],[1.5,2.0,2.8,3.8,5,7],(a,l,u)=>.12*abs(a-1.5)+.12*abs(l-17)+.7*(u-1.5)),seen),all=cost+30*max(0,.35-f.room)
  if(all<least){least=all;walk=way;tripod=f}if(all<1)break
 }
 const last=best(c,[1.2,0,-1.2,2.4,-2.4,3.8,-3.8,5.6,-5.6,7.4].flatMap(x=>[42,39,45,36,48,33].flatMap(z=>[1.55,2.1,2.8,3.8].map((u):[At,number]=>[[out.from[0]+x,u,z],.4*abs(x-1.2)+.25*abs(z-42)+(u-1.55)]))),[on(out,0),on(out,8),on(out,14)],.2)
 return {side,slot,walk,out,eyes:{alone:alone.at,face:face.at,saddle:saddle.at,rug:rug.at,walk:tripod.at,beside:tripod.at,gate:last.at},rooms:{alone:alone.room,face:face.room,saddle:saddle.room,rug:rug.room,walk:tripod.room,beside:9,gate:last.room}}
}
// `horse` is where the middle of him is, `yaw` where he looks, `t` from 0 to 1 in the shot.
export function lens(q:Set,name:Name,t:number,horse:At,yaw:number,aspect:number):Eye{
 const {slot,eyes}=q,slim=aspect<1,u=smooth(t),at=eyes[name],here:Stand={at:[horse[0],-horse[2]],yaw}
 const view=(at:At,to:At,tall:number,wide:number,open:number):Eye=>({at,to,fov:angle(tall,wide,gap(at,to),aspect),open})
 // A slow step towards what one looks at, or away from it.
 const step=(at:At,to:At,k:number):At=>[mix(at[0],to[0],k),mix(at[1],to[1],k*.4),mix(at[2],to[2],k)]
 if(name==='alone'){const to=eyeAt(slot,.2,0,1.95);return view(step(at,to,.10*u),to,mix(2.7,2.3,u),slim?2.2:4,.008)}
 if(name==='face'){const to=eyeAt(slot,1.42,.16,1.50);return view(step(at,to,.06*u),to,.50,slim?.55:.88,.030)}
 if(name==='saddle'){const to=eyeAt(slot,.35,.35,1.22);return view(step(at,to,.05*u),to,1.42,slim?1.7:2.5,.016)}
 if(name==='rug'){const to=eyeAt(slot,mix(-.05,-.30,u),.2,1.36);return view(step(at,to,.10*u),to,mix(1.22,1.05,u),slim?1.5:1.9,.018)}
 if(name==='walk'){const to=eyeAt(here,.0,.1,1.62);return view(at,to,2.05,slim?2.3:3.6,.014)}
 if(name==='beside'){const e=eyeAt(here,5.6-.5*u,1.5,1.52),to=eyeAt(here,.75,.42,1.50);return view(e,to,.98,slim?1.0:1.7,.024)}
 // They go away from the lens, and it stays where it is.
 const x=q.out.from[0],to:At=[mix(x,horse[0],.3),1.7,60];return view(at,to,2.7,slim?2.4:4.6,.008)
}
