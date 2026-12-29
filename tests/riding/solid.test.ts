// In the country he goes round what stands there, and nothing of it is a ghost. The marked way is the same as it was
// without, to the last bit. And a ride that kept only what he minded comes out the same again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {roster} from '../../web/crowd'
import {Engine,setEngine} from '../../web/engine/engine'
import {landmarks} from '../../web/nature/landmarks'
import {clearings,park} from '../../web/nature/park'
import {growRooms} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {standingIn} from '../../web/ride/standing'
import type {Things} from '../../web/ride/core'
import {coreFile} from '../../web/riding-core'
import {again,Run} from '../../web/run'
import {empty} from '../../web/sim'
import {woods} from '../../web/wild'
import {relief} from '../../web/wild-relief'
const load=(f:string)=>new WebAssembly.Module(readFileSync('public/'+f)),wasm=load(coreFile(34)),help=packAssists({eye:2,takeOff:true,balance:true,seat:true})
setEngine(new Engine(load('engine.wasm')))
for(const land of process.env.LANDS?.split(',')??['jungle','shore']){
 const c=trails.find(t=>t.land===land)!,r=relief(c)!,root=new T.Group(),trees:Parameters<typeof woods>[2]=[],open=clearings(r)
 roster.length=0;landmarks(root,r,false);park(root,r,[],[],trees as never,false)
 const grown=growRooms(r,[...open],[...open],false);buildRooms(root,r,{value:0},false)
 const work=standingIn(root,c,[...woods(r,open,trees,false),...grown.plants],roster);let step=work.next();while(!step.done)step=work.next()
 const all=step.value as Things;assert.ok(all.length>3000,'Too little stands in '+land)
 const ride=(wander:number,things?:Things)=>{
  const run=new Run(wasm,c,0,help,0,0,undefined,{version:34,mount:neutral,things}),s=run.s;run.follow=!wander;let inside=0
  while(s[0]<120*90&&!run.finished){
   const k=empty();k[6]=help;const pace=wander===2?3:4;if(s[5]<pace&&s[0]%60===0)k[5]|=1;if(pace===4)k[1]=.5
   if(wander)k[0]=.45*Math.sin(s[0]/1000+wander*2)+.3*Math.sin(s[0]/370)
   run.step(k);if(s[19]<0&&all.some(q=>(q[0]-s[1])**2+(q[1]-s[2])**2<(q[2]+.2)**2))inside++
  }
  return {run,inside}
 }
 const plain=ride(0).run.s,told=ride(0,all).run.s;assert.deepEqual(told,plain,'What stands there changed the marked way in '+land)
 let ghosts=0
 for(const wander of [1,2]){
  ghosts+=ride(wander).inside;const {run,inside}=ride(wander,all);assert.equal(inside,0,'He stood inside of something in '+land)
  const s=run.s.slice(),rec=structuredClone(run.finish(6));assert.ok(rec.things!.length<all.length/20)
  const shown=new Run(wasm,c,0,help,0,0,rec);shown.seek(rec.ticks);assert.deepEqual([...shown.s.slice(0,8)],[...s.slice(0,8)],'The replay went another way in '+land)
  // Back and forth, and from the middle on with everything in its place.
  shown.seek(3000);const half=shown.s.slice();shown.seek(200);shown.seek(3000);assert.deepEqual(shown.s,half)
  assert.deepEqual([...again(wasm,rec,3000,all).s.slice(0,8)],[...half.slice(0,8)])
 }
 assert.ok(ghosts>0,'Without them he should have gone through something')
 console.log(`${land}: ${all.length} things stand there, he goes through none of them (${ghosts} ticks before), and replays are the same`)
}
