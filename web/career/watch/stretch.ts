// What is shown of a round that is watched: where in the ride the picture begins, what
// the clock says at a tick, and the line on the board. No page here, the tests read it.
import {counted,tr} from '../../../content/text'
import {label,type Course} from '../../../content/courses'
import type {RideEvent} from '../../sim'
import type {Cut} from '../../director'
import type {Effort} from '../../show/replay/stock'
import {seconds} from '../../interface/names'
import {clockOf,type Found} from './find'

// Seconds of the ride. The last three or four fences and the finish.
export const shortest=10,wanted=12.5,longest=15
// `lifts` are the ticks of the take-offs. As many fences as there are in that time, three
// if possible. It begins on a cut of the director if there is one at the right time, or
// else in the middle of the way to a fence, never in the air. `sees` says whether nothing stands
// before him in that first picture.
export function opening(lifts:readonly number[],cuts:readonly Pick<Cut,'from'>[],end:number,sees:(t:number)=>boolean=()=>true){
 const left=(t:number)=>(end-t)/120,near=(a:number,b:number)=>Math.abs(left(a)-wanted)-Math.abs(left(b)-wanted)
 const fits=(n:number)=>(t:number)=>left(t)>=shortest&&left(t)<=longest&&lifts.filter(q=>q>t+60).length>=n&&!lifts.some(q=>t>q-70&&t<q+100)
 const free=Array.from({length:24},(_,i)=>Math.round(end-120*(longest-i*(longest-shortest)/23)))
 const all=[3,2,1].flatMap(n=>[cuts.map(c=>c.from).filter(fits(n)),free.filter(fits(n))])
 return all.slice(0,4).map(l=>l.filter(sees)).concat(all,[free]).find(l=>l.length)!.sort(near)[0]
}
// The tick of the rail or the stop that puts him behind you: from there on nothing can happen to
// you any more. `his` are the faults that he brings along. Nothing where only the clock decides.
export function settled<E extends Pick<Effort,'lift'|'jump'|'stop'|'touches'>>(efforts:readonly E[],his:number,mine:number):{e:E,tick:number}|undefined{
 let sum=his
 for(const e of efforts)if((e.jump?.down||e.stop)&&(sum+=4)>mine)return {e,tick:e.touches.find(t=>t.down)?.tick??e.lift}
}
// Then that rail is the picture: it begins `lead` seconds before, long enough for the fence to come
// closer, and leaves him `after` seconds later, never in the air and never just behind a cut.
// Nothing when the finish is as near: then one sees him home.
const lead=5,after=3.1,near=4.5
export function around(fall:number,lifts:readonly number[],cuts:readonly Pick<Cut,'from'>[],end:number,sees:(t:number)=>boolean=()=>true):{from:number,to:number}|undefined{
 if(end-fall<120*near)return
 const calm=(t:number)=>!lifts.some(q=>t>q-70&&t<q+100),all=(a:number,b:number)=>Array.from({length:Math.round((b-a)*10)+1},(_,i)=>Math.round(fall+120*a+12*i))
 const fits=(t:number)=>t>=0&&t>=fall-120*7.5&&t<=fall-120*3.4&&calm(t),off=(t:number)=>Math.abs(fall-120*lead-t)
 const starts=[cuts.map(c=>c.from).filter(fits),all(-7.5,-3.4).filter(fits)],from=[...starts.map(l=>l.filter(sees)),...starts].find(l=>l.length)?.sort((a,b)=>off(a)-off(b))[0]??Math.max(0,fall-120*lead)
 const to=cuts.map(c=>c.from).find(t=>t>=fall+120*2&&t<=fall+120*4&&calm(t))??all(after,5).find(t=>calm(t)&&!cuts.some(c=>c.from<t&&c.from>t-150))??Math.round(fall+120*after)
 return {from,to:Math.min(end,to)}
}
// The clock of the sheet at a tick of the ride: the two end on the same hundredth.
export function clock({ride,stretch}:Found,time:number,tick:number,phase?:number){
 const {from,end}=clockOf(ride,phase);return tick>=end?time:Math.max(0,(tick-from)/120*stretch)
}
// As on every board of the game: 48.74, 107.05.
export const shown=seconds
// What the round means for you, in numbers. Before your own round it is the time to beat,
// after it what lies between you.
export function meant(q:{faults:number,time:number},mine?:{faults:number,time:number}):string{
 const s=shown(q.time),by=(n:number)=>counted(+Math.abs(n).toFixed(2),'fault');if(!mine)return q.faults?tr`${q.faults} faults, ${s} to beat`:tr`${s} to beat`
 const gap=Math.abs(q.time-mine.time).toFixed(2)
 if(q.faults!==mine.faults)return q.faults>mine.faults?tr`You lead by ${by(q.faults-mine.faults)}`:tr`${by(q.faults-mine.faults)} ahead of you`
 return q.time===mine.time?tr`The same time as you`:q.time>mine.time?tr`You lead by ${gap} s`:tr`${gap} s ahead of you`
}
// Whether he is in front of you with it.
export const passes=(q:{faults:number,time:number},mine:{faults:number,time:number})=>q.faults===mine.faults?q.time<mine.time:q.faults<mine.faults
// The canter strides between two fences, counted as at the gate: from the landing to the
// next take-off, by the hind foot that begins each stride. What is kept is the last line
// that somebody could ride again: not inside a combination and no longer than eight.
export class Strides{
 private n=0;private from=-1;text=''
 constructor(private c:Course){}
 hear(e:Pick<RideEvent,'type'|'index'|'limb'>){
  if(e.type===1&&!e.limb)this.n++
  else if(e.type===12){this.n=0;this.from=e.index}
  else if(e.type===3){
   const a=this.c.g[this.from],b=this.c.g[e.index]
   if(a&&b&&a.num!==b.num&&this.n>2&&this.n<9)this.text=tr`${this.n} strides from ${label(a)} to ${label(b)}`
  }
 }
}
