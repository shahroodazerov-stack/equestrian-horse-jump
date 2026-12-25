// The lens beside him (Trackside): how much of the time between the last stride and the landing
// something stands between it and his chest, his head or his rider. Every fence is the one that is
// built, and what is planted counts as its height all the way down. `before` is the lens that
// always stood six metres to his right.
//   npx tsx tests/light/flank.test.ts 5 0 tv   prints each fence of that course, and what the lenses of television see
import {sampleGround} from '../../tools/riding/sample'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,visit,stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {inside,floorOf} from '../../content/small'
import {survey} from '../../web/show/ground'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {obstacle} from '../../web/venue'
import {withDetail} from '../../web/mesh'
import {cameraman,type Take} from '../../web/view/cameras'
import {build,flank,planOf,seenAt} from '../../web/view/flank'
import {Rider,skills} from '../../tools/riding/players'
import {ringLot} from '../../web/arena/planters-lot'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document??={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {borders}=await import('../../web/borders'),{dressRing}=await import('../../web/arena/ring-dress')
await backlot()
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
const V=T.Vector3,a=new V()
// The triangles that stand near each fence, of wings, flowers and trees, without the poles that he jumps.
function solids(course:Course){
 const sc=new T.Scene(),enamel=new T.MeshStandardMaterial();withDetail(true,()=>course.g.forEach((g,i)=>{obstacle(sc,course,g,i,true,undefined,enamel)}))
 borders(sc,course,false);dressRing(sc,course,false);survey(course,sc)
 const lot=ringLot(sc)!,bed=new T.Group();bed.name='Flower border';sc.add(bed)
 for(const k of [lot.craft,lot.leaves]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(k.pos,3));g.setIndex(k.idx);bed.add(new T.Mesh(g))}
 build(sc,course)
 const all:{o:T.Object3D,list:number[]}[]=[]
 for(const o of sc.children)if(o.userData.fence||o===bed)for(const part of o.children)if(!part.userData.jumpingPole)part.traverse(m=>{
  if(!(m instanceof T.Mesh)||m instanceof T.InstancedMesh)return
  const list:number[]=[],p=m.geometry.attributes.position,index=m.geometry.index,n=index?.count??p.count
  for(let j=0;j<n;j++){a.fromBufferAttribute(p,index?index.getX(j):j).applyMatrix4(m.matrixWorld);list.push(a.x,a.y,a.z)}
  all.push({o,list})})
 return course.g.map(g=>{const list:number[]=[],mx=g.p[0],mz=-g.p[1]
  if(g.k)for(const q of all)for(let i=0;i<q.list.length;i+=9)if(q.list[i+1]>.4&&Math.hypot(q.list[i]-mx,q.list[i+2]-mz)<11)for(let k=0;k<9;k++)list.push(q.list[i+k])
  return Float32Array.from(list)})
}
function covered(list:Float32Array,from:T.Vector3,to:T.Vector3){
 const far=from.distanceTo(to),dx=(to.x-from.x)/far,dy=(to.y-from.y)/far,dz=(to.z-from.z)/far
 for(let i=0;i<list.length;i+=9){
  const ax=list[i],ay=list[i+1],az=list[i+2],ex=list[i+3]-ax,ey=list[i+4]-ay,ez=list[i+5]-az,fx=list[i+6]-ax,fy=list[i+7]-ay,fz=list[i+8]-az
  const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;if(Math.abs(det)<1e-9)continue
  const tx=from.x-ax,ty=from.y-ay,tz=from.z-az,u=(tx*px+ty*py+tz*pz)/det;if(u<0||u>1)continue
  const qx=ty*ez-tz*ey,qy=tz*ex-tx*ez,qz=tx*ey-ty*ex,v=(dx*qx+dy*qy+dz*qz)/det;if(v<0||u+v>1)continue
  const t=(fx*qx+fy*qy+fz*qz)/det;if(t>.05&&t<far-.35)return true
 }
 return false
}
export function round(site:number,track:number,print=false){
 const course=visit(coursesAt(site)[track],site,0,stops[site].sand,false,false);
 const fences=solids(course),skill=skills.near,run=new Run(wasm,course,0,packAssists(skill.help),0,3,undefined,{version:newest(0),mount:neutral,ground:sampleGround(course)}),man=new Rider(course,skill,7)
 const film=(cam:number)=>{const eye=new T.PerspectiveCamera(47,16/9,.05,2000);return {crew:cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),cam}},side=film(3),high=film(7)
 const all=course.g.map(()=>({n:0,before:0,now:0,high:0,m:0,fill:0,filled:0,most:0,mosted:0})),out={sides:'',worst:0,step:0,jerk:0,old:0,when:0,outside:9,near:99,far:0,hidden:[] as number[]},was:T.Vector3[]=[],states:Float32Array[]=[]
 const f=floorOf(course),had:T.Vector3[]=[];let turn=0,cut=true
 while(!run.finished&&run.s[0]<120*course.limit*1.8){
  run.step(man.ride(run.s));const s=run.s
  const take=({crew,cam}:typeof side)=>crew.frame(course,undefined as any,{s,dt:1/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
  const seen=take(side),shot={target:seen.target.clone(),fov:seen.fov},pos=seen.pos,top=take(high).pos.clone(),p=pos.clone();was.push(p);const w=turn=cut?s[3]:turn+Math.atan2(Math.sin(s[3]-turn),Math.cos(s[3]-turn))*(1-Math.exp(-10/120));cut=false;had.push(new V(s[1]+Math.sin(w)+6.4*Math.cos(w),1.25+.41*s[17],-s[2]-Math.cos(w)+6.4*Math.sin(w)));states.push(s.slice())
  out.outside=Math.min(out.outside,inside(f,p.x,p.z));const d=Math.hypot(p.x-s[1],p.z+s[2]);out.near=Math.min(out.near,d);out.far=Math.max(out.far,d)
  if(s[0]%4)continue
  // From the last stride to the landing, the fence that he is over or comes to.
  const i=course.g.findIndex((g,i)=>g.k&&i>=s[24]-1&&i<=s[24]&&(()=>{const u=s[1]-g.p[0],w=s[2]-g.p[1],on=u*g.d[0]+w*g.d[1],off=Math.abs(u*g.d[1]-w*g.d[0]);return on>-5.8&&on<g.l+2.6&&off<g.w/2})());if(i<0)continue
  const sin=Math.sin(s[3]),cos=Math.cos(s[3]),at=(d:number,up:number,right=0)=>new V(s[1]+sin*d+cos*right,s[33]+up,-s[2]-cos*d+sin*right),old=at(1,1.25+.41*s[17],6.4)
  // The share of the picture that is filled by what stands nearer than he does.
  if(s[0]%12===0){const q=all[i],fill=(from:T.Vector3,look:T.Vector3,fov:number)=>{const e=new T.PerspectiveCamera(fov,16/9,.05,99);e.position.copy(from);e.lookAt(look);e.updateMatrixWorld();let n=0;for(let x=-.92;x<1;x+=.23)for(let y=-.9;y<1;y+=.3){const to=new V(x,y,.5).unproject(e).sub(from).normalize().multiplyScalar(.86*from.distanceTo(at(0,1.2))).add(from);if(covered(fences[i],from,to))n++}return n/63}
   const x=fill(old,at(.19,1.26+.74*s[17]),33),y=fill(p,shot.target,shot.fov);q.m++;q.fill+=x;q.filled+=y;q.most=Math.max(q.most,x);q.mosted=Math.max(q.mosted,y)}
  for(const [on,up] of seenAt){const to=at(on,up+s[17]),q=all[i];q.n++;if(covered(fences[i],old,to))q.before++;if(covered(fences[i],p,to))q.now++;if(covered(fences[i],top,to))q.high++}
 }
 // How it moves: over a tenth of a second, seen from him, who goes on evenly.
 for(let i=36;i<was.length;i++){const go=(k:number)=>was[k].clone().sub(was[k-12]).multiplyScalar(10);out.step=Math.max(out.step,go(i).length());const j=go(i).sub(go(i-12)).length()*10;if(j>out.jerk){out.jerk=j;out.when=states[i][0]};const old=(k:number)=>had[k].clone().sub(had[k-12]).multiplyScalar(10);out.old=Math.max(out.old,old(i).sub(old(i-12)).length()*10)}
 const {stands}=planOf(course),sum=(k:'n'|'before'|'now'|'high'|'m'|'fill'|'filled')=>all.reduce((x,q)=>x+q[k],0)
 out.sides=stands.flatMap(q=>q?[q.side>0?'r':'l']:[]).join('')
 if(print)course.g.forEach((g,i)=>{const q=all[i];if(q.n)console.log(String(g.num+'.'+g.part).padEnd(6),'hidden before',(100*q.before/q.n).toFixed(0).padStart(3)+'%','now',(100*q.now/q.n).toFixed(0).padStart(3)+'%','high',(100*q.high/q.n).toFixed(0).padStart(3)+'%','filled',(100*q.fill/q.m).toFixed(0),'most',(100*q.most).toFixed(0),'now',(100*q.filled/q.m).toFixed(0),'most',(100*q.mosted).toFixed(0),JSON.stringify(stands[i]),'turn',planOf(course).turns[i].toFixed(1))})
 all.forEach(q=>{if(q.n)out.hidden.push(q.now/q.n)})
 return {...out,course,solid:fences,was,states,before:sum('before')/sum('n'),now:sum('now')/sum('n'),high:sum('high')/sum('n'),fill:sum('fill')/sum('m'),filled:sum('filled')/sum('m'),most:Math.max(...all.map(q=>q.most)),mosted:Math.max(...all.map(q=>q.mosted))}
}
const [,,site,track,tv]=process.argv
const list:[number,number][]=site?[[+site,+(track??0)]]:[[5,0],[5,1],[5,2],[1,0]]
for(const [at,plan] of list){
 const r=round(at,plan,!!site),name=stops[at].city+' '+plan,worst=Math.max(...r.hidden)
 console.log(name.padEnd(10),'hidden before',(100*r.before).toFixed(1)+'%, now',(100*r.now).toFixed(1)+'%, grandstand',(100*r.high).toFixed(1)+'%, worst fence',(100*worst).toFixed(0)+'%, filled',(100*r.fill).toFixed(0)+'%, most',(100*r.most).toFixed(0)+'%, now',(100*r.filled).toFixed(0)+'%, most',(100*r.mosted).toFixed(0)+'%, sides',r.sides,'| at most',r.step.toFixed(1),'m/s',r.jerk.toFixed(1),'m/s2 at',r.when,'before',r.old.toFixed(1),'inside the rail by',r.outside.toFixed(2),'m, from him',r.near.toFixed(1),'to',r.far.toFixed(1))
 // The brief of the picture: horse and rider are free from the last stride to the landing, and nothing large passes right before the lens.
 assert(r.now<.01&&r.now<r.before&&worst<.05&&r.high<.01,name+': nothing hides chest, head or rider')
 assert(r.mosted<.2&&r.filled<r.fill,name+': what passes before the lens stays small')
 assert(r.outside>.5&&r.near>3.4&&r.far<8,name+': the lens is inside the boards and keeps its distance')
 assert(r.jerk<Math.max(1.35*r.old,24),name+': it has weight')
 // It goes to his other side only on a way with a wide turn.
 const {stands,turns}=planOf(r.course);let side=0
 stands.forEach((q,i)=>{if(!q)return;assert(!side||q.side===side||Math.abs(turns[i])>flank.turn,name+': the side stays on a line');side=q.side})
 if(tv)for(const cam of [10,11,12,13]){
  // Television cuts to each of its lenses three seconds before the take-off.
  const eye=new T.PerspectiveCamera(47,16/9,.05,2000),q=r.course.g.map(()=>[0,0])
  r.course.g.forEach((g,i)=>{if(!g.k)return
   const k=r.states.findIndex(s=>s[24]===i&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])<4);if(k<0)return
   const crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
   for(let j=Math.max(0,k-300);j<k+110&&j<r.states.length;j++){const s=r.states[j],{pos}=crew.frame(r.course,undefined as any,{s,dt:1/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:99,hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
    const on=(s[1]-g.p[0])*g.d[0]+(s[2]-g.p[1])*g.d[1];if(j%6||on<-5.8||on>g.l+2.6)continue
    for(const [u,up] of seenAt){q[i][0]++;if(covered(r.solid[i],pos.clone(),new V(s[1]+Math.sin(s[3])*u,s[33]+s[17]+up,-s[2]-Math.cos(s[3])*u)))q[i][1]++}}})
  console.log('  television',cam,'hidden',(100*q.reduce((x,v)=>x+v[1],0)/q.reduce((x,v)=>x+v[0],0)).toFixed(1)+'%, by fence',q.flatMap(([n,m])=>n?[(100*m/n).toFixed(0)]:[]).join(' '))
 }
}
console.log('flank: ok')
