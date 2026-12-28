// The horse goes down and the rider with it. He goes on from where he sat, comes out from under it at every fence, and
// a second look at the same moment shows the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Line3,Matrix4,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {newest} from '../../web/riding-core'
import type {Mount} from '../../web/people/ride-fall-horse'
import {ridden} from '../../tools/shoot/scripted'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const version=newest(2),run=ridden({rider:'good',seed:1,land:202,most:6000,version}),c=run.course,kept=run.rec.events,p=pair(await mare(false),0,c.mode,false,c),steps=run.rec.steps
const way=p.way as {fallen?:{at:Vector3},fell?:Mount}
const now={trunk:new Matrix4(),neck:new Matrix4(),head:new Matrix4()},barrel=new Line3(),near=new Vector3()
let least=9
for(const fence of [0,1,2]){
 const at=kept.filter(e=>e.type===3)[fence].tick+14
 run.rec.events=kept
 const pose=(s:Float32Array,clock:number)=>{follow(p.way,{events:run.rec.events,c,version,steps},s);p.pose(s,clock,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());p.root.updateMatrixWorld(true)}
 for(let t=at-60;t<=at;t++){run.seek(t);pose(run.s,t/120)}
 const s=run.s.slice();s[29]=5
 run.rec.events=[...kept.filter(e=>e.tick<=at),{type:14,tick:at,index:s[24],limb:3,value:0}]
 const seen:Vector3[]=[]
 for(let i=1;i<=180;i++){
  pose(s,(at+2*i)/120);const he=way.fallen!.at.clone();seen.push(he);assert.ok([he.x,he.y,he.z].every(Number.isFinite))
  assert.ok(way.fell!.was(2*i,now),'the horse is known up to this moment')
  barrel.start.set(-.5,1.22,0).applyMatrix4(now.trunk);barrel.end.set(.42,1.2,0).applyMatrix4(now.trunk)
  const far=barrel.closestPointToPoint(he,true,near).distanceTo(he);least=Math.min(least,far)
  assert.ok(far>.34,`fence ${fence}, ${(i/60).toFixed(2)} s: ${far.toFixed(2)} m from the middle of the horse`)
 }
 const goes=seen.slice(1).map((v,i)=>v.clone().sub(seen[i]).multiplyScalar(60))
 goes.slice(1).forEach((v,i)=>assert.ok(v.distanceTo(goes[i])<5,`fence ${fence}, ${((i+2)/60).toFixed(2)} s: his speed jumps by ${v.distanceTo(goes[i]).toFixed(1)} m/s`))
 assert.ok(goes[0].length()>.6*s[5],'he goes on with the speed of the ride')
 for(const i of [20,60,140]){pose(s,(at+2*i)/120);assert.ok(way.fallen!.at.distanceTo(seen[i-1])<.001,'the same moment looks the same')}
 assert.ok(goes.slice(-10).every(v=>v.length()<1),'he comes to rest')
}
console.log(`OK a rider comes clear of his falling horse at three fences, never nearer than ${least.toFixed(2)} m to its middle`)
