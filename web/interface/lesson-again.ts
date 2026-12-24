// Back a few seconds in a ride that is still going on. The run keeps its state
// every two seconds, so the pair can be put back there, and the ride forgets
// what came after: as a recording it is one ride without the mistake.
// Only for training. Riding will bring its own way back for everything else.
import {carried} from '../stride'
import {nearest} from '../sim'
import type {Run} from '../run'
// The state in a checkpoint. It begins with the numbers that the page reads.
export const peek=(run:Run,k:number)=>{const b=run.snaps[k].state;return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+512))}
type Inside={collected:number,contacts:{tick:number}[],planted:unknown[],rails:{drops:Map<number,unknown>}}
export function rideFrom(run:Run,k:number){
 const item=run.snaps[k],tick=k*240,r=run.rec,own=run as unknown as Inside
 r.steps.length=item.move
 r.events.splice(0,r.events.length,...r.events.filter(e=>e.tick<=tick))
 run.snaps.length=k+1
 // The way of a replay to this tick, only that the ride is live again after it.
 r.ticks=tick;run.seek(tick);r.ticks=0
 own.collected=tick;own.contacts=own.contacts.filter(m=>m.tick<=tick);own.planted=[]
 for(const t of [...own.rails.drops.keys()])if(Math.abs(t)>tick)own.rails.drops.delete(t)
 run.attempt=r.events.at(-1)?.attempt??0
 // Where the pair is on its way: between the fence behind it and the one in
 // front. Whoever got lost can have been near any other part of the way.
 const path=run.path,to=run.s[24],g=run.course.g,at=(i:number)=>nearest(path,g[i].p[0],g[i].p[1],0,path.length)
 const a=to>0?at(to-1):0,b=Math.max(a+1,g[to]?at(to):path.length)
 run.j=nearest(path,run.s[1],run.s[2],a+b>>1,(b-a>>1)+3)
}
export {carried}
// The best place to come from: in canter, on the ground, in balance, at least
// `lead` seconds before the moment that matters and before the fence `first`.
export function placeBefore(run:Run,tick:number,first:number,lead=5):number{
 let k=Math.min(run.snaps.length-1,Math.floor((tick-lead*120)/240)),spare=-1
 for(let tries=0;k>0;k--){
  if(!run.snaps[k])continue
  const s=peek(run,k)
  if(s[24]>first||s[19]>=0||s[5]<3||s[4]<4.6)continue
  if(spare<0)spare=k
  // Not in the middle of a turn that has already gone wrong.
  if(s[11]>=.72&&Math.abs(s[32])<.35||++tries>4)return s[11]>=.6?k:spare
 }
 // Right after the start there is less way. Better short than from a standstill.
 return spare<0&&lead>3.6?placeBefore(run,tick,first,3.6):Math.max(0,spare)
}
