// LOOPS OVER THE CORNERS OF A SHAPE, WITHOUT AN OBJECT FOR EACH. A place that is being built bends, turns and measures
// some ten million corners. Three.js reads each through three calls, writes it into a vector, and asks every time whether
// the numbers are packed. Nearly all of ours are plain floats, three to a corner, and for those the same sums stand here
// on the bare array. The answers are the same to the last bit (tests/engine/shapes.test.ts); everything
// else goes to Three.js as before.
import * as T from 'three'
type Points=T.BufferAttribute|T.InterleavedBufferAttribute|undefined
const {min,max,sqrt}=Math
export const plain=(a:Points):Float32Array|undefined=>a&&(a as T.BufferAttribute).isBufferAttribute&&a.itemSize===3&&!a.normalized&&a.array instanceof Float32Array?a.array:undefined
let done=false
export function quickShapes(){
 if(done)return;done=true
 const own=T.BufferAttribute.prototype,{applyMatrix4,applyNormalMatrix,transformDirection}=own
 own.applyMatrix4=function(m){
  const a=plain(this);if(!a)return applyMatrix4.call(this,m) as T.BufferAttribute
  const [a0,a1,a2,a3,b0,b1,b2,b3,c0,c1,c2,c3,d0,d1,d2,d3]=m.elements
  for(let i=0,n=3*this.count;i<n;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2],w=1/(a3*x+b3*y+c3*z+d3)
   a[i]=(a0*x+b0*y+c0*z+d0)*w;a[i+1]=(a1*x+b1*y+c1*z+d1)*w;a[i+2]=(a2*x+b2*y+c2*z+d2)*w
  }
  return this
 }
 const turn=(a:Float32Array,n:number,a0:number,a1:number,a2:number,b0:number,b1:number,b2:number,c0:number,c1:number,c2:number)=>{
  for(let i=0;i<n;i+=3){
   const x=a[i],y=a[i+1],z=a[i+2],u=a0*x+b0*y+c0*z,v=a1*x+b1*y+c1*z,w=a2*x+b2*y+c2*z,k=1/(sqrt(u*u+v*v+w*w)||1)
   a[i]=u*k;a[i+1]=v*k;a[i+2]=w*k
  }
 }
 own.applyNormalMatrix=function(m){
  const a=plain(this),e=m.elements;if(!a)return applyNormalMatrix.call(this,m) as T.BufferAttribute
  turn(a,3*this.count,e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8]);return this
 }
 own.transformDirection=function(m){
  const a=plain(this),e=m.elements;if(!a)return transformDirection.call(this,m) as T.BufferAttribute
  turn(a,3*this.count,e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]);return this
 }
 const box=T.Box3.prototype,{setFromBufferAttribute}=box
 box.setFromBufferAttribute=function(p){
  const a=plain(p as Points);if(!a)return setFromBufferAttribute.call(this,p) as T.Box3
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=0,n=3*p.count;i<n;i+=3){const x=a[i],y=a[i+1],z=a[i+2];x0=min(x0,x);y0=min(y0,y);z0=min(z0,z);x1=max(x1,x);y1=max(y1,y);z1=max(z1,z)}
  this.min.set(x0,y0,z0);this.max.set(x1,y1,z1);return this
 }
 const shape=T.BufferGeometry.prototype,{computeBoundingSphere,computeVertexNormals}=shape
 shape.computeBoundingSphere=function(){
  const p=this.attributes.position,a=plain(p);if(!a||this.morphAttributes.position)return computeBoundingSphere.call(this)
  const s=this.boundingSphere??=new T.Sphere(),{x,y,z}=around.setFromBufferAttribute(p as T.BufferAttribute).getCenter(s.center);let most=0
  for(let i=0,n=3*p.count;i<n;i+=3){const u=x-a[i],v=y-a[i+1],w=z-a[i+2];most=max(most,u*u+v*v+w*w)}
  s.radius=sqrt(most);if(isNaN(s.radius))console.error('A corner of this shape is no number.',this)
 }
 shape.computeVertexNormals=function(){
  const p=plain(this.attributes.position),had=this.attributes.normal,index=this.index?.array
  if(!p||had&&(!plain(had)||had.count<this.attributes.position.count))return computeVertexNormals.call(this)
  const a=had as T.BufferAttribute|undefined??new T.BufferAttribute(new Float32Array(p.length),3),to=a.array as Float32Array,n=this.index?.count??this.attributes.position.count
  if(had)to.fill(0,0,3*had.count);else this.setAttribute('normal',a)
  for(let i=0;i<n;i+=3){
   const A=3*(index?index[i]:i),B=3*(index?index[i+1]:i+1),C=3*(index?index[i+2]:i+2),bx=p[B],by=p[B+1],bz=p[B+2]
   const ux=p[C]-bx,uy=p[C+1]-by,uz=p[C+2]-bz,vx=p[A]-bx,vy=p[A+1]-by,vz=p[A+2]-bz,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
   // Each corner is read before any is written, as in Three.js: a triangle that uses one twice counts it once.
   const ax=to[A]+x,ay=to[A+1]+y,az=to[A+2]+z,b0=to[B]+x,b1=to[B+1]+y,b2=to[B+2]+z,c0=to[C]+x,c1=to[C+1]+y,c2=to[C+2]+z
   to[A]=ax;to[A+1]=ay;to[A+2]=az;to[B]=b0;to[B+1]=b1;to[B+2]=b2;to[C]=c0;to[C+1]=c1;to[C+2]=c2
  }
  this.normalizeNormals();a.needsUpdate=true
 }
 shape.normalizeNormals=function(){
  const a=this.attributes.normal,to=plain(a)
  if(to)turn(to,3*a.count,1,0,0,0,1,0,0,0,1)
  else{const v=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).normalize();a.setXYZ(i,v.x,v.y,v.z)}}
 }
 // A batch moves the list of triangles of each of its shapes up to where the corners of that shape begin.
 const batch=T.BatchedMesh.prototype,{setGeometryAt}=batch,whole=(a:T.BufferAttribute|null)=>a?.isBufferAttribute&&!a.normalized&&(a.array instanceof Uint32Array||a.array instanceof Uint16Array)?a.array:undefined
 batch.setGeometryAt=function(id,g){
  const to=whole(this.geometry.index),from=whole(g.index);if(!to||!from)return setGeometryAt.call(this,id,g)
  // Three does all the rest, and finds nothing to read and nobody who writes.
  const own=this.geometry.index as {setX?:unknown},theirs=g.index as {getX?:unknown};let out
  own.setX=()=>{};theirs.getX=()=>0;try{out=setGeometryAt.call(this,id,g)}finally{delete own.setX;delete theirs.getX}
  const {vertexStart:up,indexStart:at,reservedIndexCount:room}=(this as unknown as {_geometryInfo:{vertexStart:number,indexStart:number,reservedIndexCount:number}[]})._geometryInfo[id],n=g.index!.count
  for(let i=0;i<n;i++)to[at+i]=up+from[i]
  to.fill(up,at+n,at+room);return out
 }
 // A copy of a material takes its notes along by way of JSON. A picture among them was painted into a PNG for that, a
 // quarter of a second for one door, and what came out was no picture any more. Such things are shared instead.
 const paint=T.Material.prototype,{copy}=paint
 paint.copy=function(from){
  const notes=from.userData;from.userData={}
  try{copy.call(this,from)}finally{from.userData=notes}
  this.userData=notesOf(notes);return this
 }
}
type Known={isTexture?:boolean,isMaterial?:boolean,isObject3D?:boolean,isBufferGeometry?:boolean,isBufferAttribute?:boolean}
const shared=(v:unknown)=>{const o=v as Known|null;return !!o&&typeof o==='object'&&!!(o.isTexture||o.isMaterial||o.isObject3D||o.isBufferGeometry||o.isBufferAttribute)}
export function notesOf(notes:Record<string,unknown>){
 const plain:Record<string,unknown>={},whole:Record<string,unknown>={}
 for(const [k,v] of Object.entries(notes))(shared(v)?whole:plain)[k]=v
 return {...JSON.parse(JSON.stringify(plain)) as object,...whole}
}
const around=new T.Box3()
