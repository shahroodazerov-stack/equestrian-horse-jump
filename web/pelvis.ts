import * as T from 'three'
import {V} from './mesh'
import {hindsAhead,hindsOf} from './horse/gait-change'
import type {Rear} from './horse/gait-rear'

// Local +X points to the nose and +Z to the right. The pivot sits
// between the points of the hips, behind the cantle.
const pivot=V(-.495,1.387,0)

export function quarters(s:Float32Array,load:number,push:number,rounding:number,bend:number,canter=0,rear?:Rear,jump?:{tuck:number,roll:number,yaw:number,sink:number},revision=25){
 // Opposed toe advances turn the points of the hips. A raised hind
 // limb lifts its own side. Both hind feet reaching forward round the
 // loin together. Fade foot-driven motion out before the jump tuck.
 const [left,right]=hindsAhead(s,revision),split=Math.tanh(1.84*(right-left))
 const height=Math.tanh(9*hindsOf(s,revision))
 const gather=Math.tanh(1.83*(right+left+1.42))
 // At walk and trot the measured wave of the stride takes over. At the canter
 // the roll stays with the feet, which go through a flying change without a jump:
 // the side of the raised hind leg is carried high and forward. From 25 on his weight and the
 // hand of the rider add to it (horse/weight.ts, horse/aids.ts).
 const wave=rear?1-canter:0,own=1-wave
 const roll=-load*own*((.043+(revision<25?.043:.036)*canter)*height+(.018-.006*canter)*split)+(rear?.roll??0)+(jump?.roll??0)
 // In a turn the back is bent from the poll to the dock: the tail end points inwards,
 // 3 to 5 degrees on a small circle.
 const yaw=load*(.053*own*(1-.62*canter)*split+.055*bend)+(rear?.yaw??0)+(jump?.yaw??0)
 // At the canter the loin does most of the work of the whole back: the
 // hips tuck under for both hind feet and open again behind the push.
 // Over a fence they open with the push and round over the rail.
 const pitch=load*(.035+.033*canter)*gather-.055*push+.112*rounding+(rear?.tip??0)+(jump?.tuck??0)
 const angles=V(roll,yaw,pitch)
 const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(roll,yaw,pitch))
 local.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(local)))
 const dock=angles.clone().cross(V(-.917,1.506,0).sub(pivot))
 if(jump?.sink){local.elements[13]-=jump.sink;dock.y-=jump.sink}
 return {angles,local,dock}
}
