// Leading: the right hand a forearm's length from the headcollar with the rope
// through the fist, thumb up, and the left one lower down with what is left of
// it. `frame` says where the right fist is: x the fingers, y the thumb, z the back.
import * as T from 'three'
import {V,mix} from '../../mesh'
import {arm,chestAt,shoulderAt} from './arm'
import type {Cloth} from './sleeve'
const {sin,exp}=Math
// Where the right fist is before the eye. High enough that the wrist, the bare
// forearm and the cuff behind it are in the picture. All who lead hold it so.
// On a phone that is held upright both come to the middle, or they would be outside.
const beside=(c:T.PerspectiveCamera,x:number,far:number)=>Math.min(x,Math.tan(c.fov*Math.PI/360)*far*c.aspect*.62)
export const fist=(c:T.PerspectiveCamera):[number,number,number]=>[beside(c,.170,.64),c.aspect<1?-.165:-.128,-.64]
// Whoever leads has the light in front of him, and the lens is open for the light.
// Skin that throws back a little more of it looks then as it does in the barn.
const pale=[.345,.205,.140] as const
export type RopeHands=ReturnType<typeof ropeHands>
export function ropeHands(world:T.Object3D,camera:T.PerspectiveCamera,few=false,cloth?:Cloth){
 const right=arm(world,1,{few,cloth,tone:pale}),left=arm(world,-1,{few,cloth,tone:pale}),frame=new T.Object3D(),at=V(),to=V(),out=V(),thumb=V(),shoulder=V(),body=V(),a=V(),b=V(),lag=V(),want=V(),mass=V(),speed=V(),mid=V(),swung=V();let fresh=true,then=0,hangs=false
 const cam=(x:number,y:number,z:number,o:T.Vector3)=>o.set(x,y,z).applyQuaternion(camera.quaternion)
 return {
  right,left,frame,
  show(on:boolean){right.show(on);left.show(on);if(!on)fresh=true},
  // The weight of the rope. It hangs between his ring and your fist as on a swing:
  // when he shakes his head or you stop, it goes on for a while and comes to rest.
  swing(time:number,ring:T.Vector3,palm:T.Vector3){
   const dt=Math.min(.05,Math.max(0,time-then));then=time;mid.addVectors(ring,palm).multiplyScalar(.5);if(!hangs||mass.distanceTo(mid)>.6){mass.copy(mid);speed.set(0,0,0);hangs=true}
   for(let k=0;k<3;k++){const h=dt/3;speed.addScaledVector(swung.subVectors(mid,mass),46*h).multiplyScalar(exp(-h*2.6));mass.addScaledVector(speed,h)}
   return swung.subVectors(mass,mid).clampLength(0,.16).clone()
  },
  // `gone` from 0 to 1 lets everything sink out of the picture. Returns where the
  // spare rope goes into the left hand and where it comes out.
  lay(time:number,tight:number,gone:number,sway:number){
   to.setFromMatrixColumn(frame.matrix,0);thumb.setFromMatrixColumn(frame.matrix,1);out.crossVectors(to,thumb);at.set(-.013,0,.007).applyMatrix4(frame.matrix)
   right.lay({at,to,out,shoulder:shoulderAt(camera,1,at,shoulder),body:chestAt(camera,1,body),shapes:{rope:{by:1,round:.0085}},press:mix(.35,1,tight),seconds:time})
   // The left one swings against the step and follows a little late.
   cam(-beside(camera,.150,.57)+.006*sin(sway),-.176-(camera.aspect<1?.035:0)-.40*gone+.008*sin(sway+1.2),-.57,want).add(camera.position);if(fresh||lag.distanceTo(want)>.5)lag.copy(want);lag.lerp(want,.30);fresh=false
   cam(.62,.16,-.76,to).normalize();cam(-.16,.90,.30,thumb);thumb.addScaledVector(to,-thumb.dot(to)).normalize();out.crossVectors(thumb,to)
   left.lay({at:lag,to,out,shoulder:shoulderAt(camera,-1,lag,shoulder),body:chestAt(camera,-1,body),shapes:{rope:{by:1,round:.010}},press:.35,seconds:time})
   a.copy(lag).addScaledVector(to,.017).addScaledVector(out,-.013);b.copy(a).addScaledVector(thumb,-.034);a.addScaledVector(thumb,.044)
   return [a,b] as const
  },
  dispose(){right.dispose();left.dispose()}
 }
}
