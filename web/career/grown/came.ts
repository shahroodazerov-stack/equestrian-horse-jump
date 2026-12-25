// The horse on the day he came, as a few whole numbers. A body is worked out from the record
// every time it is drawn (web/horse/build.ts), so the one he had then is never kept anywhere:
// with these numbers in the place of today's it can be built again.
//
// Written once for each horse, on the first day it stands in the list, whoever brought it. One
// that stays for a show only is a guest and has no such day.
// One of a career from before this was written down begins on the day the career is opened
// again. Nobody knows how it looked before that, and nobody makes it up.
import type {HorseRecord} from '../../../content/horse'
// `at` is stamp(season,week), `age` that of the record, by which the body goes. `told` is the
// height he was ready for when the two pictures last came by themselves.
export type Came={at:number,strength:number,condition:number,age:number,grade:number,told?:number}
type One={grade:number,came?:Came,guest?:number}
const whole=(n:unknown,a:number,b:number):n is number=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
export const cameNow=(r:HorseRecord,grade:number,at:number):Came=>({at,strength:Math.round(r.training.strength),condition:Math.round(r.health.condition),age:Math.round(r.age),grade})
export function remember<H extends One>(horses:readonly H[],recordOf:(h:H)=>HorseRecord,at:number){for(const h of horses)if(!h.guest)h.came??=cameNow(recordOf(h),h.grade,at)}
// From a save. What does not fit goes, and he is looked at anew.
export function checkedCame(v:unknown):Came|undefined{
 const q=v as Came|undefined;if(!q||typeof q!=='object')return
 const {at,strength,condition,age,grade,told}=q
 return whole(at,0,1e5)&&whole(strength,0,100)&&whole(condition,0,100)&&whole(age,0,40)&&whole(grade,100,165)?{at,strength,condition,age,grade,...(whole(told,100,165)?{told}:{})}:undefined
}
// The same horse with the body of that day. Coat, scars, genes and tack are his own.
export const asHeCame=(r:HorseRecord,q:Came):HorseRecord=>({...r,age:q.age,training:{...r.training,strength:q.strength},health:{...r.health,condition:q.condition}})
