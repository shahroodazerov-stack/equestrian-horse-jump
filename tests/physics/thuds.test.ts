// What a pole does to the ground as it comes down, web/clods/thuds.ts: every pole that ends up on the ground has left a mark where
// it lay as it struck, a harder blow goes deeper, and a replay finds the same marks however it is read.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {Rider,skills} from '../../tools/riding/players'
import {thudsAt,type Fell} from '../../web/clods/thuds'
import {coreFile} from '../../web/riding-core'
import {engineFences} from '../../web/ride/core'
import {Run} from '../../web/run'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(engineFences)))
let marks=0,wet=0,down=0,cost=0,ticks=0
for(const [site,seed] of [[7,1],[13,1],[6,3],[15,2],[14,2],[22,1]]){
 const c=visit((coursesAt(site)[seed%2?0:2]??coursesAt(site)[0]),site,1,stops[site].sand),run=new Run(wasm,c,0,47,.3,0,undefined,{version:engineFences,ground:{grip:1,deep:0,seed:seed+site}}),s=run.s,man=new Rider(c,skills.beginner,seed),live:Fell[]=[]
 let q=seed*7919+1,wild=false,side=0;const dice=()=>(q=q*48271%2147483647)/2147483647
 while(!run.finished&&s[0]<120*110){
  const cmd=man.ride(s);if(s[0]%60===0){wild=dice()<.25;side=dice()*2-1}
  if(wild){cmd[0]=side*.5;cmd[1]=dice()<.5?1:-1}
  run.step(cmd);const t=performance.now();live.push(...thudsAt(run.rails,c,s[0],live));cost+=performance.now()-t;ticks++
 }
 for(const m of live){
  const i=m.limb>>4,k=m.limb&15,g=c.g[i],p=run.rails.at(i,k,m.tick)!,half=run.rails.poles(i)[k].half
  assert((m.wet?m.deep===0:m.deep>=.002&&m.deep<=.026)&&m.long>0&&m.long<=2*half+1e-6&&Math.abs(m.low)<=.8,`A mark out of all measure at fence ${i}`)
  assert(Math.abs(Math.hypot(m.dx,m.dv)-1)<1e-6)
  // Both of its ends lie under the pole, on the plan.
  const x=g.p[0]+p.x*g.d[1]+p.z*g.d[0],v=g.p[1]-p.x*g.d[0]+p.z*g.d[1]
  for(const e of [-1,1]){const a=m.x+e*m.dx*m.long/2-x,b=m.v+e*m.dv*m.long/2-v;assert(Math.abs(a*m.dv-b*m.dx)<.01&&Math.hypot(a,b)<half+.01,`A mark beside its pole at fence ${i}`)}
  assert(p.y<half+.1,'A mark of a pole high in the air')
 }
 // A pole that fell and rests on the ground has struck it. A plank may lie on top of another one.
 c.g.forEach((_g,i)=>run.rails.poles(i).forEach((_p,k)=>{
  if(!run.rails.fallen(i,k,s[0]))return
  down++;const p=run.rails.at(i,k,s[0])!;if(p.y<(_p.flat?_p.thick!/2+.012:.07)&&!p.moving)assert(live.some(m=>m.limb===i*16+k),`Pole ${k} of fence ${i} lies there and has left no mark`)
 }))
 // Read afterwards, in one go.
 const again:Fell[]=[];for(let t=1;t<=s[0];t++)again.push(...thudsAt(run.rails,c,t,again))
 assert.deepEqual(again,live,'A replay finds other marks');marks+=live.length;wet+=live.filter(m=>m.wet).length
}
assert(marks>30&&down>10&&wet,`Only ${down} poles came down and ${wet} into water`)
assert(cost/ticks<.02,`${(cost/ticks*1000).toFixed(1)} µs a tick`)
console.log(`${down} poles down, ${marks} marks in the ground, ${wet} of them in a tray of water, ${(cost/ticks*1000).toFixed(1)} µs a tick`)
// Two who ride side by side share one view of both their fences, and it keeps no blows. The place asks it all the same.
{
 const T=await import('three'),{parts}=await import('../../web/venue/parts');await import('../../web/clods/feature')
 const c=visit(coursesAt(5)[0],5,0,stops[5].sand),s=new Float32Array(300),both={at(){},wing(){},stand(){},history:0} as never;s[0]=40
 const work=parts({scene:new T.Scene(),course:c,low:true,rich:false,sun:new T.DirectionalLight()});let made=work.next();while(!made.done)made=work.next()
 assert(made.value.length);for(const p of made.value)p.update?.(s,0,both)
}
