// The ear bonnet has no slits, no skin is drawn under it. In the
// prize-giving the winner's forehead came through the yarn in patches.
import assert from 'node:assert/strict'
import * as T from 'three'
import {ride} from '../people/seat-kit'
import {covered,openEdges} from '../../web/costume/bonnet'
const {loadRider}=await import('../../web/rider');await loadRider(0)

const {actor}=await ride(0,'walk'),horse=actor.horse as T.SkinnedMesh,cap=actor.root.getObjectByName('Tack knit') as T.SkinnedMesh
const g=cap.geometry,lite=(g.userData as {lite?:T.BufferAttribute}).lite,p=g.attributes.position as T.BufferAttribute,rim=g.attributes.color as T.BufferAttribute
const length=(e:{a:number,b:number})=>Math.hypot(p.getX(e.a)-p.getX(e.b),p.getY(e.a)-p.getY(e.b),p.getZ(e.a)-p.getZ(e.b))
for(const [name,list] of [['full',g.index!.array],['lite',lite?.array??[]]] as const){
 const open=openEdges(p,rim,list),sum=open.reduce((s,e)=>s+length(e),0);console.log(name,'triangles',list.length/3,'open edges',open.length,'metres',sum.toFixed(3))
 // Two edges along the middle of the forehead lie exactly on two shorter ones, which counts as open and is not.
 assert.ok(sum<.06,`${name}: ${sum} m of slits in the bonnet`)
}
// Every horse has a head of his own now, the first one too, and the yarn went along: both are compared where they lay on the sculpt.
const flat=g.attributes.rest?g.clone().setAttribute('position',g.attributes.rest):g
const hidden=covered(horse.geometry,flat),index=horse.geometry.index!;let left=0
for(let i=0;i<index.count;i+=3)if(hidden[index.getX(i)]&&hidden[index.getX(i+1)]&&hidden[index.getX(i+2)])left++
assert.equal(left,0,'skin under the bonnet is drawn')
const under=hidden.reduce((s,v)=>s+v,0);console.log('skin points under the yarn',under);assert.ok(under>300)
