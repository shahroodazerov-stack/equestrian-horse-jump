// The rider as the horse lands by his own weight (web/horse/landed.ts). He has ridden to the fence and knows the ground is coming: he gives with the
// blow, but it doesn't throw him on the neck, and half a second later he sits as he does in every stride.
//   npx tsx tests/people/landed-trunk.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Happens as H} from '../../content/ride-events'
import {Engine,setEngine} from '../../web/engine/engine'
import {pair} from '../../web/pair'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
import {follow} from '../../web/horse/life'
import {Landed} from '../../web/horse/landed'
import {empty} from '../../web/sim'
import {mare} from '../rig-canvas'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(e)
const model=await mare(true),run=ridden({rider:'good',ring:1,seed:2}),lands=run.rec.events.filter(e=>e.type===H.Landing).map(e=>e.tick).slice(0,8)
run.seek(0);run.snaps.length=1;run.landed=new Landed(e)
const p=pair(model,0,run.course.mode,true,run.course),way=p.way,most:number[]=[],later:number[]=[]
for(const n of lands){const lean:number[]=[]
 while(run.s[0]<n-70)run.step(empty())
 for(let t=n-70;t<=n+60;t++){while(run.s[0]<t)run.step(empty())
  const s=run.s;way.footed=run.footing;way.landed=run.landed.footing;follow(way,run.rec,s,t/120);p.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(s),undefined,run.version)
  const f=p.face.position.clone().sub(p.torso.position);if(t>=n)lean.push(Math.atan2(f.x,f.y)*180/Math.PI)}
 assert.ok(way.landed,`the landing at ${n} is not his own`)
 most.push(Math.max(...lean));later.push(lean[60])
}
console.log(`after a fence his trunk leans ${Math.min(...most).toFixed(0)} to ${Math.max(...most).toFixed(0)} degrees at the most, half a second later ${Math.min(...later).toFixed(0)} to ${Math.max(...later).toFixed(0)}`)
assert.ok(Math.max(...most)<52,'a landing throws him on the neck');assert.ok(Math.max(...later)<35&&Math.min(...later)>15,'he does not come back into his seat')
process.exit()
