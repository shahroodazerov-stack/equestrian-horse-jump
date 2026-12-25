// All fences of a course in one batch to a material, and nothing of them lost: each fence has a shadow, shows one form at
// a time, and goes when it goes. The same for landmarks, stalls and the buildings of the park.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {countryJump,skins} from '../../web/country-fence'
import {gather,gatherPlaces} from '../../web/venue/gather'
import {crafted,withSolid} from '../../web/nature/crafted'
import {Kit,L} from '../../web/wild-houses'

type Batch=T.BatchedMesh&{instanceCount:number}
const batches=(sc:T.Object3D)=>sc.children.filter((o):o is Batch=>o instanceof T.BatchedMesh)
// How many triangles a batch would draw, wherever the lens looks.
const shown=(o:Batch)=>{let n=0;for(let i=0;i<o.instanceCount;i++)if(o.getVisibleAt(i)){const g=o.getGeometryRangeAt(o.getGeometryIdAt(i))!;n+=g.count/3}return n}
const paint=new T.MeshStandardMaterial({vertexColors:true}),post=()=>new T.Mesh(new T.BoxGeometry(.1,1,.1),paint)
let most=0
for(const c of trails)for(const low of [false,true]){
 const sc=new T.Scene(),skin=skins(),held=c.g.map(g=>{
  const local=new T.Group();local.position.set(g.p[0],groundAt(c,...g.p),-g.p[1]);local.rotation.y=Math.atan2(-g.d[0],g.d[1]);sc.add(local)
  // The start and the finish have posts and nothing else.
  const p=post();p.castShadow=true;local.add(p);const wind=g.k>=3?countryJump(local,g,low,skin,c):undefined;return {local,wind}
 })
 const see=gather(sc,held),list=batches(sc),shade=list.filter(o=>o.castShadow),drawn=list.filter(o=>!o.castShadow)
 assert.equal(shade.length,1,c.land+': one batch throws all shadows');most=Math.max(most,list.length);assert.ok(drawn.every(o=>o.userData.noShadow),c.land+': the others throw none')
 for(const {local} of held)local.traverse(o=>assert.ok(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.BatchedMesh,c.land+': left behind: '+o.name))
 const from=new T.Vector3()
 for(const [i,{local}] of held.entries()){
  held.forEach((h,j)=>{h.local.visible=j===i});from.copy(local.position);see(from)
  const near=drawn.reduce((s,o)=>s+shown(o),0),cast=shown(shade[0]);assert.equal(cast,near,`${c.land} ${c.g[i].num}: the shadow has all that is drawn`);assert.ok(cast>=12)
  see(from.setX(from.x+60));const far=drawn.reduce((s,o)=>s+shown(o),0);assert.ok(far<=near,c.land+': plainer from afar, on both settings');assert.equal(shown(shade[0]),far)
 }
 held.forEach(h=>{h.local.visible=false});see(from);assert.equal(list.reduce((s,o)=>s+shown(o),0),0,c.land+': nothing is left when all have gone')
 // The flags swing where their fence stands.
 held.forEach(h=>h.wind?.(240));see(from);const flags=sc.children.find(o=>o.name==='Jump flags') as T.Mesh,at=flags.geometry.getAttribute('position'),n=flags.geometry.getAttribute('normal')
 for(let i=0;i<at.count;i+=7){const d=Math.min(...held.map(h=>Math.hypot(at.getX(i)-h.local.position.x,at.getZ(i)-h.local.position.z)));assert.ok(d<14&&Number.isFinite(at.getY(i)),c.land+': a flag has blown away');assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-3)}
}
assert.ok(most<=9,'batches for the fences of a course: '+most)

const root=new T.Group(),made=['Landmark 1 · Hut','Park · Barn','Stall 3','Something else'].map((name,i)=>{const k=new Kit();k.box(9*i,1,0,2,2,2,L.stucco,[.5,.5,.5]);const o=new T.Mesh(withSolid(k),crafted(.25));o.name=name;o.castShadow=true;root.add(o);return o})
made[1].visible=false
const follow=gatherPlaces(root),[one]=batches(root);assert.equal(batches(root).length,1)
assert.deepEqual([0,1,2].map(i=>one.getVisibleAt(i)),[true,false,true]);made[0].visible=false;made[1].visible=true;follow();assert.deepEqual([0,1,2].map(i=>one.getVisibleAt(i)),[false,true,true])
assert.deepEqual(made.map(o=>o.layers.mask),[0,0,0,1],'what the batch draws is drawn once')
// One copy of the corners: the piece and the batch read the same.
for(const [i,o] of made.slice(0,3).entries()){const p=o.geometry.getAttribute('position'),all=one.geometry.getAttribute('position');assert.equal(p.array.buffer,all.array.buffer,'the corners stand twice in memory');o.geometry.computeBoundingBox();assert.ok(Math.abs(o.geometry.boundingBox!.getCenter(new T.Vector3()).x-9*i)<.05)}
console.log(`gather: ${trails.length} courses, at most ${most} batches for all fences of one`)
