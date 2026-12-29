// Against the clock: one number for time and rails, nineteen names that stay, and the best
// round in the save.
import assert from 'node:assert/strict'
import {board,bestOf,clockCourse,fencesOf,keep,lastPlace,nextPlace,nextTo,owed,placeIn,places,standsAt,total} from '../../web/interface/clock'
import {roundOf} from '../../web/interface/clock-rider'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Rider,skills} from '../../tools/riding/players'
import {checked,fresh,type Ride} from '../../web/vault'
import {coreFile} from '../../web/riding-core'
import {shownIn} from '../../content/small'
import {readFileSync} from 'node:fs'
const c=clockCourse(0);assert.equal(clockCourse(0),c,'The same course for every round, so that it is known again');assert.equal(fencesOf(c),6)
assert.equal(clockCourse(1).id,c.id,'One board for all horses')
for(const p of places)assert.equal(shownIn(clockCourse(0,p.site)).circuit!.site,p.site,clockCourse(0,p.site).id+' stands in the ring of its place')
const rows=board(c);assert.equal(rows.length,19);assert.equal(new Set(rows.map(q=>q.name)).size,19)
assert.ok(rows.every((q,i)=>!i||q.time>rows[i-1].time),'In order, and nobody level')
assert.ok(rows.slice(1,9).every((q,i)=>q.time-rows[i].time<1.5),'Close together at the top');assert.equal(nextTo(rows)!.time,rows[18].time);assert.equal(nextTo(rows,rows[4].time)!.time,rows[3].time)
// The place belongs to the best round. A slower one after it takes nothing away.
assert.deepEqual(standsAt(rows,99,1),{top:1,place:1});assert.deepEqual(standsAt(rows,1,99),{top:1,place:1});assert.deepEqual(standsAt(rows,99),{top:99,place:20})
assert.equal(nextTo(rows,1),undefined);assert.equal(placeIn(rows,1),1);assert.equal(placeIn(rows,99),20)
// Rounds of the scripted riders: whoever only gives the legs is on the board, and there is room above a good one.
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
function ride(who:keyof typeof skills,seed:number,fast=0,on=c):Ride{
 const k=skills[who],run=new Run(wasm,on,0,packAssists(k.help),0,0,undefined,{version,mount:{...neutral,...traitsOf(0)}}),man=new Rider(on,k,String(seed),fast);if(k.line)run.follow=true
 while(!run.finished&&run.s[0]<120*150)run.step(man.ride(run.s))
 return run.finish(run.finished?0:6)
}
// The quick one has three rounds, as a rider has who wants the board: one turn that is a little wide costs a second.
const quickest=[1,2,3].map(seed=>ride('near',seed,1.4)).sort((a,b)=>total(a)-total(b));
const rides=[ride('beginner',1),ride('beginner',2),ride('good',1),quickest[0]],[slow,,good,quick]=rides
for(const r of rides){assert.equal(r.result.status,1);assert.equal(owed(r.events),4*r.events.filter(e=>e.type===6).length+4*r.events.filter(e=>e.type===7).length);assert.ok(total(r)>r.result.time-.006,'Rounded to the hundredth, and a rail costs seconds')}
console.log('Against the clock:',rides.map(r=>`${total(r).toFixed(2)} (${owed(r.events)} s) ${placeIn(rows,total(r))}`).join(' | '),'| board',rows.map(q=>q.time.toFixed(1)).join(' '))
assert.ok(placeIn(rows,total(slow))>9&&placeIn(rows,total(slow))<20);assert.ok(placeIn(rows,total(good))>3);assert.ok(placeIn(rows,total(quick))<=4)
// The one who rides beside you comes home at the second that stands on the board, to the hundredth.
for(const p of places){
 const e=clockCourse(0,p.site),list=board(e),there=list.map(q=>roundOf(wasm,e,q.round))
 there.forEach((r,i)=>{assert.equal(r.result.status,1);assert.equal(total(r),list[i].time,`${e.id}, ${list[i].name}. On another course or another riding the board is ridden again with tools/interface/rivals.mts`)})
 assert.ok(there.slice(0,10).every(r=>!owed(r.events)),'Whoever is in the first half has all rails up')
}
// The best one stays, whatever comes after it, and the save takes it back.
const d=fresh();for(const r of [slow,quick,good])keep(d,r)
assert.equal(bestOf(d,c.id),quick);assert.equal(d.pacers!.length,1)
const back=checked(JSON.parse(JSON.stringify(d)));assert.equal(total(bestOf(back,c.id)!),total(quick))
keep(d,{...slow,result:{...slow.result,status:5}});assert.equal(bestOf(d,c.id),quick,'A round that did not get home is no best one')

// Every place has six fences, five in the narrow ring of New York and seven with a double in Dublin, and a board that asks the same of the same rider, and the next
// one is a press away. The save knows where he rode last.
assert.equal(new Set(places.map(p=>clockCourse(0,p.site).id)).size,places.length)
for(const [i,p] of places.slice(1).entries()){
 const e=clockCourse(0,p.site),names=board(e),[slow,quick]=([['beginner',0],['near',1]] as const).map(([who,fast])=>[1,2,3].map(day=>ride(who,day,fast,e)).sort((a,b)=>total(a)-total(b))[1]) // the middle one of three days
 console.log(e.id,[slow,quick].map(r=>`${total(r).toFixed(2)} (${owed(r.events)} s) ${placeIn(names,total(r))}`).join(' | '),'| board',names.map(q=>q.time.toFixed(1)).join(' '))
 assert.equal(fencesOf(e),p.site===3?7:p.site===21?5:6);assert.equal(names.length,19);assert.ok(names.every((q,i)=>!i||q.time>names[i-1].time))
 assert.ok(placeIn(names,total(slow))>7&&placeIn(names,total(slow))<20);assert.ok(placeIn(names,quick.result.time)<=7);assert.ok(placeIn(names,quick.result.time)>1,'There is room above him')
 assert.equal(lastPlace(d),places[i].site);keep(d,slow);assert.equal(lastPlace(d),p.site);assert.equal(d.pacers!.length,2+i)
}
assert.equal(lastPlace(fresh()),places[0].site);assert.equal(places.reduce((site)=>nextPlace(site),places[0].site as number),places[0].site)
