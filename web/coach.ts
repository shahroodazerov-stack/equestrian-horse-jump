// What the instructor calls out in the riding lesson. One sentence at a time,
// each about the next thing to do. Names in braces are aids on the player's
// own keys or controller.
import {tr} from '../content/text'
import type {Course} from '../content/courses'
import {approach} from './stride'
export const lessonTitle=(n:number)=>tr`Lesson ${(n+1)} of 4`
export function coach(step:number,c:Course,s:Float32Array):string{
 const next=s[24],started=s[25]>=0,canter=s[6]>=3,near=approach(c,s),fence=c.g[next]?.k?next:0
 if(s[29]||s[19]>=0)return '' // Nothing to say in the air.
 if(s[28]&&!canter&&s[4]<1.2)return tr`Hold {down} to step back a few metres, then canter at the fence again.`
 if(step===0){
  if(!canter)return s[4]<.2?tr`{up} sends the horse forward. The clock starts at the flags.`:''
  if(!fence)return tr`Clear. Ride on through the finish.`
  return started?near&&near.strides<5?tr`{jump} when the front feet reach the white mark.`:tr`Stay straight. A white mark will show where to jump.`:tr`Ride between the flags.`
 }
 if(step===1){
  if(!canter)return tr`{left} {right} turn. The number hangs over your next fence.`
  if(next===1)return near&&near.strides<5?'':tr`Stay on the line to the middle of the fence.`
  if(next===2)return near&&near.strides<6?'':tr`Turn right now, wide and early.`
  return fence?'':tr`Through the finish.`
 }
 if(step===2){
  if(!canter)return tr`A turn costs balance. {collect} gives it back.`
  if(next===2)return near&&near.strides<4?'':s[32]>.1||s[32]<-.1||s[2]>8?tr`Hold {collect} through the turn.`:tr`Ride forward, then prepare for the left turn.`
  if(next===3)return tr`Five strides to the oxer. Keep the same canter.`
  return ''
 }
 return canter||started?'':tr`Eight jumps, 55 seconds. Follow the numbers.`
}
