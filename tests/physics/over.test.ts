// Poles that decide: the ride and the page work out the same fence to the last bit,
// a clear jump touches nothing, and the horse feels what he hits.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {setWorld} from '../../web/physics/module'
import {Over} from '../../web/physics/over'
import {planOf} from '../../web/physics/plan'
import {World} from '../../web/physics/world'
import {Rails} from '../../web/rail-motion'
import {Core} from '../../web/ride/core'
import {Rider,skills} from '../../tools/riding/players'
import {wasm} from '../../tools/riding/round'
const module=new WebAssembly.Module(readFileSync('public/world.wasm'));setWorld(module)
// The fence is the one that the older rides build.
{
 const world=new World(module),old=new World(module)
 for(let site=0;site<20;site++)for(const c of coursesAt(site)){
  world.gates(c)
  c.g.forEach((g,i)=>{if(g.k!==1)return;const p=planOf(c,g);world.build(i);old.set(i,p);const a=world.pose(i,8),b=old.pose(i,8);a.forEach((v,k)=>assert.ok(Math.abs(v-b[k])<1e-6,`${site} ${i} ${k}: ${v} ${b[k]}`))})
 }
}
let fell=0,rubbed=0,clean=0,ms=0,ticks=0
for(let k=0;k<4;k++){
 // The ride of today with its own word for each rail taken out, and the poles' word put in.
 const c=raised(coursesAt(k+2)[k%3],140),sim=new Core(wasm(),c,{traits:{...neutral},ground:{grip:1,deep:0},start:3,seed:k+1}),s=sim.state,who=new Rider(c,skills[k%2?'good':'beginner'],k+1),over=new Over(module,c),rails=new Rails(c,true)
 const said=new Map<number,number>(),jumped=new Set<number>(),touched=new Set<number>()
 while(!s[29]&&s[0]<120*c.limit*2.4){
  sim.step(who.ride(s),()=>{});const t=performance.now(),q=over.step(s);ms+=performance.now()-t;ticks++
  if(q.gate>=0&&q.touched){
   touched.add(q.gate);assert.ok(q.hard>=0&&q.hard<14&&Math.hypot(...q.blow)<110,JSON.stringify(q))
  }
  if(q.down&&!said.has(q.gate))said.set(q.gate,s[0]*(q.down&2?1:-1))
  const own=s.slice();c.g.forEach((_,i)=>{own[64+i]=said.get(i)??0})
  rails.step(own)
  if(s[19]>=0)c.g.forEach((g,i)=>{if(g.k===1&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])<1.5)jumped.add(i)})
 }
 for(const i of jumped){
  const g=c.g[i],p=planOf(c,g),tops=p.rails.flatMap((r,e)=>e===0||r.plane&&!p.rails[e-1].plane?[e]:[])
  const low=tops.some(e=>{const a=rails.at(i,e,s[0]);return !!a&&(a.y<p.rails[e].y-.05)})
  if(said.has(i)){fell++;assert.ok(low,`the ride says down, the page's pole ${i} stands`)}
  else{assert.ok(!low,`the page's pole ${i} fell, and nobody counted it`);if(touched.has(i))rubbed++;else clean++}
 }
}
console.log({fell,rubbed,clean,'ms a tick':+(ms/ticks).toFixed(4)})
assert.ok(fell>3&&rubbed>3&&clean>3)
