// The round behind a line of the sheet. The sheet says how a rider of the list went:
// faults and a time. Here somebody rides that course on that horse in the simulation,
// again and again with other dice and another pace, until a round has the same faults
// and as good as the same time. That one can be watched, and it says when he was at
// which fence. Nothing about the sheet changes by it.
//
//   find(…)     the whole search at once, for scripts and the worker
//   search(…)   the same in small pieces, for a page that has other things to do
//   mountOf(…)  the horse of a rider of the list as the simulation knows one
import {dice} from '../../../content/people'
import {packAssists} from '../../../content/ride-events'
import type {Course} from '../../../content/courses'
import type {Mount} from '../../../content/horse'
import {Rider,skills} from '../../../tools/riding/players'
import {along} from '../../contest'
import {natureOf,type Mount as Listed} from '../../rivals'

import {Run} from '../../run'
import type {Ground,Ride} from '../../vault'
import {measured} from '../riding'

// `status` as on the sheet: 0 came home, 1 eliminated, 2 retired. `from` is the fence that
// closes the first phase: then the clock of the second one is what counts.
export type Want={faults:number,time:number,status:number,from?:number}
export type Look=Course['entry']
export type More={core:WebAssembly.Module,version?:number,ground?:Ground}
// `stretch` is what the clock of the ride has to be taken times to end on the sheet.
export type Found={ride:Ride,stretch:number,tries:number}
// More than this and a clock would be seen to run wrong.
export const most=.015
// Near enough to stop: a tenth of a second in a jump-off.
const enough=.0025
export const budget=48

// A horse of the list has one number and what it is good at. The list counts from the
// beginner's horse to the Olympic one, the simulation from a decent national horse at 50,
// and nobody is entered who can't jump the height. Whoever rides it knows it well.
export function mountOf(h:Listed):Mount{
 const n=natureOf(h),q=h[2],r=dice('mount',h[0]),of=(x:number)=>Math.round(Math.min(98,42+.56*x))
 return {power:of(n.power),scope:of(q+4),care:of(n.care),courage:of(n.courage),temper:Math.round(38+24*r()),stamina:of(n.stamina),stride:Math.round(38+24*r()),strength:of(q),suppleness:of(q),rideability:of(n.rideability),technique:of(q),trust:of(q+4)}
}
// When the round began and ended that is on the sheet, in ticks.
export function clockOf(ride:Pick<Ride,'events'|'ticks'|'result'>,from?:number){
 const e=from===undefined?undefined:ride.events.filter(q=>q.index===from&&(q.type===4||q.type===6)).at(-1),end=ride.ticks
 return {from:e?.tick??end-Math.round(ride.result.time*120),end}
}
export const timeOf=(ride:Ride,from?:number)=>{const c=clockOf(ride,from);return from===undefined?ride.result.time:(c.end-c.from)/120}

// What a metre a second more in the plan of the rider makes on the whole way.
const answers=.95,quiet=5.78
export function* search(course:Course,want:Want,mount:Mount,look:Look,seed:number|string,tries:number,more:More):Generator<undefined,Found|undefined>{
 if(want.status||!(want.time>0))return
 const r=dice('watch',seed,course.id),version=more.version??measured,c:Course=look?{...course,entry:look}:course,len=want.from===undefined?course.len:course.len*(1-along(course,want.from))
 const goal=len/want.time,gates=course.g.flatMap((g,i)=>g.k===1&&!g.alt?[i]:[]),rails=Math.floor(want.faults/4)
 let best:Found|undefined,off=0,n=0,sum=0
 for(let k=0;k<tries;k++){
  // The first tries ride as planned. Later ones look a little to both sides.
  const fast=Math.min(2,Math.max(-1.2,(goal-quiet-off)/answers+(k<2?0:.09*(r()-.5)*Math.min(4,k/4))))
  const run=new Run(more.core,c,0,packAssists(skills.near.help),0,0,undefined,{version,mount,ground:more.ground}),rider=new Rider(course,skills.near,Math.floor(r()*1e9),fast)
  // As many mistakes as there are rails on the sheet. The sheet doesn't say at which fence.
  const slips=new Set<number>();while(slips.size<Math.min(rails,gates.length))slips.add(gates[Math.floor(r()*gates.length)])
  const how=r()
  if(slips.size)rider.slip=i=>slips.has(i)?how<.5?{eye:r()<.5?-.42:.42}:{late:.14+.1*r()}:undefined
  const till=120*Math.min(course.limit*2,want.time*1.25+(want.from===undefined?0:course.limit)+12)
  // A rail too many and the rest of the round is not worth riding.
  while(!run.finished&&run.s[0]<till&&run.s[27]<=want.faults&&!run.s[28]){run.step(rider.ride(run.s));if(run.s[0]%60===0)yield}
  if(!run.finished)continue
  const ride=run.finish(0),time=timeOf(ride,want.from);if(ride.result.status!==1)continue
  sum+=len/time-answers*fast;off=sum/++n-quiet
  if(Math.abs(ride.result.score-want.faults)>.01)continue
  const stretch=want.time/time
  if(Math.abs(stretch-1)<=most&&(!best||Math.abs(stretch-1)<Math.abs(best.stretch-1)))best={ride,stretch,tries:k+1}
  if(best&&Math.abs(best.stretch-1)<=enough)break
 }
 return best
}
export function find(course:Course,want:Want,mount:Mount,look:Look,seed:number|string,tries:number,more:More):Found|undefined{
 const s=search(course,want,mount,look,seed,tries,more)
 for(;;){const n=s.next();if(n.done)return n.value}
}
