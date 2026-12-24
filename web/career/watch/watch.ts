// The round of whoever is to be beaten, to be watched before your own. The sheet has its
// faults and its time, and a ride of the simulation is looked for that has the same (see
// find.ts), on another thread or in slices of a few milliseconds while the page before
// the start is open. Nothing here changes the career or is kept in it.
//
//   prepare(c,there)   on the page before the start. Asked again it goes on where it was,
//                      in another class or round it begins anew. `there` is called when
//                      there is something to see
//   ready(c)           who can be watched and their time, or nothing yet
//   play(done)         shows it, and then the page may go on
//   splits(…)          their time at each fence, for the gap during your round
import {tr} from '../../../content/text'
import type {Course} from '../../../content/courses'
import type {Mount} from '../../../content/horse'
import * as K from '../../career'
import {phaseEnd} from '../../contest'
import {splitsIn,type Post} from '../../interface/splits'
import {coreOf} from '../../riding-core'
import {groundOf} from '../../ride/ground'
import type {Ground} from '../../vault'
import {versionFor} from '../riding'
import {budget,search,type Found,type Look,type Want} from './find'
import {mountOf} from './pair'
import type {Answer} from './worker'

export type Job={course:Course,want:Want,mount:Mount,look:Look,seed:string,tries:number,version:number,ground:Ground}
export type Round={id:number,name:string,team:string,horse:string,job:Job,found?:Found}
type Work={key:string,rounds:Round[],there:()=>void,stop:()=>void}
let work:Work|undefined
// A slice of the page's own thread, in milliseconds.
const slice=5

// The round of one rider of the class that you are about to ride in.
export function roundOf(c:K.Career,t:K.Ticket,id:number):Round|undefined{
 const y=c.state!,l=y.visit!.live!,row=l.rows.find(q=>q.id===id),r=row?.r[t.stage],q=y.world.riders.find(q=>q.id===id)
 const {entry:_,...course}=K.rideOf(c,t);if(!row||!r||!q||course.mode===1||course.mode===2||t.cls.kind==='bars')return
 const phases=t.cls.kind==='phases',version=versionFor(course.mode)
 return {id,name:q.n,team:q.t,horse:row.h,job:{course,want:{faults:r[0],time:phases?r[3]??r[1]:r[1],status:r[2],...(phases?{from:phaseEnd(t.course)}:{})},mount:mountOf(q.h.find(h=>h[0]===row.h)??q.h[0]),look:undefined,seed:[y.seed,c.season,y.week,t.show.id,l.i,t.stage,id].join('/'),tries:budget,version,ground:groundOf(course)}}
}
const leaderOf=(c:K.Career,t:K.Ticket)=>{const y=c.state!,lead=K.chase(y,t.cls,y.visit!.live!,t.stage);return lead&&roundOf(c,t,lead.id)}
const keyOf=(c:K.Career,t:K.Ticket)=>{const y=c.state!,l=y.visit!.live!;return [y.seed,c.season,y.week,t.show.id,l.i,t.stage,l.horse].join('/')}

// `core` is asked only when somebody has to be looked for.
export function prepare(c:K.Career,there:()=>void=()=>{},core:(version:number)=>WebAssembly.Module=coreOf):void{
 const t=K.ticket(c);if(!t){drop();return}
 const key=keyOf(c,t);if(work?.key===key){work.there=there;return}
 drop()
 const lead=leaderOf(c,t),rounds=lead?[lead]:[];work={key,rounds,there,stop:()=>{}}
 if(rounds.length)work.stop=begin(work,core(versionFor(0)))
}
export function drop(){work?.stop();work=undefined}
const told=(w:Work,i:number,found?:Found)=>{if(work!==w||!found)return;w.rounds[i].found=found;if(!i)w.there()}
function begin(w:Work,core:WebAssembly.Module):()=>void{
 const jobs=w.rounds.map(r=>r.job);let slow:(()=>void)|undefined
 // Without a second thread the page looks itself, a little at a time.
 const here=()=>{slow??=sliced(w,core)}
 if(typeof Worker==='undefined'){here();return ()=>slow?.()}
 try{
  const other=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});let left=jobs.length
  other.onmessage=(e:MessageEvent<Answer>)=>{told(w,e.data.i,e.data.found);if(!--left)other.terminate()}
  other.onerror=other.onmessageerror=()=>{other.terminate();here()}
  other.postMessage({core,jobs});return ()=>{other.terminate();slow?.()}
 }catch{here();return ()=>slow?.()}
}
function sliced(w:Work,core:WebAssembly.Module):()=>void{
 let i=0,on=true,s:ReturnType<typeof search>|undefined
 const go=()=>{
  if(!on)return
  const end=performance.now()+slice
  while(performance.now()<end){
   const j=w.rounds[i]?.job;if(!j)return
   s??=search(j.course,j.want,j.mount,j.look,j.seed,j.tries,{core,version:j.version,ground:j.ground})
   const n=s.next();if(n.done){told(w,i++,n.value);s=undefined}
  }
  setTimeout(go,12)
 }
 setTimeout(go,0);return ()=>{on=false}
}

// Family name in capitals and time, as a scoreboard has them.
export const short=(name:string)=>name.split(' ').slice(1).join(' ').toUpperCase()||name.toUpperCase()
const current=(c:K.Career)=>{const t=K.ticket(c);return t&&work?.key===keyOf(c,t)?work:undefined}
export function ready(c:K.Career):{name:string,time:number,text:string}|undefined{
 const r=current(c)?.rounds[0];if(!r?.found)return
 const name=short(r.name),time=r.job.want.time;return {name,time,text:tr`Watch ${name}, ${time.toFixed(2)}`}
}
// The picture needs the whole game, and the rules above have to run without one.
export async function play(c:K.Career,done:()=>void){
 const r=current(c)?.rounds[0];if(!r?.found){done();return}
 const {show}=await import('./play');show(r,r.found,done)
}
// The seconds at every fence of the ride that was found, so that they end on the time of
// the sheet. Only for the round that was asked for: the same course and the same time.
export function splits(course:Course,leader:{name:string,time:number}):Post[]|undefined{
 const r=work?.rounds.find(r=>r.found&&r.name===leader.name&&r.job.want.time===leader.time&&r.job.course.id===course.id)
 if(!r||r.job.want.from!==undefined)return
 const {ride,stretch}=r.found!,all=splitsIn(ride),cents=(t:number)=>Math.round(t*100)/100;let before=0
 return all.map((p,i)=>{const at=i===all.length-1?leader.time:cents(p.at*stretch),section=at-before;before=at;return {...p,at,section}})
}
