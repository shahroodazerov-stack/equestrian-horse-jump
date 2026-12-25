// Who has gone on one shoulder for a year has more neck and more shoulder on that side, and less on the
// other. `muscle` in `../habits.ts` says how much and where. The skin of this one horse is moved once, before
// anybody sees him, and the light on it with it.
import * as T from 'three'
import type {Loose} from '../loose'
import {muscle} from '../habits'

const done=new WeakSet<object>()
export function oneSided(l:Loose,falls:number){
 if(!falls||done.has(l))return
 done.add(l)
 // The short hair along his outline lies on the same skin, and has a list of its own.
 l.root.traverse(q=>{if(q===l.horse||q.name==='Short hair')bulges(q as T.SkinnedMesh,l.horse.scale,falls)})
}
function bulges(mesh:T.SkinnedMesh,s:T.Vector3,falls:number){
 // The geometry of the short hair is this horse's own already, that of the skin is everybody's.
 const g=mesh.geometry,at=g.attributes.position,rest=g.attributes.rest??at,normal=g.attributes.normal,n=at.count,tufts=g instanceof T.InstancedBufferGeometry,own=tufts?g:new T.BufferGeometry(),list=(a:Float32Array)=>tufts?new T.InstancedBufferAttribute(a,3):new T.BufferAttribute(a,3)
 const P=new Float32Array(3*n),N=normal?new Float32Array(3*n):undefined,e=.012,v=new T.Vector3()
 for(let i=0;i<n;i++){
  const x=rest.getX(i)*s.x,y=rest.getY(i)*s.y,z=rest.getZ(i)*s.z,d=muscle(x,y,z,falls)
  P[3*i]=at.getX(i);P[3*i+1]=at.getY(i);P[3*i+2]=at.getZ(i)+d/s.z
  if(!N)continue
  v.set(normal.getX(i),normal.getY(i),normal.getZ(i))
  // The skin leans over where it begins to stand out, and that is all the eye has of it.
  if(d){const f=Math.abs(v.z),dx=(muscle(x+e,y,z,falls)-muscle(x-e,y,z,falls))/(2*e),dy=(muscle(x,y+e,z,falls)-muscle(x,y-e,z,falls))/(2*e);v.x-=dx*v.z*f;v.y-=dy*v.z*f;v.normalize()}
  N.set([v.x,v.y,v.z],3*i)
 }
 if(!tufts){for(const [k,a] of Object.entries(g.attributes))own.setAttribute(k,a);own.setIndex(g.index);own.boundingSphere=g.boundingSphere;own.boundingBox=g.boundingBox;own.userData={...g.userData};own.setDrawRange(g.drawRange.start,g.drawRange.count);mesh.geometry=own}
 own.setAttribute('position',list(P));if(N)own.setAttribute('normal',list(N))
}
