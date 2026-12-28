// A rider whose horse falls with him (horse/falls.ts). He sits on it as he sat in the tick of the blow and has its speed. Nothing throws
// him: the back goes down and turns over under him, and he goes on. What he meets on his way is that horse, where it is in that tick.
import {Matrix4,Quaternion,Vector3} from 'three'
import type {Obstacle} from '../engine/person'
import type {Body,Seated} from './ride-fall'
export type Bones={trunk:Matrix4,neck:Matrix4,head:Matrix4}
// Where it was so many ticks after the blow, in the world, for a point of the standing horse. False for a tick that has not come yet.
export type Mount={was(tick:number,to:Bones):boolean}
// Of the body, in the world. goes and turns: what one tick does to a place and to a turn.
// own: does his horse slide away and meet nothing, then he is where he was and each piece of him goes on as it went, whatever the back does. push: the speed at which he then gets away from it.
export type Sits={body:Body,goes:(p:Vector3)=>Vector3,turns:Quaternion,own?:readonly Goes[],push?:Vector3}
// Of one piece of him, metres and radians a second.
export type Goes={goes:Vector3,turns:Vector3}
// The blow takes a seventh of the horse's speed (falls.ts) and none of his, and he throws himself to the side on which it does not come down.
const kept=.16,aside=.9
// So many metres further from it does he roll while it turns over, from one second after the blow to the other.
const away=.42,rolls=[.55,1.25] as const
type P=readonly [number,number,number]
// Its bars on the standing horse: barrel with the saddle, withers, croup, neck and head.
const solid:readonly (readonly [keyof Bones,P,P,number])[]=[['trunk',[-.50,1.22,0],[.42,1.20,0],.29],['trunk',[.30,1.38,0],[.45,1.30,0],.22],['trunk',[-.50,1.30,0],[-.80,1.25,0],.27],['neck',[.52,1.42,0],[.98,1.84,0],.12],['head',[1.12,1.92,0],[1.36,1.56,0],.10]]
const bones=():Bones=>({trunk:new Matrix4(),neck:new Matrix4(),head:new Matrix4()}),now=bones(),next=bones(),TICK=1/120
// back: the back that he sits on in this picture, in the world. half: of the way between his hips.
// start: how fast it went, where to, and to which side he falls.
export function satOn(horse:Mount,from:Seated,back:Matrix4,half:number,start:{speed:number,yaw:number,side:number},own?:readonly Goes[]):Sits|undefined{
 if(!horse.was(0,now)||!horse.was(1,next))return
 const to=own?new Matrix4():now.trunk.clone().multiply(back.clone().invert()),q=new Quaternion().setFromRotationMatrix(to),on=next.trunk.clone().multiply(now.trunk.clone().invert())
 const p=(v:Vector3)=>v.clone().applyMatrix4(to),r=(o:Quaternion)=>q.clone().multiply(o),turn=r(from.turn),hip=p(from.hip)
 const more=new Vector3(own?0:kept*start.speed,0,aside*start.side).applyAxisAngle(new Vector3(0,1,0),start.yaw)
 return {own,push:own&&more,goes:v=>v.clone().applyMatrix4(on).addScaledVector(more,TICK),turns:new Quaternion().setFromRotationMatrix(on),
  body:{hip,turn,chest:from.chest,face:r(from.face),head:p(from.head),shoulders:from.shoulders.map(p),elbows:from.elbows.map(p),wrists:from.wrists.map(p),hands:from.hands.map(r),
   hips:[-1,1].map(o=>new Vector3(0,0,half*o).applyQuaternion(turn).add(hip)),knees:from.knees.map(p),ankles:from.ankles.map(p),feet:from.feet.map(r)}}
}
// What of it is in his way from one tick to the next. own: from the world to his own axes.
export function barsOf(horse:Mount,tick:number,own:(p:Vector3)=>Vector3):Obstacle[]|undefined{
 if(!horse.was(tick,now)||!horse.was(tick+1,next))return
 const u=Math.min(1,Math.max(0,(tick*TICK-rolls[0])/(rolls[1]-rolls[0]))),room=away*u*u*(3-2*u)
 return solid.map(([bone,a,b,r_])=>{
  const r=r_+(bone==='trunk'?room:0)
  const at=(m:Bones,p:P)=>own(new Vector3(...p).applyMatrix4(m[bone])),from=at(now,a),to=at(now,b),da=at(next,a).sub(from).divideScalar(TICK),db=at(next,b).sub(to).divideScalar(TICK)
  const way=to.clone().sub(from),spins=way.clone().cross(db.clone().sub(da)).divideScalar(way.lengthSq())
  return {from:from.toArray(),to:to.toArray(),r,goes:da.lerp(db,.5).toArray(),spins:spins.toArray()}
 })
}
