// The announcer at the prize-giving: whoever is called is called once, from the back,
// never over himself, and all of it is over when the lap begins.
import {strict as assert} from 'node:assert'
import {calls,shots,walk} from '../../web/show/honour/calls'
import {full,lapping,lasts} from '../../web/show/honour/cuts'
import {forms} from '../../web/show/ring/announcer'
import type {Honour} from '../../web/show/honour/when'
const name=['Robin Sample','Clara Heller','Noah Delcourt'],team=['CAN','GER','BEL']
const honour=(places:number[],mine:number,side?:string):Honour=>({class:'Grand Prix',city:'Aachen',nation:'GER',side,mine,three:places.map((place,i)=>({place,name:name[i],team:team[i],horse:'Paperboat',you:i===mine})),lines:['One.','Two.']} as unknown as Honour)
let told=0
for(const places of [[1,2,3],[1,1,3],[1,2,2],[1,1,1],[1,2],[1]])for(const mine of places.keys())for(const long of [undefined,2.2,3.4]){
 const h=honour(places,mine),said=calls(h,()=>long),where=`${places}, you ${mine}, ${long}`
 assert.deepEqual(said.map(q=>q.who),[...places.keys()].reverse(),where)
 assert.ok(said.every((q,i)=>!i||q.at>=said[i-1].until),`${where}: over himself`);assert.ok(said.at(-1)!.until<=walk+.5,`${where}: ${said.at(-1)!.until}`)
 for(const q of said){const all=forms(q.call,q.told);assert.ok(all.length,`${where}: nothing to say for ${q.call}`);told++}
 const cuts=shots(h,said),before=cuts.filter(c=>!lapping(c.shot))
 assert.ok(Math.abs(lasts(before)-walk)<1e-6||cuts===full,`${where}: ${lasts(before)}`);assert.ok(before.every(c=>c.long>=2.4),`${where}: ${before.map(c=>c.long)}`)
 assert.ok(before.at(-1)!.shot==='salute'&&before.at(-1)!.long>=4.6,where)
}
for(const place of [1,2,3]){const said=calls(honour([place,place,place],1,'Canada'),()=>undefined);assert.equal(said.length,1);assert.ok(forms(said[0].call,said[0].told).length)}
console.log(`ok  ${told} calls, none over another, the lap begins on time`)
