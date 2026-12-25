// After a stop. One stop is one stop until he has been ridden at the fence again,
// nobody walks through it, and with help the leg alone brings him around.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {groundsAt} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {empty,type RideEvent} from '../../web/sim'

const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm')),c=groundsAt(0)[1][0],g=c.g[1]
// A horse without courage, ridden at the first fence with the hand on. Then the
// rider only presses on, twice in three seconds.
function pressing(eye:0|1|2,seconds:number){
 const mount={...neutral,courage:5,trust:10},run=new Run(wasm,c,1,packAssists({eye,takeOff:false,balance:true,seat:true}),0,0,undefined,{version:25,mount}),s=run.s
 let stop:RideEvent|undefined,next:RideEvent|undefined,closest=99,farthest=0
 while(!run.finished&&(!stop||s[0]<stop.tick+seconds*120)&&!next){
  const m=empty();m[1]=stop?.5:-1;if(!stop&&s[0]<2||stop&&(s[0]-stop.tick)%180===40&&s[5]<3)m[5]=1
  run.step(m,e=>{if(stop&&[3,7,20].includes(e.type))next??=e;else if(e.type===7)stop=e})
  const far=(g.p[0]-s[1])*g.d[0]+(g.p[1]-s[2])*g.d[1],side=Math.abs((s[1]-g.p[0])*g.d[1]-(s[2]-g.p[1])*g.d[0])
  if(stop&&!next&&side<g.w/2)closest=Math.min(closest,far)
  if(stop)farthest=Math.max(farthest,far)
 }
 assert.ok(stop,'he stops the first time')
 return {run,wait:next?(next.tick-stop.tick)/120:Infinity,closest,farthest,stops:s[28]}
}
for(const eye of [1,2] as const){
 const a=pressing(eye,40)
 assert.ok(a.wait>8&&a.wait<25,'he comes again after '+a.wait+' s');assert.ok(a.farthest>14,'from '+a.farthest+' m')
 assert.ok(a.closest>.85,'and never through the fence: '+a.closest)
 // The way around is saved like the hands of the rider, so the ride can be shown again.
 while(!a.run.finished&&a.run.s[0]<6000)a.run.step(empty())
 const ride=a.run.finish(),end=a.run.s.slice(),shown=new Run(wasm,c,1,ride.help,0,0,ride)
 shown.seek(ride.ticks);assert.deepEqual(shown.s,end)
}
const alone=pressing(0,20)
assert.equal(alone.wait,Infinity);assert.equal(alone.stops,1,'pressing on at the fence is no second stop')
assert.ok(alone.closest>.85,'nobody walks through it: '+alone.closest)
console.log('ok after a stop')
