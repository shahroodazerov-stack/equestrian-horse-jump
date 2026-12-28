import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Kept} from '../../web/sound/pack'
import {Engine,setEngine} from '../../web/engine/engine'
const core=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const back=(p:Float32Array)=>{const k=new Kept(p,32000,-20),o=new Float32Array(p.length);k.read(o);return o}
for(const [e,how] of [[undefined,'script'],[core,'engine']] as const){
test('What sixteen bits say comes back bit for bit, loud and quiet: '+how,()=>{
 setEngine(e)
 for(const top of [32767,20000,900,3]){
  const p=Float32Array.from({length:5000},(_,i)=>(Math.round(top*Math.sin(i*.37))+0)/32768);p[7]=top/32768
  assert.deepEqual(back(p),p)
 }
 const low=new Float32Array([-1,0,.5]);assert.deepEqual(back(low),low)
})
test('Finer numbers lose less than a 32,000th of the loudest, and nothing is cut off: '+how,()=>{
 setEngine(e)
 for(const top of [1.31,1,.02,.0004]){
  const p=Float32Array.from({length:5000},(_,i)=>top*Math.sin(i*.011)),q=back(p)
  let worst=0;for(let i=0;i<p.length;i++)worst=Math.max(worst,Math.abs(p[i]-q[i]))
  assert.ok(worst<=top/32000,top+': '+worst)
 }
 assert.deepEqual(back(new Float32Array(9)),new Float32Array(9))
})
}
test('With a loss the noise stays far below the sound, and a long take in several pieces is whole',()=>{
 setEngine(core)
 const p=Float32Array.from({length:150123},(_,i)=>(.3*Math.sin(i*.04)+.1*Math.sin(i*1.7+Math.sin(i*.3)))*(.3+.3*Math.sin(i*.0004)))
 const k=new Kept(p,32000,-20,54),q=new Float32Array(p.length);k.read(q)
 for(let b=0;b+512<=p.length;b+=512){let s=0,n=0;for(let i=b;i<b+512;i++){s+=p[i]**2;n+=(p[i]-q[i])**2}assert.ok(n<=s*10**-5.2+512*4e-10,b+': '+10*Math.log10(n/s))}
 assert.notEqual(q[p.length-1],0)
 setEngine(undefined)
})
