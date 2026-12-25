// Single strands of the tail. The locks of web/tail.ts are worked out on the
// processor and laid into a small picture, one row to a lock. Each strand runs
// along its lock, a little to one side of the middle, and the graphics card
// bends it. A strand is never drawn thinner than half a pixel. From far away
// fewer are drawn, each a little wider.
// What one sees of a tail is these. The broad locks under them only keep the heart dark, and stop
// where the hair gets thin (thin below): the lower third is single hair, with light between.
import * as T from 'three'
import {hairMaterial} from '../hair'
import {economy} from '../lite'
import {clip,rand} from '../mesh'
import {coat} from '../../content/coats'
import type {Marks} from './marks'

// The share of the strands that is drawn so far from the lens, in metres through that of the game.
export const nearness=(far:number)=>clip((15.5-far)/11.5)**1.5
type Locks={locks:readonly {dist:number,long:number,sections:readonly {h:number}[]}[],full:boolean,thin:{value:number},count:number,n:number,colors:number[],gloss:number,level:boolean,heart:number,combed?:number}
// Where a strand has its joints, in links of its lock: close up, and from a horse's length behind him on.
const joints=[[0,1,2,3.5,5.5,8,10.5,13,15.5,18,21],[0,1.5,4,7.5,11,14.5,18,21]],most=5600,CLOSE=6,TUFTS=.18
export function strands(parent:T.Object3D,{count,n,colors,gloss,level,heart,combed=0,locks,full,thin}:Locks){
 const wide=2*(n+1),data=new Float32Array(4*wide*count),curves=new T.DataTexture(data,wide,count,T.RGBAFormat,T.FloatType)
 curves.name='Tail curves'
 const g=new T.InstancedBufferGeometry(),strip:number[]=[],faces:number[]=[],r=rand(9117)
 const blocks=joints.map(steps=>{const from=faces.length;steps.forEach((j,i)=>{
  const k=strip.length/3;strip.push(j/21,-1,0,j/21,1,0)
  if(i)faces.push(k-2,k-1,k,k,k-1,k+1)
 });return [from,faces.length-from] as const})
 g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(strip,3))
 const place=new Float32Array(4*most),shape=new Float32Array(4*most),root=new Float32Array(3*most),tip=new Float32Array(3*most)
 // Hair has not one length. Every third wisp goes down to the end, the others stop on the way, and so
 // the tail thins out by itself. One that is cut level has the scissors for that.
 const stop=locks.map(({long})=>{const deep=r()<(full?.46:.34),u=r();return level?1:long*(deep?.96+.14*u:.60+.38*u**.8)}),flies=locks.map(({dist},i)=>{const u=r(),v=r();return i>heart&&dist>.8&&u<.085*(1-.6*combed)?-(1.1+1.3*v):0})
 // On the dock grows short hair, a finger to a hand and a half long. It covers where the long hair begins, or a tail starts like a brush in its handle.
 const upper=locks.flatMap(({sections},i)=>i>=heart&&sections[0].h<.15?[i]:[])
 for(let i=0;i<most;i++){
  // Most lie on the outer locks, where they are seen. Every strand has a little will of its own, one in
  // four stands off, and a few fly: they are what makes the outline of a tail soft.
  const tuft=r()<TUFTS,lock=tuft?upper[Math.floor(upper.length*r())]:Math.floor(r()<.16?heart*r():heart+(count-heart)*r()),w=r(),k_=1-.55*combed,wild=flies[lock]||(w<.09*k_?1.5+2.2*r():w<.24*k_?.45+.8*r():.05+.14*r()),first=9*(n+1)*lock,last=first+9*(tuft?3:n)
  place.set([lock,2*r()-1,2*r()-1,r()],4*i)
  // How much of the sky reaches it: little between the locks of the heart.
  const open=clip((locks[lock].dist-.25)/.75)
  shape.set([tuft?.035+.105*r()**1.5+.35*Math.max(0,locks[lock].sections[0].h):level?.93+.07*r():stop[lock]*(Math.abs(wild)>1?.80+.36*r():.68+.40*r()**.45),wild,.65+.75*r()**2,.30+.70*open],4*i)
  // Hair that lies outside has seen more sun, and no two are alike.
  // On a black tail these differences are glints, on a pale one they would be grain.
  const pale=clip(7*(.3*colors[first]+.6*colors[first+1]+.1*colors[first+2])),u=r(),light=(.50+1.0*u**1.7+pale*(.27-.62*u**1.7+.12*u))*(.72+.40*open),sunned=1+(1-.6*pale)*(wild>.4?.5:r()<.15?1.1:.06)
  for(let k=0;k<3;k++){root[3*i+k]=colors[first+k]*light*(1+.35*(sunned-1));tip[3*i+k]=colors[last+k]*light*(1+(sunned-1)*(pale+(1-pale)*[1.25,1,.72][k]))}
 }
 for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list,size))
 g.instanceCount=most;g.setDrawRange(...blocks[0])
 const eye={value:new T.Vector4()},white=new T.Color(1,1,1)
 const m=hairMaterial({root:white,tip:white,own:true,gloss,strand:{curves:{value:curves},eye,last:n}})
 m.addEventListener('dispose',()=>curves.dispose())
 const o=new T.Mesh(g,m);o.name='Tail strands';o.userData.curves=data;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;parent.add(o)
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4()
 o.onBeforeRender=(_r,_s,camera)=>{
  at.setFromMatrixPosition(camera.matrixWorld);mid.set(-1.2,1.1,0).applyMatrix4(o.matrixWorld)
  // Seen through a longer lens the horse is nearer.
  const far=at.distanceTo(mid)*3.2/camera.projectionMatrix.elements[5],brief=economy(false);economy(brief)
  const share=brief?0:nearness(far)
  g.instanceCount=Math.round(most*share);g.setDrawRange(...blocks[far<CLOSE?0:1])
  at.applyMatrix4(back.copy(o.matrixWorld).invert())
  eye.value.set(at.x,at.y,at.z,(1/camera.projectionMatrix.elements[5]/900)*(share>0?1/Math.sqrt(Math.max(.25,share)):1))
 }
 return {data,done(){curves.needsUpdate=true}}
}
// The tail of this one horse. On top of the dock, where he has rubbed himself on wood, broken
// hairs stand off a finger long, and the sun has made the ends as pale as it does with him.
export function ownTail(parent:T.Object3D,{rubbed,bleach}:Marks,look:string){
 const o=parent.getObjectByName('Tail') as T.Mesh|undefined,fine=parent.getObjectByName('Tail strands') as T.Mesh|undefined,r=rand(3301),{tip:end,rust}=coat(look).hair,sun=new T.Color(end),c=new T.Color()
 const burnt=new T.Color(rust??end)
 const fade=(a:T.BufferAttribute,i:number,by:number)=>{const l=(a.getX(i)*.3+a.getY(i)*.6+a.getZ(i)*.1)/Math.max(.004,sun.r*.3+sun.g*.6+sun.b*.1);c.setRGB(a.getX(i),a.getY(i),a.getZ(i)).lerp(sun.clone().multiplyScalar(clip(.35+l,.35,1.1)),by);a.setXYZ(i,c.r,c.g,c.b)}
 if(o&&bleach){
  const a=o.geometry.attributes.color as T.BufferAttribute,u=o.geometry.attributes.uv1 as T.BufferAttribute
  for(let i=0;i<a.count;i++){const f=clip((u.getY(i)-.45)/.5);if(f)fade(a,i,.42*bleach*f*f*(.4+.6*((i*.618)%1)))}
 }
 if(!fine)return
 const shape=fine.geometry.attributes.shape as T.BufferAttribute,tip=fine.geometry.attributes.tipDye as T.BufferAttribute
 for(let i=0;i<shape.count;i++){
  // The sun reaches the hairs that lie outside. In a black tail they are rusty and all the others stay black.
  const by=r()**1.5,outer=Math.abs(shape.getY(i))>.4||r()<.06;if(rust===undefined)fade(tip,i,.55*bleach*by);else if(outer)c.setRGB(tip.getX(i),tip.getY(i),tip.getZ(i)).lerp(burnt,(.12+.60*bleach)*by),tip.setXYZ(i,c.r,c.g,c.b)
  if(r()<.30*rubbed)shape.setXYZW(i,.035+.075*r()*r(),1.2+2.2*r(),shape.getZ(i),shape.getW(i))
 }
}
