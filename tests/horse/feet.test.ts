// From riding 37 a stumble or a slip is not decided beforehand: his body has to find its feet (engine/horse/saves.h). The riding tells
// the page how he is, the page draws him like that, and a ride that is played again or put back to that moment comes out the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Object3D,Vector3,type SkinnedMesh} from 'three'
import {Ends,Happens as H} from '../../content/ride-events'
import {Engine,engine,setEngine} from '../../web/engine/engine'
import {Horse} from '../../web/engine/horse'
import {Falls,flops} from '../../web/horse/falls'
import {Impacts} from '../../web/impacts'
import {layers} from '../../web/sound/layers'
import {Takes} from '../../web/sound/takes'
import {pair} from '../../web/pair'
import {setWorld} from '../../web/physics/module'
import {aFall} from '../a-fall'
import {ridden} from '../../tools/shoot/scripted'
import {standOn} from '../../web/wild-relief'
import {follow} from '../../web/horse/life'
import {mare} from '../rig-canvas'
import type {Way} from '../../web/horse/reactions'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const model=await mare(false),version=37
type Ride=ReturnType<typeof ridden>
const at=(run:Ride,type:number)=>run.rec.events.find(e=>e.type===type)!
// Where his skin is: a corner in the middle of his forehead or so, his lowest and his highest corner, over the ground.
function skinOf(p:ReturnType<typeof pair>,run:Ride){
 const o=p.root.getObjectByName('Thalia') as SkinnedMesh,i=o.geometry.index!,n=i.count,v=new Vector3();let nose=-1,ahead=-9
 for(let k=0;k<n;k+=7){v.fromBufferAttribute(o.geometry.attributes.position as never,i.getX(k));if(v.x>ahead){ahead=v.x;nose=i.getX(k)}}
 const at=(k:number,to:Vector3)=>o.getVertexPosition(k,to).applyMatrix4(o.matrixWorld)
 return {nose:(to:Vector3)=>{p.root.updateMatrixWorld(true);o.skeleton.update();return at(nose,to)},
  reach:()=>{let low=9,high=-9;for(let k=0;k<n;k+=31){at(i.getX(k),v);const y=v.y-standOn(run.course,v.x,-v.z);low=Math.min(low,y);high=Math.max(high,y)}return {low,high}}}
}
// Tick after tick, as the page draws it: how much of him is his own body, where his trunk is, and how far his bones go in one tick.
function film(run:Ride,from:number,to:number){
 const p=pair(model,0,run.course.mode,true,run.course),way=p.root.userData.way as Way,v=new Vector3(),was=new Vector3(),body:number[]=[],skin=skinOf(p,run);let far=0
 for(let t=from;t<=to;t++){
  run.seek(t);way.footed=run.footing;follow(way,run.rec,run.s,t/120);p.pose(run.s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(run.s),undefined,run.version)
  skin.nose(v)
  if(t>from)far=Math.max(far,v.distanceTo(was));was.copy(v);body.push(way.body??0)
 }
 return {body,far}
}
// He pecks, finds his feet within three seconds and rides on to the end.
{
 const run=ridden({rider:'good',seed:1,land:203,horse:3,version}),e=at(run,H.Stumble);assert.equal(run.rec.result!.status,Ends.Complete)
 run.seek(e.tick-1);assert.equal(run.footing,undefined)
 // A checkpoint lies in the middle of it, every two seconds there is one. From there it goes on as it went.
 const t=Math.ceil(e.tick/240)*240+20,states:number[][]=[]
 for(const back of [0,t+400,0]){run.seek(back);run.seek(t);states.push([...run.s,...run.footing!.now.state,run.footing!.now.seen])}
 assert.deepEqual(states[1],states[0]);assert.deepEqual(states[2],states[0]);assert.ok(states[0].at(-1)!>.5)
 const {body,far}=film(run,e.tick-2,e.tick+400)
 assert.equal(body[0],0);assert.equal(body.at(-1),0);assert.equal(Math.max(...body),1)
 assert.ok(body.every((b,i)=>!i||Math.abs(b-body[i-1])<.12),'the picture jumps from one horse to the other')
 console.log(`stumble: his own body for ${(body.filter(b=>b>0).length/120).toFixed(2)} s, his nose goes ${(100*far).toFixed(1)} cm in a tick at the most`)
 assert.ok(far<.16)
}
// He catches a toe and this one is not saved: he goes down away from every fence. The ride is at its end, he is not.
{
 const {run,down:e}=aFall(version);assert.equal(run.rec.result!.status,Ends.Unsafe);assert.equal(e.index,-1)
 const blow=run.rec.events.findLast(q=>q.type===H.Stumble)!;assert.ok(e.tick>blow.tick&&e.tick<blow.tick+360);film(run,blow.tick-2,e.tick)
 run.seek(run.rec.ticks)
 const p=pair(model,0,run.course.mode,true,run.course),way=p.root.userData.way as Way,was=new Vector3(),v=new Vector3(),skin=skinOf(p,run);let deep=9,flat=9,far=0,up=0
 const end=run.rec.ticks
 for(let t=end-3;t<=end+9*120;t+=t<end+60?1:4){
  const tick=Math.min(t,end);if(run.s[0]!==tick)run.seek(tick);way.footed=run.footing;follow(way,run.rec,run.s,t/120);p.pose(run.s,t/120,0,Infinity,false,run.prepared,run.leanAt(run.s),undefined,run.version)
  skin.nose(v);if(t>end-3&&t<end+60)far=Math.max(far,v.distanceTo(was));was.copy(v)
  if(t%10===0){const {low,high}=skin.reach();deep=Math.min(deep,low);flat=Math.min(flat,high)}
  if(way.falling&&way.falling.down===0&&t>end+240)up||=(t-end)/120
 }
 console.log(`fall: ${((e.tick-blow.tick)/120).toFixed(2)} s after the stumble, lying his highest point is ${flat.toFixed(2)} m up and his lowest ${deep.toFixed(2)} m, his nose goes ${(100*far).toFixed(1)} cm in a tick, he stands after ${up?up.toFixed(1)+' s':'nothing'}`)
 assert.ok(flat<1.1&&deep>-.25&&far<.2);assert.ok(up>0,'he stands again')
 // The falling rider asks where the horse was in every tick on the way down.
 const f=new Falls(run.course),h=new Horse(engine()!),root=new Object3D(),q={trunk:new Matrix4(),neck:new Matrix4(),head:new Matrix4(),hips:new Matrix4(),limbs:h.limbs.map(l=>l.map(()=>new Matrix4())),shoulders:h.shoulders.map(()=>new Vector3())}
 run.seek(end);f.pose(run.s,(end+240)/120,run.rec.events as never,run.footing,q,root)
 const then={trunk:new Matrix4(),neck:new Matrix4(),head:new Matrix4()},wither=(t:number)=>{assert.ok(f.was(t,then));return new Vector3(.26,1.63,0).applyMatrix4(then.trunk)}
 assert.equal(f.was(241,then),false);root.updateMatrix()
 const a=wither(0),b=wither(240);assert.ok(a.y-b.y>.5);assert.ok(b.distanceTo(new Vector3(.26,1.63,0).applyMatrix4(q.trunk).applyMatrix4(root.matrix))<1e-3)
 for(let t=1;t<=240;t++)assert.ok(wither(t).distanceTo(wither(t-1))<.15);h.free()
 // Each time his weight comes down on the ground it is heard and throws up earth, once, and the same whether one watched him fall or came later.
 const lies=(to:number,by:number)=>{const f=new Falls(run.course);let last;for(let t=by;t<=to;t+=by)last=f.pose(run.s,(end+t)/120,run.rec.events as never,run.footing,q,root);return last!}
 const seen=lies(960,2),later=lies(960,960);assert.deepEqual(seen.blows,later.blows);assert.deepEqual(seen.slides,later.slides)
 // He ploughs on, slower and slower, and lies.
 assert.ok(seen.slides.length>3&&seen.slides[0].fast>seen.slides.at(-1)!.fast&&seen.slides.at(-1)!.tick<900)
 const {blows}=seen,fx=new Impacts();assert.ok(blows.length>1&&blows.length<16&&blows.some(b=>b.hard>.25),'he comes down hard: '+blows.map(b=>b.hard.toFixed(2)));assert.ok(blows.every((b,i)=>b.hard<=1&&Math.hypot(b.x-run.s[1],b.v-run.s[2])<8&&(!i||b.tick-blows[i-1].tick>=16)))
 // The page empties the list with every picture.
 const all=[...Array(2*blows.length+2).keys()].flatMap(n=>{fx.lands(run.s,run.course,blows.slice(0,n>>1));return fx.hits.splice(0)})
 const heard=all.filter(h=>h.how==='fell');assert.equal(heard.length,blows.length);assert.equal(all.filter(h=>h.how==='grunt').length,+blows.some(b=>b.hard>.45))
 assert.ok(heard.every(h=>layers(h,new Takes()).every(l=>Number.isFinite(l.level)&&Number.isFinite(l.take)&&l.rate>.5)))
 const thrown=flops(seen);assert.equal(new Set(thrown.map(t=>t.tick*256+t.limb)).size,thrown.length);assert.ok(thrown.every(t=>Math.abs(Math.hypot(t.dx,t.dv)-1)<1e-6))
 console.log(`blows: ${blows.map(b=>`${(b.tick/120).toFixed(2)} s ${b.hard.toFixed(2)}`).join(', ')}`)
}
