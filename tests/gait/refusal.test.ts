// He says no, at the canter and at a walk, steps back, and is sent forward again. The core changes gait and speed in the tick of
// the no and once more when he goes on. The picture may not: his croup came up by eight centimetres and his nose by twelve
// degrees in the tick in which he was let go forwards out of the rein-back, and at a walk withers and poll fell by five and seven.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {seen,type Line} from '../../tools/gait/body'
import {Happens as H} from '../../content/ride-events'

// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
const most={croup:1.2,withers:1.2,poll:1.8,neck:1.2,nose:1.5,trunk:.8,tips:1.2} as const,ways=new Set<string>()
for(const ring of [undefined,1]){
 const run=ridden({rider:'stop',ring,most:4000,version:34}),look=await seen(run,{style:0}),s=run.s
 for(const e of run.rec.events.filter(e=>e.type===H.Refusal)){
  const l:(Line&{back:boolean})[]=[]
  for(let t=Math.max(1,e.tick-130);t<Math.min(run.rec.ticks,e.tick+400);t++){const q=look(t);if(t===e.tick-1)ways.add(q.gait>2?'canter':'walk');if(t>=e.tick-4&&s[19]<0)l.push({...q,back:s[6]===0&&s[10]>.5})}
  if(l.some((q,i)=>q.gait===1&&l[i-1]?.gait===0&&l.slice(Math.max(0,i-40),i).some(w=>w.back)))ways.add('back and on')
  for(let i=2;i<l.length;i++)for(const k of Object.keys(most) as (keyof typeof most)[]){
   const by=Math.abs(l[i][k]-2*l[i-1][k]+l[i-2][k]);assert(by<most[k],`${k} makes a step of ${by.toFixed(2)} in tick ${l[i].tick}, ${l[i].tick-e.tick} after the no (ring ${ring})`)
  }
 }
}
assert.deepEqual([...ways].sort(),['back and on','canter','walk'],'these rides have too little in them')
console.log('a no at the canter, one at a walk, and on again out of the rein-back: no step')
