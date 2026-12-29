// Detail that chooses itself, from a mesh of three.js to what is drawn of it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {fine,type Heavy,type Fine} from '../../web/engine/render/pieces-core'
import {detail,heavy,Pieces} from '../../web/engine/render/pieces'
const load=()=>new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setEngine(load());const tools=load()
const row=(a:T.BufferAttribute)=>({array:a.array as Float32Array,size:a.itemSize,from:0,step:a.itemSize,scale:1})
const g=new T.SphereGeometry(2,240,160),{position,normal,uv}=g.attributes as Record<string,T.BufferAttribute>
const job:Heavy={id:1,count:position.count,position:row(position),normal:row(normal),uv:row(uv),more:[],index:g.index!.array as Uint32Array,prune:true}
const made=fine(tools,job)[0] as Extract<Fine,{pieces:ArrayBuffer}>
assert.equal(made.failed,undefined)
const all=g.index!.count/3,mesh=new T.Mesh(g,new T.MeshStandardMaterial()),pieces=new Pieces(g,made,0)
assert(heavy(mesh))
const camera=new T.PerspectiveCamera(47,16/9,.1,500)
const look=(x:number,y:number,z:number,at=new T.Vector3())=>{camera.position.set(x,y,z);camera.lookAt(at);camera.updateMatrixWorld();camera.updateProjectionMatrix();return pieces.cut(camera,mesh.material,mesh,1080)!}
const near=(look(0,0,2.6),pieces.cost.triangles),mid=(look(0,0,12),pieces.cost.triangles),far=(look(0,0,200),pieces.cost.triangles)
// From very near most of it lies outside of the picture, so what is left is few, but fine.
assert(mid<all/3&&mid>far*3,`${near}, ${mid}, ${far}`)
assert(far<all/50,`${far} of ${all} from 200 m`)
assert.equal(look(0,0,12,new T.Vector3(0,0,40)).ranges,0,'nothing of what lies behind the lens')
// The ranges lie within the index and hold as many triangles as it says.
const cut=look(3,2,5);let sum=0
for(let i=0;i<cut.ranges;i++){const from=cut.starts[i]/cut.index.array.BYTES_PER_ELEMENT;assert(Number.isInteger(from)&&from%3===0&&from+cut.counts[i]<=cut.index.count);sum+=cut.counts[i]}
assert.equal(sum/3,pieces.cost.triangles)
// What stands somewhere else, turned and larger, is as fine as its distance asks.
mesh.position.set(0,0,-50);mesh.scale.setScalar(3);mesh.updateMatrixWorld()
look(0,0,12);const away=pieces.cost.triangles;mesh.position.set(0,0,0);mesh.scale.setScalar(1);mesh.updateMatrixWorld();look(0,0,(62)/3);assert(Math.abs(pieces.cost.triangles/away-1)<.1,`${away} and ${pieces.cost.triangles}`)
// Whoever changes the mesh gets it drawn as it is.
position.needsUpdate=true;assert.equal(look(0,0,12),undefined)
detail.on=false;assert.equal(look(0,0,12),undefined);detail.on=true
// A horse: all of it, coarser with distance, and the same list for the same distance.
const bone=new T.Bone(),bent=new T.SkinnedMesh(g,new T.MeshStandardMaterial());bent.add(bone);bent.bind(new T.Skeleton([bone]));bent.updateMatrixWorld(true)
const horse=new Pieces(g,made,0);horse.measure(bent)
const ask=(z:number)=>{camera.position.set(0,0,z);camera.lookAt(0,0,0);camera.updateMatrixWorld();const c=horse.cut(camera,bent.material,bent as unknown as T.Mesh,1080)!;return {c,n:horse.cost.triangles}}
const a=ask(5),b=ask(60);assert(a.n>b.n*2,`${a.n} and ${b.n}`)
const flat=new T.OrthographicCamera(-4,4,4,-4,.1,50);flat.position.z=10;flat.updateMatrixWorld();horse.cut(flat,bent.material,bent as unknown as T.Mesh,2048)
const kept=horse.cost.triangles;ask(60);assert.equal(ask(60.01).n,b.n);horse.cut(flat,bent.material,bent as unknown as T.Mesh,2048);assert.equal(horse.cost.triangles,kept)
pieces.free();horse.free();assert.equal(look(0,0,12),undefined)
console.log(`Pieces: ${all} triangles, ${near} from .6 m, ${mid} from 10 m, ${far} from 200 m`)
// A town that only a high lens sees is set to nothing by a low one, perhaps just before its pieces are ready. They belong to
// what was drawn when they were asked for, and stay away as long as nothing of it is to be seen.
{
 const own=g.clone(),town=new T.Mesh(own,new T.MeshStandardMaterial());own.setDrawRange(0,0)
 const late=new Pieces(own,fine(tools,{...job,index:(g.index!.array as Uint32Array).slice()})[0] as Extract<Fine,{pieces:ArrayBuffer}>,0,{start:0,count:Infinity})
 camera.position.set(0,0,12);camera.lookAt(0,0,0);camera.updateMatrixWorld();assert.equal(late.cut(camera,town.material as T.Material,town,720),undefined)
 own.setDrawRange(0,Infinity);assert(late.cut(camera,town.material as T.Material,town,720))
}
