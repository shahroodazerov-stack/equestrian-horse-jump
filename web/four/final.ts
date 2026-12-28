// One final outside the career: you on one of your horses, and three of the ten best riders of an
// open class on theirs. Everything but your own rounds comes out of the number it was drawn with.
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course} from '../../content/courses'
import {neutral,seeded} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {roster} from '../show'
import {lookOf} from '../wardrobe'
import {guests} from './horses'
import {rides,you,type Final,type Four,type Round} from './rules'
// `mount` is your own horse, 0 to 5, `level` how strong the others are (web/interface/level.ts).
export type Kept={v:1,seed:number,mount:number,site:number,tall:number,level:number,mine:Round[]}
export const heights=[110,120,130,140,150]
const drawn=10
// A short course, as it was always ridden there: about fifty seconds.
export const courseOf=(q:Pick<Kept,'site'|'tall'>)=>raised(coursesAt(q.site)[1],q.tall)
export function finalOf(q:Kept):Final{
 const r=seeded(q.seed,3),all=guests(),bag=roster.slice(0,drawn),mine=lookOf(q.mount)
 const four:Four[]=[1,2,3].map(id=>{const [s]=bag.splice(Math.floor(r()*bag.length),1);return {id,name:s.name,team:s.team,skill:s.skill,horse:all[s.horse]}})
 four.splice(Math.floor(r()*rides),0,{id:0,name:mine.rider.name,team:mine.rider.team,horse:{name:mine.horse.name,mount:{...neutral,...traitsOf(q.mount)}}})
 return {four,course:courseOf(q),seed:q.seed,level:q.level,mine:q.mine}
}
// The ring with that horse in it, and with your own rider in the saddle.
export function rideOn(q:Kept,f:Final,horse:number):Course{
 const own=horse===you(f),name=f.four[horse].horse.name,h=own?undefined:guests()[name],c=visit(f.course,q.site,h?.look??q.mount,stops[q.site].sand)
 return h?{...c,lent:{horse:h.name,from:q.mount,mount:h.mount,wears:{name:h.name,...h.wears}}}:c
}
const whole=(n:unknown,a:number,b:number)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
const round=(r:Round)=>!!r&&whole(r.status,1,20)&&Number.isFinite(r.faults)&&r.faults>=0&&Number.isFinite(r.time)&&r.time>=0&&(r.strides===undefined||Array.isArray(r.strides)&&r.strides.length<60&&r.strides.every(n=>whole(n,0,8)))
export const fresh=(seed:number,mount=0,level=100):Kept=>({v:1,seed,mount,site:32,tall:130,level,mine:[]})
// What was begun the last time. What cannot be read begins anew.
export function restored(text:string|null,anew:Kept):Kept{
 try{const q=JSON.parse(text??'') as Kept;if(q?.v===1&&whole(q.seed,0,0xffffffff)&&whole(q.mount,0,5)&&stops[q.site]&&heights.includes(q.tall)&&whole(q.level,0,110)&&Array.isArray(q.mine)&&q.mine.length<=rides+1&&q.mine.every(round))return {v:1,seed:q.seed,mount:q.mount,site:q.site,tall:q.tall,level:q.level,mine:q.mine.map(({faults,time,status,strides})=>({faults,time,status,...(strides?{strides}:{})}))}}catch{}
 return anew
}
