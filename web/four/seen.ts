// The numbers on the board as rides. A rival's round is faults and a time, and a ride of the
// simulation on that very horse is looked for that has the same (web/career/watch/find.ts). One can
// watch it, and one can count in it: how many strides somebody else needs on the horse you get next.
import {label,type Course} from '../../content/courses'
import {stops,visit} from '../../content/circuit'
import {tr} from '../../content/text'
import type {Found} from '../career/watch/find'
import {hunt} from '../career/watch/hunt'
import type {Round as Film} from '../career/watch/watch'
import {groundOf} from '../ride/ground'
import {coreOf,newest} from '../riding-core'
import {Run} from '../run'
import {empty,type RideEvent} from '../sim'
import type {Ride} from '../vault'
import {lookOf} from '../wardrobe'
import type {Kept} from './final'
import {guests} from './horses'
import {board,horseIn,jumpOff,next,ridden,rides,you,type Final,type Round} from './rules'

// Rider `k` in round `round`, 4 for the jump-off.
export type Seat={k:number,round:number}
export const keyOf=(q:Kept,{k,round}:Seat)=>[q.seed,q.mount,q.site,q.tall,q.level,k,round].join('/')
const horseOf=(f:Final,{k,round}:Seat)=>round===rides?jumpOff(f)!.horse:horseIn(round,k)
const roundOf=(f:Final,{k,round}:Seat):Round|undefined=>{if(round<rides)return board(f)[k][round];const j=jumpOff(f);return j?.rounds[j.riders.indexOf(k)]}

// What is wanted first: whoever has ridden the horse that you get next, then whoever has ridden
// yours, then the rest. A round that did not end has nothing to match.
export function wanted(f:Final):Seat[]{
 const me=you(f),at=next(f),first=at?ridden(f,at.horse):[],mine=ridden(f,me),off=jumpOff(f)?.riders.map(k=>({k,round:rides}))??[]
 const all:Seat[]=[...first,...off,...mine,...f.four.flatMap((_,k)=>board(f)[k].map((_,round)=>({k,round})))],had=new Set<string>()
 return all.flatMap(({k,round})=>{const id=k+'/'+round;if(k===me||had.has(id)||roundOf(f,{k,round})?.status!==1)return [];had.add(id);return [{k,round}]})
}
// The round as a film: the horse wears what it always wears, and somebody else sits on it.
export function filmOf(q:Kept,f:Final,at:Seat):Film{
 const {name,team}=f.four[at.k],h=horseOf(f,at),r=roundOf(f,at)!,own=h===you(f),{horse}=f.four[h],g=own?undefined:guests()[horse.name],mount=g?.look??q.mount
 const course=visit(f.course,q.site,mount,stops[q.site].sand)
 return {id:-1,name,team,horse:horse.name,whole:true,dress:{mount,horse:{...lookOf(mount).horse,...g?.wears,name:horse.name}},
  job:{course,want:{faults:r.faults,time:r.time,status:0},mount:horse.mount,look:undefined,seed:keyOf(q,at),tries:48,version:newest(0),ground:groundOf(course,newest(0))}}
}

// null: looked for, and there was none. A final has a dozen of them, and only this one is kept.
const found=new Map<string,Found|null>()
let stop:(()=>void)|undefined,busy=''
export const foundOf=(q:Kept,at:Seat)=>found.get(keyOf(q,at))??undefined
// `told` comes when one has been found. Asked again while it looks for the same, it goes on.
export function seek(q:Kept,f:Final,told:(at:Seat)=>void,core:(version:number)=>WebAssembly.Module=coreOf){
 const open=wanted(f).filter(at=>!found.has(keyOf(q,at))),key=open.map(at=>keyOf(q,at)).join();tell=told
 if(stop&&key===busy)return
 stop?.();stop=undefined;busy=key;if(!open.length)return
 let left=open.length
 stop=hunt(open.map(at=>filmOf(q,f,at).job),(i,got)=>{found.set(keyOf(q,open[i]),got??null);busy=open.slice(i+1).map(at=>keyOf(q,at)).join();if(!--left)stop=undefined;if(got)tell(open[i])},core)
}
let tell:(at:Seat)=>void=()=>{}
// The ride needs its thread where there are few of them.
export const rest=(threads=typeof Worker==='undefined'?1:navigator.hardwareConcurrency||2)=>{if(threads<4){stop?.();stop=undefined}}
export const forget=()=>{stop?.();stop=undefined;found.clear()}

// The canter strides to each fence from the one before, by the number of the fence in the course.
// 0 inside a combination, behind a stop, and where nobody counts any more: over eight. A ride keeps
// its aids and not its steps, so it is ridden once more without a picture.
export function stridesIn(ride:Ride,core:(version:number)=>WebAssembly.Module=coreOf):number[]{
 const {c}=ride,list=c.g.map(()=>0),run=new Run(core(ride.version),c,ride.horse,ride.help,ride.fatigue,ride.start,ride);let n=0,from=-1
 const hear=(e:RideEvent)=>{
  if(e.type===1&&!e.limb)n++
  else if(e.type===12){n=0;from=e.index}
  else if(e.type===3){const a=c.g[from],b=c.g[e.index];if(a&&b&&a.num!==b.num&&n>2&&n<9)list[e.index]=n;from=-1}
 }
 while(!run.finished&&run.s[0]<ride.ticks)run.step(empty(),hear)
 return list
}
const counts=new WeakMap<Ride,number[]>(),countOf=(ride:Ride,core?:(version:number)=>WebAssembly.Module)=>{let n=counts.get(ride);if(!n)counts.set(ride,n=stridesIn(ride,core));return n}
const lines=(c:Course,list:readonly number[])=>list.flatMap((n,i)=>{const b=c.g[i];if(!n||!b?.k)return [];const a=c.g.slice(0,i).filter(g=>g.k&&!g.alt).at(-1);return a?[{i,n,from:label(a),to:label(b)}]:[]})
// What the best round on that horse has over your last one: the lines where the numbers differ.
export function advice(q:Kept,f:Final,core?:(version:number)=>WebAssembly.Module):string{
 const at=next(f),me=you(f),last=f.mine[f.mine.length-1]?.strides;if(!at||at.horse===me&&at.round<rides||!last)return ''
 const best=ridden(f,at.horse).filter(t=>t.k!==me&&t.r.status===1&&foundOf(q,t)).sort((a,b)=>a.r.faults-b.r.faults||Number(b.k===at.horse)-Number(a.k===at.horse))[0];if(!best)return ''
 const his=countOf(foundOf(q,best)!.ride,core),name=f.four[best.k].name,horse=f.four[at.horse].horse.name,other=lines(f.course,his).filter(l=>last[l.i]&&last[l.i]!==l.n)
 if(!other.length)return lines(f.course,his).some(l=>last[l.i])?tr`${name} rode ${horse} in the same strides as you had in your last round.`:''
 return tr`${name} on ${horse}: ${other.slice(0,3).map(l=>tr`${tr`${l.n} strides from ${l.from} to ${l.to}`}, you had ${last[l.i]}`).join('; ')}.`
}
