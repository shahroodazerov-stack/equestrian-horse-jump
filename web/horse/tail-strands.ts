// Single strands of the tail. The locks of web/tail.ts are worked out on the
// processor and laid into a small picture, one row to a lock. Each strand runs
// along its lock, a little to one side of the middle, and the graphics card
// bends it. A strand is never drawn thinner than half a pixel. From far away
// fewer are drawn, each a little wider.
import * as T from 'three'
import {hairMaterial} from '../hair'
import {economy} from '../lite'
import {clip,rand} from '../mesh'
import {coat} from '../../content/coats'
import type {Marks} from './marks'

type Locks={count:number,n:number,colors:number[],gloss:number,level:boolean,heart:number,combed?:number}
const steps=[0,1,2,3,4,5,7,9,11,13,15,17,19,21],most=2600
export function strands(parent:T.Object3D,{count,n,colors,gloss,level,heart,combed=0}:Locks){
 const wide=2*(n+1),data=new Float32Array(4*wide*count),curves=new T.DataTexture(data,wide,count,T.RGBAFormat,T.FloatType)
 curves.name='Tail curves'
 const g=new T.InstancedBufferGeometry(),strip:number[]=[],faces:number[]=[],r=rand(9117)
 steps.forEach((j,i)=>{
  strip.push(j/n,-1,0,j/n,1,0)
  if(i)faces.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)
 })
 g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(strip,3))
 const place=new Float32Array(4*most),shape=new Float32Array(4*most),root=new Float32Array(3*most),tip=new Float32Array(3*most)
 for(let i=0;i<most;i++){
  // Most lie on the outer locks, where they are seen.
  const lock=Math.floor(r()<.22?heart*r():heart+(count-heart)*r()),wild=r()<.13-.09*combed?1:0,first=9*(n+1)*lock,last=first+9*n
  place.set([lock,2*r()-1,2*r()-1,r()],4*i)
  shape.set([level?.93+.07*r():wild?.72+.4*r():.80+.24*r()**.6,wild*(.5+r()),.65+.75*r()**2,r()],4*i)
  const light=.72+.75*r()**1.6
  for(let k=0;k<3;k++){root[3*i+k]=colors[first+k]*light;tip[3*i+k]=colors[last+k]*light*1.12}
 }
 for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list,size))
 g.instanceCount=most
 const eye={value:new T.Vector4()},white=new T.Color(1,1,1)
 const m=hairMaterial({root:white,tip:white,own:true,gloss,strand:{curves:{value:curves},eye,last:n}})
 m.addEventListener('dispose',()=>curves.dispose())
 const o=new T.Mesh(g,m);o.name='Tail strands';o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;parent.add(o)
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4()
 o.onBeforeRender=(_r,_s,camera)=>{
  at.setFromMatrixPosition(camera.matrixWorld);mid.set(-1.2,1.1,0).applyMatrix4(o.matrixWorld)
  // Seen through a longer lens the horse is nearer.
  const far=at.distanceTo(mid)*3.2/camera.projectionMatrix.elements[5],brief=economy(false);economy(brief)
  const share=brief?0:clip((15.5-far)/11.5)**1.4
  g.instanceCount=Math.round(most*share)
  at.applyMatrix4(back.copy(o.matrixWorld).invert())
  eye.value.set(at.x,at.y,at.z,(1/camera.projectionMatrix.elements[5]/900)*(share>0?1/Math.sqrt(Math.max(.25,share)):1))
 }
 return {data,done(){curves.needsUpdate=true}}
}
// The tail of this one horse. On top of the dock, where he has rubbed himself on wood, broken
// hairs stand off a finger long, and the sun has made the ends as pale as it does with him.
export function ownTail(parent:T.Object3D,{rubbed,bleach}:Marks,look:string){
 const o=parent.getObjectByName('Tail') as T.Mesh|undefined,fine=parent.getObjectByName('Tail strands') as T.Mesh|undefined,r=rand(3301),sun=new T.Color(coat(look).hair.tip),c=new T.Color()
 const fade=(a:T.BufferAttribute,i:number,by:number)=>{const l=(a.getX(i)*.3+a.getY(i)*.6+a.getZ(i)*.1)/Math.max(.004,sun.r*.3+sun.g*.6+sun.b*.1);c.setRGB(a.getX(i),a.getY(i),a.getZ(i)).lerp(sun.clone().multiplyScalar(clip(.35+l,.35,1.1)),by);a.setXYZ(i,c.r,c.g,c.b)}
 if(o&&bleach){
  const a=o.geometry.attributes.color as T.BufferAttribute,u=o.geometry.attributes.uv1 as T.BufferAttribute
  for(let i=0;i<a.count;i++){const f=clip((u.getY(i)-.45)/.5);if(f)fade(a,i,.42*bleach*f*f*(.4+.6*((i*.618)%1)))}
 }
 if(!fine)return
 const shape=fine.geometry.attributes.shape as T.BufferAttribute,tip=fine.geometry.attributes.tipDye as T.BufferAttribute
 for(let i=0;i<shape.count;i++){
  if(bleach)fade(tip,i,.55*bleach*r()**1.5)
  if(r()<.30*rubbed)shape.setXYZW(i,.035+.075*r()*r(),1.2+2.2*r(),shape.getZ(i),shape.getW(i))
 }
}
