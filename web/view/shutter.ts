// What the lens itself does while the shutter is open. It is measured from one picture
// to the next and not taken from the speed of the horse: in a turn the lens swings, over
// a fence it rises, and on a tripod it only turns, so the lines that the ground and the
// stands leave behind have another direction in each part of the picture.
import * as T from 'three'
import {shutterOpen} from '../lens'
// Behind the horse and in the saddle half a frame of television, so that the ground near
// the lens is drawn into lines. The long lenses freeze the jump.
export const exposed=(cam:number,night:boolean)=>cam===0||cam===2?1/90:night?1/120:1/190
export type Sweep={travel:T.Vector3,spin:T.Quaternion}
export function shutter(){
 let tick=-1,seen=-9,known=false
 const at=new T.Vector3(),aim=new T.Quaternion(),go=new T.Vector3(),turn=new T.Vector3(),by=new T.Quaternion(),axis=new T.Vector3()
 // share: how much of the exposure the player wants to see.
 // travel: metres in the world, spin: from what the lens sees now to what it saw when the shutter opened.
 return (camera:T.Object3D,cam:number,s:Float32Array,night:boolean,cut:boolean,share=1):Sweep|undefined=>{
  const time=(s[0]-tick)/120
  if(cut||cam!==seen||time<0||time>.2||tick<0)known=false
  else if(time>0){
   go.copy(camera.position).sub(at).divideScalar(time)
   by.copy(aim).invert().multiply(camera.quaternion);if(by.w<0)by.set(-by.x,-by.y,-by.z,-by.w)
   const half=Math.hypot(by.x,by.y,by.z);turn.set(by.x,by.y,by.z).multiplyScalar(half>1e-7?2*Math.atan2(half,by.w)/half/time:0)
   // Faster than any horse and any hand: it was a cut that nobody announced.
   known=go.length()<25&&turn.length()<6
  }
  tick=s[0];seen=cam;at.copy(camera.position);aim.copy(camera.quaternion)
  // From straight above he is photographed like a map.
  if(cam===4||cam<0||!share)return
  const open=exposed(cam,night)*share,spin=new T.Quaternion()
  if(!known){const travel=shutterOpen(cam,s,night);return travel&&{travel:travel.multiplyScalar(share),spin}}
  const angle=turn.length()*open
  if(angle>1e-6)spin.setFromAxisAngle(axis.copy(turn).normalize(),angle)
  return {travel:go.clone().multiplyScalar(open),spin}
 }
}
