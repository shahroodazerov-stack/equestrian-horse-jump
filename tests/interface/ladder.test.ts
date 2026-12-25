// From the helps to none: each step takes away one thing, the last one leaves nothing, and
// it can be ridden. The rider of the bench has a keyboard and the prompts of the page.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {presets} from '../../content/ride-events'
import {presetAids,presetOf,type Aids} from '../../web/interface/aids'
import {helped,nextStep,passes,settled,way,without,holdsBack} from '../../web/interface/ladder'
import {round} from '../../tools/riding/round'
import {skills} from '../../tools/riding/players'
let a:Aids={...presetAids.guided},seen:(string|undefined)[]=[],n=0
const sum=(q:Aids)=>Object.values(q).reduce((s:number,v)=>s+Number(v),0)
for(let q=nextStep(a);q;q=nextStep(a)){const b=without(a,q);assert.ok(sum(b)<sum(a));assert.equal((Object.keys(b) as (keyof Aids)[]).filter(k=>b[k]!==a[k]).length,1,'One thing at a time');assert.ok(!helped(b,q));a=b;n++;seen.push(presetOf(a))}
assert.equal(n,way.length);assert.equal(presetOf(a),'expert','At the end nothing is on')
// From Club the turn comes first, then the distance, the seat and what is drawn.
let c:Aids={...presetAids.club};const order:string[]=[];for(let q=nextStep(c);q;q=nextStep(c)){order.push(q.k);c=without(c,q)}
assert.deepEqual(order,['turn','eye','seat','marks'])
assert.ok(passes({status:1,score:4}));assert.ok(!passes({status:1,score:5}));assert.ok(!passes({status:3,score:0}))
const ride=(help:number,score=0,status=1)=>({help,result:{status,score},c:{mode:0}})
assert.ok(settled([ride(37),ride(5),ride(37)],37));assert.ok(!settled([ride(37),ride(37,4)],37));assert.ok(!settled([ride(37),ride(5)],37))
// Most rounds of the ride at home end with one rail at most, with every help of the horse and the rider off as well.
for(const help of [{...presets.club,turn:false},presets.expert]){let got=0;for(let seed=1;seed<=6;seed++){const r=round(schooling,{...skills.keyboard,help},{seed});if(passes({status:r.status,score:r.faults}))got++}assert.ok(got>=4,`${got} of 6`)}
// Against the clock the turn is offered to who rides clear among the first twelve and stands still, and to nobody else.
const still={owed:0,place:9,by:.1};assert.ok(holdsBack(presetAids.club,still))
for(const [mine,r] of [[presetAids.novice,still],[presetAids.expert,still],[presetAids.club,{...still,owed:4}],[presetAids.club,{...still,place:13}],[presetAids.club,{...still,by:1.2}],[presetAids.club,{owed:0,place:9}]] as const)assert.ok(!holdsBack(mine,r))
console.log(`From guided to nothing in ${n} steps, and each can be ridden at home`)
