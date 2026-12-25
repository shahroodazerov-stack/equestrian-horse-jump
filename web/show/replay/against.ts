// A round without a fault that was not quick enough: how long it took from each fence to the
// next, and how long the one who leads needed there. With it the replay after the finish shows
// where the time was lost and praises no turn that the page behind it calls too slow. It is asked
// at the finish, while it is known who leads, and kept with the ride for the page of the replay.
import {splitsIn,splitsOf} from '../../interface/splits'
import {short} from '../../career/watch/watch'
import type {Ride} from '../../vault'
import {chased,posts} from '../both/lead'
export type Leg={from:string,mine:number,his:number}
export type Against={name:string,legs:Map<number,Leg>}
const kept=new WeakMap<Ride,Against>()
export const against=(r:Ride)=>kept.get(r)
export function measure(r:Ride):Against|undefined{
 const who=r.result.score?undefined:chased(r.c);if(!who||who.faults||r.result.time<=who.time)return
 const mine=splitsIn(r),his=posts(r.c,who)??splitsOf(r.c,who);if(mine.length!==his.length)return
 // The way to the first fence and the one to the finish have no two fences to show.
 const legs=mine.flatMap((p,i):[number,Leg][]=>i&&p.num!==Infinity?[[p.gate,{from:String(mine[i-1].num),mine:p.section,his:his[i].section}]]:[])
 const q={name:short(who.name),legs:new Map(legs)};kept.set(r,q);return q
}
