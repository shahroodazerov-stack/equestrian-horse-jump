import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
import {Kept} from '../../web/sound/pack'
const back=(p:Float32Array)=>{const k=new Kept(p,32000,-20),o=new Float32Array(p.length);k.read(o);return o}
test('What sixteen bits say comes back bit for bit, loud and quiet',()=>{
 for(const top of [32767,20000,900,3]){
  const p=Float32Array.from({length:5000},(_,i)=>(Math.round(top*Math.sin(i*.37))+0)/32768);p[7]=top/32768
  assert.deepEqual(back(p),p)
 }
 const low=new Float32Array([-1,0,.5]);assert.deepEqual(back(low),low)
})
test('Finer numbers lose less than a 32,000th of the loudest, and nothing is cut off',()=>{
 for(const top of [1.31,1,.02,.0004]){
  const p=Float32Array.from({length:5000},(_,i)=>top*Math.sin(i*.011)),q=back(p)
  let worst=0;for(let i=0;i<p.length;i++)worst=Math.max(worst,Math.abs(p[i]-q[i]))
  assert.ok(worst<=top/32000,top+': '+worst)
 }
 assert.deepEqual(back(new Float32Array(9)),new Float32Array(9))
})
test('The engine says the same as the script, to the last bit',()=>{
 const pieces=[70001,5,0,32768].map((n,j)=>Float32Array.from({length:n},(_,i)=>(.03+.4*j)*Math.sin(i*.013+j)*Math.cos(i*.00071)))
 pieces.push(new Float32Array([2.5/32768,-2.5/32768,.49999997/32768,.9,-1]))
 const script=pieces.map(back);setEngine(new Engine(new WebAssembly.Module(readFileSync(new URL('../../public/engine.wasm',import.meta.url)))))
 const quick=pieces.map(back);assert.deepEqual(quick,script)
})
test('the answer of a hall is the same from the engine and from script, sample for sample',async()=>{
 const {hallHere}=await import('../../web/reflections'),{hallInto}=await import('../../web/engine/steps')
 const rate=22050,step=1/rate,decay=2.1,slow=(h:number)=>1-Math.exp(-2*Math.PI*h*step),n=Math.round(rate*decay*1.1)
 const how={step,low:slow(320),high:slow(2200),thin:slow(90),fall:[1.15,.86,.3].map(k=>Math.exp(-6.91*step/(decay*k))),start:[904,1147],fade:4410}
 const a=[new Float32Array(n),new Float32Array(n)],b=[new Float32Array(n),new Float32Array(n)]
 assert.ok(hallInto(a[0],a[1],how));hallHere(b[0],b[1],how);assert.deepEqual(a,b)
})
