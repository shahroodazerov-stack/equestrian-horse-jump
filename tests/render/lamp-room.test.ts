// The engine has room for the lamps of four places. Whoever goes from ring to ring for a whole evening must never run out of it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {lampRig,readyLamps,type LampRig} from '../../web/engine/render/lamps'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
let buffers=0
const gl={MAX_UNIFORM_BLOCK_SIZE:1,UNIFORM_BUFFER:2,STATIC_DRAW:3,DYNAMIC_DRAW:4,getParameter:()=>65536,createBuffer:()=>(buffers++,{}),deleteBuffer:()=>{buffers--},bindBuffer(){},bufferData(){},bufferSubData(){},bindBufferBase(){}} as unknown as WebGL2RenderingContext
readyLamps(gl);const own=buffers
const lit=(n:number)=>{const s=new T.Scene(),rig=lampRig(s,Array.from({length:40},(_,i)=>({at:[i%8*8-28,15,(i>>3)*20-40] as const,aim:[0,0,0] as const})),{ground:n});return {s,rig}}
// Twelve places in a row, each left before the next one is built.
let last:LampRig|undefined
for(let i=1;i<13;i++){const {s,rig}=lit(i);assert(rig,'place '+i+' has no lamps');assert(Math.abs(rig.onGround()/i-1)<.01);rig.bind(gl);last?.level;rig.dispose();assert.equal(s.userData.lampRig,rig);last=rig}
assert.equal(buffers,own,'a buffer of a place that has gone is still on the card')
// A rig whose place has gone says nothing and changes nothing of the one that has its room now.
const {rig:now}=lit(3);assert(now&&last);last.level=.1;last.move(0,{at:[0,3,0],power:1e6});last.dispose();assert.equal(last.at([0,0,0],[0,1,0]),0);assert(Math.abs(now.onGround()/3-1)<.01)
// And if somebody forgets it all the same, the ride goes on without them.
const said=console.error;let words=0;console.error=()=>{words++};const more=[1,2,3,4].map(n=>lit(n).rig);console.error=said
assert(more[2]&&!more[3]&&words===1)
// web/scene.ts does it in both ways out of a place.
assert.equal(readFileSync('web/scene.ts','utf8').match(/^ +unlight\(\)$/gm)?.length,2)
console.log('Lamps: twelve lit places in a row')
