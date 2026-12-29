// The breast is one skin from the neck to the forelegs (tools/assets/horse/breast.py, share in web/horse/rig-bend.ts). A
// fifth joint that found no room at a point left a crack across it, in canter as much as over a fence.
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
import {haunch,hinds,rested} from '../../web/horse/haunch'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
const run=ridden({rider:'good',seed:4,most:3000}),v=new Vector3()
for(const low of [false,true]){
 const actor=pair(await mare(low),0,run.course.mode,true,run.course),horse=actor.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,index=g.index!.array,now=hinds()
 const place=new Map<string,number>(),one=Array.from({length:p.count},(_,i)=>{const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*1e4)).join();if(!place.has(k))place.set(k,i);return place.get(k)!})
 const seen=(i:number)=>p.getX(i)>.70&&p.getX(i)<.95&&p.getY(i)>1.06&&p.getY(i)<1.42&&Math.abs(p.getZ(i))<.17,faces:number[][]=[],sides=new Map<string,number[]>()
 for(let t=0;t<index.length;t+=3){const f=[index[t],index[t+1],index[t+2]].map(i=>one[i]);if(!f.every(seen)||new Set(f).size<3)continue;faces.push(f);for(let k=0;k<3;k++){const e=[f[k],f[(k+1)%3]].sort((a,b)=>a-b).join();sides.set(e,[...sides.get(e)??[],faces.length-1])}}
 const pairs=[...sides.values()].filter(q=>q.length===2)
 let cracked=0,worst=0,looks=0
 for(let t=600;t<2400;t+=low?17:61){
  run.seek(t);const s=run.s.slice();follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s)
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true);haunch(horse.skeleton,g,now)
  const at=new Map<number,Vector3>(),point=(i:number)=>{let q=at.get(i);if(!q)at.set(i,q=horse.applyBoneTransform(i,rested(g,now,i,v)).clone());return q}
  const ways=faces.map(([a,b,c])=>point(b).clone().sub(point(a)).cross(point(c).clone().sub(point(a))).normalize())
  // Two neighbours at more than forty-five degrees are an edge, not a curve.
  const n=pairs.filter(([a,b])=>ways[a].dot(ways[b])<.707).length/pairs.length;cracked+=n;worst=Math.max(worst,n);looks++
 }
 console.log(`${low?'light':'fine '} body, ${looks} moments, ${pairs.length} edges on the breast: ${(100*cracked/looks).toFixed(2)} % of them sharp, at worst ${(100*worst).toFixed(2)}`)
 assert(pairs.length>200);assert(cracked/looks<(low?.05:.003),'the breast cracks')
}
process.exit()
