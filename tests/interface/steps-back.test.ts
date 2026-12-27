// Before a fence the display goes once and comes back once, after the landing. The strides to the
// fence are an estimate that goes back and forth, and the display must not go with it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {St,packAssists,presets} from '../../content/ride-events'
import {coursesAt} from '../../content/circuit'
import {strides} from '../../web/interface/steps-back'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty,followLine,nearest} from '../../web/sim'
import {sampleGround} from '../../tools/riding/sample'
const state=(t:number,left:number,air=-1,gait=3)=>{const s=new Float32Array(200);s[0]=t*120;s[6]=gait;s[19]=air;s[St.Left]=left;return s}
const see=(list:Float32Array[])=>{const f=strides();return list.map(s=>f(s)?'-':'o').join('')}
assert.equal(see([4,3.5,3.1,3.4,3.1,3.6,2,1].map((n,i)=>state(i/10,n))),'oo------','an estimate that jumps brings nothing back')
assert.equal(see([3.1,-1,-1,2.5,-1,1.8].map((n,i)=>state(i/10,n))),'------','a moment without an estimate brings nothing back')
assert.equal(see([3.1,-1,-1,-1].map((n,i)=>state(i*.6,n))),'--oo','whoever rides past has it back')
assert.equal(see([3.1,4,5,4].map((n,i)=>state(i/10,n))),'--oo','whoever turns away has it back')
assert.equal(see([state(0,1),state(.3,0,.1),state(.8,4.2),state(1.2,3.1)]),'--o-','after a landing it is there, also when the next fence is four strides away')
assert.equal(see([state(0,1),state(.3,0,.1),state(.8,-1)]),'--o','and when no fence is ahead')
assert.equal(see([state(0,1),state(.3,0,.1),state(.8,2)]),'---','within a combination it stays away')
assert.equal(see([state(0,3),state(.1,3,-1,1)]),'-o','a stop brings it back')
{const f=strides();f(state(0,2));assert.equal(f(state(.1,2),false),false);assert.equal(f(state(.2,4)),false);f(state(50,2));assert.equal(f(state(0,-1)),false,'a new round begins with it')}
// Whole rounds of somebody whose hands are not quiet. It is never back for less than half a second, but for a landing.
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),help=packAssists(presets.guided,version)
let gone=0,simple=0
for(const site of [5,0,1])for(const hands of [0,.12,.25]){
 const c=coursesAt(site)[0],run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:neutral,ground:sampleGround(c)}),s=run.s,f=strides()
 let j=0,was=false,plain=false,air=false,came=-999,by=false
 while(!run.finished&&s[0]<120*120){
  const cmd=empty();cmd[6]=help;if(s[0]<4||s[5]<3&&s[0]%24===0)cmd[5]=1
  j=nearest(c.route,s[1],s[2],j);cmd[0]=Math.max(-1,Math.min(1,followLine(s,c.route,j)+hands*Math.sin(s[0]/50)));run.step(cmd)
  const now=f(s),first=s[19]>=0||s[St.Left]>=0&&s[St.Left]<=3.2&&s[6]>=2
  if(was&&!now){came=s[0];by=air||s[6]<2}
  if(now&&!was){gone++;assert.ok(by||s[0]-came>=60,`${site}, hands ${hands}, ${(s[0]/120).toFixed(2)} s: back for ${s[0]-came} ticks`)}
  if(first&&!plain)simple++
  was=now;plain=first;air=s[19]>=0
 }
}
assert.ok(gone>20&&gone<simple,`${gone} times, ${simple} by the plain rule`)
console.log(`Nine rounds: the display goes ${gone} times, by the plain rule it would be ${simple}`)
