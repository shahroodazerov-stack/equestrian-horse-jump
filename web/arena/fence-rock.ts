// The wings of a ring lie with its flowers in one mesh, so web/venue/rocking.ts, which looks
// at what belongs to a fence alone, moves the strip with the cups and nothing round it. Here
// the corners of a wing are looked up in that mesh (arena/fences.ts wrote down where they
// begin) and go where web/venue/standing.ts says. Only what moved goes to the card.
import * as T from 'three'
import type {Rails} from '../rail-motion'
import {wingAt} from '../venue/standing'
import type {WingSpan} from './planters-lot'
// 0 and 1 the front left and right, 2 and 3 the back.
export type Span=WingSpan&{which:number}
const p=new T.Vector3()
export function rockWings(local:T.Object3D,i:number,width:number,spread:number){
 const spans=local.userData.spans as Span[]|undefined;if(!spans?.length)return
 let mesh:T.Mesh|null|undefined,rest:Float32Array[]=[],to:T.Matrix4,back:T.Matrix4;const was:(T.Matrix4|undefined)[]=[]
 const find=()=>{let top=local;while(top.parent)top=top.parent;for(const o of top.children)if(o.name==='Flower border')for(const m of o.children)if(m instanceof T.Mesh&&m.userData.wings){local.updateWorldMatrix(true,false);m.updateWorldMatrix(true,false);const a=(m.geometry.getAttribute('position') as T.BufferAttribute).array;to=local.matrixWorld.clone().invert().multiply(m.matrixWorld);back=to.clone().invert();rest=spans.map(s=>(a as Float32Array).slice(3*s.from,3*(s.from+s.count)));return m}return null}
 return (rails:Rails|undefined,tick:number)=>{
  // Carried out for the prize-giving: whatever its wings still did, they stay out of the picture.
  if(local.scale.x<.5)return
  spans.forEach((s,n)=>{
   const put=wingAt(rails,i,s.which,tick,width,spread),had=was[s.which];if(put?had?.equals(put):!had)return
   if(mesh===undefined)mesh=find();if(!mesh)return
   was[s.which]=put;const at=mesh.geometry.getAttribute('position') as T.BufferAttribute,out=at.array as Float32Array,from=rest[n],m=put?.clone().premultiply(back).multiply(to)
   for(let k=0;k<s.count;k++){p.fromArray(from,3*k);if(m)p.applyMatrix4(m);p.toArray(out,3*(s.from+k))}
   at.addUpdateRange(3*s.from,3*s.count);at.needsUpdate=true
  })
 }
}
