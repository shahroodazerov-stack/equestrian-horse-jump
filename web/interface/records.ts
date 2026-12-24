// The record of a course: the best clear round of the last ten years there, by
// one of the riders of the game, on their own horse. The same dice that make
// the field of a class make those years, so the winner of 2018 has a time from
// that field. Rode the player faster, it is the player's. It is a fact beside
// the class and no goal: a class is won against those who ride in it today.
import type {Course} from '../../content/courses'
import {field} from '../show'
export type Mark={time:number,name:string,horse:string,year:number}
// The quick kind of horse. A slower one has never held a record.
const quick=1,years=Array.from({length:10},(_,i)=>2016+i)
const known=new Map<string,Mark|undefined>()
export function recordOf(c:Course):Mark|undefined{
 const key=c.id+'/'+c.limit
 if(!known.has(key)){
  let best:Mark|undefined
  for(const year of years)for(const q of field(c,quick,year))if(!q.out&&!q.faults&&(!best||q.time<best.time))best={time:q.time,name:q.name,horse:q.horse,year}
  known.set(key,best)
 }
 return known.get(key)
}
// A clear round in this time, on a dry day: is it the new one?
export const beats=(c:Course,time:number)=>{const r=recordOf(c);return !!r&&time<r.time}
