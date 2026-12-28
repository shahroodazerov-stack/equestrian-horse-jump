// The light of a place in C++ against the same in script, and what each costs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine} from '../../web/engine/engine'
import '../../web/engine/render/module'
import {harmonics,raysOf} from '../../web/light/bounce'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),n=48*24*4,both=e.f32(e.x.render_surround_room(),2*n)
let seed=7;const dice=()=>(seed=Math.imul(seed,1664525)+1013904223|0,(seed>>>0)/4294967296)
const room=new Float32Array(n).map((_,i)=>i%4===3?Math.min(1,dice()*1.6):dice()),sky=new Float32Array(n).map((_,i)=>i%4===3?1:2*dice());both.set(room);both.set(sky,n)
const half=new T.Vector3(50,40,64),eye=new T.Vector3(0,1.6,0),out=Array.from({length:9},()=>new T.Vector3()),look={rays:raysOf(),room,sky}
let worst=0
for(let i=0;i<200;i++){
 const p=new T.Vector3(90*dice()-45,3*dice(),120*dice()-60);harmonics(look,half,eye,p,out)
 const c=e.f32(e.x.render_surround(eye.x,eye.y,eye.z,half.x,half.y,half.z,p.x,p.y,p.z),27)
 out.forEach((v,q)=>{for(const [k,x] of v.toArray().entries())worst=Math.max(worst,Math.abs(x-c[3*q+k])/out[0].x)})
}
assert.ok(worst<.004,'off by '+worst)
const time=(f:()=>void)=>{let best=1e9;for(let k=0;k<7;k++){const t=performance.now();for(let i=0;i<200;i++)f();best=Math.min(best,(performance.now()-t)/200)}return best}
const p=new T.Vector3(10,1,20),a=time(()=>{harmonics(look,half,eye,p,out)}),b=time(()=>{e.x.render_surround(eye.x,eye.y,eye.z,half.x,half.y,half.z,p.x,p.y,p.z)})
console.log(`the light of a place: worst difference ${(worst*100).toFixed(3)} %, script ${a.toFixed(4)} ms, C++ ${b.toFixed(4)} ms`)
