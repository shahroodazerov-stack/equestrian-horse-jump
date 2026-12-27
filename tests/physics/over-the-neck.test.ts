// When the horse stops dead the rider goes on, as far as his neck. Who sits up as soon as he feels
// it stays there. Who still leans over the fence that never came goes over it, and hears why. With
// the seat ridden for him nobody does.
//   npx tsx tests/physics/over-the-neck.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {causeOf,Happens,packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {judge,phrase} from '../../web/interface/verdict'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),fast=5
type Way='leans on'|'sits up'|'sat all the time'|'seat ridden'
// Someone takes his leg off and pulls in front of every third fence, on a horse that is easily
// put off. `sits up` answers a quarter of a second after the horse has stopped.
function stopsOf(way:Way){
 const help=packAssists(way==='seat ridden'?presets.club:presets.expert,version);let hard=0,over=0,other=0,told=''
 for(const site of [3,4,5])for(const seed of [1,3,5,7,9,11,13,15]){
  const c=visit(raised(coursesAt(site)[1],145),site,0,stops[site].sand),run=new Run(wasm,c,0,help,0,3,undefined,{version,mount:{...neutral,courage:8,trust:20}}),man=new Rider(c,{...skills.good,help:presets.expert},seed)
  let since=Infinity
  while(!run.finished&&run.s[0]<120*200){
   const s=run.s,m=man.ride(s),pace=s[4];m[6]=help
   if(s[24]%3===2&&s[21]<14&&s[21]>3){m[7]=m[8]=0;m[2]=1}
   if(s[19]<0&&way==='sat all the time')m[4]=0
   else if(s[19]<0&&(s[21]<9||since<120))m[4]=way==='sits up'&&since>=30?0:1
   since++
   run.step(m,e=>{
    if(e.type===Happens.Refusal&&!e.side){since=0;if(pace>fast)hard++}
    if(e.type===Happens.RiderFall){if(causeOf(e)==='leaning'){over++;assert.ok(since<60,`${since} ticks after the stop`)}else other++}
   })
  }
  const stop=run.rec.events.filter(e=>e.type===Happens.Refusal).at(-1)
  if(stop&&run.rec.events.some(e=>e.type===Happens.RiderFall&&causeOf(e)==='leaning'))told=phrase(judge(run.rec,c,stop).why)
 }
 return {hard,over,other,told}
}
const leans=stopsOf('leans on')
console.log('Leans on:',leans);assert.ok(leans.hard>=5);assert.ok(leans.over>=leans.hard*.35&&leans.over<=leans.hard,'Not every stop throws him, and a good part of them do')
assert.equal(leans.told,'Over the neck at a stop')
for(const way of ['sits up','sat all the time','seat ridden'] as const){const q=stopsOf(way);console.log(way+':',q);assert.ok(q.hard>=2,way);assert.equal(q.over,0,way)}
