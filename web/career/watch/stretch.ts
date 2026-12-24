// What is shown of a round that is watched: where in the ride the picture begins, what
// the clock says at a tick, and the line on the board. No page here, the tests read it.
import {tr} from '../../../content/text'
import type {Cut} from '../../director'
import {clockOf,type Found} from './find'

// Seconds of the ride. The last three or four fences and the finish.
export const shortest=9.5,wanted=12.5,longest=15
// `lifts` are the ticks of the take-offs. It begins on a cut of the director if there is
// one at the right time, or else in the middle of the way to a fence, never in the air.
export function opening(lifts:readonly number[],cuts:readonly Pick<Cut,'from'>[],end:number){
 const left=(t:number)=>(end-t)/120,fits=(t:number)=>left(t)>=shortest&&left(t)<=longest&&lifts.filter(q=>q>t+60).length>=2&&!lifts.some(q=>t>q-70&&t<q+100)
 const near=(a:number,b:number)=>Math.abs(left(a)-wanted)-Math.abs(left(b)-wanted)
 const free=Array.from({length:24},(_,i)=>Math.round(end-120*(longest-i*(longest-shortest)/23)))
 return [cuts.map(c=>c.from).filter(fits),free.filter(fits),free].find(l=>l.length)!.sort(near)[0]
}
// The clock of the sheet at a tick of the ride: the two end on the same hundredth.
export function clock({ride,stretch}:Found,time:number,tick:number,phase?:number){
 const {from,end}=clockOf(ride,phase);return tick>=end?time:Math.max(0,(tick-from)/120*stretch)
}
// What the round means for you, in numbers. Before your own round it is the time to beat,
// after it what lies between you.
export function meant(q:{faults:number,time:number},mine?:{faults:number,time:number}):string{
 const s=q.time.toFixed(2);if(!mine)return q.faults?tr`${q.faults} faults, ${s} to beat`:tr`${s} to beat`
 const gap=Math.abs(q.time-mine.time).toFixed(2)
 if(q.faults!==mine.faults)return q.faults>mine.faults?tr`You lead by ${q.faults-mine.faults} faults`:tr`${mine.faults-q.faults} faults ahead of you`
 return q.time===mine.time?tr`The same time as you`:q.time>mine.time?tr`You lead by ${gap} s`:tr`${gap} s ahead of you`
}
