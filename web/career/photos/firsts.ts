// What had never been before, or not for a long time, in the round of a picture: the first
// clear one at a height, the first win, the water after the stop in Rome. One fact and no
// more, and only what the memory knows. It is worked out on Monday and kept with the print,
// because the memory forgets plain rounds after some years.
import {tr,say} from '../../../content/text'
import {levels,places} from '../../../content/season-plan'
import {month} from '../../../content/story/en/words'
import {days} from '../../contest'
import * as K from '../../career'
import type {FenceKind,Memory,Round} from '../facts'
import {clear,done,fear,firstAt,firstClear,firstWin,has,passage,results,rounds} from '../memory'
import type {Print} from './store'

// `n` centimetres, stars or rounds, `at` the week it was last, `place` where it stopped,
// or `day` if that was two days earlier at the same show.
export type First={k:'win'}|{k:'height'|'stars'|'rail',n:number}|{k:'over',what:'water'|'combination',at?:number,place?:string,day?:number}|{k:'stop'}
const roundOf=(m:Memory,p:Print):Round|undefined=>rounds(m,{h:p.h,from:p.at,to:p.at,stage:p.stage}).find(r=>r.cls===p.cls&&r.tall===p.tall&&(r.day===undefined||r.day===p.day))
// Eight weeks are long enough to be counted in months, and older rounds than the last
// sixteen nobody looks up.
const long=8,back=16
function over(m:Memory,p:Print,r:Round,what:'water'|'combination'):First|undefined{
 const kind:FenceKind=what;if(passage(r,kind)!=='clean')return
 const all=rounds(m,{h:p.h}),before=all.slice(0,all.indexOf(r)).slice(-back),stop=fear(m,p.h,kind).stops.filter(q=>before.includes(q)).at(-1)
 if(stop&&!before.slice(before.indexOf(stop)+1).some(q=>passage(q,kind)==='clean'))return {k:'over',what,...(stop.at===r.at?{day:stop.day??0}:{place:stop.place})}
 if(stop||what==='combination')return
 const last=before.filter(q=>has(q,kind).length&&done(q)).at(-1)
 return last&&r.at-last.at>=long?{k:'over',what,at:last.at}:undefined
}
export function first(m:Memory,p:Print):First|undefined{
 const r=roundOf(m,p),{shot}=p;if(!r)return
 const all=rounds(m,{h:p.h}),before=all.slice(0,all.indexOf(r)),q=results(m,{h:p.h,from:p.at,to:p.at}).find(q=>q.cls===p.cls&&q.tall===p.tall)
 if(shot.kind==='rail'){const n=[...before].reverse().findIndex(q=>q.rails?.length);return (n<0?before.length:n)>5&&r.rails?.length===1?{k:'rail',n:n<0?before.length:n}:undefined}
 if(shot.kind==='stop')return before.length>5&&!before.some(q=>q.stops?.length)?{k:'stop'}:undefined
 if(q?.pos===1&&firstWin(m,p.h)===q)return {k:'win'}
 // Somebody who has only just begun does everything for the first time.
 if(before.filter(clear).length>1&&clear(r)&&!r.stage&&firstClear(m,r.tall,p.h)===r)return {k:'height',n:r.tall}
 if(shot.fence==='water'){const f=over(m,p,r,'water');if(f)return f}
 if(/[A-C]$/.test(shot.num)){const f=over(m,p,r,'combination');if(f)return f}
 return p.level>2&&firstAt(m,p.level)?.at===r.at&&shot.kind==='effort'?{k:'stars',n:p.level}:undefined
}
export function firstText(f:First):string{
 switch(f.k){
  case 'win':return tr`First win`
  case 'height':return tr`First clear round at ${K.metres(f.n)}`
  case 'stars':return tr`First ${levels[f.n]} show`
  case 'rail':return tr`First rail in ${f.n+1} rounds`
  case 'stop':return tr`First refusal`
  case 'over':{
   const water=f.what==='water'
   if(f.day!==undefined){const d=say(days[f.day]);return water?tr`First time over water since the stop on ${d}`:tr`First time through a combination since the stop on ${d}`}
   if(f.place){const city=places[f.place].city;return water?tr`First time over water since the stop in ${city}`:tr`First time through a combination since the stop in ${city}`}
   return tr`First time over water since ${month(f.at!)}`
  }
 }
}
const worth:Record<First['k'],number>={win:6,height:5,over:4.5,stars:3,stop:2,rail:2}
// The facts of the prints that lie there, each told once and by the best picture it fits,
// and never more than one on the whole page.
export function firsts(m:Memory,list:readonly {p:Print,n:number}[]):{p:Print,first:First}|undefined{
 return list.flatMap(({p,n})=>{const f=first(m,p);return f?[{p,first:f,n:worth[f.k]*10+n}]:[]}).sort((a,b)=>b.n-a.n)[0]
}
