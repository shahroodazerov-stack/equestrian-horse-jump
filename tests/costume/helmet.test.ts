// The peak of a helmet: right up to the rim its upper side looks where the sheet looks. The corners at the rim shared a normal with the
// lip, and dark teeth ran in from it, which one saw whenever a rider looked down at the horse. See web/costume/helmet.ts.
//   npx tsx tests/costume/helmet.test.ts
import assert from 'node:assert/strict'
import {SkinnedMesh,Vector3,type BufferAttribute,type BufferGeometry} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2].map(loadRider))
const shell=pieces.indexOf('shell'),a=new Vector3(),b=new Vector3(),c=new Vector3(),up=new Vector3()
console.log('rider   triangles at the rim   most a corner looks away from its sheet, degrees')
for(const who of [0,1,2]){
 const m=(await ride(who,'canter')).actor.root.getObjectByName('Rider suit') as SkinnedMesh,{position:p,normal:q,_rest:r,color:t}=m.geometry.attributes as Record<string,BufferAttribute>,list=(m.userData.whole as BufferGeometry).index!;let n=0,most=0
 for(let f=0;f<list.count;f+=3){
  const i=[0,1,2].map(k=>list.getX(f+k));if(!i.every(k=>Math.round(r.getW(k)*32.767)===shell&&t.getW(k)>.9&&t.getY(k)<.05))continue
  const rim=i.filter(k=>t.getX(k)<.002);if(!rim.length||rim.length===3)continue
  a.fromBufferAttribute(p,i[0]);b.fromBufferAttribute(p,i[1]).sub(a);c.fromBufferAttribute(p,i[2]).sub(a);b.cross(c).normalize();n++
  for(const k of rim)most=Math.max(most,up.fromBufferAttribute(q,k).normalize().angleTo(b)*180/Math.PI)
 }
 console.log(String(who).padEnd(8),String(n).padStart(20),most.toFixed(1).padStart(48));assert(n>40);assert(most<26,`rider ${who}: a corner at the rim of the peak looks ${most.toFixed(0)} degrees away from the sheet`)
}
