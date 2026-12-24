// The photographer: which moments of a ride he has, where he stands, and what is kept.
// Run: npx tsx tests/career/photos.test.ts
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {Happens as H,packAssists} from '../../content/ride-events'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {coreAt} from '../../tools/career/saddle'
import {Rider,skills} from '../../tools/riding/players'
import {ridden} from '../../tools/shoot/scripted'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {plant} from '../show/planted'
import {shots,type Kind,type Shot} from '../../web/career/photos/moments'
import {caption} from '../../web/career/photos/words'
import {frame,placeFor} from '../../web/career/photos/places'
import type {Ride} from '../../web/vault'

const version=25,core=coreAt(version)
const ride=(c:Course,who:'near'|'good'|'beginner',seed:string,horse=0):Ride=>{
 const r=new Run(core,c,horse%3,packAssists(skills[who].help),0,0,undefined,{version,mount:{...neutral,...traitsOf(horse)}}),man=new Rider(c,skills[who],seed)
 while(!r.finished&&r.s[0]<120*c.limit*1.8)r.step(man.ride(r.s))
 return r.finish(r.finished?0:6)
}
const kinds=new Map<Kind,number>(),texts=new Set<string>();let rides=0,taken=0,free=0,tight=0
for(const site of stops.keys()){
 const at=coursesAt(site),c=visit(at[site%at.length],site,site%6,stops[site].sand,false,false);if(c.mode===1||c.mode===2)continue
 plant?.(c)
 for(const [who,seed] of [['near','1'],['good','2'],['beginner','3']] as const){
  const r=ride(c,who,seed,site%6),list=shots(r);rides++
  assert.deepEqual(shots(structuredClone(r)),list,'The same ride gives the same pictures')
  assert.ok(list.length<=3&&(list.length||!r.events.some(e=>e.type===H.TakeOff)),`${site} ${who}`)
  assert.equal(new Set(list.map(s=>s.gate)).size,list.length);assert.equal(new Set(list.map(s=>s.kind)).size,list.length)
  for(const s of list){
   taken++;kinds.set(s.kind,(kinds.get(s.kind)??0)+1);const t=caption(s);texts.add(t);assert.ok(t.length<60&&!/undefined|NaN/.test(t),t)
   assert.ok(s.tick>0&&s.tick<r.ticks);assert.equal(c.g[s.gate].h,s.tall)
   const near=r.events.filter(e=>e.index===s.gate)
   if(s.kind==='rail')assert.ok(near.some(e=>e.type===H.Rail));else if(s.kind==='stop')assert.ok(near.some(e=>e.type===H.Refusal));else if(s.kind==='close')assert.ok(near.some(e=>e.type===H.Rattle)&&!near.some(e=>e.type===H.Rail))
   // He is over the fence in every picture that says so, and the photographer sees him.
   const run=new Run(core,r.c,r.horse,r.help,r.fatigue,r.start,r);while(run.s[0]<s.tick)run.step(empty())
   if(['effort','last','close','rail'].includes(s.kind))assert.ok(run.s[19]>=0,`${site} ${who} ${s.kind} is in the air`)
   const q=run.s,h={x:q[1],y:q[33],z:-q[2],up:q[17],yaw:q[3]},p=placeFor(c,h,s.kind,s.gate,taken)
   if(p.room>.12)free++;else if(p.room<-.35)tight++
   const f=frame(p.at,[[h.x,h.up,h.z],[h.x,h.up+2.6,h.z]],1.5,[0,1]);assert.ok(f.fov>3&&f.fov<=48)
  }
 }
}
assert.ok(free/taken>.9,`${free} of ${taken} with a free view`);assert.ok(tight/taken<.04)
// A rail and a stop go before a good jump, and a stop is told as one.
const stop=shots(ridden({rider:'stop',seed:'1'}).rec);assert.equal(stop[0]?.kind,'stop');assert.match(caption(stop[0]),/refusal$/)
const made=(s:Partial<Shot>):string=>caption({tick:1,kind:'effort',gate:1,num:'8',fence:'oxer',tall:1.45,wide:1.5,...s})
assert.equal(made({}),'Number 8, the oxer, 1.45\u00a0m');assert.equal(made({kind:'rail',num:'7B',fence:'vertical'}),'Number 7B, the upright, 1.45\u00a0m, rail down')
assert.equal(made({kind:'last',last:1}),'Number 8, the oxer, 1.45\u00a0m, the last');assert.equal(made({fence:'water',wide:3.8}),'Number 8, the water, 3.80\u00a0m')
assert.equal(made({kind:'turn',from:'4',seconds:2.9}),'The turn from 4 to 8, 2.9 s')
console.log(`Pictures: ${taken} of ${rides} rounds, ${free} with a free view, ${tight} without a place; ${[...kinds].map(([k,n])=>k+' '+n).join(', ')}.`)
console.log([...texts].slice(0,12).join('\n'))
