import * as T from 'three'
import {V} from './mesh'

// Local +X points to the nose and +Z to the right. The pivot sits
// between the points of the hips, behind the cantle.
const pivot=V(-.495,1.387,0)

export function quarters(s:Float32Array,load:number,push:number,rounding:number,bend:number,canter=0){
 // Opposed toe advances turn the points of the hips. A raised hind
 // limb lifts its own side. Both hind feet reaching forward round the
 // loin together. Fade foot-driven motion out before the jump tuck.
 const split=Math.tanh(1.84*(s[56]-s[48]))
 const height=Math.tanh(9*(s[57]-s[49]))
 const gather=Math.tanh(1.83*(s[56]+s[48]+1.42))
 const roll=-load*(.043*height+.018*split)
 const yaw=load*(.053*split-.031*bend)
 // At the canter the loin does most of the work of the whole back: the
 // hips tuck under for both hind feet and open again behind the push.
 // Over a fence they open with the push and round over the rail.
 const pitch=load*(.035+.033*canter)*gather-.055*push+.112*rounding
 const angles=V(roll,yaw,pitch)
 const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(roll,yaw,pitch))
 local.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(local)))
 const dock=angles.clone().cross(V(-.917,1.506,0).sub(pivot))
 return {angles,local,dock}
}
