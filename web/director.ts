// Cuts a replay the way an outside broadcast does: from behind on the way to
// a fence, from the side over it, and from the stand on the long turns.
import type {Ride} from './vault'
export type Cut={from:number,cam:number}
const over=[3,7,5,3,5,7]
export function cuts(r:Pick<Ride,'events'|'ticks'|'c'>):Cut[]{
 const list:Cut[]=[{from:0,cam:r.c.mode===1?7:0}]
 const cut=(from:number,cam:number)=>{
  const last=list.at(-1)!
  if(from<=last.from+100&&list.length>1)last.cam=cam
  else if(cam!==last.cam)list.push({from,cam})
 }
 if(r.c.mode===1){
  // A test is judged from the side, with a closer look now and then.
  for(let t=1500,i=0;t<r.ticks-500;t+=1400,i++)cut(t,[3,7,5,7][i%4])
  return list
 }
 const lifts=r.events.filter(e=>e.type===3)
 lifts.forEach((e,i)=>{
  const land=r.events.find(q=>q.type===12&&q.tick>e.tick)?.tick??e.tick+110,next=lifts[i+1]?.tick??r.ticks
  const trouble=r.events.some(q=>[6,7,8,14].includes(q.type)&&q.index===e.index)
  // Related fences stay in one shot.
  if(i&&e.tick-150<list.at(-1)!.from+60)return
  cut(e.tick-140,trouble?3:over[i%over.length])
  const gap=next-land
  if(gap>330)cut(land+70,i%3===1?7:0)
 })
 return list
}
export const camAt=(list:Cut[],tick:number)=>{let cam=list[0]?.cam??3;for(const c of list)if(c.from<=tick)cam=c.cam;return cam}
