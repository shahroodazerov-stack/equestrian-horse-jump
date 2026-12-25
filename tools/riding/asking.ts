// The rider who asks for each figure of a dressage test, as a player does with the keys of the
// guided ride. He stands by himself, so that a page can use him too (tools/shoot/strip-page.ts).
import {packAssists,presets} from '../../content/ride-events'
import type {Movement} from '../../content/tests'
import type {Judge} from '../../web/dressage'
import type {Core} from '../../web/ride/core'
import {court,followTest} from '../../web/ride/court'
import type {Controls} from '../../web/sim'
export type Hand=(s:Float32Array,j:Judge,m:Movement,x:Controls,core:Core)=>void
export const tests=['test','event','gp','special','music'] as const
// Where the halt that comes next is, metres from here.
export const toHalt=(s:Float32Array,j:Judge,m:Movement)=>{const e=m.path[m.path.length-1];return j.moves[j.index+1]?.gait===0?Math.hypot(e[0]-s[1],e[1]-s[2]):99}
export function asks():Hand{
 let last=0
 return (s,j,m,x)=>{
  x[6]=packAssists(presets.guided,court);x[0]=Math.round(followTest(s,m,j.j)*64)/64
  const kind=m.special,far=toHalt(s,j,m)
  if(s[5]!==m.gait&&s[0]%20===0)x[5]|=s[5]<m.gait?1:2
  if(kind===6&&j.j<m.path.length-10)x[2]=1
  if(kind===7||far<9)x[3]=1
  if(kind===4||Math.abs(kind)===5){x[4]=kind<0?-1:1;x[7]=kind}
  if(kind>=1&&kind<=3)x[7]=kind
  if(s[6]===3&&(kind===8?j.changes<4&&j.j>4&&s[0]-last>260:(m.lead?s[8]!==m.lead:s[8]*x[0]<-.3)&&s[0]-last>240)){x[5]|=16;last=s[0]}
  if(far<2.2)x[5]=x[5]&~3|4
  if(m.gait===0&&j.hold>=j.holdGoal)x[5]|=8
 }
}
