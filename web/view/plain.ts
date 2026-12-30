// LESS FOR THE COLLECTOR. Flags, cloth, reins and sand are worked out anew for each picture.
// three reads their points through functions that hand back one number at a time, and each such
// number is a small thing that has to be thrown away later: two megabytes in every picture of a
// round in Paris, and the browser stops the picture to clear them out. The same reading and the
// same sums straight from the list leave nothing behind. Every result is the same to the bit
// (tests/light/plain.test.ts). What is packed or interleaved goes the old way.
import * as T from 'three'
const plain=(a:T.BufferAttribute|T.InterleavedBufferAttribute|undefined|null):a is T.BufferAttribute=>!!a&&a.array instanceof Float32Array&&!(a as T.InterleavedBufferAttribute).isInterleavedBufferAttribute&&!a.normalized
// Where a mesh with bones begins and ends is asked once, for the order in which things are drawn.
// three multiplies the bones anew for every corner of the horse and of everything he and the
// rider wear, six hundred thousand times. Each bone once gives the same sums.
const corner=new T.Vector3(),sum=new T.Vector3(),part=new T.Vector3(),turns:T.Matrix4[]=[]
export const beforeSphere=T.SkinnedMesh.prototype.computeBoundingSphere
T.SkinnedMesh.prototype.computeBoundingSphere=function(){
 const g=this.geometry,{skinIndex:J,skinWeight:W,position:p}=g.attributes,{bones,boneInverses}=this.skeleton,ball=this.boundingSphere??=new T.Sphere()
 const nb=bones.length
 while(turns.length<nb)turns.push(new T.Matrix4())
 for(let i=0;i<nb;i++)turns[i].multiplyMatrices(bones[i].matrixWorld,boneInverses[i])
 ball.makeEmpty()
 const count=p.count,bind=this.bindMatrix,bindInv=this.bindMatrixInverse
 const hasMorph=!!(g.morphAttributes.position&&this.morphTargetInfluences)
 if(!hasMorph&&plain(p as T.BufferAttribute)&&plain(W as T.BufferAttribute)&&J&&!(J as T.InterleavedBufferAttribute).isInterleavedBufferAttribute&&!J.normalized){
  const P=(p as T.BufferAttribute).array as Float32Array,Wa=(W as T.BufferAttribute).array as Float32Array,Ja=(J as T.BufferAttribute).array
  const ps=p.itemSize,ws=W.itemSize,js=J.itemSize
  for(let i=0;i<count;i++){
   const pi=i*ps,wi=i*ws,ji=i*js
   corner.x=P[pi];corner.y=P[pi+1];corner.z=P[pi+2]
   corner.applyMatrix4(bind);sum.set(0,0,0)
   for(let k=0;k<4;k++){const w=Wa[wi+k];if(w!==0)sum.addScaledVector(part.copy(corner).applyMatrix4(turns[Ja[ji+k]]),w)}
   ball.expandByPoint(sum.applyMatrix4(bindInv))
  }
  return
 }
 for(let i=0;i<count;i++){
  if(hasMorph)T.Mesh.prototype.getVertexPosition.call(this,i,corner)
  else corner.fromBufferAttribute(p,i)
  corner.applyMatrix4(bind);sum.set(0,0,0)
  for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w!==0)sum.addScaledVector(part.copy(corner).applyMatrix4(turns[J.getComponent(i,k)]),w)}
  ball.expandByPoint(sum.applyMatrix4(bindInv))
 }
}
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
