// The row along the lower edge after a round: what a press begins at once, and
// the one ride that comes next, by its name. A class that is ridden once goes on
// to its next step instead.
import {coursesAt,firstHour,stops,visit} from '../../content/circuit'
import {harder,trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {challenge} from '../../content/pace'
import {on} from '../app/actions'
import {action} from '../app/flow'
import {tall,titleOf} from '../app/format'
import {onRide} from '../app/ride/listen'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import {tr} from '../../content/text'
import {mayFence} from './fence-again-page'
import {todayJumpOff,todayWords} from './today-page'
import {firstOffer,nightWaits} from './first-class-page'
import {isFirstClass,isFirstNight,jumpOffOf} from './first-class'
import {walkHome,walkWaits} from './morning-page'
import {placed} from './rosette-won'
import {lessHelp,onward} from './ladder-page'
import {useIt} from './use-it'
export type Offer={text:string,act:string,go?:()=>void}
let ready:Offer|undefined
// One fence again, by the number of its jump in the round, see fence-again.ts.
export const fenceAgain={ride:(n:number)=>mayFence(app.lastResult)?'fence'+n:''}
// A round that was taken up on its way is practice, and is compared with none.
const taken=new WeakSet<object>()
export const practised=(ride:object)=>taken.has(ride)
onRide({begin(run){if(run.from)taken.add(run.rec)}})
// The same as a briefing does, without its page.
function enter(c:Course,first?:typeof app.grandPrix,again=false){
 app.lessonAt=-1;app.round=undefined;app.grandPrix=first;app.course=c;app.briefFrom=c.circuit?'circuit':'home';app.rehearsal=false
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false
 begin(again)
}
const twin=(c:Course,site=c.circuit!.site,like=c)=>visit(c,site,like.circuit!.mount,site===like.circuit!.site?like.circuit!.sand:stops[site].sand,site===like.circuit!.site&&!!like.circuit!.floodlights,(site===like.circuit!.site?like.circuit!.hour:firstHour(site))==='evening')
// The same class one stop further. The pages of the shows go along.
function travelOn(site:number,track:number,like:Course){
 const c=twin(coursesAt(site)[track],site,like)
 Object.assign(app,{site,wild:-1,track,sand:c.circuit!.sand,mount:c.circuit!.mount});app.hour=firstHour(site)
 enter(c)
}
const further=(like:Course,track:number):Offer=>{
 const site=(like.circuit!.site+1)%stops.length
 return {act:'offer',text:tr`${stops[site].city}, ${tall(coursesAt(site)[track])} m`,go:()=>travelOn(site,track,like)}
}
export type State={clear:boolean,done:boolean,time:number,place:number,fence?:{name:string,n:number}}
export type Row=[main:Offer,...next:Offer[]]
export function offer(s:State):Row{
 const c=app.course,q=app.round,out=app.outcome
 const once=s.fence?fenceAgain.ride(s.fence.n):'',fence:Offer|undefined=once?{act:once,text:tr`Fence ${s.fence!.name} again`}:undefined
 // A jump-off is ridden again by itself, and the round before it stands. Or the class, from its first round.
 const again:Offer={act:'start',text:out?.first?tr`Jump-off again`:tr`Ride again`},whole:Offer|undefined=out?.first&&{act:'again',text:tr`Both rounds`}
 const pick=():Row=>{
  if(app.lessonAt>=0){
   const next=app.lessonAt+1
   if(s.clear&&!app.lessonAt&&nightWaits())return [{act:'first-night',text:tr`Paris, Grand Prix`},{act:'lesson1',text:tr`Lesson 2`},again]
   const used=s.clear?useIt(app.disk,app.lessonAt,app.horse):undefined
   if(used)return [used,{act:'lesson'+next,text:tr`Lesson ${next+1}`},again]
   return !s.clear?[again]:[next<lessons.length?{act:'lesson'+next,text:tr`Lesson ${next+1}`}:firstOffer()?{act:'first-class',text:tr`London, 1.10 m`}:{act:'circuit',text:tr`Grand Prix`},again]
  }
  if(q?.reason==='Championship complete')return [{act:'salute',text:tr`Closing salute`}]
  if(q&&!q.ended)return [{act:'offer',text:tr`Next round`,go:()=>{action('resume');begin()}}]
  if(q)return [{act:'comp',text:tr`Championships`}]
  if(out?.waiting)return [{act:'offer',text:tr`To the jump-off`,go:()=>{if(!todayJumpOff())enter(jumpOffOf(c),app.grandPrix)}}]
  // The first night is over: he is taken home, once. Whoever did not come round tries again first,
  // and whoever has won has nothing left to win here.
  if(walkWaits()){const home=walkHome();return s.done?[home,...(s.place===1?[]:[again,...(whole?[whole]:[])])]:[again,home]}
  // Later a short course for one more go, or the lessons, which hand over what was helped.
  if(out&&isFirstNight(c)){const on:Row=[{act:'clock',text:tr`Against the clock`},{act:'lesson1',text:tr`Lesson 2`}];return whole&&s.place===1?on:[again,...on]}
  // The class of the day has been ridden: to its page.
  const on_=onward(app.lastResult);if(on_)return on_
  if(todayWords()?.counted)return [again,{act:'today',text:tr`Class of the day`}]
  // The first class went well: a horse of his own is next.
  if(out&&isFirstClass(c)&&!app.disk.career?.state&&(s.clear||placed(s.place,out.rows.length)))return [again,{act:'career',text:tr`New career`}]
  // A fence that fell comes before any other place.
  if(fence)return [again,fence,...(whole?[whole]:[])]
  if(c.circuit&&out){
   const track=Math.max(0,coursesAt(c.circuit.site).findIndex(k=>k.id===out.class.id))
   if(track&&!challenge(c)&&s.clear&&s.place===1){const gp=coursesAt(c.circuit.site)[0];return [again,{act:'offer',text:tr`Grand Prix, ${tall(gp)} m`,go:()=>enter(twin(gp,c.circuit!.site,c))}]}
   // Whoever has won the jump-off has nothing to gain in it.
   if(whole)return s.place===1?[further(c,track),whole]:[again,whole,further(c,track)]
   const less=lessHelp(app.lastResult,s.clear);return less?[again,less,further(c,track)]:[again,further(c,track)]
  }
  const trail=trails.findIndex(t=>t.id===c.id)
  if(trail>=0){const next=trails[harder(trail)];return [again,{act:'offer',text:titleOf(next),go:()=>{app.wild=trails.indexOf(next);enter(next)}}]}
  return [again]
 }
 const row=pick();ready=row.find(o=>o.go);return row
}
on('offer',()=>ready?.go?.())
on('again',()=>enter(app.outcome!.class,undefined,true))
