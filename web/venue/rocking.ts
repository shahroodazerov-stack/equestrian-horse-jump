// The wings of a fence rock on their feet after a blow, or go over: standing.ts says where they are.
// What is built is one mesh for each paint, so the corners that belong to a wing are
// looked up the first time it moves, and a fence that stands still costs nothing. The
// flag stands on a post of its own behind the wing and stays where it is.
import * as T from 'three'
import type {Rails} from '../rail-motion'
import {wingAt} from './standing'
const {abs}=Math
type Part={at:T.BufferAttribute,rest:Float32Array,to:T.Matrix4,back:T.Matrix4,own:[number[],number[],number[],number[]]}
const p=new T.Vector3()
export function rocking(local:T.Object3D,i:number,width:number,spread:number,top:number){
 let parts:Part[]|undefined,had:(T.Matrix4|undefined)[]=[]
 const find=()=>{
  const list:Part[]=[];local.updateWorldMatrix(true,true);const home=local.matrixWorld.clone().invert()
  const visit=(o:T.Object3D)=>{
   if(o.userData.jumpingPole||!o.visible)return
   o.children.forEach(visit)
   if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||Array.isArray(o.material)||o.material.transparent)return
   const now=o.geometry.getAttribute('position');if(!(now instanceof T.BufferAttribute)||!(now.array instanceof Float32Array))return
   const to=home.clone().multiply(o.matrixWorld),own:Part['own']=[[],[],[],[]]
   for(let k=0;k<now.count;k++){
    p.fromBufferAttribute(now,k).applyMatrix4(to);const out=abs(p.x)-width/2
    if(out>-.012&&out<1.25&&p.y>-.02&&p.y<top+.08)own[(p.x>0?1:0)+(spread>0&&-p.z>spread/2?2:0)].push(k)
   }
   if(!own.some(a=>a.length))return
   // Another fence may share this shape. It stands still.
   o.geometry=o.geometry.clone();const at=o.geometry.getAttribute('position') as T.BufferAttribute;at.setUsage(T.DynamicDrawUsage)
   list.push({at,rest:(at.array as Float32Array).slice(),to,back:to.clone().invert(),own})
  }
  visit(local);return list
 }
 return (rails:Rails|undefined,tick:number)=>{
  const put=[0,1,2,3].map(k=>wingAt(rails,i,k,tick,width,spread))
  // One that lies there after a crash costs as little as one that stands.
  if(put.every((m,k)=>m?had[k]?.equals(m):!had[k]))return
  parts??=find();had=put
  for(const {at,rest,to,back,own} of parts){
   own.forEach((list,k)=>{
    const own=put[k],m=own&&own.clone().premultiply(back).multiply(to)
    for(const n of list){p.fromArray(rest,3*n);if(m)p.applyMatrix4(m);p.toArray(at.array,3*n)}
   })
   at.needsUpdate=true
  }
 }
}
