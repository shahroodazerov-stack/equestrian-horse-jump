// The camera after a fall. The horse canters on, but the picture belongs to the
// rider: the lens comes to a stop about where it is, sinks a little, turns to
// the rider and lets the horse leave the frame. From the saddle it goes back to
// the same place behind. All of it follows from the pose at the moment of the
// fall and the seconds since, so a replay may stop, run backwards or seek.
import {clip,V} from '../mesh'
import type {Vector3} from 'three'
// Set by Riders on actor.way. `at` is where the rider lies, in the world.
// now: the clock in seconds, where the ride itself has stopped.
export type Fallen={at:{x:number,y:number,z:number},since:number,now?:number}
export const halt={
 near:4.4,              // metres it keeps from the rider
 brake:[.25,.45],       // seconds of its own speed that it may still roll
 sink:.95,down:1.9,     // metres, and seconds to get there
 turn:1.15,lie:.42,     // seconds until the rider is in the middle, and how high above the ground it looks
 back:1.35,             // seconds from the saddle to the place behind
 stand:[5.2,.5,2.74],   // that place: metres behind, to the side and up
 lens:44                // degrees at the end
}
type Pose={t:number,pos:Vector3,target:Vector3,fov:number}
type Moment=Pose&{speed:Vector3,saddle:boolean,ahead:Vector3,by:Vector3}
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
export function afterFall(){
 let held:Moment|undefined,now:Pose|undefined,before:Pose|undefined
 // The place of the camera behind the horse at a fall nobody has watched from its beginning.
 const guess=(s:Float32Array,{at}:Fallen,t:number):Moment=>{
  const dx=s[1]-at.x,dz=-s[2]-at.z,far=Math.hypot(dx,dz),ahead=far>1.5?V(dx/far,0,dz/far):V(Math.sin(s[3]),0,-Math.cos(s[3]))
  const pos=V(at.x-ahead.x*6-ahead.z*.5,at.y+halt.stand[2],at.z-ahead.z*6+ahead.x*.5)
  return {t,pos,target:V(at.x+ahead.x*2.5,at.y+1.2,at.z+ahead.z*2.5),fov:47,speed:ahead.clone().multiplyScalar(6),saddle:false,ahead,by:V(at.x,at.y,at.z)}
 }
 return (s:Float32Array,cam:number,cut:boolean,comfort:boolean,pose:Omit<Pose,'t'>,fallen:Fallen|undefined,ground?:(x:number,v:number)=>number)=>{
  const t=fallen?.now??s[0]/120
  if(!fallen){
   if(cut||now&&(t<now.t||t-now.t>.3)){before=now=undefined}
   // Two poses, a fifteenth of a second or more apart, tell how fast it moves.
   if(!now||t-now.t>1/240){if(now&&(!before||t-before.t>2/15))before=now;now={t,pos:pose.pos.clone(),target:pose.target.clone(),fov:pose.fov}}
   return {...pose,rest:0}
  }
  const since=Math.max(0,fallen.since),begin=t-since
  if(now&&!cut&&begin-now.t<.3&&begin-now.t>-.1){
   const span=before&&now.t>before.t?now.t-before.t:0,speed=span?now.pos.clone().sub(before!.pos).divideScalar(span):V(0,0,0)
   held={...now,t:begin,pos:now.pos.clone().addScaledVector(speed,begin-now.t),speed,saddle:cam===2,ahead:V(Math.sin(s[3]),0,-Math.cos(s[3])),by:V(fallen.at.x,fallen.at.y,fallen.at.z)}
  }else if(!held||Math.abs(held.t-begin)>.05||held.by.distanceToSquared(fallen.at as Vector3)>9)held=guess(s,fallen,begin)
  now=before=undefined
  const h=held
  // With reduced motion it only stops.
  if(comfort&&!h.saddle)return {pos:h.pos.clone(),target:h.target.clone(),fov:h.fov,rest:1}
  const at=V(fallen.at.x,fallen.at.y,fallen.at.z),speed=h.speed.length(),dir=speed>.01?h.speed.clone().divideScalar(speed):V(0,0,0)
  // It rolls out along its own way with the speed it has.
  const room=at.clone().sub(h.pos).dot(dir)-halt.near,roll=clip(room,speed*halt.brake[0],speed*halt.brake[1]),gone=roll>0?roll*(1-Math.exp(-speed*since/roll)):0
  const pos=h.pos.clone().addScaledVector(dir,gone),target=h.target.clone().addScaledVector(dir,gone),down=step(since/halt.down)
  if(h.saddle){
   const [behind,side,up]=halt.stand,a=h.ahead,place=V(at.x-a.x*behind-a.z*side,at.y+up,at.z-a.z*behind+a.x*side)
   if(comfort)return {pos:place,target:V(at.x,at.y+halt.lie,at.z),fov:halt.lens,rest:1}
   pos.lerp(place,step(since/halt.back))
  }
  pos.y-=halt.sink*down
  if(ground)pos.y=Math.max(pos.y,ground(pos.x,-pos.z)+.7)
  target.lerp(at.setY(at.y+halt.lie),step(since/halt.turn))
  return {pos,target,fov:h.fov+(Math.min(h.fov,halt.lens)-h.fov)*step(since/(halt.turn*1.4)),rest:step(since/.6)}
 }
}
