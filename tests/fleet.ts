import {strict as assert} from 'node:assert'
import * as T from 'three'
import {hull,moorings,tide} from '../web/fleet'

// Each strake continues into the next one. A dangling edge, an inverted
// bow or two faces sharing an edge in the same direction fails here.
const geo=hull(),p=geo.attributes.position,index=geo.index!
const edges=new Set<number>()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
let volume=0
for(let i=0;i<index.count;i+=3){
 const t=[index.getX(i),index.getX(i+1),index.getX(i+2)]
 for(let k=0;k<3;k++){
  const key=t[k]*p.count+t[(k+1)%3]
  assert(!edges.has(key))
  edges.add(key)
 }
 a.fromBufferAttribute(p,t[0]);b.fromBufferAttribute(p,t[1]);c.fromBufferAttribute(p,t[2])
 volume+=a.dot(b.cross(c))/6
}
for(const key of edges)assert(edges.has((key%p.count)*p.count+Math.floor(key/p.count)))
assert(volume>500&&volume<1400)
// Boats lie stern to the quay in four rows. Neighbours keep clear water
// between them, every hull reaches through the surface, and none lies ashore.
for(const low of [true,false]){
 const root=new T.Group();moorings(root,low);root.updateMatrixWorld(true)
 const at=new T.Matrix4(),place=new T.Vector3(),turn=new T.Quaternion(),size=new T.Vector3(),boats=new Map<string,number[]>()
 let faces=0
 for(const o of root.children){
  assert(o instanceof T.InstancedMesh)
  const g=o.geometry as T.BufferGeometry;g.computeBoundingBox()
  assert(g.index&&(g.attributes.position.array as Float32Array).every(Number.isFinite))
  faces+=g.index.count/3*o.count
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,at);at.decompose(place,turn,size)
   const f=new T.Vector3(1,0,0).applyQuaternion(turn),key=place.x.toFixed(2)+' '+place.z.toFixed(2)
   boats.set(key,[place.x,place.z,Math.round(f.x),Math.round(f.z),size.x])
   // The water of the harbour rises with the distance, and the hulls with it.
   assert(place.y+g.boundingBox!.min.y*size.y<tide(place.x),'Hull must extend through the waterline')
  }
 }
 const list=[...boats.values()]
 for(const [x,,ax,,s] of list)if(ax<0&&x>-110)assert(x+18.4*s< -70.9,'A yacht lies on the quay')
 for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
  if(a[2]!==b[2]||a[3]!==b[3]||Math.abs(a[2]?a[0]-b[0]:a[1]-b[1])>17*(a[4]+b[4]))continue
  assert(Math.abs(a[2]?a[1]-b[1]:a[0]-b[0])>4.35*(a[4]+b[4]),'Adjacent hulls touch')
 }
 assert(list.length>80);assert(faces<(low?700000:1000000))
 console.log({low,volume,boats:list.length,faces})
}
