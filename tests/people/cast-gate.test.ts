// Whoever stands at the gate stands on free ground: not in the boards, tubs, bicycles and
// umbrellas that every arena has there, and not in the people it has put beside them.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {openRing}=await import('../../web/arena/planters'),{dressRing}=await import('../../web/arena/ring-dress'),{ringLot}=await import('../../web/arena/planters-lot'),{roster}=await import('../../web/crowd'),{entryOf}=await import('../../web/arena/entry')
const {atGate}=await import('../../web/people/cast-gate')
let least=9
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site).includes(schooling)?schooling:coursesAt(site)[0],site,0,stops[site].sand),sc=new T.Scene();roster.length=0
 openRing(sc,site,false);if(!stops[site].real)dressRing(sc,c,false)
 const lot=ringLot(sc)!,gate=entryOf(c),pts:number[][]=[],a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
 for(const k of [lot.craft,lot.leaves] as unknown as {pos:number[],idx:number[]}[])for(let i=0;i<k.idx.length;i+=3){const g=(v:T.Vector3,j:number)=>v.fromArray(k.pos,k.idx[j]*3);g(a,i);if(Math.abs(a.x-gate)>9||a.z<59.8||a.z>70)continue;g(b,i+1);g(d,i+2);const n=Math.min(12,Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(d),b.distanceTo(d))/.1))
  for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){const p=[a.x+(b.x-a.x)*u/n+(d.x-a.x)*v/n-gate,a.y+(b.y-a.y)*u/n+(d.y-a.y)*v/n,a.z+(b.z-a.z)*u/n+(d.z-a.z)*v/n-60];if(p[1]>.2&&p[1]<1.7)pts.push(p)}}
 const far=(x:number,z:number)=>pts.reduce((m,p)=>Math.min(m,Math.hypot(p[0]-x,p[2]-z)),9)
 const people=roster.filter(p=>Math.abs(p.x-gate)<8&&p.z>59&&p.z<70).map(p=>[+(p.x-gate).toFixed(1),+(p.z-60).toFixed(1),p.who??-1])
 for(const p of atGate(c,sc.userData.ringThings?.things)){
  const x=p.x-gate,z=p.z-60,room=far(x,z),beside=people.reduce((m,q)=>Math.min(m,Math.hypot(q[0]-x,q[1]-z)),9),who=`${stops[site].name}: ${p.job} at ${x.toFixed(2)}, ${z.toFixed(2)}`
  assert(room>.33,`${who} stands in something, ${room.toFixed(2)} m`);assert(beside>.85,`${who} stands in somebody`);least=Math.min(least,room)
 }
}
console.log('At the gate everybody has at least '+least.toFixed(2)+' m around the middle')
