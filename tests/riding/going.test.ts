// The ground in the simulation is the ground of the picture, to the last digit,
// and a round over it can be ridden again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {trails} from '../../content/country'
import {xc} from '../../content/courses'
import {tracks,visit} from '../../content/circuit'
import {going} from '../../content/going'
import {Core,Dev} from '../../web/ride/core'
import {St} from '../../content/ride-events'
import {followLine,nearest,type Controls} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync(process.env.RIDE22??'public/ride22.wasm'))
const turf=visit(tracks[0],1,0,false),sand=visit(tracks[0],7,0,true)
let n=0,x=17;const r=()=>(x=x*48271%2147483647)/2147483647
for(const c of [...trails,xc,turf,sand]){
 const core=new Core(wasm,c,{traits:neutral,ground:{grip:1,deep:0,wet:.5,passes:20}}),R=c.route,W=c.g
 for(let i=0;i<900;i++){
  const [a,b]=i%3?R[Math.floor(r()*R.length)]:W[Math.floor(r()*W.length)].p,far=i%2?6:40,u=a+(r()-.5)*far,v=b+(r()-.5)*far,wet=i%7?r():i%2,passes=i%5?Math.floor(r()*130):0
  assert.deepEqual(core.groundAt(u,v,wet,passes),going(c,u,v,wet,passes),`${c.id} at ${u}, ${v}, wet ${wet}, after ${passes}`);n++
 }
}
const hand=(c:typeof xc)=>{let j=0;return (s:Float32Array):Controls=>{j=nearest(c.route,s[1],s[2],j);return [followLine(s,c.route,j),.3,0,.5,0,0,0,0]}}
for(const c of [turf,trails[0]]){
 const setup={traits:neutral,seed:3,ground:{grip:1,deep:0,wet:.8,passes:40}},a=new Core(wasm,c,setup),b=new Core(wasm,c,setup),h=hand(c),k:Controls[]=[],s=a.state,grips=new Set<number>()
 let low=1,high=0,snap:Uint8Array|undefined
 for(let i=0;i<4000&&!s[29];i++){const m=h(s);k.push(m);a.step(m,()=>{});low=Math.min(low,s[St.Grip]);high=Math.max(high,s[St.Grip]);grips.add(s[Dev.Surface])}
 for(let i=0;i<k.length;i++){if(i===1501)snap=b.snapshot();b.step(k[i],()=>{})}
 assert.deepEqual([...b.state],[...s]);const q=new Core(wasm,c,setup);q.restore(snap!);for(let i=1501;i<k.length;i++)q.step(k[i],()=>{});assert.deepEqual([...q.state],[...s])
 assert.ok(high-low>.02&&!grips.has(-1),`${c.id}: the hold changes with the place, ${low} to ${high}`)
 // Without rain and without horses before him nothing is asked and nothing changes.
 const dry=new Core(wasm,c,{traits:neutral,seed:3}),plain=new Core(wasm,c,{traits:neutral,seed:3,ground:{grip:1,deep:0,wet:0,passes:0}})
 for(const m of k.slice(0,1500)){if(dry.state[29])break;dry.step(m,()=>{});plain.step(m,()=>{})}
 assert.deepEqual([...dry.state],[...plain.state]);assert.equal(dry.state[Dev.Surface],-1);assert.equal(dry.state[St.Grip],1)
}
console.log(`The ground is the same in the ride and in the picture, at ${n} places`)
