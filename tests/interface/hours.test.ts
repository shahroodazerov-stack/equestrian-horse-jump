// The time of day of a free ride: it is kept in the ride, a jump-off has it again, and a ride from
// before there was a choice is what it was.
import assert from 'node:assert/strict'
import {coursesAt,firstHour,hourOf,hours,stops,visit} from '../../content/circuit'
import {jumpOffOf} from '../../web/interface/first-class'
const doha=stops.findIndex(s=>s.city==='Doha')
let n=0
stops.forEach((s,site)=>{
 const list=hours(site),grand=coursesAt(site)[0]
 assert.ok(list.length&&new Set(list).size===list.length&&list.includes(firstHour(site)),s.city)
 assert.deepEqual(list,['morning','day','evening','night'].filter(h=>list.includes(h as never)),s.city+' has them in their order')
 for(const h of list){
  const c=visit(grand,site,0,s.sand,h);n++
  assert.equal(hourOf(c.circuit!),h,`${s.city}, ${h}`)
  assert.equal(c.night,h==='night'||s.scene==='hall',`${s.city}, ${h}: lamps`)
  assert.equal(hourOf(jumpOffOf(c).circuit!),h,`${s.city}, ${h}: jump-off`)
  assert.equal(hourOf(JSON.parse(JSON.stringify(c)).circuit),h)
 }
})
// As rides were kept before.
const old=(site:number,night?:boolean,evening?:boolean)=>visit(coursesAt(site)[0],site,0,true,night,evening).circuit
assert.deepEqual(old(0),{site:0,mount:0,sand:true})
assert.deepEqual(old(0,true),{site:0,mount:0,sand:true,floodlights:true})
assert.deepEqual(old(0,false,true),{site:0,mount:0,sand:true,hour:'evening'})
assert.deepEqual(old(doha),{site:doha,mount:0,sand:true});assert.equal(hourOf(old(doha)!),'night')
for(const wrong of ['noon',1,null])assert.throws(()=>visit(coursesAt(0)[0],0,0,true,wrong as never))
assert.throws(()=>visit(coursesAt(0)[0],0,0,true,true,true))
console.log(`${n} times of day at ${stops.length} places`)
