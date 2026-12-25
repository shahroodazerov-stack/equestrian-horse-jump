// The round behind a line of the sheet. The sheet says how a rider of the list went:
// faults and a time. Here somebody rides that course on that horse in the simulation,
// again and again with other dice and another pace, until a round has the same faults
// and as good as the same time. That one can be watched, and it says when he was at
// which fence. Nothing about the sheet changes by it.
//
//   find(…)     the whole search at once, for scripts and the worker
//   search(…)   the same in small pieces, for a page that has other things to do
import {dice} from '../../../content/people'
import {packAssists,presets} from '../../../content/ride-events'
import type {Course} from '../../../content/courses'
import type {Mount} from '../../../content/horse'
import {skills} from '../../../tools/riding/players'
import {walk} from '../../../tools/riding/walk'
import {ownBody} from '../../ride/core'
import {Run} from '../../run'
import type {Ground,Ride} from '../../vault'
import {measured} from '../riding'
import {aboard,sheeted} from './aboard'

// `status` as on the sheet: 0 came home, 1 eliminated, 2 retired. `from` is the fence that
// closes the first phase: then the clock of the second one is what counts.
export type Want={faults:number,time:number,status:number,from?:number}
export type Look=Course['entry']
// `near` is how far the time may be off where no sheet says it: the guest in your own ring
// has ridden what is seen there, see ../home/guest.ts. Then a rail that would not fall in
// half of the tries has stayed up.
export type More={core:WebAssembly.Module,version?:number,ground?:Ground,near?:number}
// `stretch` is what the clock of the ride has to be taken times to end on the sheet.
export type Found={ride:Ride,stretch:number,tries:number}
// More than this and a clock would be seen to run wrong.
export const most=.015
// Near enough to stop: a tenth of a second in a jump-off.
const enough=.0025
export const budget=48

// When the round began and ended that is on the sheet, in ticks.
export function clockOf(ride:Pick<Ride,'events'|'ticks'|'result'>,from?:number){
 const e=from===undefined?undefined:ride.events.filter(q=>q.index===from&&(q.type===4||q.type===6)).at(-1),end=ride.ticks
 return {from:e?.tick??end-Math.round(ride.result.time*120),end}
}
export const timeOf=(ride:Ride,from?:number)=>{const c=clockOf(ride,from);return from===undefined?ride.result.time:(c.end-c.from)/120}

// What a metre a second more in the plan of the rider makes on the whole way, and how fast
// he is without. From version 25 on hand, seat and leg are his own, and on his own nobody of
// the scripted riders gets faster than 6.5 metres a second. The best of the list do, so hand
// and seat are left to the horse. On the horse of 26 even that is not enough, and a mistake
// on purpose seldom costs a rail. There somebody holds a leg, a little more or a little less,
// and the horse does the rest. For a round with rails it is one that takes less care of its
// legs. Nothing of it is seen from outside. On the horse of 30 nobody gets over a big fence without
// a leg of his own, and the best of the list go round a jump-off faster than the help can. There the
// best of the scripted riders does everything himself, slowly or fast.
const saddle=(version:number)=>version>=30?{who:skills.near,answers:.72,quiet:6.27,slowest:-2,quickest:1.9}:version<25?{who:skills.near,answers:.95,quiet:5.78,slowest:-1.2,quickest:2}:
 version<ownBody?{who:{...skills.near,help:{...presets.expert,balance:true,seat:true}},answers:.95,quiet:5.78,slowest:-1.2,quickest:2}:
 {who:skills.pace,answers:1.05,quiet:6.27,slowest:-1.25,quickest:.75}
const careless=(m:Mount,rails:number,version:number):Mount=>({...m,care:Math.max(5,m.care-(version>=30?30:15)*rails)})
export function* search(course:Course,want:Want,mount:Mount,look:Look,seed:number|string,tries:number,more:More):Generator<undefined,Found|undefined>{
 if(want.status||!(want.time>0))return
 const r=dice('watch',seed,course.id),version=more.version??measured,{who,answers,quiet,slowest,quickest}=saddle(version),c:Course=look?{...course,entry:look}:course,way=walk(course),len=want.from===undefined?course.len:way.at[way.at.length-1]-way.stops[want.from].at
 const goal=len/want.time,gates=course.g.flatMap((g,i)=>g.k===1&&!g.alt?[i]:[]),rails=Math.floor(want.faults/4)
 const under=version<ownBody?mount:careless(mount,rails,version)
 let best:Found|undefined,clean:Found|undefined,off=0,n=0,sum=0;yield
 for(let k=0;k<tries;k++){
  // The first tries ride as planned. Later ones look a little to both sides.
  const fast=Math.min(quickest,Math.max(slowest,(goal-quiet-off)/answers+(k<2?0:.09*(r()-.5)*Math.min(4,k/4))))
  const run=new Run(more.core,c,0,packAssists(who.help,version),0,0,undefined,{version,mount:under,ground:more.ground}),rider=aboard(course,who,Math.floor(r()*1e9),fast);yield
  // As many mistakes as there are rails on the sheet. The sheet doesn't say at which fence.
  const slips=new Set<number>();while(slips.size<Math.min(rails,gates.length))slips.add(gates[Math.floor(r()*gates.length)])
  const how=r()
  if(slips.size&&version<ownBody)rider.slip=i=>slips.has(i)?how<.5?{eye:r()<.5?-.42:.42}:{late:.14+.1*r()}:undefined
  const till=120*Math.min(course.limit*2,want.time*1.25+(want.from===undefined?0:course.limit)+12)
  // A rail too many and the rest of the round is not worth riding.
  while(!run.finished&&run.s[0]<till&&run.s[27]<=want.faults&&!run.s[28]){run.step(rider.ride(run.s));if(run.s[0]%40===0)yield}
  yield;if(!run.finished)continue
  const ride=sheeted(run),time=timeOf(ride,want.from);if(ride.result.status!==1)continue;yield
  sum+=len/time-answers*fast;off=sum/++n-quiet
  const stretch=want.time/time
  if(Math.abs(ride.result.score-want.faults)>.01){
   if(more.near&&ride.result.score<want.faults&&Math.abs(stretch-1)<=more.near&&(!clean||Math.abs(stretch-1)<Math.abs(clean.stretch-1)))clean={ride,stretch,tries:k+1}
   if(clean&&!best&&k>=tries/2)break
   continue
  }
  if(Math.abs(stretch-1)<=(more.near??most)&&(!best||Math.abs(stretch-1)<Math.abs(best.stretch-1)))best={ride,stretch,tries:k+1}
  if(best&&Math.abs(best.stretch-1)<=(more.near?most:enough))break
 }
 return best??clean
}
export function find(course:Course,want:Want,mount:Mount,look:Look,seed:number|string,tries:number,more:More):Found|undefined{
 const s=search(course,want,mount,look,seed,tries,more)
 for(;;){const n=s.next();if(n.done)return n.value}
}
