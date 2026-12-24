// Riding 28: every dressage test is ridden to its end, by a rider who asks for the figures and
// by one who has only eyes, reins, legs, weight and hip, and the judge tells good aids from bad.
import assert from 'node:assert/strict'
import {aids,asks,module28,rideTest,tests,type Hand} from '../../tools/riding/dressage'
import {Core} from '../../web/ride/core'
import {dressage} from '../../content/courses'
import {St} from '../../content/ride-events'
import {hash} from '../../web/sim'
const wasm=module28(),said:string[]=[]
const ridden=Object.fromEntries(tests.map(id=>[id,[asks(),aids()].map(h=>rideTest(wasm,id,h))]))
for(const id of tests){
 const [help,own]=ridden[id]
 for(const [who,r] of Object.entries({help,own})){
  assert.ok(r.done,`${id} ${who}: ridden to the end, came to ${r.lines.length}`)
  assert.ok(r.score>70&&r.score<96,`${id} ${who}: ${r.score.toFixed(1)} %`)
  // No figure is out of reach: one that is ridden well earns more than a bare pass.
  for(const kind of [1,2,3,4,5,7]){const of=r.lines.filter(l=>Math.abs(l.kind)===kind);if(of.length)assert.ok(Math.max(...of.map(l=>l.mark))>=6.5,`${id} ${who}: figure ${kind} at best ${Math.max(...of.map(l=>l.mark)).toFixed(1)}`)}
 }
 said.push(`${id} ${help.score.toFixed(0)}/${own.score.toFixed(0)}`)
}
// Who hangs on the reins, or never takes the leg away, gets round, and it shows in the marks.
const heavy=(f:(x:number[])=>void):Hand=>{const h=aids();return (s,j,m,x,c)=>{h(s,j,m,x,c);if(m.gait)f(x)}}
const own=ridden.gp[1].score
for(const [name,least,f] of [
 ['a hand that is always too firm',6,x=>{x[3]=Math.min(1,x[3]+.15)}],
 ['legs that never let go',20,x=>{x[8]=Math.max(x[8],.75);x[9]=Math.max(x[9],.75)}]
] as [string,number,(x:number[])=>void][]){const r=rideTest(wasm,'gp',heavy(f));assert.ok(r.done&&r.score<own-least,`${name}: ${r.score.toFixed(1)} against ${own.toFixed(1)}`);said.push(`${name} ${r.score.toFixed(0)}`)}
// The same aids are the same ride, and one that was put away goes on where it was.
{
 const a=rideTest(wasm,'event',aids()),b=ridden.event[1];assert.equal(hash(Array.from(a.state)),hash(Array.from(b.state)),'the same ride twice')
 const c=dressage('event','event'),one=new Core(wasm,c,{start:2}),two=new Core(wasm,c,{start:2}),x=[.3,0,.1,.4,0,0,0,0,.5,.75]
 for(let i=0;i<1500;i++)one.step(x as any,()=>{})
 two.restore(one.snapshot());for(let i=0;i<1500;i++){one.step(x as any,()=>{});two.step(x as any,()=>{})}
 assert.deepEqual(Array.from(two.state),Array.from(one.state),'put away and taken out again')
 assert.ok(one.state[St.Length]>=0)
}
console.log('OK '+said.join(', '))
