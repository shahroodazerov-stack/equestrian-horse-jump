// Your own open hand, held out from below, with the sleeve that belongs to it.
import * as T from 'three'
import {V} from '../../mesh'
import {ease} from '../loose'
import {sleeve} from './grip'
import {thing} from './things'

// The hand that puts something up on the wall. It holds it by its right edge,
// thumb up, and comes from below on the right.
export function helper(world:T.Object3D){
 const fist=thing('hand'),arm=sleeve(),basis=new T.Matrix4(),x=V(),y=V(),z=V();fist.matrixAutoUpdate=false;fist.visible=arm.mesh.visible=false;world.add(fist,arm.mesh)
 return {
  hold(at:T.Vector3,out:number,eye:T.Camera){
   fist.visible=arm.mesh.visible=out>.02;if(out<=.02)return
   const cam=(a:number,b:number,c:number)=>V(a,b,c).applyQuaternion(eye.quaternion),k=1-ease(out)
   x.copy(cam(-.62,.30,-.72)).normalize();y.copy(cam(-.10,.92,.30));y.addScaledVector(x,-x.dot(y)).normalize();z.crossVectors(x,y)
   basis.makeBasis(x,y,z).setPosition(at.clone().add(cam(.068+.22*k,-.040-.55*k,.040+.12*k)));fist.matrix.copy(basis);fist.matrixWorldNeedsUpdate=true
   const shoulder=eye.position.clone().add(cam(.40,-.62,-.20)),wrist=V(-.097,-.004,0).applyMatrix4(basis);arm.reach(wrist,wrist.clone().lerp(shoulder,.40).add(cam(.05,-.05,0)),shoulder,V(-1,0,0).transformDirection(basis))
  },
  dispose(){world.remove(fist,arm.mesh);arm.mesh.geometry.dispose()}
 }
}
export function openHand(world:T.Object3D){
 const palm=thing('palm'),arm=sleeve(),basis=new T.Matrix4(),side=V();palm.matrixAutoUpdate=false;palm.visible=arm.mesh.visible=false;world.add(palm,arm.mesh)
 return {
  // `out` from 0 at your side to 1 in front of its nose.
  hold(at:T.Vector3,out:number,eye:T.Camera){
   palm.visible=arm.mesh.visible=out>.02;if(out<=.02)return
   const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(eye.quaternion),k=1-ease(out),f=cam(-.90,0,-.44).setY(.08).normalize(),up=V(0,1,0).addScaledVector(cam(0,0,1),.75),hand=at.clone().add(cam(.02+.16*k,-.045-.60*k,.085+.10*k)).add(V(0,-.03,0))
   up.addScaledVector(f,-up.dot(f)).normalize();basis.makeBasis(f,up,side.crossVectors(f,up)).setPosition(hand.addScaledVector(f,-.075));palm.matrix.copy(basis);palm.matrixWorldNeedsUpdate=true
   const shoulder=eye.position.clone().add(cam(.34,-1.02,-.80)),wrist=V(-.097,-.004,0).applyMatrix4(basis);arm.reach(wrist,wrist.clone().lerp(shoulder,.40).add(cam(.10,.02,0)),shoulder,V(-1,0,0).transformDirection(basis))
  },
  dispose(){world.remove(palm,arm.mesh);arm.mesh.geometry.dispose()}
 }
}
