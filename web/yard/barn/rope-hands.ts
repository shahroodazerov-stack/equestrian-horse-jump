// Leading: the right hand a forearm's length from the headcollar with the rope
// through the fist, thumb up, and the left one lower down with what is left of
// it. `frame` says where the right fist is: x the fingers, y the thumb, z the back.
import * as T from 'three'
import {V,mix} from '../../mesh'
import {arm,chestAt,shoulderAt} from './arm'
import type {Cloth} from './sleeve'
const {sin}=Math
export type RopeHands=ReturnType<typeof ropeHands>
export function ropeHands(world:T.Object3D,camera:T.PerspectiveCamera,few=false,cloth?:Cloth){
 const right=arm(world,1,{few,cloth}),left=arm(world,-1,{few,cloth}),frame=new T.Object3D(),at=V(),to=V(),out=V(),thumb=V(),shoulder=V(),body=V(),a=V(),b=V(),lag=V(),want=V();let fresh=true
 const cam=(x:number,y:number,z:number,o:T.Vector3)=>o.set(x,y,z).applyQuaternion(camera.quaternion)
 return {
  right,left,frame,
  show(on:boolean){right.show(on);left.show(on);if(!on)fresh=true},
  // `gone` from 0 to 1 lets everything sink out of the picture. Returns where the
  // spare rope goes into the left hand and where it comes out.
  lay(time:number,tight:number,gone:number,sway:number){
   to.setFromMatrixColumn(frame.matrix,0);thumb.setFromMatrixColumn(frame.matrix,1);out.crossVectors(to,thumb);at.set(-.013,0,.007).applyMatrix4(frame.matrix)
   right.lay({at,to,out,shoulder:shoulderAt(camera,1,at,shoulder),body:chestAt(camera,1,body),shapes:{rope:{by:1,round:.0085}},press:mix(.35,1,tight),seconds:time})
   // The left one swings against the step and follows a little late.
   cam(-.155+.006*sin(sway),-.225-.34*gone+.008*sin(sway+1.2),-.52,want).add(camera.position);if(fresh||lag.distanceTo(want)>.5)lag.copy(want);lag.lerp(want,.30);fresh=false
   cam(.62,.16,-.76,to).normalize();cam(-.16,.90,.30,thumb);thumb.addScaledVector(to,-thumb.dot(to)).normalize();out.crossVectors(thumb,to)
   left.lay({at:lag,to,out,shoulder:shoulderAt(camera,-1,lag,shoulder),body:chestAt(camera,-1,body),shapes:{rope:{by:1,round:.010}},press:.35,seconds:time})
   a.copy(lag).addScaledVector(to,.017).addScaledVector(out,-.013);b.copy(a).addScaledVector(thumb,-.034);a.addScaledVector(thumb,.044)
   return [a,b] as const
  },
  dispose(){right.dispose();left.dispose()}
 }
}
