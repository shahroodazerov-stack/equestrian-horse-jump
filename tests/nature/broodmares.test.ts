// Mares and foals in Kentucky: behind the fence, clear of the track, no more
// than twelve of them, and within the triangles that were set aside for them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {clearings} from '../../web/nature/park'
globalThis.fetch=(async(f:string)=>{const b=readFileSync('public/'+f);return {json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}) as never
const {loadMares,mares,paddocks}=await import('../../web/nature/broodmares')
await loadMares()
let seen=0,trotted=0
for(const c of trails.filter(c=>c.land==='bluegrass'))for(const low of [false,true]){
 const r=relief(c)!,keep=clearings(r),places=paddocks(r,keep),root=new T.Group(),clock={value:0},herd=mares(root,r,places,clock,low)!
 assert.ok(places.length>=3,'there is room for them: '+places.length)
 const meshes=root.children as T.InstancedMesh[],at=(m:T.InstancedMesh,i:number)=>{const M=new T.Matrix4();m.getMatrixAt(i,M);return new T.Vector3().setFromMatrixPosition(M)}
 const eye=new T.Vector3(),s=new Float32Array(64);let most=0,calls=0
 // A rider goes by, a step every tenth of a second at a canter.
 for(let k=0,t=0;k<c.route.length;k+=1){
  const [x,v]=c.route[k];t+=k?Math.hypot(x-c.route[k-1][0],v-c.route[k-1][1])/7:0;s[0]=t*120;s[1]=x;s[2]=v;s[4]=7;clock.value=t;herd.meet(s);herd.roam(eye.set(x,2,-v))
  let sum=0,on=0;for(const m of meshes){if(!m.visible)continue;on++;sum+=m.count*m.geometry.index!.count/3
   for(let i=0;i<m.count;i++){const p=at(m,i);assert.ok(r.near(p.x,-p.z)>17.5+1,`${low?'low ':''}a horse stands ${r.near(p.x,-p.z).toFixed(1)} m from the track`);assert.ok(Math.abs(p.y-r.height(p.x,-p.z))<.3,'on the ground')
    const w=m.geometry.attributes.part_,sumw=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);assert.ok(Math.abs(sumw-1)<.02,'its poses add up to one: '+sumw)
    const rows=m.geometry.attributes.row_;if(w.getY(i)>.3&&rows.getX(i)>=6&&rows.getX(i)<14)trotted++}}
  most=Math.max(most,sum);calls=Math.max(calls,on)
 }
 const n=Math.max(...meshes.map(m=>m.instanceMatrix.count));seen=Math.max(seen,n)
 assert.ok(n<=12,'twelve at most');assert.ok(most<=(low?7000:60000),'triangles '+most);assert.ok(calls<=3,'calls '+calls)
 console.log(low?'low':'high',n,'horses at',places.map(p=>r.near(p.x,p.v).toFixed(0)+' m').join(', '),'most triangles',most,'calls',calls)
}
assert.ok(seen>=9,'a herd and not a few: '+seen);assert.ok(trotted>0,'two of them trot along')
