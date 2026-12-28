// Single strands of the tail. The locks of web/tail.ts are worked out on the
// processor and laid into a small picture, one row to a lock. Each strand runs
// along its lock, a little to one side of the middle, and the graphics card
// bends it. A strand is never drawn thinner than a point of the picture. From far away
// fewer are drawn, each as much wider, so that the tail stays as dense as it was.
// What one sees of a tail is these, at every distance and on every machine. The broad locks under them only keep the
// heart dark, and stop where the hair gets thin (thin below): the lower third is single hair, with light between.
// Until slice 18 the strands were left out from about nine metres on, and wherever economy() was on: the player rode behind
// a tail of smooth grey bands and saw it turn into hair after each landing. How many are drawn follows from one number
// alone now, how much of the tail a point of the picture covers, and the last of them grow thin before they go.
import {lateOf,type Errand} from '../engine/engine'
import * as T from 'three'
import {hairMaterial,strandDepth} from '../hair'
import {clip,rand} from '../mesh'
import {coat} from '../../content/coats'
import type {Marks} from './marks'

// How many strands are drawn when a point of the picture covers so many metres of the tail: together they are DENSE metres wide.
// Each of them is solid only as far as the tail is thick. From there it goes on as a veil, laid over the ground by its share
// and paler to nothing at its end ('Tail ends', veil in web/hair.ts). MORE of them for each solid one are fine from the root on,
// lie outside and cross the others.
const DENSE=7.5,MOST=4100,MORE=.55
export const enough=(point:number)=>Math.max(160,Math.min(MOST,DENSE/point))
type Locks={low?:boolean,lines?:Float32Array,locks:readonly {dist:number,long:number,wide:number,sections:readonly {h:number}[]}[],full:boolean,count:number,n:number,colors:number[],gloss:number,level:boolean,heart:number,combed?:number}
// Where a strand has its joints, in shares of 21: close up, from a horse's length behind him on, across the ring, as the rider's
// camera sees him, and on a small machine. BLOCKS: up to so many metres in a point of the picture. What the next list
// leaves out of the waves of a lock is less than such a point.
const joints=[[0,1.1,2.4,3.9,5.6,7.5,9.6,11.8,14,16.3,18.6,21],[0,1.4,3.2,5.6,8.5,11.6,14.7,17.8,21],[0,2.2,5.5,10,15.5,21],[0,3.5,9.5,21]],fine_=[[0,1.8,4,6.5,9,11.5,14,16.5,19,21],[0,2.4,5.4,8.6,11.8,15,18,21],[0,3.5,7.8,12.2,16.6,21],[0,5,10.5,16,21]],plain=[[0,3,8.5,14.5,21]],BLOCKS=[.0018,.0032,.0050],TUFTS=.18
const fract_=(x:number)=>x-Math.floor(x)
export function strands(parent:T.Object3D,{count,n,colors,gloss,level,heart,combed=0,locks,full,low=false,lines}:Locks){
 const most=low?930:MOST
 const wide=2*(n+1),data=lines as Float32Array<ArrayBuffer>|undefined??new Float32Array(4*wide*count),curves=new T.DataTexture(data,wide,count,T.RGBAFormat,T.FloatType)
 curves.name='Tail curves'
 const r=rand(9117),bands=(lists:readonly (readonly number[])[])=>{
  const g=new T.InstancedBufferGeometry(),strip:number[]=[],faces:number[]=[],blocks=lists.map(steps=>{const from=faces.length;steps.forEach((j,i)=>{
   const k=strip.length/3;strip.push(j/21,-1,0,j/21,1,0)
   if(i)faces.push(k-2,k-1,k,k,k-1,k+1)
  });return [from,faces.length-from] as const})
  g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(strip,3));return {g,blocks}
 },{g,blocks}=bands(low?plain:joints)
 const more=low?0:Math.round(MORE*most),all_=most+more,place=new Float32Array(4*all_),shape=new Float32Array(4*all_),root=new Float32Array(3*all_),tip=new Float32Array(3*all_)
 // Hair has not one length. Every third wisp goes down to the end, the others stop on the way, and so
 // the tail thins out by itself. One that is cut level has the scissors for that.
 const stop=locks.map(({long,dist},i)=>{const deep=r()<(full?.40:.24),u=r();return level?1:low?long*(.60+.46*u)
  // Some of the outer ones end a third of the way down, pointed, on top of the rest. Hair falls out and grows again at every length, and a
  // tail in which all of it goes on to the hocks is a broom.
  :i>heart&&dist>.72&&fract_(i*.618+.31)<.30?.20+.36*u:long*(deep?.94+.10*u:.52+.40*u**.85)}),flies=locks.map(({dist},i)=>{const u=r(),v=r();return i>heart&&dist>.8&&u<.085*(1-.6*combed)?-(.7+.8*v):0})
 // On the dock grows short hair, a finger to a hand and a half long. It covers where the long hair begins, or a tail starts like a brush in its handle.
 const upper=locks.flatMap(({sections},i)=>i>=heart&&sections[0].h<.15?[i]:[])
 // A broad lock has more hairs than a thin one, not thicker ones.
 const sums=[0];for(let i=heart;i<count;i++)sums.push(sums[sums.length-1]+locks[i].wide**1.35)
 const outer=()=>{const x=r()*sums[sums.length-1];let a=0,b=sums.length-1;while(b-a>1){const m=a+b>>1;if(sums[m]<=x)a=m;else b=m}return heart+a}
 for(let i=0;i<all_;i++){const airy=i>=most
  // Most lie on the outer locks, where they are seen. Every strand has a little will of its own, one in
  // seven stands off, and a few fly: they are what makes the outline of a tail soft.
  const tuft=!airy&&r()<TUFTS,lock=tuft?upper[Math.floor(upper.length*r())]:!airy&&r()<.16?Math.floor(heart*r()):outer(),w=r()*(airy?.36:1),k_=1-.55*combed,wild=flies[lock]||(w<.045*k_?1.0+1.5*r():w<.15*k_?.40+.7*r():.04+.12*r()),first=9*(n+1)*lock,last=first+9*(tuft?3:n)
  place.set([lock,2*r()-1,airy?.2+.8*r():2*r()-1,r()],4*i)
  // How much of the sky reaches it: little between the locks of the heart.
  const open=clip((locks[lock].dist-.25)/.75)
  shape.set([tuft?.035+.105*r()**1.5+.35*Math.max(0,locks[lock].sections[0].h):level?.93+.07*r():stop[lock]*(Math.abs(wild)>1?.80+.36*r():.62+.45*r()**.5),low?.35*wild:wild,(airy?-1:1)*(.65+.75*r()**2),.30+.70*open],4*i)
  // Hair that lies outside has seen more sun. How light each one is by itself says the shader (tail in web/hair.ts), because from
  // afar one sees the lock and not the hair. On a black tail these differences are glints, on a pale one they would be grain.
  const pale=clip(7*(.3*colors[first]+.6*colors[first+1]+.1*colors[first+2])),light=.87*(.72+.40*open),sunned=1+(1-.6*pale)*(wild>.4?.5:r()<.15?.9:.10)
  for(let k=0;k<3;k++){root[3*i+k]=colors[first+k]*light*(1+.25*(sunned-1));tip[3*i+k]=colors[last+k]*light*(1+(sunned-1)*(pale+(1-pale)*[1.25,.95,.62][k]))}
 }
 for(const [name,list,size] of [['place',place,4],['shape',shape,4],['rootDye',root,3],['tipDye',tip,3]] as [string,Float32Array,number][])g.setAttribute(name,new T.InstancedBufferAttribute(list.subarray(0,size*most),size))
 g.instanceCount=most;g.setDrawRange(...blocks[0])
 const eye={value:new T.Vector4()},shown={value:most},white=new T.Color(1,1,1)
 const m=hairMaterial({root:white,tip:white,own:true,gloss,strand:{curves:{value:curves},eye,last:n,shown,bare:low}})
 m.addEventListener('dispose',()=>curves.dispose())
 const o=new T.Mesh(g,m);o.name='Tail strands';o.userData.curves=data;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;parent.add(o)
 // The veil: the same strands from where the solid ones stop, and the airy ones among them in even steps, so that a share of the list is
 // the same share of both.
 const ends=low?undefined:veil(o,{g,all_,most,lists:{place,shape,rootDye:root,tipDye:tip},made:bands(fine_),...(strand=>({material:hairMaterial({root:white,tip:white,own:true,gloss,strand}),depth:strandDepth(strand)}))({curves:{value:curves},eye,last:n,shown:{value:all_},veil:true})})
 const at=new T.Vector3(),mid=new T.Vector3(),back=new T.Matrix4(),size=new T.Vector2()
 o.onBeforeRender=(gl,_s,camera)=>{
  at.setFromMatrixPosition(camera.matrixWorld);mid.set(-1.2,1.1,0).applyMatrix4(o.matrixWorld)
  // Half a point of the picture, a metre away: of this picture, whatever its size is. Counted for one of 900 lines, whatever it was,
  // the hairs fell between the points of a smaller one and stood there as dots.
  const half=1/camera.projectionMatrix.elements[5]/T.MathUtils.clamp(gl?.getRenderTarget?.()?.height??gl?.getDrawingBufferSize?.(size).y??900,240,2400),point=2*half*at.distanceTo(mid)
  const all=enough(point),n_=shown.value=Math.min(all,most),list=BLOCKS.filter(x=>point>x).length
  g.instanceCount=Math.ceil(n_);g.setDrawRange(...blocks[Math.min(blocks.length-1,list)]);ends?.(n_/most,list)
  at.applyMatrix4(back.copy(o.matrixWorld).invert());eye.value.set(at.x,at.y,at.z,half*Math.max(1,(all/n_)**.8))
 }
 return {data,done(){curves.needsUpdate=true},late(errand:Errand){lateOf(curves.image as {data:Float32Array},'data',errand)},moved(to:Float32Array<ArrayBuffer>){curves.image.data=o.userData.curves=this.data=to}}
}
type Veil={g:T.InstancedBufferGeometry,all_:number,most:number,lists:Record<string,Float32Array>,made:{g:T.InstancedBufferGeometry,blocks:(readonly [number,number])[]},material:T.Material,depth:T.Material}
function veil(o:T.Mesh,{g,all_,most,lists,made:{g:own,blocks},material,depth}:Veil){
 // Which of the lists above stands at each place of this one.
 const of=new Uint32Array(all_);let a=0,b=most;for(let k=0;k<all_;k++)of[k]=b<all_&&(b-most+1)*most<=(a+1)*(all_-most)||a>=most?b++:a++
 for(const name in lists){const size=lists[name].length/all_;own.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(size*all_),size))}
 // Again after somebody has changed the solid ones (ownTail).
 const lay=o.userData.veiled=()=>{for(const name in lists){const to=own.attributes[name] as T.BufferAttribute,from=g.attributes[name].array,size=to.itemSize;for(let k=0;k<all_;k++){const i=of[k],s=i<most?from:lists[name];for(let q=0;q<size;q++)to.array[size*k+q]=s[size*i+q]}to.needsUpdate=true}}
 lay();own.instanceCount=all_;own.setDrawRange(...blocks[0])
 material.blending=T.CustomBlending;material.blendSrc=T.SrcAlphaFactor;material.blendDst=T.OneMinusSrcAlphaFactor;material.blendSrcAlpha=T.OneFactor;material.blendDstAlpha=T.OneMinusSrcAlphaFactor
 const e=new T.Mesh(own,material),shown=(material.userData.shown as {value:number});e.name='Tail ends';e.frustumCulled=false;e.castShadow=false;e.receiveShadow=true;o.add(e)
 const deep=new T.Mesh(own,depth);deep.name='Tail depth';deep.frustumCulled=false;deep.castShadow=false;deep.renderOrder=1;o.add(deep);material.addEventListener('dispose',()=>depth.dispose())
 let all=0;deep.onBeforeRender=()=>{all=own.instanceCount;own.instanceCount=all>>1};deep.onAfterRender=()=>{own.instanceCount=all}
 // In the picture of the ride the alpha is the mark of the pair, a half where it is (subject in web/broadcast.ts).
 e.onBeforeRender=()=>{if((material as T.Material&{defines?:Record<string,unknown>}).defines&&'SUBJECT' in (material as T.Material&{defines:Record<string,unknown>}).defines){material.blendSrcAlpha=T.ConstantAlphaFactor;material.blendAlpha=.5}}
 return (share:number,list:number)=>{shown.value=share*all_;own.instanceCount=Math.ceil(share*all_*(g.instanceCount/Math.max(1,Math.ceil(share*most))));own.setDrawRange(...blocks[Math.min(blocks.length-1,list)])}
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
 (fine.userData.veiled as (()=>void)|undefined)?.()
}
