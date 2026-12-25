// When the two pictures of a horse are worth a look: the day he came, and today.
//
//   grown(c,h)     both days, if somebody who knows nothing about horses can see the
//                  difference, and otherwise nothing
//   arrives(c)     the horses whose pictures may come by themselves now, at most once for
//                  every fifteen centimetres
import {buildOf,moved,type Build} from '../../horse/build'
import * as K from '../../career'
import type {HorseRecord} from '../../../content/horse'
import {asHeCame,type Came} from './came'

export type Day={at:number,grade:number,record:HorseRecord}
export type Grown={horse:K.Horse,then:Day,now:Day,by:number}
// Where work, food and years move the skin: the neck before the withers, the loin and its
// side, the croup, the quarters from behind and from the side, belly and flank.
const places=[[.60,1.66,0],[-.46,1.565,0],[-.46,1.48,.20],[-.62,1.56,0],[-.62,1.15,.28],[-.93,1.25,0],[-.10,.80,0],[-.35,1.05,.30]] as const
// How far the skin has moved between two bodies, in millimetres, where it moved the most.
export const between=(a:Readonly<Build>,b:Readonly<Build>)=>1000*Math.max(...places.map(p=>{const q=moved(a,p),r=moved(b,p);return Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2])}))
// Three points of the display on a window 720 high: one laid over the other, everybody sees it.
// What was shown once doesn't vanish for a thin week.
export const seen=10,still=7
export const step=15
export function grown(c:K.Career,h:K.Horse):Grown|undefined{
 const q:Came|undefined=h.came,at=K.now(c);if(!q||h.guest||q.at>=at)return
 const record=K.recordFor(c.state!,h),old=asHeCame(record,q),by=between(buildOf(old),buildOf(record))
 return by>=(q.told===undefined?seen:still)?{horse:h,then:{at:q.at,grade:q.grade,record:old},now:{at,grade:h.grade,record},by}:undefined
}
// By themselves they come only when there is something to be glad of: ready for so much more
// than on the first day, or than when they came the last time, and stronger. In the winter
// the first time takes no more than one height. The best comes first.
export function arrives(c:K.Career,winter=false):Grown[]{
 const list=c.state!.horses.flatMap(h=>{
  const q=h.came;if(!q||h.grade<(q.told??q.grade)+(winter&&q.told===undefined?5:step))return []
  const g=grown(c,h);return g&&g.now.record.training.strength>q.strength?[g]:[]
 })
 return list.sort((a,b)=>(b.now.grade-b.then.grade)-(a.now.grade-a.then.grade)||b.by-a.by||a.horse.id-b.horse.id)
}
export const told=(h:K.Horse)=>{if(h.came)h.came.told=h.grade}
