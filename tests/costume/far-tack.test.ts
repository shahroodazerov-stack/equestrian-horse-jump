// The tack of the other pairs is made of fewer triangles, and it is still tack: the ring of the bit has a hole and is as thick as
// before, hardly a place of the bridle has moved by more than two millimetres, and it costs no more than a part of the full one.
// At the prize-giving the ring was gone and the rein of the second one ended in the air.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {MeshoptSimplifier} from 'meshoptimizer'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {fit} from '../../web/fit'
import {farTack} from '../../web/costume/far-tack'

await MeshoptSimplifier.ready
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
const b=readFileSync('public/horse/tack.glb'),{scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,'')
const [A,B,C,P,Q]=Array.from({length:5},()=>new T.Vector3()),tri=new T.Triangle(A,B,C)
let all=0,few=0
scene.traverse(o=>{
 const g=(o as T.Mesh).geometry as T.BufferGeometry|undefined;if(!g?.index)return
 const part=(g.userData as {part?:string}).part??o.name,far=farTack(g),p=g.attributes.position,was=Math.min(g.index.count,g.drawRange.count),list=far.index!
 all+=was/3;few+=list.count/3
 // How far the places that were on the surface are from it now: every 29th corner of the bridle.
 const cell=.02,grid=new Map<string,number[]>(),key=(x:number,y:number,z:number)=>x+','+y+','+z,at=(x:number)=>Math.floor(x/cell),box=new T.Box3()
 const read=(f:number)=>{A.fromBufferAttribute(p,list.getX(f));B.fromBufferAttribute(p,list.getX(f+1));C.fromBufferAttribute(p,list.getX(f+2))}
 for(let f=0;f<list.count;f+=3){read(f);if(A.x<.9)continue;box.makeEmpty().expandByPoint(A).expandByPoint(B).expandByPoint(C).expandByScalar(.004);for(let x=at(box.min.x);x<=at(box.max.x);x++)for(let y=at(box.min.y);y<=at(box.max.y);y++)for(let z=at(box.min.z);z<=at(box.max.z);z++){const k=key(x,y,z),had=grid.get(k);if(had)had.push(f);else grid.set(k,[f])}}
 let worst=0,n=0,gone=0
 for(let i=0;i<was;i+=29){P.fromBufferAttribute(p,g.index.getX(i));if(P.x<1||P.y<1.32)continue;let least=.004;for(const f of grid.get(key(at(P.x),at(P.y),at(P.z)))??[]){read(f);tri.closestPointToPoint(P,Q);const d=Q.distanceTo(P);if(d<least)least=d}n++;if(least>.002)gone++;worst=Math.max(worst,least)}
 console.log(part.padEnd(9),String(was/3).padStart(7),'->',String(list.count/3).padStart(6),n?`  bridle at most ${(worst*1000).toFixed(1)} mm off`:'')
 assert(gone<=.004*n,`${part}: ${gone} of ${n} places of the bridle are gone`)
 if(part==='metal'){
  // The rein is hung round the ring, whose middle this is. All the way round it there has to be metal, where it was before.
  const nearest=(from:T.BufferAttribute,count:number)=>{let least=9;for(let f=0;f<count;f+=3){A.fromBufferAttribute(p,from.getX(f));B.fromBufferAttribute(p,from.getX(f+1));C.fromBufferAttribute(p,from.getX(f+2));tri.closestPointToPoint(P,Q);const d=Q.distanceTo(P);if(d<least)least=d}return least*1000}
  for(const side of [-1,1]){
   P.set(fit.bit[0],fit.bit[1],Math.abs(fit.bit[2])*side);const wide=nearest(g.index,was);let off=0
   for(let k=0;k<12;k++){const a=k*Math.PI/6;P.set(fit.bit[0]+(wide+3)/1000*Math.cos(a),fit.bit[1]+(wide+3)/1000*Math.sin(a),Math.abs(fit.bit[2])*side);off=Math.max(off,nearest(list,list.count)-nearest(g.index,was))}
   console.log('ring of the bit',side<0?'left':'right','inside',wide.toFixed(1),'mm, most that is missing',off.toFixed(1),'mm');assert(wide>20&&off<1.5,'the ring of the bit is not whole, and the rein ends in the air')
  }
 }
})
console.log('triangles',all,'->',few);assert(few<all*.45,'the tack of the others costs too much')
