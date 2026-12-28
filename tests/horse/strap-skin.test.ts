// The breastplate stays on the coat while he moves (web/horse/strap-skin.ts). In canter it was gone under the skin for a
// moment of every stride. On each body: its leather against the skin beside it, both carried by the joints and moved by the flesh.
import assert from 'node:assert/strict'
import {Vector3,type BufferGeometry,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
import {haunch,hinds,rested} from '../../web/horse/haunch'
import {follow} from '../../web/horse/life'
import {onBreast} from '../../web/horse/strap-skin'
import {pair} from '../../web/pair'
import {lookOf} from '../../web/wardrobe'
const run=ridden({rider:'good',seed:4,most:3000}),look=lookOf(0),v=new Vector3(),w=new Vector3()
for(const low of [false,true])for(const breast of ['breastplate','martingale'] as const){
 const actor=pair(await mare(low),0,run.course.mode,true,run.course,low,{...look,horse:{...look.horse,breast}} as never),horse=actor.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,now=hinds(),leather=actor.root.getObjectByName('Tack leather') as SkinnedMesh,q=leather.geometry
 const shown=new Set<number>(q.index!.array),of=((q.userData as {breast?:number[]}).breast??[]).filter(i=>shown.has(i));assert(of.length>300);assert(!onBreast({userData:{},index:null} as unknown as BufferGeometry).length)
 // Each point of the strap and the three of the skin that lie closest while he stands.
 const P=q.attributes.position,rows=of.filter((_,k)=>k%(low?5:3)===0).map(i=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i),best:[number,number][]=[];for(let k=0;k<p.count;k++){const d=(p.getX(k)-x)**2+(p.getY(k)-y)**2+(p.getZ(k)-z)**2;if(d<.004&&(best.length<3||d<best[2][1])){best.push([k,d]);best.sort((a,b)=>a[1]-b[1]);best.length=Math.min(3,best.length)}}return {i,near:best.map(b=>b[0])}}).filter(r=>r.near.length===3)
 // In the world: each mesh carries its points by itself.
 const own=Object.assign(q,{userData:{...q.userData,haunch:g.userData.haunch}}),skinAt=(k:number,n?:Vector3)=>{const r=rested(g,now,k,v).clone();if(n)r.addScaledVector(n,.01);return horse.applyBoneTransform(k,r).applyMatrix4(horse.matrixWorld)}
 const height=(i:number,near:number[],posed:boolean)=>{
  const at=posed?leather.applyBoneTransform(i,rested(own,now,i,w).clone()).applyMatrix4(leather.matrixWorld):w.fromBufferAttribute(P,i).clone();let h=0
  for(const k of near){const n=new Vector3().fromBufferAttribute(g.attributes.normal,k);if(posed){const a=skinAt(k);n.copy(skinAt(k,n)).sub(a).normalize();h+=at.clone().sub(a).dot(n)/3}else h+=at.clone().sub(v.fromBufferAttribute(p,k)).dot(n)/3}
  return h
 }
 const stands=rows.map(r=>height(r.i,r.near,false));let deep=0,off=0,seen=0,sunk=0
 for(let t=600;t<2400;t+=low?53:97){
  run.seek(t);const s=run.s.slice();follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s)
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true);haunch(horse.skeleton,g,now)
  rows.forEach((r,k)=>{const d=height(r.i,r.near,true)-stands[k];deep=Math.max(deep,-d);off=Math.max(off,d);seen++;if(d<-.006)sunk++})
 }
 console.log(`${low?'light':'fine '} body, ${breast.padEnd(11)} ${rows.length} points: ${(100*sunk/seen).toFixed(2)} % lie more than 6 mm deeper than on the standing horse, the deepest ${(1e3*deep).toFixed(0)} mm, the highest ${(1e3*off).toFixed(0)}`)
 const W=q.attributes.skinWeight;for(const i of of)assert(Math.abs(W.getX(i)+W.getY(i)+W.getZ(i)+W.getW(i)-1)<1e-5,'the shares of a strap make one whole')
 assert(sunk<(low?.02:.002)*seen&&deep<(low?.04:.012),'the breastplate goes into the skin')
}
process.exit()
