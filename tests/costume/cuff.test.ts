// The cuff of the shirt sits inside the sleeve of the coat and comes out of its mouth. Once it had been pushed
// through the sleeve on all six riders, and every wrist had a dark ragged edge.
//   npx tsx tests/costume/cuff.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider'),riders=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],BINS=16
await Promise.all(riders.map(loadRider))
for(const who of riders){
 const {person}=(await ride(who,'halt',false)).actor;let suit!:SkinnedMesh
 person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 const {position:p,_rest:rest}=suit.geometry.attributes,kind=(i:number)=>pieces[Math.round(rest.getW(i)*32767/1000)],used=new Set(suit.geometry.index!.array as Uint32Array)
 for(const s of ['L','R'] as const){
  // In the frame of the forearm: how far up from the wrist, which way round and how far out.
  const wrist=new Vector3(...person.fit[`wrist${s}`]),up=new Vector3(...person.fit[`elbow${s}`]).sub(wrist).normalize(),x=new Vector3().crossVectors(up,new Vector3(0,0,1)).normalize(),y=new Vector3().crossVectors(up,x),v=new Vector3()
  const wool=Array<number>(BINS).fill(0),linen=Array<number>(BINS).fill(0);let points=0
  for(const i of used){
   const what=kind(i);if(what!=='wool'&&what!=='linen')continue
   v.fromBufferAttribute(p,i).sub(wrist);const h=v.dot(up),a=v.dot(x),b=v.dot(y),r=Math.hypot(a,b);if(h<.004||h>.034||r>.05)continue
   const k=Math.floor((Math.atan2(b,a)/Math.PI+1)/2*BINS)%BINS,list=what==='wool'?wool:linen;list[k]=Math.max(list[k],r);if(what==='linen')points++
  }
  const out=Math.max(...linen.map((r,k)=>wool[k]?r-wool[k]:-1))
  console.log(who,s,points,'points of the shirt, at the narrowest place',(-out*1000).toFixed(1),'mm inside the sleeve')
  assert(points>60,`${who} ${s}: the shirt has a cuff`);assert(out<.0005,`${who} ${s}: the cuff of the shirt comes ${(out*1000).toFixed(1)} mm through the sleeve`)
 }
}
