// A horse who stops, bucks or jumps aside, in real rides of riding 37. The rider is thrown by his own weight: he does not go through the neck
// of his horse, and no movement of his is a leap.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Line3,Matrix4,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {Happens as H} from '../../content/ride-events'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
import type {Way} from '../../web/horse/reactions'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const model=await mare(false),version=37,suit=(o:{getObjectByName(n:string):unknown},n:string)=>(o.getObjectByName('Rider suit') as {skeleton:{bones:{name:string,matrix:Matrix4}[]}}).skeleton.bones.find(b=>b.name===n)!.matrix
for(const {name,type,least,limit,...ask} of [{name:'stop',type:H.Refusal,least:.38,limit:8.5,rider:'near',seed:12,horse:2,site:5,tall:140,most:7900},{name:'buck',type:H.Buck,least:.45,limit:7,rider:'good',seed:1,horse:4,land:202,most:9000},{name:'shy',type:H.Spook,least:.38,limit:10,rider:'pace',seed:7,horse:2,land:203,most:5700}]){
 // The stop is the one straight out of a landing, without a reason of its own. Which round has one depends on the ring.
 const suits=(r:ReturnType<typeof ridden>)=>r.rec.events.find(e=>e.type===type&&(type!==H.Refusal||!e.cause&&!e.side))
 let run=ridden({version,...ask});for(let seed=1;!suits(run)&&seed<60;seed++)run=ridden({version,...ask,seed})
 const e=suits(run)!;assert.ok(e,`no ${name} in any of these rounds`);const p=pair(model,0,run.course.mode,true,run.course),way=p.way as Way,at:Vector3[]=[],seat:Vector3[]=[],neck=new Line3(),near=new Vector3();let close=9
 const from=e.tick-40,to=Math.min(run.rec.ticks-1,e.tick+330)
 for(let t=from;t<=to;t+=2){
  run.seek(t);way.footed=run.footing;follow(way,run.rec,run.s,t/120);p.pose(run.s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(run.s),undefined,version);p.root.updateMatrixWorld(true)
  const bone=(p as unknown as {horse:{skeleton:{getBoneByName(n:string):{matrix:Matrix4}}}}).horse.skeleton.getBoneByName('Neck').matrix,head=new Vector3(.30,.70,0).applyMatrix4(suit(p.root,'Head')),breast=new Vector3(.18,.36,0).applyMatrix4(suit(p.root,'Thorax'))
  neck.start.set(.52,1.42,0).applyMatrix4(bone);neck.end.set(.98,1.84,0).applyMatrix4(bone)
  if(t>e.tick)for(const q of [head,breast])close=Math.min(close,neck.closestPointToPoint(q,true,near).distanceTo(q))
  at.push(head.applyMatrix4(p.root.matrixWorld));seat.push(new Vector3(0,1.45,0).applyMatrix4((p.root.getObjectByName('Spine') as unknown as {matrix:Matrix4}).matrix).applyMatrix4(p.root.matrixWorld))
 }
 const g=(l:Vector3[])=>l.slice(2).map((q,i)=>q.clone().addScaledVector(l[i+1],-2).add(l[i]).length()*3600/9.81),head=g(at),saddle=g(seat),after=(e.tick-from)/2-1,worst=head.indexOf(Math.max(...head.slice(after)))
 console.log(`${name}: his head is braked with ${head[worst].toFixed(1)} g at the most, ${((worst+1-after)/60).toFixed(2)} s after it, the saddle with ${Math.max(...saddle.slice(after)).toFixed(1)}; before it ${Math.max(...head.slice(0,after)).toFixed(1)}. ${close.toFixed(2)} m from the middle of the neck`)
 assert.ok(Math.max(...head.slice(after))<limit&&close>least)
}
