// The rounds of the others that can be watched. The sheet has the faults and the time of
// a round, and a ride of the simulation is looked for that has the same (see find.ts),
// while the page before the start is open. Nothing here changes the career or is kept in it.
//
//   prepare(c,there)   on the page before the start. Asked again it goes on where it was,
//                      in another class or round it begins anew. `there` is called when
//                      the round of the leader can be seen
//   ready(c)           whose round that is and the time, or nothing yet
//   play(c,done)       shows it, and then the page may go on
//   splits(…)          their time at each fence, for the gap during your round
//   leading(…)         the ride itself, for the picture of the two of you after it
//   rest()             ends the search where it would cost the ride its thread
//   waiting(c)         after your round: the one still to go who can change your place
//   seen()             and now that one has been seen, or passed over
import {tr} from '../../../content/text'
import type {Course} from '../../../content/courses'
import * as K from '../../career'
import {phaseEnd} from '../../contest'
import {splitsTo,type Post} from '../../interface/splits'
import {coreOf} from '../../riding-core'
import {groundOf} from '../../ride/ground'
import {versionFor} from '../riding'
import {budget,type Found} from './find'
import {hunt,type Job} from './hunt'
import {against,lastsOf,type Last,type Mine} from './last'
import {mountOf} from './pair'
import {bodyNow,dressOf} from '../again/film'
import {ridden} from '../again/rules'
import {shown} from './stretch'
import type {Horse} from '../../../content/wardrobe'

export type Round={id:number,name:string,team:string,horse:string,job:Job,found?:Found,tried?:boolean,
 // From the first stride to the last, and on a horse that is known already: web/four.
 whole?:true,dress?:{mount:number,horse:Horse}}
// `winner` when somebody else has won it while he rides.
export type Open={r:Round,found:Found,mine:Mine,winner?:Round}
// `lead` has set the time before you, `lasts` are still to go after you, the best first. `open` is answered
// once, at the first question after your round, and holds until that one has been seen.
type Work={key:string,lead?:Round,old?:Round,lasts:{who:Last,r:Round}[],there:()=>void,stop?:()=>void,open?:Open|false}
let work:Work|undefined

// The round of one rider of the class that you are about to ride in.
export function roundOf(c:K.Career,t:K.Ticket,id:number):Round|undefined{
 const y=c.state!,l=y.visit!.live!,row=l.rows.find(q=>q.id===id),r=row?.r[t.stage],q=y.world.riders.find(q=>q.id===id)
 const {entry:_,...course}=K.rideOf(c,t);if(!row||!r||!q||course.mode===1||course.mode===2||t.cls.kind==='bars')return
 const phases=t.cls.kind==='phases',version=versionFor(course.mode),old=ridden(y,id,row.h)
 return {id,name:q.n,team:q.t,horse:row.h,...(old?{dress:dressOf(old)}:{}),job:{course,want:{faults:r[0],time:phases?r[3]??r[1]:r[1],status:r[2],...(phases?{from:phaseEnd(t.course)}:{})},mount:old?bodyNow(old,q.h):mountOf(q.h.find(h=>h[0]===row.h)??q.h[0]),look:undefined,seed:[y.seed,c.season,y.week,t.show.id,l.i,t.stage,id].join('/'),tries:budget,version,ground:groundOf(course,version)}}
}
const keyOf=(c:K.Career,t:K.Ticket)=>{const y=c.state!,l=y.visit!.live!;return [y.seed,c.season,y.week,t.show.id,l.i,t.stage,l.horse].join('/')}

// `core` is asked only when somebody has to be looked for.
export function prepare(c:K.Career,there:()=>void=()=>{},core:(version:number)=>WebAssembly.Module=coreOf):void{
 const t=K.ticket(c);if(!t){drop();return}
 const key=keyOf(c,t);if(work?.key===key){work.there=there;look(work,core);return}
 drop()
 const y=c.state!,lead=K.chase(y,t.cls,y.visit!.live!,t.stage)
 work={key,there,lead:lead&&roundOf(c,t,lead.id),old:oldOf(c,t,lead?.id),lasts:lastsOf(c,t).flatMap(who=>{const r=roundOf(c,t,who.id);return r?[{who,r}]:[]})};look(work,core)
}
// Who has gone before you on a horse that was yours, unless he leads anyway.
function oldOf(c:K.Career,t:K.Ticket,lead?:number):Round|undefined{
 const y=c.state!,rows=K.order(y,t.cls,y.visit!.live!,t.stage),row=rows.slice(0,rows.findIndex(q=>!q.id)).find(q=>q.id!==lead&&ridden(y,q.id,q.h));const r=row&&roundOf(c,t,row.id);return r&&{...r,whole:true}
}
// The leader first: that button is wanted now, the other one only after your round.
function look(w:Work,core:(version:number)=>WebAssembly.Module){
 const open=[w.lead,w.old,...w.lasts.map(q=>q.r)].filter(r=>r&&!r.tried) as Round[];if(w.stop||!open.length)return
 let left=open.length
 w.stop=hunt(open.map(r=>r.job),(i,found)=>{
  const r=open[i];r.tried=true;if(found)r.found=found;if(!--left)w.stop=undefined
  if(work===w&&found&&(r===w.lead||r===w.old))w.there()
 },core)
}
// Without a second thread, or with few of them, the search would be felt in the ride.
export function rest(threads=typeof Worker==='undefined'?1:navigator.hardwareConcurrency||2){if(threads<4&&work?.stop){work.stop();work.stop=undefined}}
export const busy=()=>!!work?.stop
export function drop(){work?.stop?.();work=undefined}

// Family name in capitals and time, as a scoreboard has them.
export const short=(name:string)=>name.split(' ').slice(1).join(' ').toUpperCase()||name.toUpperCase()
const current=(c:K.Career)=>{const t=K.ticket(c);return t&&work?.key===keyOf(c,t)?work:undefined}
export function ready(c:K.Career):{name:string,time:number,text:string}|undefined{
 const r=current(c)?.lead;if(!r?.found)return
 const name=short(r.name),time=r.job.want.time;return {name,time,text:tr`Watch ${name}, ${shown(time)}`}
}
// The picture needs the whole game, and the rules above have to run without one.
export const old=(c:K.Career):{name:string,text:string}|undefined=>{const r=current(c)?.old;return r?.found&&{name:r.horse,text:tr`Watch ${r.horse}`}}
export async function play(c:K.Career,done:()=>void,which:'lead'|'old'='lead'){
 const r=current(c)?.[which];if(!r?.found){done();return}
 const {show}=await import('./play');show(r,r.found,done)
}
export function waiting(c:K.Career):Open|undefined{
 const w=work;if(!w?.lasts.length)return
 if(w.open===undefined){
  const all=w.lasts.map(q=>({r:q.r,mine:against(c,q.who)}));if(all.some(q=>q.mine===undefined))return
  const q=all.find(q=>q.mine&&q.r.found);const mine=q?.mine as Mine;w.open=!!q&&{r:q.r,found:q.r.found!,mine,...(w.lead&&mine.first?.id===w.lead.id?{winner:w.lead}:{})}
 }
 return w.open||undefined
}
export function seen(){if(work)work.open=false}
// The ride of the leader that was found. Only for the round that was asked for: the same course and
// the same time.
export function leading(course:Course,leader:{name:string,time:number}):Found|undefined{
 const r=work?.lead;return !r?.found||r.name!==leader.name||r.job.want.time!==leader.time||r.job.course.id!==course.id||r.job.want.from!==undefined?undefined:r.found
}
// And the seconds at every fence of it.
export function splits(course:Course,leader:{name:string,time:number}):Post[]|undefined{
 const found=leading(course,leader);return found&&splitsTo(found.ride,found.stretch,leader.time)
}
