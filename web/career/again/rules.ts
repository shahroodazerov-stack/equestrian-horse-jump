// The horse you sold comes back. It goes to a rider of the world list whom it fits, stands in that
// rider's string by its real quality, with the habits you gave it, and now and then you meet it at a
// show, in your class. How it goes there is ridden by the same rules as everybody's round. The only
// thing that is arranged is that you meet. The rules, no page: what is said is in words.ts.
//
//   buyer(y,h,…)     who takes it
//   handed(y,h,…)    what is kept of it when it leaves
//   meets(…)         which of them comes to a show of yours
//   raced(…)         after a class: who was in front
//   ridden(y,id,h)   the horse behind a line of the start list, or nothing
import {dice} from '../../../content/people'
import type {HorseRecord} from '../../../content/horse'
import {places,type Show} from '../../../content/season-plan'
import {horseOf} from '../../../content/wardrobe'
import {doors,injured,newcomer,qualityOf,stamp,type Lineup,type Mount,type Rival} from '../../rivals'
import type {Standing} from '../../contest'
import {wardrobe} from '../../wardrobe'
import type {Horse,State} from '../../career'
import {suits} from '../hand/habit'

export type Coat={coat:string,face:string,legs:string[]}
// `lot`: how often you were in front of it, and how often it was in front of you. `met` is the last time.
export type Away={to:number,at:number,sex:number,coat:Coat,record?:HorseRecord,lot:[number,number],met?:{p:string,s:number,w:number,place:number,mine:number}}
export type Gone=State['gone'][number]
export type Old=Gone&{away:Away}

const riderOf=(y:State,id:number)=>y.world.riders.find(q=>q.id===id)
export const worthOf=(h:Pick<Horse,'scope'|'grade'|'hand'>)=>Math.min(97,qualityOf(h)+suits(h.hand))
// How far a rider may be from the horse: nobody buys one that is worse than what they have, and
// nobody can pay for one that is far above them.
const below=5,above=12
// Riders you have met are asked first, and your rival before all of them.
export function buyer(y:State,h:Horse,now:number):Rival|undefined{
 const z=worthOf(h),r=dice(y.seed,'buyer',now,h.id),fits=y.world.riders.filter(q=>!q.cast&&!injured(q,now)&&z>=q.h[0][2]-below&&z<=q.s+above&&q.b<54)
 return fits.map(q=>{const [a,b]=y.duels[q.id]??[0,0];return {q,z:Math.log(1-r()*.999999)/(q.id===y.foe?.id?9:1+Math.min(4,a+b))}}).sort((a,b)=>b.z-a.z)[0]?.q
}
// Into the string of whoever bought it. The one they have least use for makes room.
export function joins(q:Rival,h:Horse){
 const own:Mount=[h.name,h.age,worthOf(h)],most=Math.max(2,q.h.length);q.h=[...[...q.h].sort((a,b)=>b[2]-a[2]).slice(0,most-1),own].sort((a,b)=>b[2]-a[2])
}
export function handed(h:Horse,record:HorseRecord,to:number,now:number):Away{
 const {coat,face,legs}={...horseOf(wardrobe(),h.look),...record.looks},{life:_,...rest}=record
 return {to,at:now,sex:h.sex,coat:{coat,face,legs:[...legs]},record:rest,lot:[0,0]}
}
// Still in that string, under somebody who still rides.
const there=(y:State,g:Gone):g is Old=>!!g.away&&!!riderOf(y,g.away.to)?.h.some(h=>h[0]===g.name)
export const olds=(y:State)=>y.gone.filter((g):g is Old=>there(y,g))
export const ridden=(y:State,id:number,h:string):Old|undefined=>id?olds(y).find(g=>g.away.to===id&&g.name===h):undefined

// The first time it comes as soon as it has settled in, and after that to about one show in four.
const settles=3,often=.26
export function meets(y:State,s:Show,line:Lineup,season:number,now:number,place:(id:number)=>number|undefined):Lineup{
 if(line.teams||places[s.place].land)return line
 const can=olds(y).filter(g=>{
  const q=riderOf(y,g.away.to)!;if(newcomer(q,now)||injured(q,now)||now-g.away.at<settles)return false
  if(q.cast||(place(q.id)??400)>doors[s.level]&&!line.riders.includes(q.id))return line.riders.includes(q.id)
  return !g.away.met||dice(y.seed,'again',season,s.id,q.id)()<often
 }).sort((a,b)=>seenAt(a)-seenAt(b))[0]
 return can?{...line,riders:line.riders.includes(can.away.to)?line.riders:[...line.riders,can.away.to],again:{id:can.away.to,h:can.name}}:line
}
const seenAt=(g:Old)=>g.away.met?stamp(g.away.met.s,g.away.met.w):g.away.at-1e6
// After a class that both of you have ridden to the end of it, or out of it.
export function raced(y:State,board:readonly Standing[],at:{p:string,s:number,w:number}){
 const mine=board.find(b=>!b.row.id)?.place??0
 for(const b of board){
  const g=ridden(y,b.row.id,b.row.h);if(!g)continue
  if(mine&&(!b.place||mine<b.place))g.away.lot[0]++;else if(b.place&&(!mine||b.place<mine))g.away.lot[1]++
  g.away.met={...at,place:b.place,mine}
 }
}

const whole=(n:unknown,a=0,b=1e7)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b,word=(s:unknown)=>typeof s==='string'&&s.length<24&&!/[<>&"\0]/.test(s)
// Out of a save. What cannot be read is left out, and the horse is only one that has gone.
export function checkedAway(v:unknown,record:(r:unknown)=>HorseRecord|undefined):Away|undefined{
 const q=v as Away|undefined;if(!q||typeof q!=='object'||!whole(q.to,1)||!whole(q.at)||!whole(q.sex,0,2)||!word(q.coat?.coat)||!word(q.coat.face)||!Array.isArray(q.coat.legs)||q.coat.legs.length!==4||!q.coat.legs.every(word)||!Array.isArray(q.lot)||q.lot.length!==2||!q.lot.every(n=>whole(n)))return
 const m=q.met,met=m&&places[m.p]&&whole(m.s)&&whole(m.w,0,60)&&whole(m.place,0,400)&&whole(m.mine,0,400)?{p:m.p,s:m.s,w:m.w,place:m.place,mine:m.mine}:undefined,kept=record(q.record)
 return {to:q.to,at:q.at,sex:q.sex,coat:{coat:q.coat.coat,face:q.coat.face,legs:[...q.coat.legs]},lot:[...q.lot],...(kept?{record:kept}:{}),...(met?{met}:{})}
}
