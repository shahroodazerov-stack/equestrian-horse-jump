// The coat of a rider in the canter, over a fence and at the halt, as the game poses it, for the cloth that is laid on it (coat_fall.py):
//   npx tsx tools/assets/people/coat_pose.ts DATA      writes DATA/WHO-GAIT-NTH.v .t .json for Marcus (1) and Elena (0)
import {mkdirSync,writeFileSync} from 'node:fs'
import {Vector3,Matrix4,Matrix3,type SkinnedMesh} from 'three'
import {ride} from '../../../tests/people/seat-kit'
import {pieces} from '../../../web/people/suit'
const {loadRider}=await import('../../../web/rider')
const to_=process.argv[2];if(!to_)throw Error('Say where to put them.');mkdirSync(to_,{recursive:true})
for(const who of [0,1]){await loadRider(who);for(const [gait,want] of [['canter',[0,.25,.5,.75]],['jump',[-.25,.05,.30,.55]],['halt',[0]]] as const){
 const r=await ride(who,gait,false),a=r.actor,m=a.root.getObjectByName('Rider suit') as SkinnedMesh,g=m.geometry,{position:p,normal:q,_rest:R,color:c,uv,skinIndex:j,skinWeight:w}=g.attributes
 const kind=(i:number)=>Math.round(R.getW(i)*32.767),list=g.index!.array;let k=0
 r.each((at)=>{
  if(k>=want.length||at<want[k]-1e-3)return
  a.root.updateMatrixWorld(true)
  const name=`${who}-${gait}-${k++}`,sk=m.skeleton,mats=sk.bones.map((b,i)=>new Matrix4().multiplyMatrices(b.matrix,sk.boneInverses[i]).elements)
  const on:number[]=[],to=new Map<number,number>();for(let i=0;i<p.count;i++)if([0,1,2,3,6].includes(kind(i))){to.set(i,on.length);on.push(i)}
  const out=new Float32Array(on.length*28),v=new Vector3(),n=new Vector3(),N=new Matrix3(),M=new Matrix4()
  on.forEach((i,e)=>{
   const x=new Array(16).fill(0);for(let s=0;s<4;s++){const u=w.getComponent(i,s);if(u){const f=mats[j.getComponent(i,s)];for(let y=0;y<16;y++)x[y]+=u*f[y]}}
   M.fromArray(x);v.fromBufferAttribute(p,i);out.set([v.x,v.y,v.z],e*28+15);v.applyMatrix4(M);N.setFromMatrix4(M);n.fromBufferAttribute(q,i).applyMatrix3(N).normalize()
   out.set([v.x,v.y,v.z,n.x,n.y,n.z,R.getX(i)*2,R.getY(i)*2,R.getZ(i)*2,c.getX(i),c.getY(i),c.getZ(i),c.getW(i),uv.getX(i),uv.getY(i)],e*28);out[e*28+18]=kind(i);for(let s=0;s<4;s++){out[e*28+20+s]=j.getComponent(i,s);out[e*28+24+s]=w.getComponent(i,s)}
  })
  const tri:number[]=[];for(let f=0;f<list.length;f+=3)if(to.has(list[f])&&to.has(list[f+1])&&to.has(list[f+2]))tri.push(to.get(list[f])!,to.get(list[f+1])!,to.get(list[f+2])!)
  writeFileSync(`${to_}/${name}.v`,out);writeFileSync(`${to_}/${name}.t`,Uint32Array.from(tri))
  writeFileSync(`${to_}/${name}.json`,JSON.stringify({at,n:on.length,bones:sk.bones.map(b=>b.name),mats,fit:a.person.fit}))
  console.log(name,at.toFixed(3),on.length,tri.length/3)
 })
}}
