// The engine as script sees it: memory that lives through growth, reasons
// instead of "unreachable", and numbers about itself.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine} from '../../web/engine/engine'
import {stale} from '../../tools/built.mjs'
assert.deepEqual(stale().filter((l:string)=>l.startsWith('engine')),[])
const said:string[]=[],e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')),t=>said.push(t))
{const old=e.alloc(70000,'anim');old.u8.fill(255);old.free();const next=e.alloc(70000,'anim');assert.equal(next.at,old.at);assert.ok(next.u8.every(v=>v===0));next.free()}
const a=e.alloc(4096,'anim');a.f32.fill(1.5)
const old=a.f32,before=e.bytes
const big=e.alloc(before,'tools')
assert.ok(e.bytes>before);assert.equal(old.length,0,'the old array is dead')
assert.equal(a.f32.length,1024);assert.ok(a.f32.every(v=>v===1.5),'and the new one has the same numbers')
assert.equal(a.f32,a.f32,'made once as long as nothing grows')
assert.equal(a.at%16,0)
assert.ok(e.report().memory.find(m=>m[0]==='anim')![1]>=4096)
e.seal();e.reserve(1000);assert.equal(e.grown,0);e.reserve(e.bytes*2);assert.equal(e.grown,1);assert.match(said.at(-1)!,/grew during a ride/)
big.free();a.free();a.free();assert.throws(()=>a.f32,/given back/)
assert.throws(()=>e.run(x=>x.eq_free(big.at,big.bytes,10)),/Engine: .*given back twice/)
assert.equal(JSON.parse(e.trace()).traceEvents.length,0)
console.log('engine.wasm: memory, reasons and report as script needs them')
