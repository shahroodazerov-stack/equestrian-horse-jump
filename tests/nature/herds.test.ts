// Deer and sheep that leave when the rider comes: never on the ride, in the water or
// through a fence, and a jump in time shows them where the ride itself would.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {riverOf,trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {clearings} from '../../web/nature/park'
import {wayOf} from '../../web/nature/progress'
import {wallAway,wallBeside} from '../../web/nature/walls'
globalThis.fetch=(async(f:string)=>{const b=readFileSync('public/'+f);return {json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}) as never
const {loadAnimals,pastures,watched,wildLife}=await import('../../web/wild-life')
await loadAnimals()
let left=0
for(const c of trails.filter(c=>['autumn','heather','alps','blossom','lavender'].includes(c.land!))){
 const r=relief(c)!,keep=clearings(r),meadows=pastures(r,keep),root=new T.Group(),clock={value:0},life=wildLife(root,r,meadows,new T.Vector3(1,1,1),1,clock,false),R=c.route,way=wayOf(r),{f,r:river,l}=riverOf(c)!
 const meshes=root.children.filter(m=>m.name==='Herd') as T.InstancedMesh[],s=new Float32Array(64),eye=new T.Vector3(),M=new T.Matrix4()
 const all=()=>meshes.flatMap(m=>m.visible?Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,M);return new T.Vector3().setFromMatrixPosition(M)}):[]).sort((a,b)=>a.x-b.x||a.z-b.z)
 const ride=(k:number,t:number)=>{const [x,v]=R[k],a=R[Math.max(0,k-3)],b=R[Math.min(R.length-1,k+3)];s[0]=Math.round(t*120);s[1]=x;s[2]=v;s[3]=Math.atan2(b[0]-a[0],b[1]-a[1]);s[4]=9;clock.value=t;life.meet(s);life.roam(eye.set(x,2.5,-v))}
 // Nobody comes nearer to the ride than twelve metres, and where a wall or rails stand beside it nobody is on this side of them.
 // (Until December they stood behind the line of the fence everywhere, also where there is none, and nobody saw them.)
 const off=wallAway(r)
 let worst=1e9,most=0,calls=0;const kept=new Map<number,T.Vector3[]>()
 ride(0,0)
 for(let k=0;k<R.length;k++){ride(k,way.metres[k]/9);const now=all();let sum=0,on=0;for(const m of meshes)if(m.visible){on++;sum+=m.count*m.geometry.index!.count/3}most=Math.max(most,sum);calls=Math.max(calls,on)
  if(k%5===0)for(const p of now){{const e=r.near(p.x,-p.z);worst=Math.min(worst,e);assert.ok(!off||e>off+.6||!wallBeside(r,p.x,-p.z),`${c.id}: one stands on this side of the wall, ${e.toFixed(1)} m from the ride`)}const [a,b]=f.local(p.x,-p.z);if(l.strand===undefined)assert.ok(Math.abs(b-river.centre(a))>river.wide(a)+1,`${c.id}: one stands in the river`)}
  if(k%400===210)kept.set(k,now)}
 assert.ok(worst>12,`${c.id}: ${worst.toFixed(1)} m from the ride`)
 // They are there to be seen: the timid ones are in the middle of his picture for more than two seconds, most of them for four.
 const looks=meadows.filter(m=>m.run).map(m=>watched(r,m.kind,m.x,m.v,m.alarm!,m.run!));assert.ok(looks.every(l=>l.seen>=2.4&&l.close>=13),`${c.id}: one herd is hardly to be seen`);assert.ok(looks.filter(l=>l.seen>=3.6).length>=looks.length/2,`${c.id}: too few are seen for long`)
 for(const k of [...kept.keys()].reverse()){ride(R.length-1,9e3);ride(k,way.metres[k]/9);const now=all(),then=kept.get(k)!;if(now.length!==then.length)continue
  const far=now.reduce((m,p)=>Math.max(m,then.reduce((n,o)=>Math.min(n,o.distanceTo(p)),1e9)),0);assert.ok(far<1.2,`${c.id}: a jump to ${k} shows one ${far.toFixed(1)} m away`)}
 const kinds=[...new Set(meadows.map(m=>m.kind.kind))].join(', ');if(/deer|sheep/.test(kinds))left++
 console.log(c.id,kinds,meadows.map(m=>r.near(m.x,m.v).toFixed(0)).join(' '),'nearest to the ride',worst.toFixed(1),'most triangles',most,'calls',calls)
}
assert.equal(left,5)
