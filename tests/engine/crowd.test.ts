// The bones of near figures from the engine (engine/anim/crowd.h) lie where script lays them, whatever somebody does.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rand} from '../../web/mesh'
import {ask,ASKS,compiled,HOLD,LAID,STEP,scripted,WHERE} from '../../web/people/crowd-body'
import {unpack} from '../../web/people/crowd-pack'
import {Engine,setEngine} from '../../web/engine/engine'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer),people=[...pack.people.values()]
const n=64,a=scripted(n),b=compiled(n)!,r=rand(5),between=(l:number,h:number)=>l+(h-l)*r(),some=(share:number,v:()=>number)=>r()<share?v():0
let far=0,off=0,script=0,strong=0
for(let round=0;round<60;round++){
 for(let i=0;i<n;i++){
  const {shape}=people[Math.floor(r()*people.length)],count=1+Math.floor(r()*4),from=Array.from({length:count},()=>104*Math.floor(r()*shape.turns.length/104)),turns=from.map(()=>shape.turns),q=new Float32Array(ASKS),s=(k:number,v:number)=>{q[k]=v}
  for(let j=0;j<count;j++)s(ask.weight+j,between(.05,1))
  s(ask.forth,between(-.1,.2));s(ask.up,between(0,.6));s(ask.over,some(.5,()=>between(-.03,.03)));s(ask.swing,some(.3,()=>between(-1.5,1.5)));s(ask.lean,between(-.3,.3));s(ask.sway,between(-.2,.2))
  s(ask.legs,some(.6,()=>r()));s(ask.bend,some(.5,()=>between(0,.5)));s(ask.heel,some(.3,()=>between(0,.5)));s(ask.rock,some(.3,()=>between(-.04,.04)));s(ask.idles,between(0,.26));s(ask.leg,.85)
  s(ask.shoulders,between(-.8,.8));s(ask.turned,between(-.8,.8));s(ask.breath,between(-1,1));s(ask.lift,between(-1,1))
  for(const k of [0,1]){s(ask.arm+k,some(.4,()=>between(-.3,.4)));s(ask.close+k,some(.3,()=>r()))}
  s(ask.aim,between(-1.3,1.3));s(ask.pull,r());s(ask.eager,r());s(ask.look,some(.4,()=>r()));s(ask.looks,between(-1.2,1.2));s(ask.tied,some(.3,()=>r()));s(ask.still,between(.15,1));s(ask.gap,between(3,120));s(ask.y,between(0,12));s(ask.size,between(.9,1.1));s(ask.free,r());s(ask.pitch,between(-.4,.3))
  s(ask.wrapped,+(r()<.2));s(ask.low,between(0,.24));s(ask.sunk,between(.8,1));s(ask.goes,some(.3,()=>r()));for(let k=0;k<10;k++)s(ask.walk+k,between(-.6,.9));s(ask.tip,some(.5,()=>between(-.2,.2)))
  if(r()<.4)for(const k of [0,1]){
   const h=ask.hold+k*HOLD,f=ask.step+k*STEP,out=k?1:-1
   ;[between(.15,.45),between(-.1,.45),out*between(-.05,.3),r(),between(-.4,.4),between(.3,1),between(-.4,.4),r(),between(-.5,0),-.6,out*.7,between(-1,1),between(-1,1),between(-1,1)].forEach((v,c)=>s(h+c,v));[between(-.1,.3),between(-.85,-.6),out*between(.06,.2),r(),out*r()*.4,between(-.1,.4),between(-.1,.4)].forEach((v,c)=>s(f+c,v))
  }
  for(const to of [a,b]){to.poses(i,shape.joints,turns,from,count);to.rows.set(q.subarray(ask.weight),i*ASKS+ask.weight)}
 }
 let t=performance.now();a.lay(n);if(round>9)script+=performance.now()-t;t=performance.now();b.lay(n);if(round>9)strong+=performance.now()-t
 for(let i=0;i<n*WHERE;i++)far=Math.max(far,Math.abs(a.where[i]-b.where[i]))
 for(let i=0;i<n*LAID;i++)off=Math.max(off,Math.abs(a.laid[i]-b.laid[i]))
}
console.log(`joints ${(1e3*far).toFixed(4)} mm apart, quaternions ${off.toExponential(1)}; ${n} figures in ${(strong/50).toFixed(3)} ms, in script ${(script/50).toFixed(3)}`)
assert.ok(far<2e-5&&off<2e-5)
