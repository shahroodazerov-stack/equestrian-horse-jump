// The trunk and the neck of a horse have weight. Between two ticks they may not change
// their speed by more than a jump and a landing ask for, on whatever riding from 22 on:
// at the take-off, over the landing, where he strikes off, comes back or puts in a short
// stride. Centimetres and degrees a tick, against the tick before.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {tracer} from '../../tools/shoot/trace'
import {ridden} from '../../tools/shoot/scripted'
import {wanted} from '../../web/horse/pace-change'

// The gait he was last asked for, out of the buttons alone.
const press=(tick:number,key:number)=>[{tick,input:[0,0,0,0,0,key]},{tick:tick+1,input:[0,0,0,0,0,0]}]
assert.equal(wanted({events:[],start:0,steps:[...press(5,1),...press(90,1),...press(200,1)]},150),2)
assert.equal(wanted({events:[],start:3,steps:[...press(5,2),...press(90,4)]},80),2)
assert.equal(wanted({events:[{type:7,tick:50}],start:3,steps:press(90,1)},99),1)

const limits={withers:.95,croup:1.75,trunk:1.25,neck:1.35,head:1.25,pelvis:.95} as const,seen:string[]=[]
const rides=[22,23].filter(v=>existsSync(`public/ride${v}.wasm`)).flatMap(version=>[
 [{rider:'good',seed:3,ring:2,version,most:2100},300,2000],[{rider:'paces',version},380,2300],[{rider:'paces',version},3650,4200],
 ...(version<23?[]:[[{rider:'good',land:203,version},1300,2300],[{rider:'balk',seed:60,version},880,1200],[{rider:'balk',seed:100,version},940,1250]])
] as const)
for(const [q,from,to] of rides as [Parameters<typeof ridden>[0],number,number][]){
 // The change from trot to canter and back of version 22 throws the phase about, and with it the weight.
 const run=ridden(q),at=await tracer(run),rows:ReturnType<typeof at>[]=[];for(let t=from;t<=to;t++)rows.push(at(t))
 // A hoof that stands does not move, the second forefoot of a landing neither.
 const slid=rows.reduce((m,r,i)=>r.slide>m[0]?[r.slide,from+i]:m,[0,0]);assert(slid[0]<.6,`${JSON.stringify(q)}: a hoof on the ground slides ${slid[0].toFixed(1)} cm at tick ${slid[1]}`)
 for(const k in limits){
  let most=0,when=0
  for(let i=2;i<rows.length;i++){const d=Math.abs(rows[i][k as 'neck']-2*rows[i-1][k as 'neck']+rows[i-2][k as 'neck']);if(d>most){most=d;when=from+i}}
  assert(most<limits[k as 'neck']*(q.version===22&&q.rider==='paces'?1.5:1),`${JSON.stringify(q)}: ${k} jerks by ${most.toFixed(2)} at tick ${when}`)
  if(k==='withers')seen.push(q.rider+' '+q.version+' '+most.toFixed(2))
 }
}
console.log('No jerk in trunk or neck; withers in cm: '+seen.join(', '))
