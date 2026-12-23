// What is done for a horse changes the horse, each horse in its own way, and
// nothing can be won by doing it twice.
import assert from 'node:assert/strict'
import {lifeFor} from '../../web/yard/origin'
import {itchOf,mannerOf,tickleOf} from '../../web/yard/manner'
import {judge} from '../../web/yard/care'
import {pass,ridden} from '../../web/yard/week'
import {keep,lifeOf,settled} from '../../web/yard/record'
import {checkedRecord,recordOf} from '../../content/horse'
import {feeling,heat,sound,type Life} from '../../web/yard/life'
import {after,live,standingOf} from '../../content/yard/words'
import type {Deed,Led} from '../../web/yard/hands'

const at=53,horse=(i:number)=>({id:i+1,name:'Horse '+i,look:i%6,sex:i%3,age:6+i%9,grade:120,scope:150,coat:'darkbay',face:'none',legs:['none','none','none','none']})
const lives=Array.from({length:60},(_,i)=>lifeFor(horse(i),7,at))
const full:Deed[]=[{did:'groom',clean:{neck:.8,withers:.8,shoulder:.8,back:.8,croup:.8,legs:.5,face:.5},lay:.85,gentle:.8,itched:true,feet:[true,true,true,true],felt:true,seconds:40},{did:'feed',ration:[3,2,1],treat:'carrot',waited:true,seconds:20},{did:'lead',slack:.8,let:1,frights:[],field:1,seconds:35}]

// Every sentence that can be asked for has words.
const said=new Set<string>()
for(const l of lives)for(const d of [...full,{...full[2],let:0,slack:.1,frights:['bag','water','umbrella']} as Led,{...full[1],ration:[0,5,0]} as Deed]){
 const o=judge(l,d,at);for(const [k,...more] of o.said){said.add(k);assert.ok(after[k],k);assert.doesNotMatch(after[k]('Thalia',...more),/undefined|NaN|\{/)}
 assert.ok(sound(o.life),'a deed leaves a sound life');assert.ok(sound(l))
}
for(const k of ['itch','gently','feet','oats','right','treat','polite','dragged','tight','field'])assert.ok(said.has(k),'never said: '+k)
for(const group of Object.values(live))for(const line of Object.values(group))assert.ok(line('Thalia').length>5)
assert.notEqual(standingOf(10,'Thalia'),standingOf(90,'Thalia'))

// Care wins trust, once a week, and dragging costs it.
for(const l of lives.slice(0,20)){
 let q=l;for(const d of full)q=judge(q,d,at).life
 assert.ok(q.trust>l.trust,'care wins trust')
 const again=judge(q,full[0],at);assert.equal(again.trust,0,'the second time is for pleasure')
 const m=judge(l,{...full[2],let:0,frights:['bag']} as Led,at);assert.ok(m.trust<0);assert.ok(feeling(m.life,'bag',at)<feeling(l,'bag',at))
}
// Fear of water heals by quiet jumps and grows by stops.
{const l=structuredClone(lives[0]);l.fears=['water','bag','lorry'];let q=l
 for(let i=0;i<12;i++)q=ridden(q,{done:true,faults:0,falls:0,stops:[],over:['water'],rubs:0,kind:0},at+i)
 assert.ok(feeling(q,'water',at+12)>feeling(l,'water',at)+30)
 assert.ok(feeling(ridden(l,{done:true,faults:4,falls:0,stops:['water'],over:[],rubs:0,kind:0},at),'water',at)<-60)}
// Too many oats for the work make a hot horse, and the ride can feel it.
{const o=judge(lives[1],{...full[1],ration:[3,5,1]} as Deed,at),r=recordOf(horse(1),7);assert.ok(heat(o.life)>7);assert.ok(settled(r,o.life,at).traits.temper>settled(r,lives[1],at).traits.temper+6)}

// Two years, cared for and left to the groom: nobody comes to harm.
for(const l of lives.slice(0,12))for(const hands of [true,false]){
 let q:Life=l
 for(let w=0;w<94;w++){const now=at+w;if(hands)for(const d of full)q=judge(q,d,now).life;q=pass(q,{away:w%3===0,rounds:w%3?0:3,tall:1,plan:1+w%2},now);assert.ok(sound(q),'week '+w)}
 assert.ok(hands?q.trust>78:q.trust>40&&q.trust<62);assert.ok(q.body.weight>35&&q.body.weight<65,'weight '+q.body.weight);assert.ok(q.body.legs>60)
}
// Four horses are told apart by what they do.
{const seen=new Set(lives.slice(0,24).map(l=>{const m=mannerOf(l,at);return [m.itch,m.tickle,m.door,m.lively>.5,m.pull>.5].join()}));assert.ok(seen.size>17,'only '+seen.size+' ways to behave')
 for(const l of lives){assert.notEqual(itchOf(l),tickleOf(l));const m=mannerOf(l,at);for(const n of [m.lively,m.greed,m.pull,m.ease])assert.ok(n>=0&&n<=1)}}
// Through the save and back.
{const h=horse(3),y={seed:7},kept=keep(y,{...h},lifeOf(y,h,at),at),back=checkedRecord(JSON.parse(JSON.stringify(kept.record)));assert.deepEqual(back,kept.record);assert.deepEqual(lifeOf(y,{...h,record:back},at+3),kept.record!.life)
 const broken=structuredClone(kept.record!);(broken.life as {trust:unknown}).trust='x';assert.ok(sound(lifeOf(y,{...h,record:broken},at)))}
console.log('Care, fears, feed and two years in the yard')
