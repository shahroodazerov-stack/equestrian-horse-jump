// The engine's own fences behind the door of the old ones: real rides go over both, and both must tell the same story.
// They share no line and are not the same to the bit, so what is asked is how often and by how much they differ.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {Engine,setEngine} from '../../web/engine/engine'
import {Fences} from '../../web/engine/fences'
import {builtOf,floorsOf,gatesOf,gateWords,Over} from '../../web/physics/over'
import {Core} from '../../web/ride/core'
import {coreFile} from '../../web/riding-core'
import {Rider,skills} from '../../tools/riding/players'
const load=(f:string)=>new WebAssembly.Module(readFileSync('public/'+f)),ride=load(coreFile(34)),poles=load('world.wasm')
setEngine(new Engine(load('engine.wasm')))
let jumped=0,same=0,onlyOld=0,onlyNew=0,blows=0,off=0,sum=0,old=0,own=0,ticks=0,most=0
const which:string[]=[]
for(const k of process.env.COURSES?.split(',').map(Number)??[2,5,9,13]){
 const c=raised(coursesAt(k)[k%3],140),built=builtOf(c),floor=floorsOf(c),sim=new Core(ride,c,{traits:{...neutral},ground:{grip:1,deep:0},start:3,seed:k+1,built,floor}),s=sim.state
 const who=new Rider(c,skills[k%2?'near':'beginner'],k+1),a=new Over(poles,c,built,floor),b=Fences.make(gatesOf(c,built,floor,gateWords))!
 const down=[new Set<number>(),new Set<number>()],push=[new Map<number,number>(),new Map<number,number>()],seen=new Set<number>();let kept:Uint32Array|undefined,states:Float32Array[]=[],told:string[]=[]
 while(!s[29]&&s[0]<120*c.limit*2.4){
  sim.step(who.ride(s),()=>{});ticks++
  if(!kept&&s[0]>1200&&b.keep().length>100)kept=b.keep()
  const t0=performance.now(),p=a.step(s),t1=performance.now(),q=b.step(s),t2=performance.now();assert.equal(b.lost,0);old+=t1-t0;own+=t2-t1;most=Math.max(most,t2-t1)
  if(kept&&states.length<900){states.push(s.slice(0,64));told.push(JSON.stringify(q))}
  ;[p,q].forEach((w,i)=>{if(w.gate<0)return;if(w.down)down[i].add(w.gate);push[i].set(w.gate,(push[i].get(w.gate)??0)+Math.hypot(...w.blow))})
  if(s[19]>=0)c.g.forEach((g,i)=>{if(g.k===1&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])<1.5)seen.add(i)})
 }
 // Back in time and on again: the same words.
 if(kept){b.back(kept);states.forEach((v,i)=>{if(i)assert.equal(JSON.stringify(b.step(v)),told[i],`tick ${i} after going back`);else b.back(kept!)})}
 b.free()
 for(const i of seen){
  jumped++;const x=down[0].has(i),y=down[1].has(i);if(x===y)same++;else{if(x)onlyOld++;else onlyNew++;which.push(`${k}/${i} ${c.g[i].l?'oxer':'upright'} ${x?'old':'new'} ${(push[0].get(i)??0).toFixed(1)} ${(push[1].get(i)??0).toFixed(1)}`)}
  const u=push[0].get(i)??0,v=push[1].get(i)??0;if(u||v){blows++;off+=Math.abs(u-v);sum+=u}
 }
}
console.log({jumped,same,onlyOld,onlyNew,blows,'blow off %':Math.round(100*off/sum),'ms a tick, old':+(old/ticks).toFixed(4),own:+(own/ticks).toFixed(4),most:+most.toFixed(2)});console.log(which.join('\n'))
assert.ok(jumped>30&&same>=.85*jumped)
