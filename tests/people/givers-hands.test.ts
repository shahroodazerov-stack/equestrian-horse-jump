// The handshake: from the first touch to the last the palm of the rider lies on the palm of the president, for
// each of the six, tall or small. The place where they meet is the one in givers.ts, the shakes are those of both.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stage} from './jolt-kit'
import {moment,shakes} from '../../web/people/ride-moments'
import {meets} from '../../web/people/givers'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2,3,4,5].map(loadRider))
const worst:string[]=[]
for(const who of [0,1,2,3,4,5]){
 const s=await stage(true,who,0,true),a=s.actor,M=a.root,ride=(t:number)=>s.show({type:99,still:true} as never,t);let gap=0
 ride(.1);M.updateMatrixWorld(true);const to=new T.Vector3(...meets.at).applyMatrix4(M.matrixWorld),along=new T.Vector3(...meets.along).transformDirection(M.matrixWorld)
 for(let t=.85;t<=2.25;t+=.05){
  moment(a,'taken',t,{to,along});ride(t);const l=a.limbs[1],palm=new T.Vector3(-.012,.026,-.014).applyQuaternion(l.hand.quaternion).add(l.hand.position)
  gap=Math.max(gap,palm.distanceTo(new T.Vector3(meets.at[0],meets.at[1]+shakes(t),meets.at[2])))
 }
 worst.push((gap*1000).toFixed(0));assert(gap<.015,`rider ${who}: ${(gap*1000).toFixed(0)} mm between the palms`)
}
console.log('the palms of six riders are at most',worst.join(', '),'mm from the hand of the president')
