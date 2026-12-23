// What the instructor calls out in the riding lesson. One sentence at a time,
// each about the next thing to do. Names in braces are aids on the player's
// own keys or controller.
import type {Course} from '../content/courses'
import {approach} from './stride'
export const lessonTitle=(n:number)=>'Lesson '+(n+1)+' of 4'
export function coach(step:number,c:Course,s:Float32Array):string{
 const next=s[24],started=s[25]>=0,canter=s[6]>=3,near=approach(c,s),fence=c.g[next]?.k?next:0
 if(s[29]||s[19]>=0)return '' // Nothing to say in the air.
 if(s[28]&&!canter&&s[4]<1.2)return 'Hold {down} to step back a few metres, then canter at the fence again.'
 if(step===0){
  if(!canter)return s[4]<.2?'{up} sends the horse forward. The clock starts at the flags.':''
  if(!fence)return 'Clear. Ride on through the finish.'
  return started?near&&near.strides<5?'{jump} when the front feet reach the white mark.':'Stay straight. A white mark will show where to jump.':'Ride between the flags.'
 }
 if(step===1){
  if(!canter)return '{left} {right} turn. The number hangs over your next fence.'
  if(next===1)return near&&near.strides<5?'':'Stay on the line to the middle of the fence.'
  if(next===2)return near&&near.strides<6?'':'Turn right now, wide and early.'
  return fence?'':'Through the finish.'
 }
 if(step===2){
  if(!canter)return 'A turn costs balance. {collect} gives it back.'
  if(next===2)return near&&near.strides<4?'':s[32]>.1||s[32]<-.1||s[2]>8?'Hold {collect} through the turn.':'Ride forward, then prepare for the left turn.'
  if(next===3)return 'Five strides to the oxer. Keep the same canter.'
  return ''
 }
 return canter||started?'':'Eight jumps, 55 seconds. Follow the numbers.'
}
