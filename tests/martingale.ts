// The rings of the martingale ride on the reins through a whole effort. The
// straps keep their length and the rings slide without a jump.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {visit,coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {lookOf} from '../web/wardrobe'
import {sides} from '../web/horse/rein-strap'
import {mare} from './rig-canvas'
const {pair}=await import('../web/pair')

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),scene=await mare(true)
const c=visit(coursesAt(0)[3],0,0,false),run=new Run(wasm,c,0),look=lookOf(0)
const actor=pair(scene,0,c.mode,true,c,false,{...look,horse:{...look.horse,breast:'martingale'}}),fork=actor.fork!
assert.ok(fork)
const last=[0,0],p=new T.Vector3(),q=new T.Vector3(),worst={slide:0,long:0,off:0,least:9}
for(let tick=1;tick<=1000;tick++){
 const cmd=empty();cmd[6]=0;if(tick<=3)cmd[5]=1
 run.step(cmd)
 if(tick<240)continue
 actor.pose(run.s,run.s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt(run.s))
 fork.arms.forEach(({ring,pos},side)=>{
  let long=0;const rings=pos.count/sides,centre=(i:number,o:T.Vector3)=>{o.set(0,0,0);for(let j=0;j<sides;j++)o.add(new T.Vector3().fromBufferAttribute(pos,i*sides+j));return o.divideScalar(sides)}
  centre(0,p);for(let i=1;i<rings;i++){centre(i,q);long+=q.distanceTo(p);p.copy(q)}
  worst.long=Math.max(worst.long,long);worst.least=Math.min(worst.least,long)
  let off=9,at=0;for(let u=0;u<=1;u+=.002){const d=actor.reins[side][0].along(u,p).distanceTo(ring.position);if(d<off){off=d;at=u}}
  worst.off=Math.max(worst.off,off);if(tick>240)worst.slide=Math.max(worst.slide,Math.abs(at-last[side]));last[side]=at
 })
}
console.log(worst)
assert.ok(worst.off<.004&&worst.slide<.02&&worst.long<.47&&worst.least>.40)
