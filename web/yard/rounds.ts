// What a round and a show say about a horse. The ride hands over its events,
// and here they become what the horse has met: which kinds of fence it jumped,
// where it stopped, whether somebody fell off. The rest is in week.ts.
import {fordsOf,type Course,type Gate} from '../../content/courses'
import {Ends,Happens} from '../../content/ride-events'
import type {Ride} from '../vault'
import {clamp,feeling,temper,type Life,type Moment} from './life'
import type {Ridden} from './week'
import {mountOf,type HorseRecord,type Mount} from '../../content/horse'

// The kinds of fence that a horse tells apart. Their names stand in
// content/yard/diary.ts. A save holds the keys. Water on a course and water on
// the way to the field are the same thing to a horse, and have the same key.
export const fences=['water','ditch','bank','brush','timber','line','spread','upright'] as const
export type Fence=(typeof fences)[number]
export function fenceOf(c:Course,g?:Gate):Fence|undefined{
 if(!g?.k||c.mode===1)return
 if(g.k===2||c.mode===2&&fordsOf(c).includes(g.num))return 'water'
 if(g.k>2)return ({4:'bank',5:'brush',6:'ditch'} as Record<number,Fence>)[g.k]??'timber'
 return g.part>1?'line':g.l>.4?'spread':'upright'
}
// One finished round as the yard wants it. A rail that falls behind a horse is
// no fright, a stop is one, and so is a rider in the sand.
export function reportOf(r:Pick<Ride,'c'|'events'|'result'>):Ridden{
 const c=r.c,at=(type:number)=>r.events.filter(e=>e.type===type&&c.g[e.index]),kinds=(list:{index:number}[])=>[...new Set(list.map(e=>fenceOf(c,c.g[e.index])).filter(k=>k!==undefined))]
 const stops=at(Happens.Refusal),fell=r.events.some(e=>e.type===Happens.RiderFall)||r.result.status===Ends.Fell
 return {kind:c.mode,done:r.result.status===Ends.Complete,faults:c.mode===1?0:r.result.score,falls:Number(fell),rubs:r.events.filter(e=>e.type===Happens.Rattle).length,
  stops:stops.map(e=>fenceOf(c,c.g[e.index])!).filter(Boolean),over:kinds(at(Happens.Cleared))}
}

// --- What it brings to this course -----------------------------------------------
// How much it minds each fence of a course, from 0 to 1, for a riding that lets
// a horse look at one fence and not at another. Up to 15 it does not show.
export const shyOn=(l:Life,at:Moment,c:Course):[index:number,how:number][]=>c.g.flatMap((g,i)=>{const k=fenceOf(c,g),n=k?-feeling(l,k,at):0;return n>15?[[i,Math.round(clamp((n-10)/70,0,1)*100)/100] as [number,number]]:[]})
// The mount of a ride over this course. A fence that it fears is on its mind
// from the first one on: the worst costs up to fourteen points of courage and
// some heat, less if it trusts you, and less the bolder it was born.
export function mountFor(r:HorseRecord,l:Life,at:Moment,c?:Course):Mount{
 const m=mountOf(r);if(!c)return m
 const worst=Math.max(0,...shyOn(l,at,c).map(q=>q[1])),by=worst*14*clamp(1.35-l.trust/140,.6,1.3)*clamp(1.25-temper(l,'bold')/200,.75,1.25)
 return {...m,courage:Math.round(clamp(m.courage-by)),temper:Math.round(clamp(m.temper+by*.35))}
}
