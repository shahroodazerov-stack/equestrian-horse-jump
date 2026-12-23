// Single strands of the tail. The locks of web/tail.ts are worked out on the
// processor and laid into a small picture, one row to a lock. Each strand runs
// along its lock, a little to one side of the middle, and the graphics card
// bends it. A strand is never drawn thinner than half a pixel. From far away
// fewer are drawn, each a little wider.
import * as T from 'three'
import {hairMaterial} from '../hair'
import {economy} from '../lite'
import {clip,rand} from '../mesh'

type Locks={count:number,n:number,colors:number[],gloss:number,level:boolean,heart:number}
const steps=[0,1,2,3,4,5,7,9,11,13,15,17,19,21],most=2600
export function strands(parent:T.Object3D,{count,n,colors,gloss,level,heart}:Locks){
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
  const lock=Math.floor(r()<.22?heart*r():heart+(count-heart)*r()),wild=r()<.13?1:0,first=9*(n+1)*lock,last=first+9*n
  place.set([lock,2*r()-1,2*r()-1,r()],4*i)
  shape.set([level?.93+.07*r():wild?.72+.4*r():.80+.24*r()**.6,wild*(.5+r()),.65+.75*r()**2,r()],4*i)
  const light=.72+.75*r()**1.6
  for(let k=0;k<3;k++){root[3*i+k]=colors[first+k]*light;tip[3*i+k]=colors[last+k]*light*1.12}
 }
 for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list,size))
 g.instanceCount=most
 const eye={value:new T.Vector4()},white=new T.Color(1,1,1)
 const m=hairMaterial({root:white,tip:white,own:true,gloss,strand:{curves:{value:curves},eye,last:n}})
 // The curves live in a texture that only this hair knows.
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
