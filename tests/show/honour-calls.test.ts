// The announcer at the prize-giving: whoever is called is called once, from the back,
// never over himself, and all of it is over when the lap begins.
import {strict as assert} from 'node:assert'
import {calls,given,medal,roars,short,shots,slowly,walk} from '../../web/show/honour/calls'
import {full,lapping,lasts} from '../../web/show/honour/cuts'
import {forms} from '../../web/show/ring/announcer'
import type {Honour} from '../../web/show/honour/when'
const name=['Robin Sample','Clara Heller','Noah Delcourt','Ana Lane'],team=['CAN','GER','BEL','IRL']
const honour=(places:number[],mine:number,side?:string):Honour=>({class:'Grand Prix',city:'Aachen',nation:'GER',side,mine,in:places.map((place,i)=>({place,name:name[i],team:team[i],horse:'Paperboat',you:i===mine})),lines:['One.','Two.']} as unknown as Honour)
let told=0
for(const places of [[1,2,3],[1,1,3],[1,2,2],[1,1,1],[1,2],[1],[1,2,3,4],[1,2,2,5],[1,2,3,6]])for(const mine of places.length>3?[3]:places.keys())for(const long of [undefined,2.2,3.4]){
 const h=honour(places,mine),said=calls(h,()=>long),where=`${places}, you ${mine}, ${long}`
 assert.deepEqual(said.map(q=>q.who),short(h)?[mine,0]:[...places.keys()].reverse(),where)
 assert.ok(said.every((q,i)=>!i||q.at>=said[i-1].until),`${where}: over himself`);assert.ok(said.at(-1)!.until<=walk+.5,`${where}: ${said.at(-1)!.until}`)
 for(const q of said){const all=forms(q.call,q.told);assert.ok(all.length,`${where}: nothing to say for ${q.call}`);told++}
 const cuts=shots(h,said),before=cuts.filter(c=>!lapping(c.shot))
 assert.ok(Math.abs(lasts(before)-walk)<1e-6||cuts===full||short(h),`${where}: ${lasts(before)}`);assert.ok(before.every(c=>c.long>=2.4),`${where}: ${before.map(c=>c.long)}`)
 // Your name comes in the picture of yourself, everybody else's before the picture changes.
 if(short(h))assert.ok(before[0].shot==='you'&&said[0].who===mine&&said[0].until<before[0].long&&said[1].at>before[0].long,where)
 // Before a hymn or a lap of one's own there is time for the hand of the president and for the cheer.
 const slow=slowly(h,cuts,said);assert.ok(slow.find(q=>q.shot==='you')!.long>=given&&lasts(slow)>=said.at(-1)!.until+roars-1e-6&&lasts(slow)<17.2,`${where}: ${lasts(slow)} s before the hymn`)
 // Whoever has not won is out again after a quarter of a minute, and there is no lap.
 if(short(h))assert.ok(lasts(slow)<=14&&cuts.every(c=>!lapping(c.shot)),`${where}: ${lasts(slow)} s for somebody who has not won`)
 assert.ok(before.at(-1)!.shot==='salute'&&before.at(-1)!.long>=4.6,where)
}
for(const place of [1,2,3]){const said=calls(honour([place,place,place],1,'Canada'),()=>undefined);assert.equal(said.length,1);assert.ok(forms(said[0].call,said[0].told).length)}
// At the end of a championship the three medals are called, and nobody after them.
for(const team of [false,true])for(const place of [1,2,3]){const call=medal(place,team)!;assert.ok(call.endsWith('Team')===team&&forms(call,{country:'Canada'}).length,call);told++}
assert.equal(medal(4,false),undefined);assert.equal(medal(Infinity,true),undefined)
console.log(`ok  ${told} calls, none over another, the lap begins on time`)
