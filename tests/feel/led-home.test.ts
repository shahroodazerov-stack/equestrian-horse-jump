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
import {IdleHand,stuckAt} from '../../web/interface/idle-hand'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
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
  if(idle.look(run.s[0],!!asks?.turn,eye.steered,run.follow,.125,!run.round&&stuckAt(run.s,c.g[run.s[25]<0?0:run.s[24]])))run.follow=true
 }
 return {led:idle.led,next:run.s[24],faults:run.s[27]}
}
for(const c of trails){
 // Only at a canter, so the time can run out after the last fence.
 const r=ride(c);assert.ok(r.led&&r.next>=c.g.length-1,`${c.name}: not home, next fence ${r.next}, ${r.faults} faults`)
}
const rings=[...stops.keys()].flatMap(site=>coursesAt(site).filter(c=>c.mode===0||c.mode===3).slice(0,2))
// Not everybody comes home, because a crooked jump costs a stop and two are the end, and a long way
// back costs time. But most do, and nobody rides round before the first fence until he is rung out.
let back=0
for(const c of rings){
 const r=ride(c);assert.ok(r.led&&r.next>=2,`${c.name}: not home, next fence ${r.next}, ${r.faults} faults`)
 if(r.next>=c.g.length-1)back++
}
assert.ok(back>=.75*rings.length,`Only ${back} of ${rings.length} come home`)
// Lending the line works with every help switched off too. The reins alone turned him in a circle of
// thirty metres, and nobody came home.
let home=0
const first=[...stops.keys()].flatMap(site=>coursesAt(site).filter(c=>c.mode===0).slice(0,1)).slice(0,8)
for(const c of first){
 const v=newest(c.mode),run=new Run(core(v),c,0,packAssists(presets.expert,v),0,0,undefined,{version:v,mount:neutral});run.follow=true
 while(!run.finished&&run.s[0]<200*120){
  const m:number[]=empty(),s=run.s,part=s[7]%1;m[6]=run.rec.help
  if(!s[0])m[5]=1
  legs(m,s)
  if(s[6]>2&&part>.38&&part<.55){while(m.length<10)m.push(0);m[8]=m[9]=1}
  run.step(m)
 }
 if(run.s[29]===1)home++
}
assert.ok(home>=first.length-1,`With every help off the lent line brings ${home} of ${first.length} home`)
console.log(`Led without a hand on the reins: ${trails.length} courses across the country, ${back} of ${rings.length} in the ring`)
