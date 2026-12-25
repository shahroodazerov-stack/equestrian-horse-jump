// A ring with everything that Arenas plants in it, as far as the ground is concerned:
// what stands where, without a picture and without the corners of a single leaf.
import * as T from 'three'
import type {Course} from '../../content/courses'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document??={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {borders}=await import('../../web/borders'),{dressRing}=await import('../../web/arena/ring-dress'),{survey}=await import('../../web/show/ground')
const {atWork}=await import('../../web/people/crowd-jobs')
const {Craft}=await import('../../web/arena/fences-craft'),{Leaves}=await import('../../web/arena/planters-leaves')
for(const kind of [Craft,Leaves] as {prototype:{take:unknown}}[])kind.prototype.take=function(this:{idx:number[]},o:{idx:number[]}){this.idx.length+=o.idx.length}
// And whoever works there.
export function plant(c:Course){const sc=new T.Scene();borders(sc,c,false);dressRing(sc,c,false);sc.userData.onGrass=atWork(c,sc.userData.ringThings?.things);survey(c,sc)}
