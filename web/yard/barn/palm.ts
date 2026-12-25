// Your own hand where it holds something out or puts something up: open, from
// below, for whoever wants to smell it, and with a thumb on it for the wall.
import * as T from 'three'
import {V} from '../../mesh'
import {ease} from '../loose'
import {arm,chestAt,shoulderAt} from './arm'
import type {Cloth} from './sleeve'

// The hand that puts something up on the wall. It holds it by its right edge,
// thumb up, and comes from below on the right.
export function helper(world:T.Object3D){
 let own=arm(world,1);const x=V(),y=V(),z=V(),at=V(),shoulder=V(),body=V();let clock=0,then=0
 return {
  hold(p:T.Vector3,out:number,eye:T.PerspectiveCamera,calm=false){
   own.show(out>.02);if(out<=.02)return
   const now=performance.now()/1000;clock+=calm?0:Math.min(.05,Math.max(0,now-then));then=now
   const cam=(a:number,b:number,c:number)=>V(a,b,c).applyQuaternion(eye.quaternion),k=1-ease(out)
   x.copy(cam(-.62,.30,-.72)).normalize();y.copy(cam(-.10,.92,.30));y.addScaledVector(x,-x.dot(y)).normalize();z.crossVectors(x,y)
   at.copy(p).add(cam(.068+.22*k,-.040-.55*k,.040+.12*k)).addScaledVector(x,-.022).addScaledVector(z,.007)
   own.lay({at,to:x,out:z,shoulder:shoulderAt(eye,1,at,shoulder),body:chestAt(eye,1,body),shapes:{rein:{by:1,round:.004}},press:.5,seconds:clock})
  },
  // Another season, another sleeve.
  dress(){own.dispose();own=arm(world,1)},
  dispose(){own.dispose()}
 }
}
export function openHand(world:T.Object3D,cloth?:Cloth){
 let own=arm(world,1,{cloth});const side=V(),down=V(),at=V(),shoulder=V(),body=V(),flat={at:V(),up:V(0,1,0)};let clock=0,then=0,dip=0
 return {
  // Where the flat of it was in the last picture, and which way it looks.
  flat,
  // `out` from 0 at your side to 1 in front of its nose.
  // `lips` is given where he really comes to the hand: then the palm lies under them, gives
  // way where they lean on it (`press`) and stays wet afterwards (`wet`).
  hold(p:T.Vector3,out:number,eye:T.PerspectiveCamera,lips?:{press:number,wet:number,near:number}){
   own.show(out>.02);if(out<=.02)return
   const now=performance.now()/1000;clock+=Math.min(.05,Math.max(0,now-then));then=now
   // The arm comes from below on the right and the fingers point across to him,
   // a little up, so that he finds the flat of the hand with his lips.
   const cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(eye.quaternion),k=1-ease(out),f=cam(-.80,0,-.62).setY(.10).normalize(),up=V(0,1,0).addScaledVector(cam(0,0,1),.42)
   up.addScaledVector(f,-up.dot(f)).normalize();side.crossVectors(f,up);at.copy(p).add(cam(.02+.16*k,-.045-.60*k,.085+.10*k)).add(V(0,-.028,0)).addScaledVector(f,-.085)
   if(lips){
    // Flat under his mouth, the fingers across, tipped a little to the eye that looks at it.
    f.copy(cam(-.88,0,-.46)).setY(.05).normalize();up.set(0,1,0).addScaledVector(cam(0,0,1),.30);up.addScaledVector(f,-up.dot(f)).normalize()
    dip+=(lips.press-dip)*Math.min(1,.12);at.copy(p).addScaledVector(up,-lips.near-.012*dip).add(cam(.17*k,-.50*k,.13*k));flat.at.copy(at);flat.up.copy(up);own.hand.wet(lips.wet);own.hand.under(0,out>.6?p:undefined,.052)
   }else own.hand.under(0)
   // The forearm comes along under the fingers and not from straight below, so the wrist hardly bends.
   shoulder.copy(at).add(cam(.17,0,0)).add(cam(0,0,1).setY(0).setLength(.40)).add(V(0,-.13,0))
   own.lay({at,to:f,out:down.copy(up).negate(),shoulder,body:chestAt(eye,1,body),pole:V(0,-.8,0).add(cam(.55,0,0)),shapes:{offer:1},press:lips?.25*lips.press:0,seconds:clock})
  },
  // Another season, another sleeve.
  dress(){own.dispose();own=arm(world,1)},
  dispose(){own.dispose()}
 }
}
