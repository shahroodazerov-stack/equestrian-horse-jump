// The round of the guest, ridden in the simulation before you ride yours. The rules of the
// career say about how fast and with how many rails somebody like this goes round
// (weeks.ts), a scripted rider rides it on that horse (../watch/find.ts), and what comes
// out is what stands: the time you have to beat is the time of the horse in the ring.
//
//   prepare(d)          looks for it while the page is read
//   prepareRound(…)     the same for a round that was ridden at a show, see rematch.ts
//   comes(w,then)       `then` is called as soon as there is one, or nobody can be found
//   guestIn(course)     who rides in this course beside you
import {coreOf} from '../../riding-core'
import {groundOf} from '../../ride/ground'
import {lookOf} from '../../wardrobe'
import type {Course} from '../../../content/courses'
import type {Placed} from '../../show/honour/when'
import type {Ride} from '../../vault'
import {versionFor} from '../riding'
import {hunt} from '../watch/hunt'
import type {Job} from '../watch/hunt'
import {mountOf} from '../watch/pair'
import type {Duel} from './weeks'

export type Guest={course:Course,time:number,faults:number,
 // Family name in capitals, as on the scoreboard, and the whole of it for the clothes.
 short:string,who:Placed,taken:string[],
 // What the two ride for in a career.
 stake?:Duel['stake'],
 // Missing where nobody could ride it that way. Then there is a time and no horse.
 ride?:Ride}
type Work={key:string,guest:Guest,done:boolean,then?:(g:Guest)=>void,stop?:()=>void}
// So many rides are tried. One takes about a third of a second on the horse of 26, on another
// thread. The first or the second is good enough here.
const rides=16,near=.08
let work:Work|undefined,riding:Guest|undefined
const keyOf=(d:Duel)=>d.seed+'/'+d.want.faults+'/'+d.want.time+'/'+d.horse
// Your coat, your jacket and your saddle cloth: what the guest does not wear.
const besideMe=(e:NonNullable<Course['entry']>)=>{const l=lookOf(e.mount);return [l.horse.coat,l.rider.jacket,l.horse.pad]}
const cents=(n:number)=>Math.round(n*100)/100
type Who={name:string,team:string,horse:string}
const guestOf=(course:Course,who:Who,want:{faults:number,time:number}):Guest=>({course,time:want.time,faults:want.faults,short:who.name.split(' ').slice(1).join(' ').toUpperCase()||who.name.toUpperCase(),who:{place:1,...who},taken:course.entry?besideMe(course.entry):[]})
function find(key:string,guest:Guest,job:()=>Job,found:(r:Ride)=>void,core:(version:number)=>WebAssembly.Module):Work{
 if(work?.key===key)return work
 work?.stop?.()
 const w:Work={key,guest,done:false};work=w
 w.stop=hunt([job()],(_,f)=>{if(f)found(f.ride);w.done=true;w.stop=undefined;w.then?.(guest);w.then=undefined},core)
 return w
}
export function prepare(d:Duel,core:(version:number)=>WebAssembly.Module=coreOf):Work{
 const guest=guestOf(d.course,{name:d.who.n,team:d.who.t,horse:d.horse},d.want);guest.stake=d.stake
 return find(keyOf(d),guest,()=>{
  const {entry:_,...course}=d.course
  return {course,want:{...d.want,status:0},mount:mountOf(d.mount),look:undefined,seed:d.seed,tries:rides,version:versionFor(0),ground:groundOf(course,versionFor(0)),near}
 },r=>{guest.ride=r;guest.time=cents(r.result.time);guest.faults=r.result.score},core)
}
// A round that stands on a sheet, for the rematch. The sheet stays what counts: a ride that
// comes out elsewhere is not theirs, and then there is a time and no horse.
const theirs=.35
export function prepareRound(course:Course,who:Who,job:Job,core:(version:number)=>WebAssembly.Module=coreOf):Work{
 const {want}=job,guest=guestOf(course,who,want)
 return find('again/'+job.seed,guest,()=>job,r=>{if(r.result.score===want.faults&&Math.abs(r.result.time-want.time)<=theirs)guest.ride=r},core)
}
export function comes(w:Work,then:(g:Guest)=>void):void{
 const go=(g:Guest)=>{riding=g;then(g)}
 if(w.done)go(w.guest);else w.then=go
}
// Somebody else can bring a guest too: two riders on one computer, web/interface/duel-page.ts,
// and the next name on the board against the clock, web/interface/clock-beside.ts.
const others:((c:Course)=>Guest|undefined)[]=[]
export const bring=(f:typeof others[number])=>{others.push(f)}
const brought=(c:Course)=>{for(const f of others){const g=f(c);if(g)return g}}
export const guestIn=(c:Course)=>brought(c)??(riding&&c.entry&&riding.course.id===c.id?riding:undefined)
export const goes=()=>{riding=undefined}
