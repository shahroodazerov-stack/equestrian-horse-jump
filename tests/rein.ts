import assert from 'node:assert/strict'
import {leatherLength,reinWave,spans} from '../web/rein'

let travel=0,step=0,stretch=0
for(const speed of [5,7,9])for(const sag of [.025,.07,.11,.15,.219]){
 const base=leatherLength(-.85,.23,-.1,-.15,sag)
 for(let k=-9;k<=66;k++){
  let length=0,last=0
  for(let i=0;i<=spans;i++){
   const t=i/spans,sec=k/120
   const dy=reinWave(t,sec,sag,speed)
   if(!i||i===spans||sag===.025||sec<=-.05||sec>=.52)assert.equal(dy,0)
   travel=Math.max(travel,Math.abs(dy))
   step=Math.max(step,Math.abs(dy-reinWave(t,sec-1/120,sag,speed)))
   if(i){
    const arc=Math.sin(t*Math.PI)-Math.sin((t-1/spans)*Math.PI)
    length+=Math.hypot(.85/spans,.23/spans-sag*arc-dy+last,-.1/spans-.15*arc)
   }
   last=dy
  }
  stretch=Math.max(stretch,Math.abs(length-base))
 }
}
console.log({travel,step,stretch})
assert.ok(travel>.008&&travel<.019&&step<.005&&stretch<.005)
for(const sec of [-.051,-.049,-.03,0,.08,.18,.27,.45,.519,.521]){
 for(const t of [.05,.3,.65,.95]){
  const wave=reinWave(t,sec,.13,8)
  assert.ok(Math.abs(wave-reinWave(t,sec+.0001,.13,8))<.000055)
  assert.ok(Math.abs(wave-reinWave(t,sec-.0001,.13,8))<.000055)
 }
}
