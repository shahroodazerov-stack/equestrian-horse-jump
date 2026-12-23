// Build every place a player can ride, at each level of detail, from the
// models that ship. Nothing may be missing, misplaced or not a number: one
// bad vertex is enough to spread a black patch through the lens blur.
// 1/4 to 4/4 build a quarter of the places each.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from './rig-canvas'
import {visit,coursesAt,stops} from '../content/circuit'
import {dressage,xc,ring} from '../content/courses'
import {loadSkies} from '../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../web/venue')
const places=[...stops.map(({sand},site)=>visit(coursesAt(site)[3],site,0,sand)),{...visit(coursesAt(0)[3],0,0,false),night:true},dressage('test','Test'),xc]
const [part,parts]=(process.argv[2]??'1/1').split('/').map(Number)
for(const [i,c] of places.entries())if(i%parts===part-1)for(const [low,rich] of [[true,false],[false,true]] as const){
 const sc=new T.Scene()
 venue(sc,c,low,rich)
 sc.updateMatrixWorld(true)
 const seen=new Set<T.BufferGeometry>()
 let meshes=0,people=0,triangles=0
 sc.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),'Lost '+o.name)
  if(!(o instanceof T.Mesh))return
  meshes++
  const g=o.geometry as T.BufferGeometry,where=[i,low,o.name||o.parent?.name].join(' ')
  if(g.attributes.trait)people+=(g as T.InstancedBufferGeometry).instanceCount
  if(seen.has(g))return
  seen.add(g)
  const {position,normal}=g.attributes
  const copies=o instanceof T.InstancedMesh?o.count:(g as T.InstancedBufferGeometry).isInstancedBufferGeometry?(g as T.InstancedBufferGeometry).instanceCount:1
  triangles+=(g.index?.count??position.count)/3*copies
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
 assert(people>400&&meshes>100&&triangles<2e6)
 console.log(c.name,{low,meshes,people,triangles:Math.round(triangles)})
}
