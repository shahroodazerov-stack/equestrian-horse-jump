import {Matrix4} from 'three'
import {clip} from './mesh'
// The joints of the rider have moved to people/joints.ts.
export {bendJoint,reach,turnAids} from './people/joints'

// Express lateral balance in the pair's local axes. In this frame a
// positive X rotation inclines the dorsal line to the right (+Z).
export function balance(speed:number,turn:number,crossfall:number,air:number,collection:number){
 const demand=speed*turn/9.81
 const onGround=1-.86*air
 const bend=Math.tanh(turn*1.38)*(.68+.32*clip(speed/4))*onGround
 // Transfer more of the required centripetal lean to the barrel at
 // canter. Keep walk and trot supple and limit roll as speed rises.
 const u=clip((speed-3.5)/2.42),canter=u*u*(3-2*u)
 const load=(.17+.06*canter)*Math.tanh((2.65-.30*canter)*demand)*(1-.16*collection)*onGround
 const ground=crossfall*(.63-.27*clip(speed/6))*onGround
 const roll=load+ground
 const pivot=.52
 const matrix=new Matrix4().makeRotationX(roll)
 matrix.setPosition(0,pivot*(1-Math.cos(roll)),-pivot*Math.sin(roll))
 return {roll,load,matrix,bend,neckYaw:-.142*bend,shoulder:load*.44+ground*.16}
}
