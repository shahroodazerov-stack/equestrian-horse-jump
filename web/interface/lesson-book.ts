// Which lessons somebody has ridden, read from the best results in the save.
// A lesson counts once it was ridden without a fault. The four lessons of the
// first version of the game count for all of these.
import {formerly,lessons,walkBefore} from '../../content/lessons'
import type {Course} from '../../content/courses'
type Best=Record<string,number>
export const clear=(best:Best,c:Course)=>Object.entries(best).some(([k,v])=>k.startsWith(c.id+'-')&&v>=0&&v<10000)
// The first three taught the same thing under another name.
export const learned=(best:Best,n:number)=>clear(best,lessons[n])||!n&&clear(best,walkBefore)||n<3&&clear(best,formerly[n])||formerly.every(c=>clear(best,c))
// The one after the last that was ridden. Who skips a lesson is not asked for it
// again until there is nothing else left.
export function following(best:Best){
 const open=lessons.map((_,n)=>!learned(best,n)),last=open.lastIndexOf(false)
 const on=open.indexOf(true,last+1)
 return on>=0?on:open.indexOf(true)
}
