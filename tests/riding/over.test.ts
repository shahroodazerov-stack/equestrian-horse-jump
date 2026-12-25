// With every help off the hand and the seat count at the fence itself: whoever pulls as he leaves the
// ground, holds on over it, leans back or stays sitting has the poles nearer to the legs. Whoever gives the rein and goes with
// him has not. The one strong rider rides the same round with one thing done otherwise at one fence.
//   npx tsx tests/riding/over.test.ts
import assert from 'node:assert/strict'
import {otherwise,ride} from '../../tools/riding/decide'
const wrong=['holds on over it','a pull in the last stride','leans back over it','stays sitting over it'],fences=[2,4],days=[1,2,3]
const lost:Record<string,number[]>={}
type Over={fore:number,hind:number}
for(const day of days){
 const as=ride(0,day)
 for(const fence of fences){
  const at=(r:typeof as)=>{const j=r.fences.find(f=>f.i===fence)?.first as Over|undefined;return j&&100*Math.min(j.fore,j.hind)},was=at(as)
  assert(was!==undefined,`Fence ${fence} was not jumped`)
  for(const name of wrong){const r=at(ride(0,day,otherwise[name],fence));if(r!==undefined)(lost[name]??=[]).push(was-r)}
 }
}
for(const name of wrong){
 const all=lost[name],mean=all.reduce((a,b)=>a+b,0)/all.length
 console.log(`${name}: ${mean.toFixed(1)} cm nearer to the poles`)
 assert(all.length>=4&&mean>3,`${name} costs only ${mean.toFixed(1)} cm`);assert(mean<25,`${name} costs ${mean.toFixed(1)} cm, that is a wall`)
}
console.log('OK')
