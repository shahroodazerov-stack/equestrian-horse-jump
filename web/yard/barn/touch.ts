// Where a finger, a brush or a hand meets the horse. The light body is carried
// along by the same joints as the one on the screen, and a ray asks it.
import * as T from 'three'
import {V} from '../../mesh'
import {regionOf} from './coat'
import type {Loose} from '../loose'
import type {Region} from '../hands'

// `along` is how far a stroke goes with the hair there, from -1 to 1, once somebody has worked it out.
export type Hit={at:T.Vector3,normal:T.Vector3,rest:T.Vector3,lay:T.Vector3,region:Region,leg:number,far:number,along?:number}
export type Touch=ReturnType<typeof touch>
export function touch(l:Loose,light:T.Object3D,limber:(g:T.BufferGeometry)=>T.BufferGeometry){
 const source=(light.getObjectByName('Thalia') as T.Mesh).geometry,g=limber(source),index=g.index!.array,n=g.attributes.position.count
 const rest=new Float32Array(3*n),lay=new Float32Array(3*n),now=new Float32Array(3*n),I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array
 const v=V();for(let i=0;i<n;i++){v.fromBufferAttribute(g.attributes.position,i).toArray(rest,3*i);const t=g.attributes.tangent;v.set(t.getX(i),t.getY(i),t.getZ(i)).toArray(lay,3*i)}
 let fresh=-1
 // The bones are already in the frame of the horse.
 function carry(stamp:number){
  if(stamp===fresh)return
  fresh=stamp
  const m=l.skeleton.bones.map(b=>b.matrix.elements)
  for(let i=0;i<n;i++){
   const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2];let a=0,b=0,c=0
   for(let k=0;k<4;k++){const w=W[4*i+k];if(!w)continue;const e=m[I[4*i+k]];a+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);b+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);c+=w*(e[2]*x+e[6]*y+e[10]*z+e[14])}
   now[3*i]=a;now[3*i+1]=b;now[3*i+2]=c
  }
 }
 const inverse=new T.Matrix4(),o=V(),d=V(),A=V(),B=V(),C=V(),e1=V(),e2=V(),p=V(),q=V(),s=V()
 function hit(ray:T.Ray,stamp:number):Hit|undefined{
  carry(stamp);inverse.copy(l.root.matrix).invert();o.copy(ray.origin).applyMatrix4(inverse);d.copy(ray.direction).transformDirection(inverse)
  let best=1e9,face=-1,bu=0,bv=0
  for(let f=0;f<index.length;f+=3){
   const i=3*index[f],j=3*index[f+1],k=3*index[f+2],ax=now[i],ay=now[i+1],az=now[i+2]
   const e1x=now[j]-ax,e1y=now[j+1]-ay,e1z=now[j+2]-az,e2x=now[k]-ax,e2y=now[k+1]-ay,e2z=now[k+2]-az
   const px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz
   if(det<1e-9)continue
   const tx=o.x-ax,ty=o.y-ay,tz=o.z-az,u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue
   const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,w=(d.x*qx+d.y*qy+d.z*qz)/det;if(w<0||u+w>1)continue
   const far=(e2x*qx+e2y*qy+e2z*qz)/det;if(far>.05&&far<best){best=far;face=f;bu=u;bv=w}
  }
  if(face<0)return
  const [i,j,k]=[index[face],index[face+1],index[face+2]],blend=(a:Float32Array,out:T.Vector3)=>out.fromArray(a,3*i).multiplyScalar(1-bu-bv).addScaledVector(p.fromArray(a,3*j),bu).addScaledVector(p.fromArray(a,3*k),bv)
  A.fromArray(now,3*i);B.fromArray(now,3*j);C.fromArray(now,3*k);const normal=e1.subVectors(B,A).cross(e2.subVectors(C,A)).normalize().clone()
  // The lay of the hair, turned with the triangle it grows on.
  const r0=V().fromArray(rest,3*i),r1=V().fromArray(rest,3*j).sub(r0),r2=V().fromArray(rest,3*k).sub(r0),grow=blend(lay,V()).normalize()
  const n0=r1.clone().cross(r2).normalize(),basis=new T.Matrix4().makeBasis(r1.clone().normalize(),n0,r1.clone().normalize().cross(n0)),f1=B.clone().sub(A).normalize(),turned=new T.Matrix4().makeBasis(f1,normal,f1.clone().cross(normal))
  grow.transformDirection(turned.multiply(basis.transpose()))
  const at=o.clone().addScaledVector(d,best).applyMatrix4(l.root.matrix),where=blend(rest,V()).clone(),region=regionOf(where)
  void q;void s
  return {at,normal:normal.transformDirection(l.root.matrix),rest:where,lay:grow.transformDirection(l.root.matrix),region,leg:where.y<.95?(where.x>0?1:0)+(where.z>0?2:0):-1,far:best}
 }
 // Points all over the coat, to ask how much of each part has been done.
 const samples:Partial<Record<Region,T.Vector3[]>>={}
 for(let i=0;i<n;i+=3){v.fromArray(rest,3*i);if(v.y<.12)continue;const r=regionOf(v);(samples[r]??=[]).push(v.clone())}
 // Where a point of the standing body is now, in the frame of the horse.
 function carried(p:T.Vector3){
  let best=0,far=1e9
  for(let i=0;i<n;i++){const x=rest[3*i]-p.x,y=rest[3*i+1]-p.y,z=rest[3*i+2]-p.z,d=x*x+y*y+z*z;if(d<far){far=d;best=i}}
  return V().fromArray(now,3*best)
 }
 return {hit,samples,carried}
}
