// Your own open hand, held out from below, with the sleeve that belongs to it.
import * as T from 'three'
import {V} from '../../mesh'
import {ease} from '../loose'
import {sleeve} from './grip'
import {thing} from './things'

export function openHand(world:T.Object3D){
 const palm=thing('palm'),arm=sleeve(),basis=new T.Matrix4(),side=V();palm.matrixAutoUpdate=false;palm.visible=arm.mesh.visible=false;world.add(palm,arm.mesh)
 return {
  // `out` from 0 at your side to 1 in front of its nose.
  hold(at:T.Vector3,out:number,eye:T.Camera){
   palm.visible=arm.mesh.visible=out>.02;if(out<=.02)return
   const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(eye.quaternion),k=1-ease(out),f=cam(-.62,0,-.80).setY(.05).normalize(),up=V(0,1,0).addScaledVector(cam(0,0,1),.18),hand=at.clone().add(cam(.02+.16*k,-.045-.60*k,.085+.10*k)).add(V(0,-.03,0))
   up.addScaledVector(f,-up.dot(f)).normalize();basis.makeBasis(f,up,side.crossVectors(f,up)).setPosition(hand.addScaledVector(f,-.075));palm.matrix.copy(basis);palm.matrixWorldNeedsUpdate=true
   const shoulder=eye.position.clone().add(cam(.62,-.74,-.40)),wrist=V(-.097,-.004,0).applyMatrix4(basis);arm.reach(wrist,wrist.clone().lerp(shoulder,.36).add(cam(.04,-.16,0)),shoulder,V(-1,0,0).transformDirection(basis))
  },
  dispose(){world.remove(palm,arm.mesh);arm.mesh.geometry.dispose()}
 }
}
