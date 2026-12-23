// The eight lessons stand in one ring. The next one is there at once, looks as
// if it had been built alone, leaves nothing behind, and is ridden exactly as
// after a fresh start.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {schooling} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {coursesAt,visit} from '../../content/circuit'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {loadSkies} from '../../web/sky-atlas'
import {rideFrom} from '../../web/interface/lesson-again'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue')
const s=new Float32Array(1200)
const place=(o:T.Object3D)=>{const e=o.matrixWorld.elements;return [12,13,14].map(i=>e[i].toFixed(2)).join(' ')}
// What stands in the ring: every fence and where, and how much there is of everything.
function look(sc:T.Scene){
 sc.updateMatrixWorld(true)
 const fences=sc.children.filter(o=>o.userData.fence).map(o=>place(o)+' '+o.children.length).sort(),geos=new Set<T.BufferGeometry>(),mats=new Set<T.Material>()
 let triangles=0
 sc.traverse(o=>{if(o instanceof T.Mesh){geos.add(o.geometry);for(const m of [o.material].flat())mats.add(m as T.Material);const g=o.geometry as T.InstancedBufferGeometry;if(!(o instanceof T.InstancedMesh)&&!g.isInstancedBufferGeometry)triangles+=(g.index?.count??g.attributes.position.count)/3}})
 return {fences,geometries:geos.size,materials:mats.size,triangles}
}
for(const [low,rich] of [[true,false],[false,true]] as const){
 const sc=new T.Scene(),land=venue(sc,lessons[0],low,rich),gone=new Set<unknown>(),seen=new Set<T.BufferGeometry|T.Material>()
 const watch=()=>sc.traverse(o=>{if(o instanceof T.Mesh)for(const q of [o.geometry,o.material].flat() as (T.BufferGeometry|T.Material)[])if(!seen.has(q)){seen.add(q);q.addEventListener('dispose' as never,()=>gone.add(q))}})
 watch()
 const first:ReturnType<typeof look>[]=[]
 let slowest=0
 for(let round=0;round<3;round++)for(const [n,c] of lessons.entries()){
  const t=performance.now()
  assert.ok(land.change(c),'Lesson '+(n+1)+' builds a new ring')
  slowest=Math.max(slowest,performance.now()-t);watch()
  for(let k=0;k<4;k++)land.update(s)
  const now=look(sc)
  if(!round)first.push(now);else assert.deepEqual(now,first[n],`Lesson ${n+1} is another one in round ${round+1}`)
 }
 // Nothing that is still in the ring was thrown away, and everything else was.
 const here=new Set<unknown>();sc.traverse(o=>{if(o instanceof T.Mesh)for(const q of [o.geometry,o.material].flat())here.add(q)})
 for(const q of seen)assert.equal(gone.has(q),!here.has(q),here.has(q)?'Thrown away and still in use':'Left behind')
 // The same fences as in a ring that was built for this lesson alone.
 for(const n of [0,5,7]){
  const alone=new T.Scene();venue(alone,lessons[n],low,rich);const a=look(alone)
  assert.deepEqual(first[n].fences,a.fences);assert.equal(first[n].triangles,a.triangles);assert.equal(first[n].materials,a.materials)
 }
 assert.ok(land.change(schooling)&&!land.change(visit(coursesAt(0)[0],0,0,false)),'The shows have a ring of their own')
 console.log(`${low?'Low':'Full'} detail: the next lesson stands after ${slowest.toFixed(0)} ms at most, and 24 changes leave nothing behind`)
}
// The ride itself. Same hands, same ride: first after a fresh start, then after
// all the others and after a ride that went back a few seconds.
const wasm=()=>new WebAssembly.Module(readFileSync('public/ride22.wasm')),help=packAssists(presets.club)
function ride(core:WebAssembly.Module,n:number,back=false){
 const run=new Run(core,lessons[n],0,help,0,0,undefined,{version:22,mount:{...neutral,...schoolmaster}}),h=createHash('sha1');run.follow=true
 while(!run.finished&&run.s[0]<3600){
  const m=empty();m[6]=help;if(run.s[0]%600===4)m[5]=1;if(run.s[0]%380===90)m[5]|=8
  m[0]=Math.round(20*Math.sin(run.s[0]/70))/100;run.step(m);h.update(new Uint8Array(run.s.buffer,run.s.byteOffset,512))
  if(back&&run.s[0]===1500){back=false;rideFrom(run,4)}
 }
 return h.digest('hex')
}
const one=wasm(),fresh=lessons.map((_,n)=>ride(wasm(),n))
for(const n of lessons.keys())ride(one,n,true)
assert.deepEqual(lessons.map((_,n)=>ride(one,n)),fresh)
console.log('Every lesson rides the same after the others as after a fresh start')
