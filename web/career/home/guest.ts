// The round of the guest, ridden in the simulation before you ride yours. The rules of the
// career say about how fast and with how many rails somebody like this goes round
// (weeks.ts), a scripted rider rides it on that horse (../watch/find.ts), and what comes
// out is what stands: the time you have to beat is the time of the horse in the ring.
//
//   prepare(d)          looks for it while the page is read
//   comes(d,then)       `then` is called as soon as there is one, or nobody can be found
//   guestIn(course)     who rides in this course beside you
import {coreOf} from '../../riding-core'
import {groundOf} from '../../ride/ground'
import {lookOf} from '../../wardrobe'
import type {Course} from '../../../content/courses'
import type {Placed} from '../../show/honour/when'
import type {Ride} from '../../vault'
import {versionFor} from '../riding'
import {hunt} from '../watch/hunt'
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
export function prepare(d:Duel,core:(version:number)=>WebAssembly.Module=coreOf):Work{
 const key=keyOf(d);if(work?.key===key)return work
 work?.stop?.()
 const {entry,...course}=d.course,version=versionFor(0),guest:Guest={course:d.course,time:d.want.time,faults:d.want.faults,short:d.who.n.split(' ').slice(1).join(' ').toUpperCase()||d.who.n.toUpperCase(),who:{place:1,name:d.who.n,team:d.who.t,horse:d.horse},taken:entry?besideMe(entry):[],stake:d.stake},w:Work={key,guest,done:false}
 work=w
 w.stop=hunt([{course,want:{...d.want,status:0},mount:mountOf(d.mount),look:undefined,seed:d.seed,tries:rides,version,ground:groundOf(course),near}],(_,found)=>{
  if(found){guest.ride=found.ride;guest.time=cents(found.ride.result.time);guest.faults=found.ride.result.score}
  w.done=true;w.stop=undefined;w.then?.(guest);w.then=undefined
 },core)
 return w
}
export function comes(d:Duel,then:(g:Guest)=>void):void{
 const w=prepare(d),go=(g:Guest)=>{riding=g;then(g)}
 if(w.done)go(w.guest);else w.then=go
}
// Somebody else can bring a guest too: two riders on one computer, web/interface/duel-page.ts.
let brought:((c:Course)=>Guest|undefined)|undefined
export const bring=(f:typeof brought)=>{brought=f}
export const guestIn=(c:Course)=>brought?.(c)??(riding&&c.entry&&riding.course.id===c.id?riding:undefined)
export const goes=()=>{riding=undefined}
