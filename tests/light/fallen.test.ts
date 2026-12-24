// The camera after a fall. A real round is ridden up to a fence, there the rider
// is said to have come off, and the horse canters on. The lens must stop without
// a jerk, find the rider and stay where it is however the replay gets there.
import assert from 'node:assert/strict'
import {backlot} from '../rig-canvas'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {coreFile,ratedVersion} from '../../web/riding-core'
import {heightOn} from '../../web/wild-relief'
import {cameraman,type Take} from '../../web/view/cameras'
import type {Fallen} from '../../web/view/fallen'
await backlot()
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(ratedVersion)))
function round(c:Course,until:number){
 const run=new Run(wasm,c,0,0,0,0,undefined,{version:ratedVersion}),states:Float32Array[]=[],down:number[]=[]
 while(!run.finished&&run.s[0]<until){const m=empty();m[6]=0;if(run.s[0]<4)m[5]=1;if(c.mode===2)m[1]=.12;run.step(m);states.push(run.s.slice());down.push(run.sinceTouchdown())}
 return {states,down,course:c}
}
type Film={pos:T.Vector3,target:T.Vector3,fov:number,rest:number}[]
const face={position:new T.Vector3(.12,2.42,0)}
function shoot(r:ReturnType<typeof round>,off:number,cam:number,order:number[],{comfort=false,shake=0,side=.7}={}):Film{
 const crew=cameraman(new T.PerspectiveCamera(47,16/9),()=>({blur:1,shake,speed:1,depth:1,side:0})),from=r.states[off],lies={x:from[1]+Math.cos(from[3])*side+Math.sin(from[3])*1.4,y:from[33],z:-from[2]+Math.sin(from[3])*side-Math.cos(from[3])*1.4}
 return order.map(i=>{
  const s=r.states[i],fallen:Fallen|undefined=i<off?undefined:{at:lies,since:(i-off)/120},actor={face,way:{fallen}}
  if(i<0)throw Error()
  const {pos,target,fov,rest}=crew.frame(r.course,actor as any,{s,dt:1/60,time:s[0]/120,cam,comfort,dist:6.1,fov:47,bottomInset:0,touchdown:r.down[i],hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
  return {pos:pos.clone(),target:target.clone(),fov,rest}
 })
}
const eye=new T.PerspectiveCamera(47,16/9,.05,400)
const seen=(f:Film[number],x:number,y:number,z:number)=>{eye.position.copy(f.pos);eye.fov=f.fov;eye.updateProjectionMatrix();eye.lookAt(f.target);eye.updateMatrixWorld();const p=new T.Vector3(x,y,z),front=p.clone().applyMatrix4(eye.matrixWorldInverse).z<0;p.project(eye);return {x:p.x,y:p.y,inside:front&&Math.abs(p.x)<1&&Math.abs(p.y)<1}}
const range=(a:number,b:number,by=2)=>Array.from({length:Math.floor((b-a)/by)+1},(_,i)=>a+i*by)
const names=['Follow','Tactical','Rider','Trackside']
for(const [where,c,until] of [['Athens',visit(tracks[0],0,0,false),4200],['Burghley',trails.find(t=>t.name==='Burghley park')!,3600]] as [string,Course,number][]){
 const r=round(c,until),off=r.states.findIndex((s,i)=>i>700&&s[19]>=0&&r.states[i+20]?.[19]>=0)+30;assert(off>700&&off+400<r.states.length)
 const last=r.states[off],lies={x:last[1]+Math.cos(last[3])*.7+Math.sin(last[3])*1.4,y:last[33],z:-last[2]+Math.sin(last[3])*.7-Math.cos(last[3])*1.4}
 for(const cam of [0,1,2,3]){
  const order=range(off-120,off+360),film=shoot(r,off,cam,order),k=order.findIndex(i=>i>=off),dt=1/60
  let jump=0,force=0,swing=0
  const look=film.map(f=>f.target.clone().sub(f.pos).normalize())
  for(let i=k-1;i<film.length;i++){
   jump=Math.max(jump,film[i].pos.distanceTo(film[i-1].pos))
   force=Math.max(force,film[i].pos.clone().addScaledVector(film[i-1].pos,-2).add(film[i-2].pos).length()/dt/dt)
   swing=Math.max(swing,look[i].angleTo(look[i-1])/dt*180/Math.PI)
  }
  const end=film.at(-1)!,at=seen(end,lies.x,lies.y+.3,lies.z),h=r.states[order.at(-1)!],horse=seen(end,h[1],h[33]+1.5,-h[2]),rolled=end.pos.distanceTo(film[k].pos)
  console.log(where.padEnd(9),names[cam].padEnd(10),'rolls',rolled.toFixed(2),'m, stands',end.pos.distanceTo(new T.Vector3(lies.x,lies.y,lies.z)).toFixed(2),'m off, largest step',jump.toFixed(3),'m,',force.toFixed(0),'m/s2, turns',swing.toFixed(0),'degrees/s, rider at',at.x.toFixed(2),at.y.toFixed(2),'horse',horse.inside?'in the picture at '+horse.x.toFixed(2):'gone')
  assert(at.inside&&Math.abs(at.x)<.1&&Math.abs(at.y)<.2,'the rider is in the middle')
  assert(jump<.35,'no cut');assert(force<(cam===2?60:45),'no jerk');assert(swing<150)
  // It has come to rest: nothing moves in the last quarter second.
  assert(film.at(-15)!.pos.distanceTo(end.pos)<.02)
  if(c.mode===2)assert(end.pos.y>heightOn(c,end.pos.x,-end.pos.z)+.5)
  // Back and forth in the replay gives the same picture for the same second.
  const again=shoot(r,off,cam,[...order,off+90,off+300,off+30]),same=(i:number)=>film[(i-(off-120))/2]
  for(const [j,i] of [[-3,off+90],[-2,off+300],[-1,off+30]])assert(again.at(j)!.pos.distanceTo(same(i).pos)<1e-6&&again.at(j)!.target.distanceTo(same(i).target)<1e-6)
  // A replay that opens in the middle of it stands near the same place and looks at the rider.
  const cold=shoot(r,off,cam,range(off+200,off+360)),q=cold.at(-1)!
  assert(seen(q,lies.x,lies.y+.3,lies.z).inside);assert(q.pos.distanceTo(end.pos)<(cam===0||cam===2?3:12),names[cam]+' '+q.pos.distanceTo(end.pos))
  // With reduced motion it stands still from the first moment.
  const calm=shoot(r,off,cam,order,{comfort:true}),first=calm[k]
  assert(calm.slice(k).every(f=>f.pos.distanceTo(first.pos)<1e-9&&f.target.distanceTo(first.target)<1e-9))
 }
 // Without a fall nothing is different.
 const plain=shoot(r,1e9 as number<0?0:r.states.length-1,0,range(700,900));assert(plain.every(f=>!f.rest))
}
