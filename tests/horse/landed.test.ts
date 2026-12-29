// After a fence he comes down by his own weight: a body of the engine lands beside the ride (engine/horse/landing.h,
// web/horse/landed.ts). The ride knows nothing of it, every landing is taken over, nothing of him jumps in the picture while it is,
// and a replay that is opened in the middle of one shows the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3,type SkinnedMesh} from 'three'
import {Happens as H} from '../../content/ride-events'
import {Engine,setEngine} from '../../web/engine/engine'
import {pair} from '../../web/pair'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
import {follow} from '../../web/horse/life'
import {Landed} from '../../web/horse/landed'
import {empty} from '../../web/sim'
import {deepOn,standOn} from '../../web/wild-relief'
import {mare} from '../rig-canvas'
import type {Way} from '../../web/horse/reactions'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(e)
const run=ridden({rider:'good',ring:1,seed:2}),lands=run.rec.events.filter(e=>e.type===H.Landing).map(e=>e.tick)
assert.ok(lands.length>=10,'no round to look at')
run.seek(run.rec.ticks);const last=run.s.slice()
// The whole round once with his body beside it.
run.seek(0);run.snaps.length=1;run.landed=new Landed(e)
const saw=new Map<number,{seen:number,state:Float32Array}>()
let of=-1,back=0
const seen=lands.map(()=>0)
while(run.s[0]<run.rec.ticks&&!run.finished){
 run.step(empty());const s=run.s,f=run.landed.footing
 if(lands[of+1]===s[0])of++
 if(!f)continue
 saw.set(s[0],{seen:f.now.seen,state:f.now.state.slice()})
 if(of>=0&&s[19]<0)seen[of]=Math.max(seen[of],f.now.seen)
 back=Math.max(back,Math.hypot(f.x-s[1],f.v-s[2]))
}
assert.deepEqual(run.s,last,'the ride itself has changed')
assert.ok(seen.filter(n=>n>.99).length>=lands.length-1,`he lands by himself after ${seen.filter(n=>n>.99).length} of ${lands.length} fences`)
assert.ok(back<1.1,`he lands ${back.toFixed(2)} m beside the ride`)
// Opened in the middle of a landing by somebody who has not seen what came before.
const late=lands[4]+20,other=ridden({rider:'good',ring:1,seed:2});other.seek(late);other.landed=new Landed(e);other.relives()
assert.equal(other.s[0],late);assert.ok(saw.has(late),'nothing to be seen 20 ticks after the fence')
assert.deepEqual(other.landed.footing?.now.state,saw.get(late)!.state,'a replay shows another landing')
run.seek(late);assert.deepEqual(run.landed.footing?.now.state,saw.get(late)!.state,'the same moment looks different the second time')
// Drawn, from the air until the ride has him back.
const model=await mare(false)
let most=0,low=9
for(const n of [1,6]){
 const from=lands[n]-24;run.seek(from-140)
 const p=pair(model,0,run.course.mode,true,run.course),way=p.root.userData.way as Way,o=p.root.getObjectByName('Thalia') as SkinnedMesh
 const g=o.geometry,places=g.attributes.position,count=g.index!.count,v=new Vector3(),was=new Vector3();let nose=0,ahead=-9
 for(let k=0;k<count;k+=7){v.fromBufferAttribute(places as never,g.index!.getX(k));if(v.x>ahead){ahead=v.x;nose=g.index!.getX(k)}}
 for(let t=from;t<=lands[n]+170;t++){
  while(run.s[0]<t)run.step(empty())
  const s=run.s;way.footed=run.footing;way.landed=run.landed.footing;follow(way,run.rec,s,t/120)
  p.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(s),undefined,run.version);p.root.updateMatrixWorld(true);o.skeleton.update()
  o.getVertexPosition(nose,v).applyMatrix4(o.matrixWorld);v.x-=s[1];v.z+=s[2];if(t>from)most=Math.max(most,v.distanceTo(was));was.copy(v)
  if(!(t%5))for(let k=0;k<count;k+=31){o.getVertexPosition(g.index!.getX(k),v).applyMatrix4(o.matrixWorld);low=Math.min(low,v.y)}
 }
}
assert.ok(most<.065,`his nose jumps ${(100*most).toFixed(1)} cm in a tick against the ride`)
assert.ok(low>-.1,`he sinks ${(-100*low).toFixed(1)} cm into the ground`)
// Across country, faster and on ground that rises and falls: most landings are his own, he stays near the ride and on the ground.
{
 const wild=ridden({rider:'good',seed:2,land:203}),c=wild.course,downs=new Set(wild.rec.events.filter(e=>e.type===H.Landing).map(e=>e.tick));let own=0,far=0,deep=0,fresh=false
 const to=[...downs][15];wild.seek(0);wild.snaps.length=1;wild.landed=new Landed(e);wild.landed.ground=(x,v)=>standOn(c,x,v);wild.landed.water=(x,v)=>deepOn(c,x,v)
 while(wild.s[0]<to){
  wild.step(empty());const s=wild.s,f=wild.landed.footing;if(downs.has(s[0]))fresh=true
  if(!f||s[19]>=0)continue
  if(fresh&&f.now.seen>.99){own++;fresh=false}
  // His trunk over the ground under it, as he stands on it, and as much of it as is in the picture: a landing that he gives up is taken out of that.
  // Off a drop he goes down on bent legs to three quarters of a metre, and up again.
  const st=f.now.state;far=Math.max(far,Math.hypot(f.x-s[1],f.v-s[2]));deep=Math.min(deep,(f.y+st[1]-standOn(c,f.x,f.v)-.8)*f.now.seen)
 }
 console.log(`across country: ${own} of the first 16 landings, at most ${far.toFixed(2)} m from the ride`)
 assert.ok(own>=12,`only ${own} of 16 landings across country are his own`);assert.ok(far<1.3,`he lands ${far.toFixed(2)} m beside the ride`);assert.ok(deep>-.08,`his trunk hangs ${(-100*deep).toFixed(0)} cm too low`)
}
console.log(`landed: ${seen.filter(n=>n>.99).length} of ${lands.length} landings by his own weight, at most ${back.toFixed(2)} m from the ride, nose ${(100*most).toFixed(1)} cm a tick against it, lowest ${(100*low).toFixed(1)} cm`)
