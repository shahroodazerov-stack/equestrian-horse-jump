// Inspect the complete pose through the first jumping effort. In
// addition to measuring the moving strap, cast rays at the deformed
// coat and mane, independently of the support surface in bight.ts.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {visit} from '../content/circuit'
import {fieldCourses} from './field-courses'
import {xc} from '../content/courses'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {mare} from './rig-canvas'
const {pair}=await import('../web/pair')

function target(obj:T.SkinnedMesh){
 const {index,attributes:{position}}=obj.geometry
 const ix:number[]=[],map=new Map<number,number>()
 for(let i=0;i<index!.count;i+=3){
  const x=position.getX(index!.getX(i))
  if(x<.03||x>1.02||position.getY(index!.getX(i))<1.3)continue
  for(let j=0;j<3;j++){
   const vertex=index!.getX(i+j)
   if(!map.has(vertex))map.set(vertex,map.size)
   ix.push(map.get(vertex)!)
  }
 }
 const copy=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(map.size*3),3)
 copy.setAttribute('position',pos);copy.setIndex(ix)
 const mesh=new T.Mesh(copy,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const q=new T.Vector3()
 return ()=>{
  for(const [i,k] of map){
   obj.getVertexPosition(i,q)
   pos.setXYZ(k,q.x,q.y,q.z)
  }
  copy.computeBoundingSphere()
  return mesh
 }
}

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const low=!Number(process.env.FULL)
const field=!!Number(process.env.FIELD)
const course=field?{...JSON.parse(readFileSync('tests/traces/xc.json','utf8')),c:xc,version:21}:undefined
const scene=await mare(low)
for(const m of (process.env.MOUNTS||(field?'0':'0,1')).split(',').map(Number)){
 const c=field?xc:visit(fieldCourses(0)[3],0,m,false)
 let run=new Run(wasm,c,0,course?.help??0,0,0,course)
 const actor=pair(scene,m%3,c.mode,low,c)
 const {points,strip}=actor.spare!,p=strip.geometry.attributes.position
 const objects=[target(actor.horse),target(actor.mane.children[0] as T.SkinnedMesh)]
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),aside=new T.Vector3(0,0,-1),q=down.clone(),centre=q.clone()
 const samples=points.map(()=>new T.Vector3())
 let max=0,min=1,checks=0,step=0,change=0,previous=0
 const clearance=[Infinity,Infinity]
 const saved=new Map<number,typeof p.array>()
 const pose=()=>actor.pose(run.s,run.s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt(run.s))
 const first=Number(process.env.START||(field?1452:470)),last=Number(process.env.END||(field?1655:673)),every=Number(process.env.EVERY||23)
 for(let tick=1;tick<=last;tick++){
  const cmd=empty();cmd[6]=0
  if(tick<=3)cmd[5]=1
  run.step(cmd)
  if(tick<first)continue
  pose()
  if(!(tick%59))saved.set(tick,p.array.slice())
  centre.copy(actor.limbs[0].hand.position).lerp(actor.limbs[1].hand.position,.5)
  let length=0
  for(const [i,v] of points.entries()){
   if(i)length+=v.distanceTo(points[i-1])
   q.copy(v).sub(centre)
   if(previous)step=Math.max(step,q.distanceTo(samples[i]))
   samples[i].copy(q)
  }
  min=Math.min(min,length);max=Math.max(max,length)
  if(previous)change=Math.max(change,Math.abs(previous-length))
  previous=length
  if(tick%every)continue
  actor.root.position.setScalar(0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  for(const [j,update] of objects.entries()){
   const surface=update()
   for(let i=0;i<p.count;i+=p.count/(points.length*2)){
    // On top of the crest from above, where it hangs beside the neck from the side.
    const way=p.getZ(i)>.07?aside:down
    ray.set(q.fromBufferAttribute(p,i).addScaledVector(way,-1),way)
    const hit=ray.intersectObject(surface)[0]
    if(hit)clearance[j]=Math.min(clearance[j],hit.distance-1)
    checks++
   }
  }
 }
 if(!field)run=new Run(wasm,c,0,0,0,0,run.finish())
 for(const [tick,expected] of [...saved].reverse()){
  run.seek(tick)
  pose()
  assert.deepEqual(p.array,expected)
 }
 console.log({m,low,min,max,change,step,clearance,checks,revisits:saved.size})
 // It is one strap of 84 cm from thumb to thumb and does not get longer when the hands go forward.
 // In the recorded ride across country the fists themselves are thrown about by two centimetres in a tick.
 assert(min>.79&&max<.87&&change<(field?.018:.006)&&step<.032)
 // The plaits stand clear of the hands, so only the neck lies below.
 assert(clearance[0]>0&&clearance[0]<.1&&clearance[1]>0)
}
