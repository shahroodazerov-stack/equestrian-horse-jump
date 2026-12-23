// Every surveyed venue gets its show village. Nothing may stand in the ring,
// in a building or in the water, and nothing may be missing or not a number.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import * as T from 'three'
import {backlot} from './rig-canvas'
await backlot()
const {village}=await import('../web/village'),{height,within}=await import('../web/estate'),{roster}=await import('../web/crowd'),{sown}=await import('../web/flora'),{clearance,fairs,openSides}=await import('../web/fairs'),{stops}=await import('../content/circuit')
const only=process.argv[2]
for(const file of readdirSync('public/places').filter(f=>f.endsWith('.json')&&(!only||f.startsWith(only)))){
 const d=JSON.parse(readFileSync('public/places/'+file,'utf8')),site=stops.findIndex(s=>s.place===file.slice(0,-5)),open=openSides(site),deep=clearance(site);assert(fairs[file.slice(0,-5)],file+' has no village')
 for(const low of [true,false]){
  roster.length=sown.length=0
  const sc=new T.Scene(),root=new T.Group(),t0=performance.now();sc.add(root)
  const made=village(sc,root,d,{trim:0x2c4a6b,...fairs[file.slice(0,-5)],open,clear:deep},{height:(x,z)=>height(d,x,z),wet:()=>-999,paved:()=>0,inside:within},{sun:new T.Vector3(1,1,0).normalize(),night:false,evening:true,low,white:1})
  made.finish()(1)
  let triangles=0,draws=0
  root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const g=o.geometry as T.BufferGeometry,n=o instanceof T.InstancedMesh?o.count:(g as T.InstancedBufferGeometry).isInstancedBufferGeometry?(g as T.InstancedBufferGeometry).instanceCount:1
   draws++;triangles+=(g.index?.count??g.attributes.position.count)/3*n
   for(const [k,a] of Object.entries(g.attributes))assert((a.array as Float32Array).every(Number.isFinite),[d.name,o.name,k].join(' '))
  })
  const [c0,c1,c2,c3]=d.clear.map((v:number,i:number)=>open[i]?Math.min(v,13):Math.max(v,deep[i]))
  for(const [x0,x1,z0,z1] of made.taken)assert(x1<=-45-c1||x0>=45+c3||z1<=-60-c0||z0>=60+c2,d.name+' reaches into the ring')
  for(const p of roster)assert(Number.isFinite(p.x+p.y+p.z)&&(Math.abs(p.x)>46||Math.abs(p.z)>61),d.name+' has someone in the ring')
  assert(triangles<(low?700000:1600000),d.name+' '+triangles);assert(draws<90,d.name+' '+draws)
  console.log(d.name,low?'low':'high',{spots:made.taken.length,people:roster.length,plants:sown.length,horses:made.bench.horses.length,draws,triangles:Math.round(triangles),ms:Math.round(performance.now()-t0)})
 }
}
