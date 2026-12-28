// Where he looks from the saddle over a whole round in every arena: a few degrees into a turn
// and never all the way to a fence behind the horse, without a jerk, and the same in a replay.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {saddle,seat} from '../web/view/saddle'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {visit,stops} from '../content/circuit'
import {fieldCourses} from './field-courses'
import {paceSections,Pace} from '../content/pace'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),[ahead,up]=seat.rest
const watch=(comfort=false)=>{
 const eyes=saddle(),face=new Vector3()
 return ({s,...run}:Run,turn:number,head:number,down:number)=>eyes(face.set(ahead,up+s[17],0),{s,turn,gaze:head,near:0,down,arc:s[19],shake:.6,speed:1,comfort,cut:false})
}
const all=(eyes:ReturnType<typeof watch>,run:Run)=>eyes(run,run.leanAt(),run.lookAt().head,run.sinceTouchdown())
let max=0,step=0,sky=0,frames=0
for(const [site,stop] of stops.entries()){
 const c=visit(fieldCourses(site)[3],site,0,stop.sand),zones=paceSections(c),ride=new Run(wasm,c,0,0),eyes=watch(),calm=watch(true),seen=[all(eyes,ride)]
 while(!ride.finished&&ride.s[0]<132*c.limit){
  const cmd=empty();cmd[6]=0
  if(ride.s[0]<3)cmd[5]=1
  cmd[2]=Number(zones[ride.j]===Pace.Extend)
  ride.step(cmd)
  const now=all(eyes,ride),before=seen.at(-1)!,still=all(calm,ride);frames++
  step=Math.max(step,Math.abs(now.look-before.look));max=Math.max(max,Math.abs(now.look));sky=Math.max(sky,Math.abs(now.down-before.down));seen.push(now)
  assert(still.look===0&&still.roll===0&&still.side===0&&still.down===seat.down&&still.forward===seat.forward,'reduced motion: the horizon stands')
 }
 const trace=ride.finish();assert.equal(trace.result.status,1)
 const replay=new Run(wasm,c,0,0,0,0,trace),again=watch();assert.deepEqual(all(again,replay),seen[0])
 while(replay.s[0]<trace.ticks){replay.step(empty());assert.deepEqual(all(again,replay),seen[replay.s[0]],'a replay looks the same way')}
}
console.log({max,step,sky,frames})
assert(max>.2&&max<=seat.into+seat.round&&step<.01&&sky<.003)
