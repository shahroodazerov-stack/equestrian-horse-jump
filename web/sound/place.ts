import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {atHome} from '../../content/home'
import {St} from '../../content/ride-events'
import {people,biggest} from './answers'
// Who is there and what it sounds like to stand among them. The size comes from
// the stands, and a class below 1.30 m is ridden before the lunch break: three in
// ten have not come yet.
export type Place={size:number,hall:boolean,
 // Nobody is there but the trainer: no stand, no bell and no applause.
 alone:boolean,
 // How far single people stand out, and how much of it is one great mass.
 near:number,mass:number}
export const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const known=new WeakMap<Course,Place>()
export function placeOf(c:Course):Place{
 let p=known.get(c)
 if(!p){
  const top=c.g.reduce((n,g)=>g.k===1?Math.max(n,g.h):n,0),alone=atHome(c),size=people(c)*(c.mode!==2&&c.mode!==1&&top<1.3?.7:1)
  const stop=stops[c.circuit?.site??0],hall=!alone&&c.mode!==2&&!stop.sides&&!stop.place
  known.set(c,p={size,hall,alone,near:hall?0:1-smooth(.3,.72,size),mass:smooth(.4,.9,size)})
 }
 return p
}
// Seconds from a fall until the rider sits up, the same as in web/people/crowd-mood.ts.
export const sitsUp=2.6
// How much the stand talks at this tick, 0 for a hush to 1 for a break between two
// rounds. Only the state of the ride decides, so a seek finds the same mood.
export function talk(s:Float32Array,c:Course){
 if(c.mode===1)return .3
 const jumps=c.g.length>1,next=s[24]
 if(!jumps||c.mode===2)return .6
 // The rider lies on the ground: not a sound until he sits up, and low voices then.
 if(s[St.Down]>0)return .45*smooth(sitsUp+.8,sitsUp+3.4,s[St.Down])
 if(s[29]===8||s[29]===5)return 0
 // The last seconds before the first fence, wherever the start line is.
 if(!s[30]&&s[28]<1){
  const a=c.g[0].p,b=c.g[1].p,line=s[25]<0?Math.hypot(a[0]-s[1],a[1]-s[2])+Math.hypot(b[0]-a[0],b[1]-a[1]):Math.hypot(b[0]-s[1],b[1]-s[2])
  // They fall quiet over about two seconds, one side of the ring after the other.
  // In a hall of forty by eighty metres he comes through the gate and has only three seconds left to that fence.
  const whole=Math.hypot(a[0]-c.spawn[0],a[1]-c.spawn[1])+Math.hypot(b[0]-a[0],b[1]-a[1])
  return .1+.9*smooth(1.7,Math.max(2.4,Math.min(4.1,whole/5)),line/Math.max(5,s[4]))
 }
 let down=0,fresh=0
 for(let i=0;i<c.g.length;i++){
  const t=s[64+i]
  if(!t)continue
  down++;fresh=Math.max(fresh,Math.exp(-Math.max(0,s[0]-Math.abs(t))/1100))
 }
 const faults=s[27],last=lastOf(c),done=s[30]/Math.max(1,c.g.length-2)
 if(next===last&&s[27]<=4)return faults?.3:0
 // Behind the last fence nothing can go wrong any more.
 if(next>last)return .95
 // Between the lines they talk about what they have seen. They stop when he turns to
 // the next fence, and in front of a combination and over the biggest oxer they stop
 // altogether. From the middle of a clear round on they talk less after every fence,
 // until nobody dares to say a word two fences from home.
 const g=c.g[next],left=s[19]>=0?0:Math.max(0,Math.hypot(g.p[0]-s[1],g.p[1]-s[2])-2)/Math.max(3,s[4])
 const clear=!faults&&!s[28],tense=clear?smooth(.35,.88,done):0
 const open=Math.min(1,.88-.66*tense+.04*Math.min(3,down)+.1*Math.min(2,s[28])),hush=(g.part||next===biggest(c)?.02:.16)*(1-tense)
 // A rail that has just come down is talked about even before the next fence.
 return Math.max(hush+(open-hush)*smooth(1.2,2.8,left),.55*fresh+.12)
}
const lasts=new WeakMap<Course,number>()
function lastOf(c:Course){
 let i=lasts.get(c)
 if(i===undefined){i=c.g.length-1;while(i>0&&(!c.g[i].k||c.g[i].alt))i--;lasts.set(c,i)}
 return i
}
