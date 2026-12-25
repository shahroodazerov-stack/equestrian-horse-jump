// The coat over a raised arm, web/costume/raised.ts. Every clear round ends with a close-up of a rider who throws an arm up. The
// cloth round that shoulder is evened out while the arm is up. Here: it stays a coat, nobody else's coat moves, it is the old
// coat again when the arm is down, and in the saddle it costs nothing.
//   npx tsx tests/costume/raised.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {SkinnedMesh,Vector3,type BufferAttribute} from 'three'
import {ride} from '../people/seat-kit'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2].map(loadRider))
console.log('rider   places drawn elsewhere   most, cm   mean, cm   ms a frame')
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2]){
 const r=await ride(who,'canter'),a=r.actor,m=a.root.getObjectByName('Rider suit') as SkinnedMesh,first=m.geometry.attributes.position as BufferAttribute,sewn=Float32Array.from(first.array),v=new Vector3(),w=new Vector3()
 let n=0,most=0,sum=0,moved=0,frames=0,last=0,spent=0
 r.each(()=>{
  const now=performance.now(),own=m.geometry.attributes.position as BufferAttribute
  if(n===20)assert.equal(own,first,'arms down: the coat all riders in the same clothes share')
  if(n===45)assert.notEqual(own,first,'a rider who raises an arm has a coat of his own')
  if(own!==first){
   if(n%8===0)a.root.updateMatrixWorld(true)
   if(n>45&&n<52){spent+=now-last;frames++}
   if(n%8===0)for(let i=0;i<own.count;i++){
    const x=own.getX(i),y=own.getY(i),z=own.getZ(i);if(x===first.getX(i)&&y===first.getY(i)&&z===first.getZ(i))continue
    const far=m.applyBoneTransform(i,v.set(x,y,z)).distanceTo(m.applyBoneTransform(i,w.fromBufferAttribute(first,i)))*100;assert(Number.isFinite(far));if(far<.01)continue
    moved++;sum+=far;most=Math.max(most,far)
   }
  }
  a.root.userData.moment=n>=19&&n<52?{name:'clear',t:(n-19)/30}:undefined;n++;last=performance.now()
 })
 console.log(String(who).padEnd(8),String(moved).padStart(22),(most).toFixed(1).padStart(10),(sum/moved).toFixed(1).padStart(10),(spent/frames).toFixed(2).padStart(12))
 assert(moved>200,'the cloth round the shoulder moves');assert(most<9&&sum/moved<2.5,`rider ${who}: cloth that is ${most.toFixed(1)} cm from where his arm carries it is no longer on him`)
 assert.deepEqual(Float32Array.from(first.array),sewn,'the shared coat is as it was sewn')
 assert.deepEqual(Float32Array.from(m.geometry.attributes.position.array),sewn,'arm down again: his coat is the old one')
}
