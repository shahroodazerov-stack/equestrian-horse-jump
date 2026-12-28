// The wings of a ring lie with its flowers in one mesh, so web/venue/rocking.ts, which looks
// at what belongs to a fence alone, moves the strip with the cups and nothing round it. Here
// the corners of a wing are looked up in that mesh (arena/fences.ts wrote down where they
// begin) and lean by the same angle about the same edge. Only what moved goes to the card.
import * as T from 'three'
import type {Rails} from '../rail-motion'
import {lean,leans,moves,turned} from '../venue/lean'
import type {WingSpan} from './planters-lot'
// 0 and 1 the front left and right, 2 and 3 the back.
export type Span=WingSpan&{which:number}
const m=moves()
export function rockWings(local:T.Object3D,i:number,spread:number){
 const spans=local.userData.spans as Span[]|undefined;if(!spans?.length)return
 let mesh:T.Mesh|null|undefined,rest:Float32Array[]=[],to:T.Matrix4,back:T.Matrix4;const was=[0,0,0,0]
 const find=()=>{let top=local;while(top.parent)top=top.parent;for(const o of top.children)if(o.name==='Flower border')for(const m of o.children)if(m instanceof T.Mesh&&m.userData.wings){local.updateWorldMatrix(true,false);m.updateWorldMatrix(true,false);const a=(m.geometry.getAttribute('position') as T.BufferAttribute).array;to=local.matrixWorld.clone().invert().multiply(m.matrixWorld);back=to.clone().invert();rest=spans.map(s=>(a as Float32Array).slice(3*s.from,3*(s.from+s.count)));return m}return null}
 return (rails:Rails|undefined,tick:number)=>{
  // Carried out for the prize-giving: whatever its wings still did, they stay out of the picture.
  if(local.scale.x<.5)return
  spans.forEach((s,n)=>{
   const q=rails?.wing(i,s.which,tick)??0,a=leans(q)?q:0;if(a===was[s.which])return
   if(mesh===undefined)mesh=find();if(!mesh)return
   was[s.which]=a;const at=mesh.geometry.getAttribute('position') as T.BufferAttribute
   if(a)lean(m,0,to,back,s.which,a,spread)
   turned(rest[n],undefined,m,a?1:0,at.array as Float32Array,3*s.from)
   at.addUpdateRange(3*s.from,3*s.count);at.needsUpdate=true
  })
 }
}
