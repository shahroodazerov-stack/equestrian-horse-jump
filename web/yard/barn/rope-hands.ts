// Leading: the right hand a forearm's length from the headcollar with the rope
// through the fist, knuckles up and the thumb towards his head, and the left one
// lower down with what is left of it, its thumb towards the right one. So the rope
// goes into each fist and out of it in one line, and nowhere over the top of it. `frame` says where the right fist is: x the fingers, y the thumb, z the back.
import * as T from 'three'
import {V,mix} from '../../mesh'
import {arm,chestAt,shoulderAt} from './arm'
import type {Cloth} from './sleeve'
import {ownLight} from '../../people/hand-own-skin'
const {sin,exp}=Math
// Where the right fist is before the eye. High enough that the wrist, the bare
// forearm and the cuff behind it are in the picture. All who lead hold it so.
// On a phone that is held upright both come to the middle, or they would be outside.
const beside=(c:T.PerspectiveCamera,x:number,far:number)=>Math.min(x,Math.tan(c.fov*Math.PI/360)*far*c.aspect*.62)
export const fist=(c:T.PerspectiveCamera):[number,number,number]=>[beside(c,.170,.64),c.aspect<1?-.150:-.100,-.62]
// Whoever leads has the light in front of him, and the lens is open for the light.
// Skin that throws back a little more of it looks then as it does in the barn.
const pale=[.345,.205,.140] as const
// Skin under one yellow lamp is orange in a photograph and not to the eye, and here one looks at it for half a minute.
const calm_=[.310,.202,.148] as const
// The rope and the snap lie in the same light as the hands that hold them.
export function besideHands(m:T.Material){
 const was=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
 m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.at_rh=ownLight.at;s.uniforms.lit_rh=ownLight.lit;s.fragmentShader='uniform vec3 at_rh[2],lit_rh[2];\n'+s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
  for(int k=0;k<2;k++)reflectedLight.directDiffuse+=lit_rh[k]*RECIPROCAL_PI*material.diffuseColor*max(0.,(dot(normal,normalize((viewMatrix*vec4(at_rh[k],0.)).xyz))+.2)/1.2);`)}
 m.customProgramCacheKey=()=>key()+'-beside';m.needsUpdate=true
}
export type RopeHands=ReturnType<typeof ropeHands>
export function ropeHands(world:T.Object3D,camera:T.PerspectiveCamera,few=false,cloth?:Cloth,o:{up?:number,night?:boolean}={}){
 // `up`: how far the sleeves are pushed up. `night`: one lamp far away draws a picture of the shadows with points two
 // fingers wide. In that the sleeves lay on themselves as white crumbs along every seam, so they throw no shade there.
 const tone=o.night?calm_:pale,right=arm(world,1,{few,cloth,tone,up:o.up}),left=arm(world,-1,{few,cloth,tone,up:o.up}),frame=new T.Object3D(),at=V(),to=V(),out=V(),thumb=V(),shoulder=V(),body=V(),pole=V(),a=V(),b=V(),lag=V(),want=V(),mass=V(),speed=V(),mid=V(),swung=V();let fresh=true,then=0,hangs=false
 const cam=(x:number,y:number,z:number,o:T.Vector3)=>o.set(x,y,z).applyQuaternion(camera.quaternion)
 return {
  right,left,frame,
  show(on:boolean){right.show(on);left.show(on);if(!on)fresh=true;else if(o.night)for(const g of [right.group,left.group])g.traverse(q=>{q.castShadow=false})},
  // At night the lamp is in front of you, and what you see of your hands is their dark side. What makes them hands is what
  // comes from behind you: the moon over your left shoulder, and the light of the lamp off the wall and off him, from the
  // right and low. `open` is how far the lens is open for him: the eye gets used to it, and skin stays skin with a black
  // horse and with a white one.
  lit(moon:number,warm:number,open:number,cool=0){
   cam(-.84,.50,-.10,ownLight.at.value[0]);cam(.70,.16,.42,ownLight.at.value[1]);ownLight.lit.value[0].set(.62,.76,1).multiplyScalar(moon);ownLight.lit.value[1].set(1,.74,.50).multiplyScalar(warm)
   ownLight.eye.value.set(.97-.05*cool,1.0,1.08+.14*cool).multiplyScalar(open**-.6)
  },
  // The right fist at `palm`, so that the thumb looks where the rope comes from.
  turn(ring:T.Vector3,palm:T.Vector3,tight:number){
   // Only as far as a wrist goes: the knuckles stay on top, wherever he is.
   thumb.subVectors(ring,palm).normalize();thumb.y-=.42*(1-tight);cam(-.90,.06,-.32,a).normalize();thumb.addScaledVector(a,1-thumb.dot(a)+.55).normalize()
   cam(-.06,.34,-.90,to).addScaledVector(thumb,-to.dot(thumb)).normalize();out.crossVectors(to,thumb);frame.matrix.makeBasis(to,thumb,out).setPosition(palm);frame.matrixWorldNeedsUpdate=true
  },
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
   // High enough that the bare forearm ends in its sleeve inside the picture, on this side too.
   cam(-beside(camera,.158,.60)+.006*sin(sway),(camera.aspect<1?-.190:-.086)-.40*gone+.008*sin(sway+1.2),-.60,want).add(camera.position);if(fresh||lag.distanceTo(want)>.5)lag.copy(want);lag.lerp(want,.30);fresh=false
   const flat=camera.aspect<1;cam(flat?.16:.26,.36,-.88,to).normalize();cam(.86,-.30,-.22,thumb);thumb.addScaledVector(to,-thumb.dot(to)).normalize();out.crossVectors(thumb,to)
   left.lay({at:lag,to,out,shoulder:shoulderAt(camera,-1,lag,shoulder),body:chestAt(camera,-1,body),pole:flat?undefined:cam(-.72,-.72,.10,pole),shapes:{rope:{by:1,round:.010}},press:.35,seconds:time})
   a.copy(lag).addScaledVector(to,.017).addScaledVector(out,-.013);b.copy(a).addScaledVector(thumb,-.034);a.addScaledVector(thumb,.044)
   return [a,b] as const
  },
  dispose(){right.dispose();left.dispose()}
 }
}
