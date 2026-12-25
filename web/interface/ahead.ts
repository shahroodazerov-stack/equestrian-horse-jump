// What comes next: the words and numbers of a fence, and the line to the one
// after it. Knows nothing of the page.
import {tr} from '../../content/text'
import {label,len,type Course,type Gate} from '../../content/courses'
import {canter} from '../stride'
import {minutes,seconds} from './names'

export const kinds=()=>['',tr`Vertical`,tr`Water`,tr`Timber`,tr`Table`,tr`Brush`,tr`Ditch`]
export const kindOf=(g:Gate)=>g.k===1&&g.l?tr`Wide fence`:g.k===7?g.h>0?tr`Step up`:tr`Drop`:kinds()[g.k]??''
export const nameOf=(g:Gate)=>g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`
// 1.45 for a vertical, 1.45 × 1.50 for an oxer, 3.20 m of water.
export const sizeOf=(g:Gate)=>g.k===2||g.k===6?g.l.toFixed(2)+' m':g.h?g.h.toFixed(2)+(g.l&&g.k===1?' × '+g.l.toFixed(2):''):''
// Strides from landing to take-off on a straight line, for the canter of this
// horse. More than eight, or a turn between them, and there is no line.
export function strides(a:Gate,b:Gate,horse:number){
 if(!a.k||!b.k||a.d[0]*b.d[0]+a.d[1]*b.d[1]<.96)return
 const d=len(a.p,b.p),aside=Math.abs((b.p[0]-a.p[0])*a.d[1]-(b.p[1]-a.p[1])*a.d[0])
 if(aside>d*.2)return
 const n=(d-a.l-3.6)/(canter(horse)*.6)
 return n>.5&&n<8.4?n:undefined
}
// Between two whole numbers the rider has to choose one.
export const between=(n:number)=>{const low=Math.floor(n),part=n-low;return part>.35&&part<.65&&low?tr`${low} or ${low+1} strides`:Math.round(n)===1?tr`1 stride`:tr`${Math.round(n)} strides`}
// The gate after this one that will be ridden.
export function following(c:Course,i:number,wide=false){
 let j=i+1
 while(c.g[j]&&(c.g[j].alt&&!wide||!c.g[j].alt&&wide&&c.g[j+1]?.alt||c.g[j].alt&&c.g[i].num===c.g[j].num))j++
 return c.g[j]?j:-1
}
// Seconds in a ring, minutes and seconds across country.
export const watch=(t:number,country=false)=>country?minutes(t):seconds(t)
// Whether a gate is ridden on the chosen way at a fence with two of them.
export const ridden=(c:Course,i:number,wide:boolean)=>!!c.g[i].alt===(wide&&(!!c.g[i].alt||!!c.g[i+1]?.alt))
// The gates of the fence that gate i belongs to: one, or 6A 6B 6C.
export const partsOf=(c:Course,i:number,wide=false)=>c.g.map((_,k)=>k).filter(k=>c.g[k].k&&c.g[k].num===c.g[i].num&&ridden(c,k,wide))
// A fence of rails as a sign: one row of rails, or one with a second behind it. Nobody has to
// know the word "oxer" to see that this one is wide.
export const signOf=(g:Gate)=>g.k!==1?'':`<svg class="sign" viewBox="0 0 ${g.l?31:22} 22" width="${g.l?31:22}" height="22" aria-hidden="true"><path d="M2 21V5M20 21V5M2 9H20M2 13.5H20M2 18H20${g.l?'M29 18.5V2.5M20 6.5H29M20 11H29':''}"/></svg>`
// The one figure of a fence that is read at a canter: how high, or how wide the water.
export const tallOf=(g:Gate)=>g.k===2||g.k===6?g.l.toFixed(2)+' m':g.h?g.h.toFixed(2):''
