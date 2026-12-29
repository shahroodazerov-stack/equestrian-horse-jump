// He leaves the ground: his hind legs push with several times his weight, and that presses whoever sits on him into the saddle
// before it throws them up (presses in web/feel.ts). A whole round with the real body beside the ride.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Happens as H} from '../../content/ride-events'
import {Engine,setEngine} from '../../web/engine/engine'
import {life,presses,ridingLens} from '../../web/feel'
import {Felt} from '../../web/horse/felt'
import {Landed} from '../../web/horse/landed'
import {setWorld} from '../../web/physics/module'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(e)
const run=ridden({rider:'good',ring:1,seed:2}),offs=run.rec.events.filter(e=>e.type===H.TakeOff).map(e=>e.tick)
run.seek(0);run.snaps.length=1;run.landed=new Landed(e);run.felt=new Felt(e)
const sinks=presses(),half=presses(),lens=ridingLens(),bare=ridingLens(),still=ridingLens(),down:number[]=[],slow:number[]=[],hit:number[]=[];let calm=0
while(run.s[0]<run.rec.ticks&&!run.finished){
 run.step(empty());const s=run.s,n=s[0],t=n/120,push=run.felt!.push,w=run.landed!.felt,near=run.landingAt()
 down[n]=sinks(t,push,false);if(n%4===0)slow[n]=half(t,push,false)
 hit[n]=lens.sample(s,near,.6,false,false,undefined,t,w,push).hit-bare.sample(s,near,.6,false,false,undefined,t,w).hit
 calm=Math.max(calm,Math.abs(still.sample(s,near,0,false,false,undefined,t,w,push).hit))
}
const felt=offs.map(o=>{let at=-20;for(let k=-20;k<60;k++)if((down[o+k]??0)>(down[o+at]??0))at=k;return {at,much:down[o+at]}})
console.log(felt.map(f=>`${f.much.toFixed(1)} at ${(f.at/120).toFixed(2)} s`).join(', '))
for(const f of felt){assert.ok(f.much>2&&f.much<5,`it presses with ${f.much}`);assert.ok(f.at>=0&&f.at<26,`felt ${f.at} ticks after he pushes off`)}
for(const o of offs){
 // Over before he is at the top, and no picture of it jumps.
 assert.ok(down[o+54]<.15,`still pressed at the top: ${down[o+54]}`)
 for(let k=-20;k<60;k++)assert.ok(Math.abs((down[o+k+1]??0)-(down[o+k]??0))<.75,`it jumps at ${k}`)
 // Thirty pictures a second show the same push.
 let a=0,b=0;for(let k=-20;k<60;k++){a=Math.max(a,down[o+k]??0);b=Math.max(b,slow[o+k]??0)}
 assert.ok(Math.abs(a-b)<.3*a,`${a} and ${b}`)
}
const all=hit.filter(Number.isFinite),low=Math.min(...all),high=Math.max(...all)
// Down into the saddle and never up, by centimetres; nothing of it for whoever has turned the shaking off.
assert.ok(low>-5*life.press&&low<-2*life.press)
assert.ok(high<1e-6);assert.equal(calm,0)
