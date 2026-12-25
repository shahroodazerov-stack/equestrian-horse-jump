// A rider who gives the legs and never steers. The horse finds the line for him after some
// seconds, sometimes only behind a fence, and all the same he takes him round: back to the fence
// he missed, past the one that stands before it, and not round and round.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Astray} from '../../web/interface/astray'
import {IdleHand} from '../../web/interface/idle-hand'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const cores=new Map<number,WebAssembly.Module>(),core=(v:number)=>cores.get(v)??cores.set(v,new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(v),import.meta.url)))).get(v)!
const legs=(m:number[],s:Float32Array)=>{ // out of a walk or a trot back into the canter
 if(s[6]>2||m[5]&64)return // and not while he steps back from a fence
 if(s[0]%60===0)m[5]|=1
 while(m.length<10)m.push(0)
 if(s[0]%66<20)m[8]=m[9]=1
}
function ride(c:Course){
 const v=newest(c.mode),run=new Run(core(v),c,0,packAssists(presets.club,v),0,0,undefined,{version:v,mount:neutral}),rider=new Rider(c,{...skills.pace,help:presets.club},3)
 run.follow=false
 const eye=new Astray(true),idle=new IdleHand();idle.begin()
 while(!run.finished&&run.s[0]<800*120){
  const m=rider.ride(run.s);m[0]=0;legs(m,run.s);run.step(m)
  if(run.s[0]%15)continue
  const asks=eye.look(run.s,run.hand,run.path,run.j,c.g[run.s[25]<0?0:run.s[24]],c.mode===2)
  if(idle.look(run.s[0],!!asks?.turn,eye.steered,run.follow,.125))run.follow=true
 }
 return {led:idle.led,next:run.s[24],faults:run.s[27]}
}
for(const c of trails){
 // Only at a canter, so the time can run out after the last fence.
 const r=ride(c);assert.ok(r.led&&r.next>=c.g.length-1,`${c.name}: not home, next fence ${r.next}, ${r.faults} faults`)
}
const rings=[...stops.keys()].flatMap(site=>coursesAt(site).filter(c=>c.mode===0||c.mode===3).slice(0,2))
// Not everybody comes home, because a crooked jump costs a stop and two are the end. But all
// of these missed the second or third fence, and none may circle there until the time is up.
const names=['Olive Crown','Laurel sprint','Hudson Masters','Atlantic Grand Prix','Shamrock Plate','Riviera Masters','Date Palm sprint']
for(const c of rings.filter(c=>names.includes(c.name))){
 const r=ride(c);assert.ok(r.led&&r.next>=6,`${c.name}: not home, next fence ${r.next}, ${r.faults} faults`)
}
console.log(`Led without a hand on the reins: ${trails.length} courses across the country, ${names.length} in the ring`)
