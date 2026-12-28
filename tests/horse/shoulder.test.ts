// The flesh of shoulder and upper arm (web/horse/haunch.ts, tools/assets/horse/shoulder.py): nought in a horse that
// stands, and in the strides before a fence and over it far less of the skin lies over itself than with the joints alone.
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
import {haunch,hinds,rested} from '../../web/horse/haunch'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:3000}),v=new Vector3()
for(const low of [false,true]){
 const actor=pair(await mare(low),0,run.course.mode,true,run.course),horse=actor.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,index=g.index!.array,now=hinds(),none=hinds()
 // As the model comes: nobody has moved a joint.
 {const still=(await mare(low)).getObjectByName('Thalia') as SkinnedMesh;still.updateMatrixWorld(true);assert(Math.max(...haunch(still.skeleton,still.geometry,hinds()).map(Math.abs))<1e-6,'a standing horse keeps his form')}
 const place=new Map<string,number>(),one=Array.from({length:p.count},(_,i)=>{const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*1e5)).join();if(!place.has(k))place.set(k,i);return place.get(k)!})
 const seen=(i:number)=>p.getX(i)>.34&&p.getX(i)<.80&&p.getY(i)>.86&&p.getY(i)<1.35&&Math.abs(p.getZ(i))>.11,faces:number[][]=[],sides=new Map<string,number[]>()
 for(let t=0;t<index.length;t+=3){const f=[index[t],index[t+1],index[t+2]].map(i=>one[i]);if(!f.every(seen)||new Set(f).size<3)continue;faces.push(f);for(let k=0;k<3;k++){const e=[f[k],f[(k+1)%3]].sort((a,b)=>a-b).join();sides.set(e,[...sides.get(e)??[],faces.length-1])}}
 const pairs=[...sides.values()].filter(q=>q.length===2)
 const folded=(share:ArrayLike<number>)=>{
  const at=new Map<number,Vector3>(),point=(i:number)=>{let q=at.get(i);if(!q)at.set(i,q=horse.applyBoneTransform(i,rested(g,share,i,v)).clone());return q}
  const ways=faces.map(([a,b,c])=>point(b).clone().sub(point(a)).cross(point(c).clone().sub(point(a))).normalize())
  return pairs.filter(([a,b])=>ways[a].dot(ways[b])<0).length/pairs.length
 }
 let was=0,is=0,worst=0,looks=0,far=0
 for(let t=600;t<1300;t+=low?7:23){
  run.seek(t);const s=run.s.slice();follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s)
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true);haunch(horse.skeleton,g,now)
  const a=folded(none),b=folded(now);was+=a;is+=b;worst=Math.max(worst,b);looks++
  for(let i=0;i<p.count;i+=17)if(p.getX(i)>0){rested(g,now,i,v);far=Math.max(far,Math.hypot(v.x-p.getX(i),v.y-p.getY(i),v.z-p.getZ(i)))}
 }
 console.log(`${low?'light':'fine '} body, ${looks} moments: ${(100*was/looks).toFixed(2)} -> ${(100*is/looks).toFixed(2)} % of the edges fold over, at worst ${(100*worst).toFixed(2)}; the skin gives by ${(1e3*far).toFixed(0)} mm at most`)
 assert(is<(low?.7:.5)*was,'the skin lies over itself as before');assert(far>.03&&far<.26)
}
process.exit()
