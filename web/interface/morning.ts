// The morning after the first evening: how it ended, one name, and where that name rides next.
// Nothing in here knows a page.
import {counted,tr} from '../../content/text'
import type {Evening} from '../evening'
import {compare,type Line} from '../show'
import {board,clockCourse,nextPlace,places} from './clock'
import {ordinal} from './finish-words'
const hall=places[0].site
// The short course that comes after Paris, and the time of a rider on its board.
export const nextShow=nextPlace(hall)
export const timeThere=(name:string)=>board(clockCourse(0,nextShow)).find(q=>q.name===name)?.time
// Who is remembered: one of the three right ahead, for the winner of the three right behind, and
// for whoever did not come home of the last three who did. It is the one with the slowest time at
// the next show, because there a new player rides beside him.
export function eveningOf(rows:readonly Line[],look:number,horse:string,at=Date.now()):Evening|undefined{
 const all=[...rows].sort(compare),me=all.find(r=>r.you);if(!me)return
 const home=all.filter(r=>!r.out),mine=home.indexOf(me),near=me.out?home.filter(r=>r!==me).reverse():mine?home.slice(0,mine).reverse():home.slice(1),r=near.slice(0,3).sort((a,b)=>(timeThere(b.name)??0)-(timeThere(a.name)??0))[0]
 const place=me.out?0:1+home.findIndex(q=>compare(q,me)===0)
 return {look,horse,place,of:all.length,faults:me.out?0:me.faults,time:me.out?0:me.time,...(me.off&&!me.out?{off:{...me.off}}:{}),at,
  ...(r?{rival:{name:r.name,team:r.team,horse:r.horse,faults:r.faults,time:r.time,...(r.off?{off:{...r.off}}:{})}}:{})}
}
const first=(s:string)=>s[0].toUpperCase()+s.slice(1)
// Rails are what one saw fall. Other faults are counted as they are.
const less=(n:number)=>n===4?tr`one rail`:n%4?counted(n,'fault'):counted(n/4,'rail')
// One sentence about last night and one about what is open.
export function morningWords(e:Evening):string[]{
 const r=e.rival,there=r&&timeThere(r.name),out:string[]=[]
 if(!r)return [e.place?tr`${first(ordinal(e.place))} in Paris.`:tr`Paris is still open.`]
 const both=!!e.off&&!!r.off,a=both?e.off!:e,b=both?r.off!:r,d=Math.abs(a.faults-b.faults),gap=Math.abs(a.time-b.time).toFixed(2)
 // Whoever does not finish a jump-off stands behind those who did, with more faults than a round can have.
 const fell=(q:{faults:number})=>q.faults>=99,at=first(ordinal(e.place||1))
 if(!e.place)out.push(tr`Paris is still open. ${r.name} got round with ${counted(r.faults,'fault')}.`)
 else if(fell(a)||fell(b))out.push(fell(a)&&fell(b)?tr`${at} in Paris.`:fell(b)?tr`You won in Paris. ${r.name} did not finish the jump-off.`:tr`${at} in Paris. ${r.name} finished the jump-off.`)
 else if(e.place===1)out.push(d?tr`You won in Paris. ${r.name} had ${less(d)} more.`:tr`You won in Paris. ${r.name} was ${gap} s behind you.`)
 else out.push(d?tr`${at} in Paris. ${r.name} had ${less(d)} less.`:tr`${at} in Paris. ${r.name} was ${gap} s quicker.`)
 if(there)out.push(tr`In Rome you ride side by side. ${there.toFixed(2)} s is the time to beat.`)
 return out
}
