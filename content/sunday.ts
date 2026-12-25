// The course of the Small Grand Prix. It goes through the ring of the big one: the
// builder leaves nine to twelve efforts of it standing, without the open water and
// without a treble, lowers the cups and numbers them again. So Sunday asks another
// question than Saturday, on the same ground, and has a jump-off of its own.
//
// Which fences stay is worked out once by tools/courses/sundays.ts, which rides
// every course before it accepts it, and is kept in sundays.json. The jump-offs
// stand in jumpoffs.json under the name with an s behind it.
import type {Course,Gate} from './courses'
import {build,groups} from './jumpoff'
import {drawnSunday} from './drawn'
import {early,eased,plainId} from './opening'
import plans from './sundays.json'

const made=new Map<string,Course>()
// An empty list says that this one leaves no good way round since it begins more kindly.
const stays=(c:Course):readonly number[]|undefined=>{const p=plans as Record<string,number[]>;return p[c.id]??p[plainId(c.id)]}
export const hasSunday=(c:Course)=>!!stays(c)?.length||!!drawnSunday(c)
// The course of a venue that it is cut from: the big one or, where that leaves no
// good way round, the derby.
export const sundayOf=(all:readonly Course[])=>[all[0],all[3]].find(c=>c&&hasSunday(c))
export function small(c:Course,keep:readonly number[]):Course|undefined{
 const b=build(c,keep,groups(c));if(!b)return
 let n=0,was=-1;const all=b.g.map((q,i):Gate=>{if(!i)return q;if(q.num!==was){was=q.num;n++}return {...q,num:n}})
 // What is left after an early double was taken out is a course that begins well too.
 const g=plainId(c.id)!==c.id&&early(all)?eased(all):all
 const doubles=g.filter(q=>q.part===1).length
 return {...b,id:c.id+'s',mode:c.mode,g,question:`${c.id.startsWith('challenge')?'Part of the derby course':'Part of the Grand Prix course'} over smaller fences. ${doubles>1?'Two combinations':doubles?'One combination':'No combination'}, and turns that nobody has ridden before.`}
}
export function sunday(c:Course):Course{
 const had=made.get(c.id);if(had)return had
 const own=drawnSunday(c);if(own){made.set(c.id,own);return own}
 const keep=stays(c),out=keep?.length&&small(c,keep);if(!out)throw Error('No small course for '+c.id)
 made.set(c.id,out);return out
}
// The same from a course with its fences as they were drawn, see before.ts.
// A drawn one has a plan of its own, and that has not changed with the big one.
export const sundayBefore=(c:Course)=>{const keep=(plans as Record<string,number[]>)[c.id];return keep&&small(c,keep)}
