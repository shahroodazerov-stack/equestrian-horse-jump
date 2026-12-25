// The iris opens for a face that fills the picture, and for nothing else.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {faceIn,floorOf,hasFace,nobody} from '../../web/faces/meter'
const world=new T.Scene(),rider=new T.Group(),bone=new T.Bone();world.add(rider);rider.add(bone);rider.position.set(3,1.5,-2);rider.rotation.y=.8
hasFace(bone,[.35,.64,0],[.63,.402,.338])
const at=(ahead:number,up:number,side:number)=>new T.Vector3(.35+ahead,.64+up,side).applyMatrix4(rider.matrixWorld)
function see(ahead:number,side:number,fov=24,aim=0,up=.05){
 world.updateMatrixWorld(true);const eye=new T.PerspectiveCamera(fov,16/9,.05,900);eye.position.copy(at(ahead,up,side));eye.lookAt(at(0,-.03+aim,0));eye.updateMatrixWorld(true);eye.updateProjectionMatrix()
 return faceIn(world,eye,nobody())
}
test('a close-up from ahead or from the side has the meter on the skin',()=>{
 for(const [a,s] of [[1,0],[.7,.7],[.25,.95],[.7,-.7]]){
  const f=see(a,s);assert.ok(f.much>.8,`${a} ${s}: ${f.much}`)
  // Under the eyes, which stand a little over the middle, and inside a third of the picture.
  for(const p of f.spots)if(p.z>0)assert.ok(Math.abs(p.x-.5)<.17&&p.y<.52&&p.y>.12,p.toArray().join(' '))
 }
 const side=see(.1,1).spots;assert.ok(side[0].z>.6&&side[1].z===0,'The far cheek does not count')
})
test('from behind, from far away and out of the picture nothing is metered',()=>{
 assert.equal(see(-1,.2).much,0);assert.equal(see(9,3).much,0);assert.equal(see(1,0,24,.6).much,0)
 assert.equal(see(.15,0,60).much,0,'His own eyes do not count')
 rider.visible=false;assert.equal(see(1,0).much,0);rider.visible=true
 world.remove(rider);assert.equal(see(1,0).much,0);world.add(rider);assert.ok(see(1,0).much>.8)
})
test('a face that hides below its peak is not metered',()=>{
 assert.ok(see(.95,.1,24,0,.35).much>.8,'a camera on a stand still sees it');assert.equal(see(.55,.1,24,0,.90).much,0)
})
test('a dark skin stays darker than a fair one',()=>{
 const fair=floorOf([.63,.402,.338]),dark=floorOf([.19,.098,.06]);assert.ok(dark<.75*fair&&dark>.45*fair,`${fair} ${dark}`)
})
