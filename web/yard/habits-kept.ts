// The habits of a horse of the career: read from what Career keeps (`h.hand`), and taken back by a week at
// home. Career learns them from every round, and the trainer's ride mends one of them as well.
import {eases,habits,handOf,type Hand} from '../career/hand/habit'
import type {Career,Horse} from '../career'
import {fromStore,mendedStore,type Habits} from './habits'
import {moment,type Life,type Moment} from './life'
import {lifeOf} from './record'
import {lastDays} from './training'

// One number for all that he does in his own way in the yard, and for the side to which he falls.
export const seedOf=(l:Pick<Life,'seed'>)=>Math.abs(l.seed)%997
// What the yard shows of this horse. One on which no round has left anything yet shows nothing.
export function habitsIn(c:Career|undefined,horse:number):Habits|undefined{
 const y=c?.state,h=y?.horses.find(q=>q.id===horse);if(!c||!y||!h?.hand)return
 return fromStore(handOf(h),seedOf(lifeOf(y,h,moment(c.season,y.week))))
}
// A week at home is over, and `l` is his life after it, with the seven days as they really were. What the
// trainer's ride has mended in this same week was the greater part, and the week adds nothing to that one habit.
export function weekAtHome(h:Pick<Horse,'hand'|'drill'>,l:Life,at:Moment):void{
 if(!h.hand)return
 const was=h.hand,by=mendedStore(was,lastDays(l).slice(-7)),d=h.drill,rode=d?.ok&&d.at===at?eases[d.k]:undefined,out:Hand={...was}
 for(const k of habits)if(k!==rode)out[k]=Math.round(by[k]*100)/100||0
 h.hand=out
}
