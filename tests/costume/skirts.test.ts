// The skirts of the coat on the seat, web/costume/skirts.ts: over a fence nothing of the breeches comes through the coat, the skirts stay on
// the rider, nothing jumps from one tick to the next, and the coat that riders share stays as it was.
//   npx tsx tests/costume/skirts.test.ts     WHO=1 for one rider
import assert from 'node:assert/strict'
import {Matrix4,SkinnedMesh,Vector3,type BufferAttribute} from 'three'
import {ride} from '../people/seat-kit'
import {hung} from '../../web/costume/skirts'
import {pieces} from '../../web/people/suit'
const {loadRider}=await import('../../web/rider');await Promise.all([0,1,2,3,4,5].map(loadRider))
const N=80,ROWS=20,cell=(th:number,y:number)=>Math.floor((y+.10)/.0075)*N+Math.floor((th+2)/4*N)
console.log('rider  gait    through, % before  now    deepest, mm before  now   lifted most, mm   in a tick, mm')
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5])for(const gait of ['canter','jump'] as const){
 const r=await ride(who,gait,false),a=r.actor,m=a.root.getObjectByName('Rider suit') as SkinnedMesh,first=m.geometry.attributes.position as BufferAttribute,kept=first.array.slice(),v=new Vector3(),home=new Matrix4()
 const g=m.geometry.attributes,suit={buffers:{position:first,_rest:g._rest,color:g.color},lists:{full:new Map((['wool','twill'] as const).map(n=>{const all=m.geometry.index!.array as Uint32Array,k=pieces.indexOf(n),l:number[]=[];for(let f=0;f<all.length;f+=3)if(Math.round(g._rest.getW(all[f])*32.767)===k)l.push(all[f],all[f+1],all[f+2]);return [n,Uint32Array.from(l)]}))}} as never
 const s=hung(suit);let n=0,most=0,jump=0,before:Vector3[]=[];const bad=[0,0],deep=[0,0];let all=0
 // How far out the breeches reach and how far in the coat lies, by the direction and the height. Measured with points and not with triangles.
 const look=(b:BufferAttribute)=>{
  const out=new Float32Array(N*ROWS).fill(-9),into=new Float32Array(N*ROWS).fill(9);home.copy(m.skeleton.bones[0].matrixWorld).invert().multiply(m.matrixWorld)
  for(const [l,net,k] of [[s.legs,out,1],[s.coat,into,-1]] as const)for(const i of l){m.applyBoneTransform(i,v.fromBufferAttribute(k>0?first:b,i)).applyMatrix4(home);if(v.x>.04)continue;const c=cell(Math.atan2(v.z,-(v.x-.03)),v.y),d=Math.hypot(v.x-.03,v.z);if(c>=0&&c<net.length)net[c]=k>0?Math.max(net[c],d):Math.min(net[c],d)}
  let through=0,both=0,worst=0;for(let c=0;c<out.length;c++)if(out[c]>-9&&into[c]<9){both++;const d=out[c]-into[c];if(d>.002)through++;worst=Math.max(worst,d*1000)}
  return [through/both*100,worst]
 }
 r.each(()=>{
  m.userData.close=true;n++;if(n<3)return
  const now=m.geometry.attributes.position as BufferAttribute;a.root.updateMatrixWorld(true)
  const here=[...s.coat].filter((_,k)=>k%7===0).map(i=>new Vector3().fromBufferAttribute(now,i)),still=[...s.coat].filter((_,k)=>k%7===0).map(i=>new Vector3().fromBufferAttribute(first,i))
  here.forEach((p,k)=>{most=Math.max(most,p.distanceTo(still[k])*1000);if(before.length)jump=Math.max(jump,p.distanceTo(before[k])*1000)});before=here
  if(n%5===0){all++;[first,now].forEach((b,k)=>{const [t,w]=look(b);bad[k]+=t;deep[k]=Math.max(deep[k],w)})}
 })
 console.log(String(who).padEnd(6),gait.padEnd(7),(bad[0]/all).toFixed(1).padStart(12),(bad[1]/all).toFixed(1).padStart(8),deep[0].toFixed(0).padStart(16),deep[1].toFixed(0).padStart(7),most.toFixed(0).padStart(14),jump.toFixed(1).padStart(15))
 assert(bad[1]/all<1&&deep[1]<9,'the breeches stay under the coat');assert(most<55,'the skirts stay on the rider');assert(jump<12,'they slide and do not jump')
 assert.deepEqual(first.array,kept,'the coat they share is as it was')
}
// The turned edge and the flaps of the pockets hang from the bones as the cloth does that they lie on, however the thigh goes.
for(const who of process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5]){
 const m=(await ride(who,'halt',false)).actor.root.getObjectByName('Rider suit') as SkinnedMesh,{position:p,_rest:r,color:c,skinIndex:j,skinWeight:w}=m.geometry.attributes,cloth:number[]=[],edge:number[]=[]
 for(let i=0;i<p.count;i++)if(Math.round(r.getW(i)*32.767)===0&&(c.getY(i)-.2)*.8<.02&&r.getY(i)*2<.04)(c.getW(i)<.25?cloth:edge).push(i)
 const pull=(i:number)=>{const b=new Float32Array(m.skeleton.bones.length);let s=0;for(let k=0;k<4;k++){b[j.getComponent(i,k)]+=w.getComponent(i,k);s+=w.getComponent(i,k)}assert(Math.abs(s-1)<.003,'every place hangs from its bones and no more');return b}
 let worst=0,sum=0;for(const i of edge){let d=9,n=-1;for(const k of cloth){const e=(p.getX(i)-p.getX(k))**2+(p.getY(i)-p.getY(k))**2+(p.getZ(i)-p.getZ(k))**2;if(e<d){d=e;n=k}}const a=pull(i),b=pull(n);let e=0;for(let k=0;k<a.length;k++)e+=Math.abs(a[k]-b[k])/2;worst=Math.max(worst,e);sum+=e}
 console.log('rider',who,'edge and flaps against the cloth: mean',(sum/edge.length*100).toFixed(1)+' %, most',(worst*100).toFixed(0)+' %');assert(sum/edge.length<.03&&worst<.25,'the edge hangs as the cloth does')
}
