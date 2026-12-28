import test from 'node:test'
import assert from 'node:assert/strict'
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
