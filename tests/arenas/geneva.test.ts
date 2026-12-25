// The hall of Geneva: a full house close to the sand, and nothing in the way of the riders.
// What hangs over the ring hangs high, what stands round it stands behind the boards, and
// the water at the far end is where the table of the hall says.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt,inside} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{bridges,halo,headAt,jet,lake,ring,upper,lower,frame}=await import('../../web/arena/geneva-form')
const {abs}=Math,f=floorAt(8),v=new T.Vector3()

for(const low of [true,false]){
 const sc=new T.Scene();venue(sc,visit(coursesAt(8)[3],8,0,stops[8].sand),low,!low);sc.updateMatrixWorld(true)
 let people=0,lowest=99,arm=99,near=99;const seen=new Set<string>()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.InstancedBufferGeometry;if(g.attributes.trait)people+=g.instanceCount
  let up:T.Object3D|null=o,name='';while(up&&!name){name=up.name;up=up.parent}
  if(!['Rig of the show','Final lights','Halo','Light bars','Lake','Mountains','Grandstand frame'].includes(name))return
  seen.add(name);const p=g.attributes.position
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const d=inside(f,v.x,v.z);if(d>1.5)lowest=Math.min(lowest,v.y);else if(d>0)arm=Math.min(arm,v.y);if(v.y>.12&&v.y<2.3)near=Math.min(near,-d)}
 })
 for(const name of ['Rig of the show','Halo','Light bars','Lake','Mountains','Grandstand frame'])assert(seen.has(name),name+' is missing')
 assert(people>(low?4000:8500),`only ${people} people came`)
 // A rider on a large horse over the highest fence reaches four and a half metres. Only the
 // arm of the camera crane comes over the rail, in the corner at the lake.
 assert(lowest>11,`something hangs ${lowest.toFixed(1)} m over the sand`);assert(arm>5,`the crane hangs ${arm.toFixed(1)} m over the rail`)
 assert(near>2.4,`something stands ${near.toFixed(2)} m behind the rail`)
 console.log({low,people,lowest:+lowest.toFixed(1),arm:+arm.toFixed(1),near:+near.toFixed(2)})
}
// The lamps of the fences hang on their trusses, and the trusses under the roof.
for(const {y} of bridges)assert(y>16&&y<frame.low-3)
for(let x=-25;x<=25;x+=.5)assert(abs(headAt(x)-x)<=5.1,`no lamp near ${x}`)
assert(halo.x+halo.rx<ring.x&&halo.z+halo.rz<ring.near&&halo.z-halo.rz>ring.far)
assert(jet.x>lake.x0&&jet.x<lake.x1&&jet.z<lake.lip&&jet.z>lake.shore&&lake.y+jet.high<frame.low)
assert(upper.y-.36>lower.y+(lower.rows-1)*lower.up+2.2,'the doors of the gangway need their height')
