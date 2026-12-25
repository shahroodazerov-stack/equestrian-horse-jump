// What he wears across country: a jersey with sleeves of its own, a body protector and a stopwatch. Once the shoulder of the
// protector ran out like a saw, the glove came through the jersey, and the buttons of the coat he had not on threw shadows.
//   npx tsx tests/costume/country.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Vector3,type Mesh,type Object3D,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
import {headless} from '../../web/saddle-view'
const {loadRider}=await import('../../web/rider'),riders=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],BINS=16
await Promise.all(riders.map(loadRider))
const find=(o:Object3D,name:string)=>{let m:Mesh|undefined;o.traverse(q=>{if(q.name===name)m=q as Mesh});return m}
for(const who of riders){
 const {person}=(await ride(who,'halt',false,2)).actor,suit=find(person.root,'Rider suit') as SkinnedMesh
 const {position:p,_rest:rest,color}=suit.geometry.attributes,kind=(i:number)=>pieces[Math.round(rest.getW(i)*32767/1000)],worn=new Set(suit.geometry.index!.array as Uint32Array)
 // No sleeve and no button of the coat is left, not even for the shadow.
 let far=0,buttons=0;for(const i of worn){if(kind(i)==='wool')far=Math.max(far,(color.getY(i)-.2)*.8);if(kind(i)==='hard'&&Math.floor(color.getW(i)*16)===3)buttons++}
 assert(far<.14,`${who}: ${far.toFixed(2)} m of the coat's sleeve is drawn under the jersey`);assert.equal(buttons,0,`${who}: the buttons of the coat are drawn`)
 // The protector goes over both shoulders, as broad as a hand.
 let top=0;for(const i of worn)if(kind(i)==='vest')top=Math.max(top,2*rest.getY(i))
 const wide=[-1,1].map(k=>{let from=9,to=0;for(const i of worn)if(kind(i)==='vest'){const z=2*k*rest.getZ(i),x=2*rest.getX(i);if(2*rest.getY(i)>top-.05&&Math.abs(x)<.035&&z>.02){from=Math.min(from,z);to=Math.max(to,z)}}return to-from})
 // The forearm: nothing of glove or shirt comes through the jersey.
 const out=(['L','R'] as const).map(s=>{
  const wrist=new Vector3(...person.fit[`wrist${s}`]),up=new Vector3(...person.fit[`elbow${s}`]).sub(wrist).normalize(),x=new Vector3().crossVectors(up,new Vector3(0,0,1)).normalize(),y=new Vector3().crossVectors(up,x),v=new Vector3()
  const over=new Float32Array(BINS*4).fill(9),under=new Float32Array(BINS*4);let points=0
  for(const i of worn){
   const what=kind(i);if(what!=='jersey'&&what!=='hide')continue
   v.fromBufferAttribute(p,i).sub(wrist);const h=v.dot(up),a=v.dot(x),b=v.dot(y),r=Math.hypot(a,b);if(h<.018||h>.050||r>.06)continue
   const k=Math.floor((h-.018)/.008)*BINS+Math.floor((Math.atan2(b,a)/Math.PI+1)/2*BINS)%BINS
   if(what==='jersey'){over[k]=Math.min(over[k],r);points++}else under[k]=Math.max(under[k],r)
  }
  assert(points>60,`${who} ${s}: the jersey has a forearm`);return Math.max(...[...over].map((r,k)=>r<9&&under[k]?under[k]-r:-1))
 })
 console.log(who,'shoulders of the protector',wide.map(w=>(w*100).toFixed(1)).join(' and '),'cm; the glove',out.map(o=>(-o*1000).toFixed(1)).join(' and '),'mm inside the jersey')
 for(const w of wide)assert(w>.075,`${who}: the protector is ${(w*100).toFixed(1)} cm broad on a shoulder`)
 for(const o of out)assert(o<.0016,`${who}: the glove comes ${(o*1000).toFixed(1)} mm through the jersey`)
 // One stopwatch for those who look at him, and one for himself.
 const his=find(person.root,'Stopwatch')!,own=find(person.root,'Saddle stopwatch')!;assert(his&&own)
 headless(person.root,true);assert(!his.visible&&own.parent!.visible);headless(person.root,false);assert(his.visible&&!own.parent!.visible)
}
const ring=(await ride(0,'halt',false,0)).actor;assert(!find(ring.person.root,'Stopwatch'),'a stopwatch in the ring')
