// computeVertexNormals of three.js for cloth that moves in every picture: the
// same numbers to the last bit, without going through a vector for each corner.
// That is about a sixth of the time. For plain Float32 lists with an index.
import type * as T from 'three'
export function reshade(g:T.BufferGeometry){
 const at=g.attributes.position as T.BufferAttribute,out=g.attributes.normal as T.BufferAttribute|undefined,order=g.index
 if(!order||!out||!(at.array instanceof Float32Array)||!(out.array instanceof Float32Array)||(at as {isInterleavedBufferAttribute?:boolean}).isInterleavedBufferAttribute||(out as {isInterleavedBufferAttribute?:boolean}).isInterleavedBufferAttribute){g.computeVertexNormals();return}
 const p=at.array,n=out.array,I=order.array,end=order.count
 n.fill(0)
 for(let i=0;i<end;i+=3){
  const a=3*I[i],b=3*I[i+1],c=3*I[i+2],bx=p[b],by=p[b+1],bz=p[b+2]
  const ux=p[c]-bx,uy=p[c+1]-by,uz=p[c+2]-bz,vx=p[a]-bx,vy=p[a+1]-by,vz=p[a+2]-bz
  const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  n[a]+=x;n[a+1]+=y;n[a+2]+=z;n[b]+=x;n[b+1]+=y;n[b+2]+=z;n[c]+=x;n[c+1]+=y;n[c+2]+=z
 }
 for(let i=0;i<n.length;i+=3){
  const x=n[i],y=n[i+1],z=n[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1)
  n[i]=x*k;n[i+1]=y*k;n[i+2]=z*k
 }
 out.needsUpdate=true
}
