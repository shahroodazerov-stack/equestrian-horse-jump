// 0060, 0061, 0067: the white car of whoever gives the prize stands in the ring itself, not on a stand, a little turned to the seats.
// Where that is depends on the class: as near to the boards as its way leaves room for a car with both doors open.
import type {Course} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
import {planOf,type Disc} from './ring-plan'

const {sin,cos,PI,abs}=Math
export type Stood={x:number,z:number,yaw:number}
const found=new WeakMap<Course,Stood|null>()
const ends=(x:number,z:number,a:number,r=1.3):Disc[]=>[-1.45,0,1.45].map(t=>({x:x+t*sin(a),z:z+t*cos(a),r,h:1.6}))
export function carIn(c:Course):Stood|undefined{
 const had=found.get(c);if(had!==undefined)return had??undefined
 const plan=planOf(c),floor=floorOf(c);let best=1e9,out:Stood|null=null
 for(let z=0;z<=57;z++)for(let x=-36;x<=36;x++){
  if(plan.free({x,z,r:1.3,h:1.6})<0)continue
  const edge=inside(floor,x,z)
  for(let i=0;i<8;i++){const yaw=i*PI/8+.09;if(!ends(x,z,yaw).every(d=>plan.free(d)>=0))continue
   const score=abs(edge-4)+.03*abs(z-14)+.4*abs(sin(yaw-.6));if(score<best){best=score;out={x,z,yaw}}}
 }
 found.set(c,out);return out??undefined
}
export const carRoom=(c:Course):Disc[]=>{const q=carIn(c);return q?ends(q.x,q.z,q.yaw,1.5):[]}
