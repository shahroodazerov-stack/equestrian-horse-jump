// LESS FOR THE COLLECTOR. Flags, cloth, reins and sand are worked out anew for each picture.
// three reads their points through functions that hand back one number at a time, and each such
// number is a small thing that has to be thrown away later: two megabytes in every picture of a
// round in Paris, and the browser stops the picture to clear them out. The same reading and the
// same sums straight from the list leave nothing behind. Every result is the same to the bit
// (tests/light/plain.test.ts). What is packed or interleaved goes the old way.
import * as T from 'three'
const plain=(a:T.BufferAttribute|T.InterleavedBufferAttribute|undefined|null):a is T.BufferAttribute=>!!a&&a.array instanceof Float32Array&&!(a as T.InterleavedBufferAttribute).isInterleavedBufferAttribute&&!a.normalized
export const before={read:T.Vector3.prototype.fromBufferAttribute,normals:T.BufferGeometry.prototype.computeVertexNormals}
T.Vector3.prototype.fromBufferAttribute=function(a,i){
 if(!plain(a as T.BufferAttribute))return before.read.call(this,a,i)
 const l=a.array,k=i*a.itemSize
 this.x=l[k];this.y=l[k+1];this.z=l[k+2];return this
}
T.BufferGeometry.prototype.computeVertexNormals=function(){
 const p=this.attributes.position,n=this.attributes.normal,order=this.index
 if(!plain(p as T.BufferAttribute)||!plain(n as T.BufferAttribute)||p.itemSize!==3||n.itemSize!==3||n.count!==p.count||!order)return before.normals.call(this)
 const P=p.array as Float32Array,N=n.array as Float32Array,I=order.array,count=order.count
 N.fill(0,0,n.count*3)
 for(let i=0;i<count;i+=3){
  const a=3*I[i],b=3*I[i+1],c=3*I[i+2],bx=P[b],by=P[b+1],bz=P[b+2]
  const cx=P[c]-bx,cy=P[c+1]-by,cz=P[c+2]-bz,ax=P[a]-bx,ay=P[a+1]-by,az=P[a+2]-bz
  const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
  N[a]+=x;N[a+1]+=y;N[a+2]+=z;N[b]+=x;N[b+1]+=y;N[b+2]+=z;N[c]+=x;N[c+1]+=y;N[c+2]+=z
 }
 for(let i=0,end=n.count*3;i<end;i+=3){
  const x=N[i],y=N[i+1],z=N[i+2],k=1/(Math.sqrt(x*x+y*y+z*z)||1)
  N[i]=x*k;N[i+1]=y*k;N[i+2]=z*k
 }
 n.needsUpdate=true
}
