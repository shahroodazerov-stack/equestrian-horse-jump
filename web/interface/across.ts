// A ride across country on its own had no place, nobody above and nothing to beat. Now the riders
// of the ring have ridden it as well, the same way each time one comes back to it. The rule is
// that of the sport and of the career: fewest penalties, and whoever is level stands behind the
// one who came home nearer to the time allowed. No page here, so that the tests can read it.
import type {Course} from '../../content/courses'
import {counted,tr} from '../../content/text'
import {rand} from '../mesh'
import {afield} from '../rivals'
import {roster} from '../show'
import {ordinal,type Row} from './finish-words'
import {others} from './level'
export type Home={name:string,team:string,horse:string,faults:number,time:number,out?:boolean,you?:boolean}
export const isAcross=(c:Course)=>c.mode===2&&!!c.land&&!c.entry
const cents=(t:number)=>Math.round(t*100)/100
export const off=(c:Course,time:number)=>cents(Math.abs(time-c.limit))
// How often a horse stops and how far from the time its rider comes home, as in web/rivals.ts.
// `level` is the strength of the others from the page after the first course.
export function starters(c:Course,season=0,level=100):Home[]{
 let h=2166136261;for(const ch of c.id+'/land/'+season)h=Math.imul(h^ch.charCodeAt(0),16777619)
 const r=rand(h>>>0),bell=()=>(r()+r()+r()+r()-2)*1.73,{rail}=others(level),fences=c.g.filter(g=>g.k&&!g.alt)
 return roster.map(({name,team,horse,skill})=>{
  let stops=0,faults=0
  for(const g of fences)if(stops<3&&r()<.011*(1.5-skill)*rail**afield.stops*(c.fords?.includes(g.num)?2.4:1)){stops++;faults+=stops===1?20:40}
  const time=cents(c.limit*(1+(afield.late-.12*skill+bell()*afield.day)*rail**afield.miss)+stops*11)
  return {name,team,horse,faults:cents(faults+.4*Math.ceil(Math.max(0,time-c.limit))),time,...(stops>2?{out:true}:{})}
 })
}
export const order=(c:Course,rows:Home[])=>[...rows].sort((a,b)=>Number(!!a.out)-Number(!!b.out)||a.faults-b.faults||off(c,a.time)-off(c,b.time)||Number(!!a.you)-Number(!!b.you))
// For the table: the watch, and behind it how much further from the time than the leader.
export function boardAcross(c:Course,rows:Home[],watch:(s:number)=>string):Row[]{
 const list=order(c,rows),first=list[0]
 return list.map((q,i):Row=>({place:q.out?0:i+1,team:q.team,name:q.name,horse:q.horse,you:!!q.you,...(q.out?{}:{faults:q.faults,clock:watch(q.time),time:off(c,q.time),
  gap:i&&q.faults===first.faults?'+'+(off(c,q.time)-off(c,first.time)).toFixed(1):''})}))
}
// Why it is this place and what the next one takes. `stop` is the fence of the first refusal.
export function acrossWords(c:Course,rows:Home[],stop=''):string{
 const list=order(c,rows),at=list.findIndex(q=>q.you),me=list[at],d=me.time-c.limit,mine=off(c,me.time)
 const clock=d>0?tr`${d.toFixed(2)} s over the time allowed.`:tr`${(-d).toFixed(2)} s inside the time allowed.`
 const without=(faults:number,time:number)=>1+list.filter(q=>!q.you&&!q.out&&(q.faults<faults||q.faults===faults&&off(c,q.time)<off(c,time))).length
 const late=.4*Math.ceil(Math.max(0,d))
 if(me.faults-late>=20&&stop){const n=without(0,Math.min(c.limit,me.time-11));return n<at+1?tr`Without the stop at fence ${stop} you are ${ordinal(n)}.`:clock}
 if(late){const n=without(0,c.limit);return n<at+1?tr`${clock} That costs ${counted(+late.toFixed(1),'fault')}. On time you are ${ordinal(n)}.`:clock}
 const next=list[at-1],behind=list[at+1]
 if(next&&next.faults===me.faults)return tr`${clock} ${next.name} came home ${(mine-off(c,next.time)).toFixed(2)} s nearer to it.`
 return !at&&behind&&behind.faults===me.faults?tr`${clock} That is ${(off(c,behind.time)-mine).toFixed(2)} s nearer than ${behind.name}.`:clock
}
export const acrossRule=()=>tr`Fewest faults win. Level on faults, whoever is nearer to the time allowed is ahead.`
