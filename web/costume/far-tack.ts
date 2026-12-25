// The tack of the other pairs: the rival in the ring, those who stand beside you at the prize-giving. They come from the light
// models, and their tack was cut down by the same rule as a coat: six millimetres. A strap is three millimetres thick and the ring of the
// bit as well, so the ring was gone, the rein ended in the air and the bridle fell into pieces. What is on the head is looked at from close by and
// goes by one millimetre, the rest by two and a half. Ready when MeshoptSimplifier is.
import * as T from 'three'
import {MeshoptSimplifier} from 'meshoptimizer'
MeshoptSimplifier.useExperimentalFeatures=true
const known=new WeakMap<T.BufferGeometry,T.BufferGeometry>(),HEAD=.0009,REST=.0025
export function farTack(g:T.BufferGeometry):T.BufferGeometry{
 const had=known.get(g);if(had||!g.index)return had??g
 const {position,normal,color}=g.attributes,at=g.attributes.rest??position,knit=(g.userData as {part?:string}).part==='knit',n=position.count
 const p=new Float32Array(3*n),also=new Float32Array(5*n)
 // The way to the edge is kept too: hem, seams and stitches are drawn by it.
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){p[3*i+k]=position.getComponent(i,k);also[5*i+k]=normal.getComponent(i,k)*.002;if(color&&k<2)also[5*i+3+k]=color.getComponent(i,k)*(k?.04:knit?.2:.05)}
 const head:number[]=[],rest:number[]=[],count=Math.min(g.index.count,g.drawRange.count)
 for(let f=0;f<count;f+=3){const a=g.index.getX(f),list=at.getX(a)>.98&&at.getY(a)>1.3?head:rest;list.push(a,g.index.getX(f+1),g.index.getX(f+2))}
 const less=(list:number[],error:number)=>list.length?MeshoptSimplifier.simplifyWithAttributes(Uint32Array.from(list),p,3,also,5,[1,1,1,1,1],null,0,error,['ErrorAbsolute'])[0]:new Uint32Array
 const a=less(head,HEAD),b=less(rest,REST),all=new Uint32Array(a.length+b.length);all.set(a);all.set(b,a.length)
 const own=new T.BufferGeometry();for(const [k,v] of Object.entries(g.attributes))own.setAttribute(k,v)
 own.setIndex(new T.BufferAttribute(all,1));own.boundingSphere=g.boundingSphere;own.boundingBox=g.boundingBox;own.userData={part:g.userData.part};known.set(g,own);return own
}
