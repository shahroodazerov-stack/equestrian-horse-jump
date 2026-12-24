// Where the last minute of a horse in the ring takes place and where the lenses stand.
// Pure geometry on the course and what is planted in the ring, so every ring can be tried
// without a picture. Points on the ground are (u, v) as in a course, z of the world is -v.
import type {Course,P} from '../../../content/courses'
import {entryOf} from '../../arena/entry'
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
type Found={at:At,room:number}
function best(c:Course,list:[At,number][],see:At[],need=.35):Found{
 let out:Found={at:list[0][0],room:-9},least=Infinity
 for(const [at,price] of list){const r=min(room(c,[at[0],-at[2]])-.55,...see.map(q=>sight(c,at,q)));const cost=price+30*max(0,need-r);if(cost<least){least=cost;out={at,room:r}}}
 return out
}
const inside=(p:At)=>abs(p[0])<42&&abs(p[2])<57.5
const list=(q:Stand,ahead:number[],left:number[],up:number[],price:(a:number,l:number,u:number)=>number):[At,number][]=>ahead.flatMap(a=>left.flatMap(l=>up.map((u):[At,number]=>[eyeAt(q,a,l,u),price(a,l,u)]))).filter(([p])=>inside(p))
// `turn` is the way he walks. The leader goes on the left of the horse, and that is where
// the lens is, so the stand is behind both of them.
export type Way={from:P,yaw:number}
export type Set={side:Side,slot:Stand,walk:Way,out:Way,eyes:Record<Name,At>,rooms:Record<Name,number>}
export function setOf(c:Course,side:Side):Set{
 const slot=parade(c,side,1).slots[0],long=pace*12,dir=side===1?0:PI,s=side===1?1:-1
 // Eighteen metres beside the boards on that side.
 let walk:Way={from:[side*38,-s*long/2],yaw:dir},least=Infinity
 for(let x=33;x<=41;x+=.5)for(let mid=-30;mid<=30;mid+=2){
  let r=9;for(let k=-3;k<=long+3;k+=1)r=min(r,room(c,[side*x,mid+s*(k-long/2)]))
  const cost=30*max(0,1.5-r)+.10*abs(x-38.5)+.012*abs(mid);if(cost<least){least=cost;walk={from:[side*x,mid-s*long/2],yaw:dir}}
 }
 const on=(w:Way,d:number,up=1.5):At=>{const p=beside(w.from,w.yaw,d,0);return [p[0],up,-p[1]]}
 const out:Way={from:[entryOf(c),-52.5],yaw:PI},horse=[-1.2,.3,1.4].map(a=>eyeAt(slot,a,0,1.5))
 const alone=best(c,list(slot,[21,24,18,27,15],[-6,6,-9,9,-3,3,-13,13],[2.4,3.6,5.2,7.5],(a,l,u)=>.12*abs(a-22)+.05*abs(abs(l)-7)+.35*(u-2.4)),horse)
 const face=best(c,list(slot,[3.9,4.3,3.5],[3.0,2.4,3.6],[1.62],(a,l)=>abs(a-3.9)+abs(l-3)),[eyeAt(slot,1.5,.2,1.6)],.1)
 const saddle=best(c,list(slot,[3.6,4.6,2.6,5.6],[6.2,5.4,7,4.8],[1.6,1.95],(a,l,u)=>.3*abs(a-3.6)+.3*abs(l-6.2)+(u-1.6)),[...horse,eyeAt(slot,0,1,1.3)],.15)
 const rug=best(c,list(slot,[-1.9,-1.2,-2.7,-.4],[5.4,4.8,6.2],[1.6,1.9],(a,l,u)=>.4*abs(a+1.9)+.3*abs(l-5.4)+(u-1.6)),horse,.15)
 const mid:Stand={at:beside(walk.from,walk.yaw,pace*3.6,0),yaw:walk.yaw},seen=[0,.5,1].map(t=>on(walk,-3+t*(pace*6.5+4)))
 const tripod=best(c,list(mid,[1,3,-1,5,-3,7,-5],[17,14.5,20,12,23],[1.5,2.0,2.8,3.8],(a,l,u)=>.12*abs(a-1.5)+.12*abs(l-17)+.7*(u-1.5)),seen)
 const last=best(c,[0,1.2,-1.2,2.4,-2.4].flatMap(x=>[41,38.5,43.5,36].flatMap(z=>[1.55,2.1,2.8].map((u):[At,number]=>[[out.from[0]+x,u,z],.5*abs(x-1.2)+.3*abs(z-41)+(u-1.55)]))),[on(out,0),on(out,8),on(out,14)],.2)
 return {side,slot,walk,out,eyes:{alone:alone.at,face:face.at,saddle:saddle.at,rug:rug.at,walk:tripod.at,beside:tripod.at,gate:last.at},rooms:{alone:alone.room,face:face.room,saddle:saddle.room,rug:rug.room,walk:tripod.room,beside:9,gate:last.room}}
}
// `horse` is where the middle of him is, `yaw` where he looks, `t` from 0 to 1 in the shot.
export function lens(q:Set,name:Name,t:number,horse:At,yaw:number,aspect:number):Eye{
 const {slot,eyes}=q,slim=aspect<1,u=smooth(t),at=eyes[name],here:Stand={at:[horse[0],-horse[2]],yaw}
 const view=(at:At,to:At,tall:number,wide:number,open:number):Eye=>({at,to,fov:angle(tall,wide,gap(at,to),aspect),open})
 // A slow step towards what one looks at, or away from it.
 const step=(at:At,to:At,k:number):At=>[mix(at[0],to[0],k),mix(at[1],to[1],k*.4),mix(at[2],to[2],k)]
 if(name==='alone'){const to=eyeAt(slot,.2,0,2.35);return view(step(at,to,.10*u),to,mix(4.4,3.9,u),slim?3:6,.006)}
 if(name==='face'){const to=eyeAt(slot,1.62,.10,1.66);return view(step(at,to,.06*u),to,.62,slim?.62:1.0,.030)}
 if(name==='saddle'){const to=eyeAt(slot,.35,.35,1.22);return view(step(at,to,.05*u),to,1.42,slim?1.7:2.5,.016)}
 if(name==='rug'){const to=eyeAt(slot,mix(-.05,-.30,u),.2,1.36);return view(step(at,to,.10*u),to,mix(1.22,1.05,u),slim?1.5:1.9,.018)}
 if(name==='walk'){const to=eyeAt(here,.2,.1,1.95);return view(at,to,2.5,slim?2.6:4.2,.012)}
 if(name==='beside'){const e=eyeAt(here,5.6-.5*u,1.5,1.52),to=eyeAt(here,.75,.42,1.50);return view(e,to,.98,slim?1.0:1.7,.024)}
 // They go away from the lens, and it stays where it is.
 const x=q.out.from[0],to:At=[mix(x,horse[0],.3),1.9,62];return view(at,to,3.3,slim?2.6:5.2,.008)
}
