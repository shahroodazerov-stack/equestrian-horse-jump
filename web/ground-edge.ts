// A ring that is drawn by its corners ends where its rail stands.
import type {PlaneGeometry} from 'three'
import {inside,round,type Floor} from '../content/small'
// Squares outside are left out, their triangles fold away to nothing and keep their place in the
// list. One across the edge is drawn in to it. `wide` and `long` are the size of the map on it.
export function trim(g:PlaneGeometry,ring:Floor,wide:number,long:number){
 const {position:p,uv}=g.attributes,index=g.index!,way=round(ring),deep=Float32Array.from({length:p.count},(_,i)=>inside(ring,p.getX(i),p.getZ(i))),edge=new Set<number>()
 // They fold away on a corner that is still in use, or it would be left without a way up.
 const keep=Math.max(0,deep.findIndex(d=>d>0))
 for(let i=0;i<index.count;i+=3){
  const t=[0,1,2].map(k=>index.getX(i+k))
  if(t.some(k=>deep[k]>0))for(const k of t){if(deep[k]<0)edge.add(k)}
  else for(const k of [0,1,2])index.setX(i+k,keep)
 }
 for(const k of edge){
  const x=p.getX(k),z=p.getZ(k);let best=1e9,at=way.at(0)
  for(let s=0;s<way.length;s+=.25){const q=way.at(s),d=(q.x-x)**2+(q.z-z)**2;if(d<best){best=d;at=q}}
  p.setX(k,at.x);p.setZ(k,at.z);uv.setXY(k,uv.getX(k)+(at.x-x)/wide,uv.getY(k)-(at.z-z)/long)
 }
}
// Two corners drawn in to the same spot leave a triangle without a face, and a corner that has no
// other triangle without a way up.
export function upright(g:PlaneGeometry){const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.01)n.setXYZ(i,0,1,0)}
// The same with its normals: a corner whose triangles all folded away has no direction of its own.
export function trimmed(g:PlaneGeometry,ring:Floor,wide:number,long:number){
 trim(g,ring,wide,long);g.computeVertexNormals();const n=g.attributes.normal
 for(let i=0;i<n.count;i++)if(!(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.01))n.setXYZ(i,0,1,0)
}
