// Build every place a player can ride, at each level of detail, from the
// models that ship. Nothing may be missing, misplaced or not a number: one
// bad vertex is enough to spread a black patch through the lens blur.
// 1/8 to 8/8 build an eighth of the places each.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from './rig-canvas'
import {visit,coursesAt,stops} from '../content/circuit'
import {dressage,xc,ring} from '../content/courses'
import {loadSkies} from '../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../web/venue'),surveyed=new Set(Object.keys(JSON.parse(readFileSync('public/land/land.json','utf8'))))
const places=[...stops.map(({sand},site)=>visit(coursesAt(site)[3],site,0,sand)),{...visit(coursesAt(0)[3],0,0,false),night:true},dressage('test','Test'),xc]
const [part,parts]=(process.argv[2]??'1/1').split('/').map(Number)
for(const [i,c] of places.entries())if(i%parts===part-1)for(const [low,rich] of [[true,false],[false,true]] as const){
 const sc=new T.Scene()
 const {update}=venue(sc,c,low,rich)
 sc.updateMatrixWorld(true)
 const seen=new Set<T.BufferGeometry>()
 const spareHill=(o:T.Object3D)=>surveyed.has(stops[i]?.place??'')&&/^Distant ridge|^Lower mountain/.test(o.name)
 let meshes=0,people=0,triangles=0;const rows:number[][]=[]
 sc.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),'Lost '+o.name)
  if(!(o instanceof T.Mesh))return
  meshes++
  const g=o.geometry as T.BufferGeometry,where=[i,low,o.name||o.parent?.name].join(' ')
  if(g.attributes.trait)people+=(g as T.InstancedBufferGeometry).instanceCount
  if(g.attributes.trait&&g.attributes.place)for(let i=0,a=g.attributes.place;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=Math.floor(8.5+Math.atan2(-x,-z)/Math.PI*4)%8,d=Math.hypot(x,z);if(d<(rows[k]?.[3]??Infinity))rows[k]=[x,a.getY(i),z,d]}
  // Everybody who can become a figure lies in one buffer, each at three levels. Of that the game draws a list
  // which it makes anew for each picture, see below.
  const listed=(o as unknown as T.BatchedMesh).isBatchedMesh&&!(o instanceof T.BatchedMesh)
  if(seen.has(g))return
  seen.add(g)
  const {position,normal}=g.attributes
  const copies=o instanceof T.InstancedMesh?o.count:(g as T.InstancedBufferGeometry).isInstancedBufferGeometry?(g as T.InstancedBufferGeometry).instanceCount:1
  // A place with hills of its own that were surveyed never builds the drawn ones (web/venue/heaven.ts). Here it has no pictures and falls back on them.
  const spare=spareHill(o)
  // The long leaves on a derby bank are drawn within some forty metres of it and nowhere else (web/arena/real/torn-face.ts): the count of one picture has them.
  const hanging=o.parent?.name==='Long grass on the wall'
  // The fences are drawn as one from copies (gatherShow in web/venue/gather.ts), and the ones they were copied from are counted.
  // Only one of the two is ever drawn.
  const copied=o instanceof T.BatchedMesh&&/^Show /.test(o.name)
  if(!listed&&!spare&&!hanging&&!copied)triangles+=(g.index?.count??position.count)/3*copies
  for(const [name,a] of Object.entries(g.attributes))assert((a.array as Float32Array).every(Number.isFinite),where+' '+name)
  if(g.index)for(let k=0;k<g.index.count;k++)assert(g.index.getX(k)<position.count,where+' index')
  // A zero normal has no direction to light.
  const lit=[o.material].flat().some(m=>'lights' in m&&m.lights||m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial)
  if(normal&&lit){
   let blank=0
   const used=g.index?new Set(Array.from({length:g.index.count},(_,k)=>g.index!.getX(k))):undefined
   for(let k=0;k<normal.count;k++)if((!used||used.has(k))&&Math.hypot(normal.getX(k),normal.getY(k),normal.getZ(k))<.01)blank++
   // Hoofprints wait folded up under the sand until the horse makes them.
   assert(!blank||o.name==='Pressed sand',where+' has '+blank+' blank normals')
  }
 })
 // All that is built, not what one picture draws: that is counted below. The derby of Calgary has 14 fences and 2.02 million.
 assert(people>(stops[i]?.real?150:400)&&meshes>100&&triangles<2.05e6,`${c.name} builds ${Math.round(triangles)} triangles, ${meshes} meshes, ${people} people`)
 // What one picture draws of all this, with the figures it has chosen: from a saddle in the middle, all round,
 // and from twelve metres before whoever sits nearest on that side.
 const s=new Float32Array(200),eye=new T.PerspectiveCamera(50,16/9,.1,3000),frustum=new T.Frustum(),card={shadowMap:{enabled:false},getRenderTarget:()=>({height:1440}),initTexture(){},copyTextureToTexture(){}};s[19]=-1;s[4]=6;s[24]=2;[s[1],s[2]]=c.route[0];update(s)
 let most=0,figures=0
 for(let k=0;k<16;k++){
  const row=k>7?rows[k-8]:undefined;if(k>7&&!row)continue
  eye.position.set(0,2.6,0);eye.rotation.set(0,k*Math.PI/4,0);if(row){const f=Math.max(0,1-12/row[3]);eye.position.set(row[0]*f,row[1]+1.6,row[2]*f);eye.lookAt(row[0],row[1]+1,row[2])}eye.updateMatrixWorld(true);eye.updateProjectionMatrix();(sc.onBeforeRender as (...of:unknown[])=>void)(card,sc,eye,null)
  frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));let drawn=0,own=0
  sc.traverse(o=>(o.userData.seen as ((lens:T.Camera)=>void)|undefined)?.(eye))
  sc.traverseVisible(o=>{
   if(!(o instanceof T.Mesh)||o.frustumCulled&&!frustum.intersectsObject(o)||spareHill(o))return
   const g=o.geometry as T.BufferGeometry,list=o as unknown as {isBatchedMesh?:boolean,_multiDrawCount:number,_multiDrawCounts:Int32Array}
   if(list.isBatchedMesh){(o.onBeforeRender as (...of:unknown[])=>void)(card,sc,eye,g,o.material);for(let i=0;i<list._multiDrawCount;i++)own+=list._multiDrawCounts[i]/3;return}
   drawn+=(g.index?.count??g.attributes.position.count)/3*(o instanceof T.InstancedMesh?o.count:(g as T.InstancedBufferGeometry).isInstancedBufferGeometry?(g as T.InstancedBufferGeometry).instanceCount:1)
  })
  if(drawn+own>most){most=drawn+own;figures=own}
 }
 assert(most<2.2e6,c.name+' draws '+Math.round(most)+' triangles in one picture')
 console.log(c.name,{low,meshes,people,triangles:Math.round(triangles),drawn:Math.round(most),figures:Math.round(figures)})
}
