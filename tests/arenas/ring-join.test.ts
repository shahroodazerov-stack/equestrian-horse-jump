// The poles of a ring are one mesh, and every one of them still falls. What
// stands still is one mesh for each paint on Performance. Not a triangle and
// not a millimetre is lost on the way, and no part is drawn twice.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {withDetail} from '../../web/mesh'
import {railFinish} from '../../web/rail-finish'
import {obstacle} from '../../web/venue'
import {joinFences} from '../../web/arena/ring-join'
await backlot()
const seen=(o:T.Object3D)=>o.layers.mask!==0
for(const site of [1,5,12])for(const low of [true,false])withDetail(low,()=>{
 const sc=new T.Scene(),c=visit(coursesAt(site)[3],site,0,stops[site].sand),enamel=railFinish(),fences=c.g.map((g,i)=>obstacle(sc,c,g,i,low,undefined,enamel)),rails=sc.children.flatMap(f=>f.children.filter(p=>p.userData.jumpingPole))
 assert(rails.length>=fences.reduce((n,f)=>n+f.parts.length,0))
 const count=()=>{let n=0,calls=0;sc.traverse(o=>{if(o instanceof T.Mesh&&seen(o)){calls++;n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});return {n,calls}}
 const before=count(),{dispose}=joinFences(sc,low),after=count(),where=stops[site].city+(low?', Performance':'')
 assert.equal(after.n,before.n,where+': triangles')
 const mesh=sc.getObjectByName('Loose poles') as T.SkinnedMesh
 assert(mesh.isSkinnedMesh&&mesh.skeleton.bones.length===rails.length,where+': '+rails.length+' poles')
 assert.equal(sc.children.filter(o=>o.name==='Fences').length>0,low,where)
 assert(before.calls-after.calls>=(low?1.6:.8)*rails.length,where+': '+before.calls+' to '+after.calls+' calls')
 // Throw every second pole down and look where its wood lies now.
 rails.forEach((r,i)=>{if(i%2){r.position.set(.02*i,.051,-1.1-.1*i);r.rotation.set(1.3*i,.11*i,.04,'YZX')}})
 sc.updateMatrixWorld(true)
 const at=new T.Vector3(),own=new T.Vector3();let k=0,moved=0
 for(const bone of mesh.skeleton.bones){
  const wood=bone as unknown as T.Mesh,p=wood.geometry.attributes.position
  assert(!seen(wood)&&wood.visible,where+': a pole is drawn twice')
  for(let i=0;i<p.count;i++,k++){mesh.getVertexPosition(k,at);own.fromBufferAttribute(p,i).applyMatrix4(wood.matrixWorld);assert(at.distanceTo(own)<1e-4,where+': a pole is '+at.distanceTo(own)+' m off');if(own.y<.12)moved++}
 }
 assert.equal(k,mesh.geometry.attributes.position.count);assert(moved>50,where+': nothing fell')
 // The paint of a canopy reaches the joined pole, whenever it is put on.
 const paint=new T.MeshStandardMaterial();for(const b of mesh.skeleton.bones)(b as unknown as T.Mesh).material=paint
 assert.equal(mesh.material,paint);dispose()
 console.log(where+': '+before.calls+' to '+after.calls+' draw calls for '+fences.length+' fences')
})
