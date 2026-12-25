// What the photographer at the ring has of a round: up to three pictures, each with its
// tick and with the facts that stand under it. Only what the ride kept is read, so the
// same ride always gives the same pictures. He sells what he has: a rail on its way down
// is a picture, and so is a horse that stopped. Two of them are taken when the clock has
// stopped: the walk on a long rein after a clear round, and the rider who sits on the
// ground and looks after the horse. Their ticks lie behind the end of the ride.
import {fordsOf,label,type Course} from '../../../content/courses'
import {Ends,Happens as H} from '../../../content/ride-events'
import {fenceKind,type FenceKind} from '../../show/moments'
import type {RideEvent} from '../../sim'
import type {Ride} from '../../vault'
import type {Style} from './places'

export type Kind='effort'|'close'|'rail'|'stop'|'turn'|'last'|'walk'|'fall'
// `gate` is the fence in the course, `num` what stands on it. `tall` and `wide` in metres.
// Of a turn `from` is the fence behind him and `seconds` how long it took. `style` is where he
// stood, written down once the picture is taken.
export type Shot={tick:number,kind:Kind,gate:number,num:string,fence:FenceKind|'ford',tall:number,wide:number,last?:1,from?:string,seconds?:number,style?:Style}
type Taken=Pick<Ride,'c'|'ticks'|'result'>&{events:readonly RideEvent[]}
type Effort={i:number,lift:number,down:number,touch?:RideEvent,blow?:number,rail?:RideEvent,u:number,v:number,to:[number,number],took?:number}
const {abs,min,max,acos,PI}=Math

function efforts(r:Taken):Effort[]{
 const out:Effort[]=[];let now:Effort|undefined
 for(const e of r.events){
  if(e.type===H.TakeOff)out.push(now={i:e.index,lift:e.tick,down:e.tick+100,u:e.u,v:e.v,to:[e.u,e.v],...(e.jump?.takeOff===undefined?{}:{took:e.jump.takeOff})})
  if(!now||e.index!==now.i)continue
  if(e.type===H.Landing){now.down=e.tick;now.to=[e.u,e.v]}
  else if(e.type===H.Rattle){now.blow??=e.tick;if(!now.touch||e.value>now.touch.value)now.touch=e}
  else if(e.type===H.Rail&&!now.rail)now.rail=e
 }
 return out
}
const about=(c:Course,i:number)=>{
 const g=c.g[i],ford=c.mode===2&&(c.land?c.fords??[]:fordsOf(c)).includes(g.num),end=c.g.filter(q=>q.k).at(-1)!.num
 return {gate:i,num:label(g).replace(' • wide',''),fence:ford?'ford' as const:fenceKind(g),tall:g.h,wide:g.l,...(g.num===end?{last:1 as const}:{})}
}
// Degrees between the way over one fence and the way over the next.
const bend=(c:Course,a:number,b:number)=>{const p=c.g[a].d,q=c.g[b].d;return acos(max(-1,min(1,p[0]*q[0]+p[1]*q[1])))*180/PI}
export const round=(x:number,d=2)=>+x.toFixed(d)
// Seconds after the finish at which he walks, with the hand at the neck, and seconds after a
// fall at which the rider has sat up, see web/show/way-out.ts and web/people/ride-fall.ts.
export const strolls=8.8,sits=3.5

// `most` pictures, the best first. A round that was not worth the way to the fence, or
// a test without fences, has none. `sun` is the way the light falls along the ground: of two
// fences of the same size he has gone to the one that is jumped into the light.
export function shots(r:Taken,most=3,sun?:readonly [number,number]):Shot[]{
 const c=r.c;if(c.mode===1||!r.ticks)return []
 const all=efforts(r).filter(e=>c.g[e.i]?.k),tallest=max(0,...all.map(e=>c.g[e.i].h)),clear=r.result.status===Ends.Complete&&!r.result.score
 const dark=(i:number)=>sun?.7*max(0,.2+c.g[i].d[0]*sun[0]-c.g[i].d[1]*sun[1]):0
 const found:(Shot&{n:number})[]=[],add=(n:number,kind:Kind,tick:number,i:number,more:Partial<Shot>={})=>{found.push({n:n-dark(i),kind,tick:max(1,kind==='walk'||kind==='fall'?Math.round(tick):min(r.ticks-1,Math.round(tick))),...about(c,i),...more})}
 const air=(e:Effort,k:number)=>e.lift+k*(e.down-e.lift)
 for(const e of all){
  const g=c.g[e.i]
  // The tick is the one of the first blow. From there on `shoot.ts` waits until one sees the
  // pole fall. The ride says that it is down when it has left its cups or lies on the
  // ground, and by then he has gone on.
  // Where the ride ends in that moment nobody sees it come down.
  if(e.rail&&e.rail.tick<r.ticks-20){add(8+g.h,'rail',Math.min(e.blow??1e9,e.rail.tick-1),e.i);continue}
  if(g.k===2){add(4.5,'effort',air(e,.5),e.i);continue}
  // The biggest effort: height counts most, then the width, then how far off he left the ground.
  add(5+3*(g.h/(tallest||1)-.9)+.8*g.l+.3*min(1,max(0,(e.took??1.8)-1.8)),'effort',air(e,.44),e.i)
  if(e.touch)add(6+min(1,e.touch.value*8),'close',max(e.lift+20,min(e.down-14,e.touch.tick)),e.i)
 }
 for(const e of r.events)if(e.type===H.Refusal&&c.g[e.index]?.k)add(7.5+c.g[e.index].h,'stop',e.tick+4,e.index)
 if(clear&&all.length){const e=all.at(-1)!;add(5.9,'last',air(e,.42),e.i);if(c.mode!==2)add(5.75,'walk',r.ticks+120*strolls,e.i)}
 // Nobody asks for this one, and it is sold like any other.
 const fell=r.events.find(e=>e.type===H.RiderFall)
 if(fell&&c.mode!==2){const i=c.g[fell.index]?.k?fell.index:r.events.filter(e=>e.tick<=fell.tick&&c.g[e.index]?.k).at(-1)?.index;if(i!==undefined)add(9.5,'fall',fell.tick+120*sits,i)}
 // The shortest way round, only where there was one to be ridden: a turn of more than a
 // quarter in less time than any other of its kind. From one landing to the next take-off
 // it takes ten seconds to thirteen in the courses of the game.
 const turns=all.slice(1).map((e,k)=>({a:all[k],b:e,deg:bend(c,all[k].i,e.i),s:(e.lift-all[k].down)/120})).filter(t=>t.deg>115&&t.s>1.2&&t.s<14)
 const quick=turns.sort((a,b)=>a.s/a.deg-b.s/b.deg)[0]
 // A jump-off is won there. In a first round it is one picture among others.
 if(quick)add((clear?5.6:4.2)+(all.length<10?2:0),'turn',quick.a.down+.55*(quick.b.lift-quick.a.down),quick.b.i,{from:label(c.g[quick.a.i]).replace(' • wide',''),seconds:round(quick.s,1)})
 // One picture of a fence, one of a kind, and never two within a second and a half.
 const out:(Shot&{n:number})[]=[]
 for(const q of found.sort((a,b)=>b.n-a.n||a.tick-b.tick))if(out.length<most&&out.every(p=>(p.gate!==q.gate||p.kind==='walk'||q.kind==='walk')&&p.kind!==q.kind&&abs(p.tick-q.tick)>180))out.push(q)
 return out.map(({n,...q})=>q)
}
// How much one of them is worth beside the others of a weekend.
export const value=(s:Pick<Shot,'kind'|'tall'>,place=0,of=1)=>({rail:4,stop:4,fall:4.2,close:3.4,last:3.2,effort:3.6,turn:2.6,walk:2.9})[s.kind]+1.5*s.tall+(place===1?3:place&&place<=3?2:place&&place<=of/4?.8:0)
