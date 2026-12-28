// The weekend as the pages use it: what is on, the warm-up, what the opening
// class showed, when you start and what is to be beaten. The rules are in
// weekend.ts, the words in content/season-weekend.ts. Nothing here changes the
// career except `warmed`.
//
//   scales(c,horses)     before K.arrive: the three choices, with their classes
//   timetable(c)         the days and what each class gives to the next
//   warmUp(c,h)          the ring and the goals, before the first round of the day
//   count(goals,…)       after every fence of the warm-up
//   warmed(c,h,w,…)      when it is over
//   mountFor(c,h)        the horse as it goes into the class
//   learned(c)           after the opening class
//   startOf(c)           after K.enter
//   toBeat(c)            before the round
import {visit} from '../../content/circuit'
import {places,type Show} from '../../content/season-plan'
import type {Mount} from '../../content/horse'
import {dice} from '../../content/people'
import type {Course} from '../../content/courses'
import * as T from '../../content/season-weekend'
import * as K from '../career'
import {courseOf,type Class} from '../contest'
import type {Memory,Round} from './facts'
import * as W from './weekend'
import {floorAt,floorOf} from '../../content/small'
import type {Hand} from './hand/habit'
import {taughtBy} from './hand/saddle'
import type {Recall} from './recall/rules'
import {older,strain,versionFor} from './riding'
import {drilled} from './training'

type Lang=T.Lang
const here=(c:K.Career)=>{const v=c.state!.visit,s=K.visiting(c);return v&&s?{v,s,list:K.classes(s)}:undefined}
export type Scale={much:T.Much,name:string,about:string,classes:number,fees:number,days:number}
// `horses` are those that come along. A scale that has the same classes as the
// one before it is left out.
export function scales(c:K.Career,s:Show,horses:number[],l:Lang=T.tongue()):Scale[]{
 const y=c.state!,go=y.horses.filter(h=>horses.includes(h.id)),list=K.classes(s),can=list.map(k=>!K.classOpen(c,s,k)&&go.some(h=>K.fits(h,k))),out:Scale[]=[]
 for(const much of T.muches){
  const on=list.filter((_,i)=>can[i]&&W.chosen(list,i,much,q=>can[q]));if(!on.length||out.at(-1)?.classes===on.length)continue
  out.push({much,name:T.muchName[much][l],about:much==='grand'&&on.some(k=>k.seats)?T.grandLine[l]:T.muchAbout[much][l],classes:on.length,fees:on.reduce((n,k)=>n+K.feeOf(c,s,k),0),days:new Set(on.map(k=>k.day)).size})
 }
 return out
}
export type Entry={i:number,cls:Class,day:string,role:T.Role,name:string,gives:string,on:boolean,done:boolean,next:boolean,warm:boolean}
export function timetable(c:K.Career,l:Lang=T.tongue()):Entry[]{
 const o=here(c);if(!o)return []
 const {v,s,list}=o,may=K.mayRide(c,s,list),big=W.bigOf(list,i=>!!v.done[i]||may(i)),first=list.map((_,i)=>i).filter(i=>v.done[i]||may(i))[0]
 return list.map((cls,i)=>{const role=i===first&&i!==big&&W.roleOf(list,i,big)==='more'?'opening':W.roleOf(list,i,big);return {i,cls,day:T.dayName(cls.day,l),role,name:T.roleName[role][l],gives:T.gives(role,list[big]?.day??4,l),on:!!v.done[i]||may(i),done:!!v.done[i],next:i===v.next,warm:!!v.warm?.some(q=>q.day===cls.day)}})
}

// --- Warm-up ------------------------------------------------------------------
export type Warm={course:Course,goals:T.Goal[],say:{goal:string,why:string}[],day:number,tall:number}
// Before the first class of a day, once for each horse. Nothing if it is done
// already, or if the class is one that has no ring beside it.
export function warmUp(c:K.Career,h:number,m?:Memory,l:Lang=T.tongue()):Warm|undefined{
 const o=here(c);if(!o||o.v.live?.me.length)return
 const {v,s,list}=o,y=c.state!,k=list[v.next],horse=y.horses.find(q=>q.id===h);if(!k||!horse||!K.fits(horse,k)||v.warm?.some(q=>q.day===k.day&&q.h===h)||v.done.some((d,i)=>d?.horse===h&&list[i].day===k.day))return
 const at=places[s.place],ring=W.ringOf(s,v.season,k);if(!ring||at.site===undefined)return
 const rounds=(m?.facts??[]).filter((f):f is Round=>f.k==='round'&&f.h===h),goals=W.goalsOf({ring,course:courseOf(s,v.season,k,0),tall:k.tall,mount:K.bodyOf(y,horse),rounds,city:p=>places[p]?.city??'',seed:Math.floor(dice(y.seed,'warm',v.season,s.id,k.day,h)()*1e9)})
 const course:Course={...visit(ring,at.site,horse.look,at.sand,false),entry:{mount:horse.look,rider:y.rider,name:y.name,team:y.team,horse:horse.name},name:at.city+' · '+T.warmName[l],mode:0}
 return {course,goals,say:goals.map(g=>({goal:T.goalText(g,l),why:T.whyText(g.why,horse.name,l)})),day:k.day,tall:ring.g.reduce((n,g)=>Math.max(n,g.k===1?g.h*100:0),0)}
}
export const count=W.count
export type Warmed={n:number,of:number,met:W.Met[],gift:T.Gift,say:string}
// Writes down how many goals were met. A warm-up that was broken off counts what
// had been met until then. It costs no strength and can't make anything worse.
export function warmed(c:K.Career,h:number,w:Pick<Warm,'goals'|'day'|'course'>,events:readonly W.Seen[],l:Lang=T.tongue()):Warmed|undefined{
 const y=c.state!,v=y.visit,horse=y.horses.find(q=>q.id===h);if(!v||!horse||v.warm?.some(q=>q.day===w.day&&q.h===h))return
 const met=W.count(w.goals,w.course,events),n=met.filter(q=>q.met).length,gift=W.warmth(n,K.bodyOf(y,horse).temper)
 ;(v.warm??=[]).push({day:w.day,h,n,of:w.goals.length})
 return {n,of:w.goals.length,met,gift,say:T.warmText(n,w.goals.length,gift,horse.name,l)}
}
// The horse as it is today, for the ride. A replay keeps its own copy.
export function mountFor(c:K.Career,h:number):Mount{
 const y=c.state!,m=K.bodyOf(y,y.horses.find(q=>q.id===h)!),o=here(c);if(!o)return m
 const day=o.list[o.v.live?.i??o.v.next]?.day,met=o.v.warm?.find(q=>q.day===day&&q.h===h)?.n,been=o.v.done.some(d=>d?.horse===h)
 return drilled(W.today(m,{met,been}),y.horses.find(q=>q.id===h)!.drill)
}
// Before riding 30 every ring ended at 44 m. In a hall that is as narrow as it looks the horse went on
// through the rail and the wall there, and on a lawn that is wider in life a wall stood in the middle of the grass. So a class
// that is under way in a ring of another size goes on with the riding of today.
const walled=30,narrow=(t:K.Ticket)=>{const site=places[t.show.place]?.site;return site!==undefined&&(t.course.mode===0||t.course.mode===3)&&floorOf({id:t.course.id,home:t.course.home,circuit:{site,mount:0,sand:true}}).half!==floorAt().half}
// What a ride gets from the career, in the terms of web/run.ts: the riding of its
// class, the horse as it is today and how tired it is. Between two classes, for the
// warm-up and for a horse of the market that is tried, `name` says which horse.
// A class that was started on the older riding is finished on it.
export type Today={version:number,mount:Mount,fatigue:number,taught?:number[],recall?:Recall}
const saddled=(h?:{hand?:Hand,recall?:Recall})=>{const taught=taughtBy(h?.hand),r=h?.recall;return {...(taught?{taught}:{}),...(r?{recall:r}:{})}}
export function today(c:K.Career,name?:string):Today|undefined{
 const y=c.state,t=y&&K.ticket(c);if(!y)return
 if(t){const own=versionFor(t.course.mode),begun=Math.min(own,y.visit!.live!.v??older),version=begun<walled&&narrow(t)?own:begun;return {version,mount:mountFor(c,t.horse.id),fatigue:version===older?t.fatigue:strain(t.fatigue),...saddled(y.horses.find(h=>h.id===t.horse.id))}}
 const own=y.horses.find(h=>h.name===name),h=own??y.market.find(h=>h.name===name)
 return h&&{version:versionFor(0),mount:own?mountFor(c,own.id):K.bodyOf(y,h),fatigue:own?strain(K.fatigueOf(own)):0,...saddled(h)}
}

// --- What the classes give to each other ------------------------------------------
// After the first class that you rode here. `say` is ready to be read.
export function learned(c:K.Career,l:Lang=T.tongue()):(T.Lesson&{say:string,i:number})|undefined{
 const o=here(c);if(!o)return
 const {v,s,list}=o,i=v.done.findIndex(d=>d);if(i<0||['ride','combined','bars'].includes(list[i].kind))return
 const may=K.mayRide(c,s,list),big=W.bigOf(list,q=>q>i&&may(q)),q=W.lesson(courseOf(s,v.season,list[i],0),v.done[i]!.falls[0],v.done[i]!.rows.length-1,big>i?{course:courseOf(s,v.season,list[big],0),day:list[big].day}:undefined)
 return q&&{...q,say:T.lessonText(q,l,list[v.next]?.day),i}
}
export type Start={at:number,of:number,q:number,say:string}
export function startOf(c:K.Career,l:Lang=T.tongue()):Start|undefined{
 const v=c.state!.visit?.live;if(v?.q===undefined)return
 const at=v.at+1,of=v.rows.length+1;return {at,of,q:v.q,say:T.drawText(at,of,v.q,l)}
}
// What those before you have done in this round.
export function toBeat(c:K.Career,l:Lang=T.tongue()){
 const y=c.state!,o=here(c),live=o?.v.live;if(!o||!live)return
 const k=o.list[live.i],stage=live.me.length,q=W.target(K.order(y,k,live,stage),stage,!!K.chase(y,k,live,stage));return {...q,say:T.targetText(q,l)}
}
