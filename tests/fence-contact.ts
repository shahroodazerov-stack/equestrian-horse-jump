import {backlot} from './rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {formerly,visit} from '../content/circuit'
import {closeRing} from '../web/arena/planters'
import {borders} from '../web/borders'
import {fenceContact} from '../web/fence-contact'
import {withDetail} from '../web/mesh'
import {obstacle} from '../web/venue'
await backlot()

for(const low of [true,false])withDetail(low,()=>{
 const scene=new T.Scene(),course=visit(formerly(0)[3],0,0,low,low)
 const enamel=new T.MeshStandardMaterial()
 const jump=(i:number)=>obstacle(scene,course,course.g[i],i,low,undefined,enamel)
 const first=jump(1),second=jump(2),spread=jump(4)
 // The marker of the place stands on the turf beside the right-hand wing, and
 // the figure is raised on its front and on its back.
 const sign=first.local.getObjectByName('Fence number 1A') as T.Mesh<T.BufferGeometry>
 sign.geometry.computeBoundingBox()
 const {min,max}=sign.geometry.boundingBox!
 assert(Math.abs(min.y)<.002&&max.y>.5&&max.y<1,'Marker height '+max.y)
 assert(max.x-min.x<.75&&max.z-min.z<.5&&max.z>.05&&min.z<-.05)
 const a=course.g[1].w/2,b=course.g[4]
 spread.local.position.set(-8,0,-3)
 spread.local.rotation.y=.73
 borders(scene,course,low)
 closeRing(scene)
 const d=low?12:20,w=90*d,h=120*d
 function bake(){
  const pixels=new Uint8ClampedArray(w*h*4).fill(255)
  fenceContact(scene,pixels,w,h)
  return pixels
 }
 // First the fences by themselves, then with the plants at their feet.
 const beds=scene.children.filter(o=>o.name==='Flower border'&&o.userData.half)
 for(const o of beds)o.visible=false
 const alone=bake()
 for(const o of beds)o.visible=true
 const pixels=bake()
 function sample(root:T.Object3D,x:number,z:number,pixels=alone){
  const p=root.localToWorld(new T.Vector3(x,0,z))
  const k=4*(Math.floor((60+p.z)*d)*w+Math.floor((45+p.x)*d))
  assert.equal(pixels[k+3],255)
  return pixels[k]
 }
 for(const side of [-1,1]){
  // Just beyond the runner of the upright and the step of the gate house.
  // The grass behind it remains bright, as does the centre under the poles.
  const inner=side*(a+.184),outer=side*(a+.812)
  assert(sample(first.local,inner,.565)<207)
  assert(sample(first.local,outer,-.36)<207)
  assert(sample(first.local,side*(a+.5),-.64)>240)
  assert(sample(first.local,inner,.79)>247)
  assert(sample(spread.local,side*(b.w/2+.153),-b.l-.084)<209)
 }
 // The wave board under the poles stands on the ground, before it is open grass.
 assert(sample(first.local,0,0)<207)
 assert.equal(sample(first.local,0,.4),255)
 assert(sample(second.local,0,.245)<210)
 assert(sample(first.local,a+.985,.62)<210,'No contact under the marker')
 // The pots are one mesh for the whole ring and still darken the ground
 // where each of them stands, and nowhere else.
 assert(beds.length>4)
 for(const bed of beds){
  const at=bed.userData.planters as T.Vector3[]
  assert(at.length>0)
  for(const {x,z} of at)assert(sample(bed,x,z,pixels)<207,'No contact under a pot')
  for(let x=-3;x<=3;x+=.25)for(let z=-3;z<=3;z+=.25)if(at.every(p=>Math.hypot(p.x-x,p.z-z)>.5)&&beds.every(o=>o===bed||o.position.distanceTo(bed.position)>7))assert.equal(sample(bed,x,z,pixels),sample(bed,x,z),'Shade where no pot stands')
 }
 // A second identical wing and sign cannot compound the occlusion.
 // The moving pole is handled exclusively by the live and far shadows.
 scene.add(first.local.clone())
 first.parts[0].position.y=.051
 assert.equal(Buffer.compare(new Uint8Array(bake().buffer),new Uint8Array(pixels.buffer)),0)
 console.log(d,'texels/m, Attica 1A, 1B, oblique spread, case, tub, overlaps and dropped pole passed')
})
