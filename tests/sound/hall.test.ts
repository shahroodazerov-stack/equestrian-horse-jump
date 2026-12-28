// The echo of a hall, from the engine and from script (web/reflections.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
setEngine(new Engine(new WebAssembly.Module(readFileSync(new URL('../../public/engine.wasm',import.meta.url)))))
test('the answer of a hall is the same from the engine and from script, sample for sample',async()=>{
 const {hallHere}=await import('../../web/reflections'),{hallInto}=await import('../../web/engine/steps')
 const rate=22050,step=1/rate,decay=2.1,slow=(h:number)=>1-Math.exp(-2*Math.PI*h*step),n=Math.round(rate*decay*1.1)
 const how={step,low:slow(320),high:slow(2200),thin:slow(90),fall:[1.15,.86,.3].map(k=>Math.exp(-6.91*step/(decay*k))),start:[904,1147],fade:4410}
 const a=[new Float32Array(n),new Float32Array(n)],b=[new Float32Array(n),new Float32Array(n)]
 assert.ok(hallInto(a[0],a[1],how));hallHere(b[0],b[1],how);assert.deepEqual(a,b)
})
