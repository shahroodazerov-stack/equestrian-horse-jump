// One offer after a round: what fits what just happened, in one line, and one
// press away from the start. Everything else stands small beside it.
import {coursesAt,hours,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {challenge,goldTime} from '../../content/pace'
import {on} from '../app/actions'
import {action} from '../app/flow'
import {titleOf} from '../app/format'
import {onRide} from '../app/ride/listen'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import {tr} from '../../content/text'
import {mayFence} from './fence-again-page'
import {todayJumpOff,todayWords} from './today-page'
import {firstOffer} from './first-class-page'
import {isFirstClass} from './first-class'
import {placed} from './rosette-won'
export type Offer={text:string,act:string,again?:boolean,go?:()=>void}
let ready:Offer|undefined
// One fence again, by the number of its jump in the round, see fence-again.ts.
export const fenceAgain={ride:(n:number)=>mayFence(app.lastResult)?'fence'+n:''}
// A round that was taken up on its way is practice, and is compared with none.
const taken=new WeakSet<object>()
export const practised=(ride:object)=>taken.has(ride)
onRide({begin(run){if(run.from)taken.add(run.rec)}})
// The same as a briefing does, without its page.
function enter(c:Course,first?:typeof app.grandPrix){
 app.lessonAt=-1;app.round=undefined;app.grandPrix=first;app.course=c;app.briefFrom=c.circuit?'circuit':'home';app.rehearsal=false
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false
 begin()
}
const twin=(c:Course,site=c.circuit!.site,like=c)=>visit(c,site,like.circuit!.mount,site===like.circuit!.site?like.circuit!.sand:stops[site].sand,site===like.circuit!.site&&!!like.circuit!.floodlights,site===like.circuit!.site&&like.circuit!.hour==='evening')
// The same class one stop further. The pages of the shows go along.
function travelOn(site:number,track:number,like:Course){
 const c=twin(coursesAt(site)[track],site,like)
 Object.assign(app,{site,wild:-1,track,sand:c.circuit!.sand,mount:c.circuit!.mount});app.hour=hours(site)[0]
 enter(c)
}
const further=(like:Course,track:number):Offer=>{
 const site=(like.circuit!.site+1)%stops.length
 return {act:'offer',text:tr`Next show: ${stops[site].city}`,go:()=>travelOn(site,track,like)}
}
export type State={clear:boolean,done:boolean,time:number,place:number,gap?:number,fence?:{name:string,n:number}}
export function offer(s:State):Offer{
 const c=app.course,q=app.round,out=app.outcome
 const once=s.fence?fenceAgain.ride(s.fence.n):''
 const repeat=():Offer=>once?{act:once,text:tr`Ride fence ${s.fence!.name} again`}:{act:'start',text:tr`Again`,again:true}
 const pick=():Offer=>{
  if(app.lessonAt>=0){
   const next=app.lessonAt+1
   return !s.clear?repeat():next<lessons.length?{act:'lesson'+next,text:tr`Next: ${lessons[next].name}`}:firstOffer()?{act:'first-class',text:tr`First class: London, 1.10 m`}:{act:'circuit',text:tr`Enter a Grand Prix`}
  }
  if(q?.reason==='Championship complete')return {act:'salute',text:tr`Closing salute`}
  if(q&&!q.ended)return {act:'offer',text:tr`Next round`,go:()=>{action('resume');begin()}}
  if(q)return {act:'comp',text:tr`Championships`}
  if(out?.waiting)return {act:'offer',text:tr`Ride the jump-off`,go:()=>{if(!todayJumpOff())enter(twin(coursesAt(c.circuit!.site)[1],c.circuit!.site,c),app.grandPrix)}}
  // The class of the day has been ridden: to the sheet of the month.
  if(todayWords()?.counted)return {act:'today',text:tr`Results of the month`}
  // The first class went well: a horse of his own is next.
  if(out&&isFirstClass(c)&&!app.disk.career?.state&&(s.clear||placed(s.place,out.rows.length)))return {act:'career',text:tr`New career`}
  if(c.circuit&&out){
   const track=Math.max(0,coursesAt(c.circuit.site).findIndex(k=>k.id===out.class.id)),timed=challenge(c)
   if(timed)return !s.clear?repeat():s.time<=goldTime(c,app.horse)?further(c,track):{act:'start',text:tr`Again, ${(s.time-goldTime(c,app.horse)).toFixed(2)} s to gold`,again:true}
   // After a jump-off it is the class that is ridden again, from its first round.
   const whole=out.class.id===c.id?undefined:out.class
   if(s.clear&&s.place===1)return track?{act:'offer',text:tr`Ride the Grand Prix`,go:()=>enter(twin(coursesAt(c.circuit!.site)[0],c.circuit!.site,c))}:further(c,0)
   const text=s.clear&&s.gap?tr`Again, ${s.gap.toFixed(2)} s behind`:tr`Again`
   return whole?{act:'offer',text,again:true,go:()=>enter(whole)}:s.clear?{act:'start',text,again:true}:repeat()
  }
  const trail=trails.findIndex(t=>t.id===c.id)
  if(trail>=0&&s.clear&&s.time<=c.limit){const next=trails[(trail+1)%trails.length];return {act:'offer',text:tr`Next: ${titleOf(next)}`,go:()=>{app.wild=trails.indexOf(next);enter(next)}}}
  return s.clear?{act:'start',text:tr`Again`,again:true}:repeat()
 }
 return ready=pick()
}
// The whole round once more, for whoever does not take the offer.
export const another=(o:Offer)=>o.again||app.round||app.outcome?.waiting?'':app.outcome&&app.outcome.class.id!==app.course.id?'again':'start'
on('offer',()=>ready?.go?.())
on('again',()=>enter(app.outcome!.class))
