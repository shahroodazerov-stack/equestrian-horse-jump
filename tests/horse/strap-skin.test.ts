// The breastplate stays on the coat while he moves (web/horse/strap-skin.ts). In canter it was gone under the skin for a
// moment of every stride. So do the girth behind the elbow and the front edge of the saddle cloth with its piping. On each body: the leather against the skin beside it, both carried by the joints and moved by the flesh.
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {ridden} from '../../tools/shoot/scripted'
import {haunch,hinds,rested} from '../../web/horse/haunch'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {lookOf} from '../../web/wardrobe'
const run=ridden({rider:'good',seed:4,most:3000}),look=lookOf(0),v=new Vector3(),w=new Vector3()
const only=process.env.ONLY
for(const low of [false,true])for(const breast of ['breastplate','martingale'] as const){
 const actor=pair(await mare(low),0,run.course.mode,true,run.course,low,{...look,horse:{...look.horse,breast}} as never),horse=actor.horse as SkinnedMesh,g=horse.geometry,p=g.attributes.position,now=hinds()
 const S=.045,box=new Map<string,number[]>(),key=(x:number,y:number,z:number)=>[x,y,z].map(q=>Math.floor(q/S)).join();for(let k=0;k<p.count;k++){const q=key(p.getX(k),p.getY(k),p.getZ(k)),b=box.get(q);if(b)b.push(k);else box.set(q,[k])}
 const parts=([['breast','Tack leather',(_x,_y,part)=>part===1],['girth','Tack leather',(x,y,part)=>part>0&&part<1&&y<1.05&&x>.2],['cloth','Tack cloth',x=>x>.29],['piping','Tack rope',x=>x>.29]] as [string,string,(x:number,y:number,part:number)=>boolean][]).filter(([n])=>n==='breast'||breast==='martingale'&&(!only||only===n)).map(([what,name,mine])=>{
  const mesh=actor.root.getObjectByName(name) as SkinnedMesh,q=mesh.geometry,P=q.attributes.position,W=q.attributes.skinWeight,part=(q.userData as {breast?:Float32Array}).breast!,of=[...new Set<number>(q.index!.array)].filter(i=>mine(P.getX(i),P.getY(i),part[i]))
  for(const i of of)assert(Math.abs(W.getX(i)+W.getY(i)+W.getZ(i)+W.getW(i)-1)<1e-5,'the shares of a strap make one whole')
  // Each point of the strap and the three of the skin that lie closest while he stands.
  const rows=of.filter((_,k)=>k%(low?5:3)===0).map(i=>{const x=P.getX(i),y=P.getY(i),z=P.getZ(i),best:[number,number][]=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(const k of box.get(key(x+a*S,y+b*S,z+c*S))??[]){const d=(p.getX(k)-x)**2+(p.getY(k)-y)**2+(p.getZ(k)-z)**2;if(d<S*S&&(best.length<3||d<best[2][1])){best.push([k,d]);best.sort((a,b)=>a[1]-b[1]);best.length=Math.min(3,best.length)}}return {i,near:best.map(b=>b[0])}}).filter(r=>r.near.length===3)
  const own=Object.assign(q,{userData:{...q.userData,haunch:g.userData.haunch}}),stands=rows.map(r=>r.near.reduce((h,k)=>h+w.fromBufferAttribute(P,r.i).sub(v.fromBufferAttribute(p,k)).dot(new Vector3().fromBufferAttribute(g.attributes.normal,k))/3,0))
  assert(rows.length>(low?2:20),what);return {what,mesh,own,rows,stands,deep:0,off:0,seen:0,sunk:0}
 })
 // In the world: each mesh carries its points by itself.
 const skinAt=(k:number,n?:Vector3)=>{const r=rested(g,now,k,v).clone();if(n)r.addScaledVector(n,.01);return horse.applyBoneTransform(k,r).applyMatrix4(horse.matrixWorld)}
 for(let t=600;t<2400;t+=71){
  run.seek(t);const s=run.s.slice();follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s)
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true);haunch(horse.skeleton,g,now)
  for(const q of parts)q.rows.forEach((r,j)=>{
   const at=q.mesh.applyBoneTransform(r.i,rested(q.own,now,r.i,w).clone()).applyMatrix4(q.mesh.matrixWorld);let h=0
   for(const k of r.near){const n=new Vector3().fromBufferAttribute(g.attributes.normal,k),a=skinAt(k);n.copy(skinAt(k,n)).sub(a).normalize();h+=at.clone().sub(a).dot(n)/3}
   const d=h-q.stands[j];q.deep=Math.max(q.deep,-d);q.off=Math.max(q.off,d);q.seen++;if(d<-.006)q.sunk++
  })
 }
 for(const {what,rows,sunk,seen,deep,off} of parts){
  console.log(`${low?'light':'fine '} body, ${(what==='breast'?breast:what).padEnd(11)} ${String(rows.length).padStart(4)} points: ${(100*sunk/seen).toFixed(2)} % lie more than 6 mm deeper than on the standing horse, the deepest ${(1e3*deep).toFixed(0)} mm, the highest ${(1e3*off).toFixed(0)}`)
  if(!process.env.SHOW)assert(sunk<(low?.03:.01)*seen&&deep<(low?.04:.016),`the ${what} goes into the skin`)
 }
}
process.exit()
