// The lower poles of a fence lie in one batch with its wings. This finds the corners
// of each of them again and moves only those, and only while a pole is not where it
// was built.
import * as T from 'three'
import type {Pose} from '../rail-motion'
type Home={y:number,z:number}
export function loosePoles(batch:readonly T.Object3D[],homes:(Home|undefined)[],length:number){
 const found:{n:number,mesh:T.Mesh,at:number,count:number,pos:Float32Array,normal:Float32Array,moved:string}[]=[]
 for(const o of batch){
  if(!(o instanceof T.Mesh))continue
  const p=o.geometry.getAttribute('position') as T.BufferAttribute,normal=o.geometry.getAttribute('normal') as T.BufferAttribute
  if(!p||!normal||!(p.array instanceof Float32Array)||!(normal.array instanceof Float32Array))continue
  homes.forEach((home,n)=>{
   if(!home||found.some(f=>f.n===n))return
   // A pole is written end to end: its corners follow each other, all 51 mm from its middle.
   const on=(i:number)=>Math.abs(p.getX(i))<length/2+1e-3&&Math.abs(Math.hypot(p.getY(i)-home.y,p.getZ(i)-home.z)-.051)<2e-4
   for(let i=0;i<p.count;i++){
    if(!on(i)||Math.abs(p.getX(i)+length/2)>1e-3)continue
    let j=i;while(j<p.count&&on(j))j++
    // Two poles that follow each other lie apart. So this ends with the pole.
    if(j-i>=60){found.push({n,mesh:o,at:i,count:j-i,pos:p.array.slice(3*i,3*j) as Float32Array,normal:normal.array.slice(3*i,3*j) as Float32Array,moved:''});return}
    i=j
   }
  })
 }
 if(!found.length)return
 const q=new T.Quaternion(),v=new T.Vector3()
 let widened=false
 return (where:(n:number)=>Pose|undefined)=>{
  for(const f of found){
   const pose=where(f.n),key=pose?[pose.x,pose.y,pose.z,...pose.q].map(a=>a.toFixed(4)).join():''
   if(key===f.moved)continue
   f.moved=key
   const home=homes[f.n]!,g=f.mesh.geometry,p=g.getAttribute('position') as T.BufferAttribute,m=g.getAttribute('normal') as T.BufferAttribute
   if(pose&&!widened){
    // It may roll some metres away and must not vanish with the wings.
    g.computeBoundingSphere();g.boundingSphere!.radius+=6;g.boundingBox=null;widened=true
    p.setUsage(T.DynamicDrawUsage);m.setUsage(T.DynamicDrawUsage)
   }
   if(pose)q.set(-pose.q[0],-pose.q[1],pose.q[2],pose.q[3])
   for(let i=0;i<f.count;i++){
    const k=3*i;v.fromArray(f.pos,k)
    if(pose){v.y-=home.y;v.z-=home.z;v.applyQuaternion(q);v.x+=pose.x;v.y+=pose.y;v.z-=pose.z}
    p.setXYZ(f.at+i,v.x,v.y,v.z)
    v.fromArray(f.normal,k);if(pose)v.applyQuaternion(q)
    m.setXYZ(f.at+i,v.x,v.y,v.z)
   }
   for(const a of [p,m]){a.addUpdateRange(3*f.at,3*f.count);a.needsUpdate=true}
  }
 }
}
