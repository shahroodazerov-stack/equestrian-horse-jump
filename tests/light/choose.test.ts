// The weather that a player picks: what each choice makes of a place, that fine
// weather is no weather at all, and that rain keeps a best time of its own.
import assert from 'node:assert/strict'
import {climates,placeOf} from '../../content/climate'
import {coursesAt,stops,tracks,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {challenge} from '../../content/pace'
import {Sky,chosen,skies,toRider,underSky,weatherFor,withWeather} from '../../web/light/choose'
import {checkedConditions,conditionsOf,everWet,footingOf,wetAt,type Conditions} from '../../web/light/conditions'
import {skyKind} from '../../web/light/skies'
import {bestKey,type Ride} from '../../web/vault'

const all=[...stops.flatMap((q,site)=>[true,false].map(sand=>visit(coursesAt(site)[0],site,0,sand))),...trails]
const seeds=Array.from({length:60},(_,i)=>Math.imul(i+1,0x9e3779b1)>>>0)
assert.equal(skies.length,4)
for(const c of all){
 const id=placeOf(c)!
 assert.equal(underSky(c),!climates[id].hall)
 for(const seed of seeds){
  assert.equal(weatherFor(c,Sky.Fine,seed),undefined)
  if(!underSky(c)){for(const sky of [Sky.After,Sky.Rain,Sky.Changing])assert.equal(weatherFor(c,sky,seed),undefined,'no rain under a roof');continue}
  const [after,rain,turns]=[Sky.After,Sky.Rain,Sky.Changing].map(sky=>weatherFor(c,sky,seed)!)
  for(const w of [after,rain,turns]){assert.deepEqual(checkedConditions(JSON.parse(JSON.stringify(w))),w,'a save keeps it as it is');assert.deepEqual(w.seed,seed);assert(everWet(w))}
  assert.deepEqual(weatherFor(c,Sky.Changing,seed),turns)
  assert(after.rain===0&&after.wet>=.5&&!after.change)
  assert(rain.rain>=.3&&!rain.change)
  // The shower comes or goes early, and Riding feels it half a minute in.
  const k=turns.change!
  assert(k.from>=3&&k.to<=40);assert((turns.rain>0)!==(k.rain>0))
  assert(wetAt(turns,30)>.2,id+' '+wetAt(turns,30))
  assert(footingOf(turns,30,!!c.circuit?.sand).slick>0)
 }
 if(underSky(c)&&!c.night){
  assert.equal(skyKind({...c,conditions:weatherFor(c,Sky.Rain,7)}),'rain')
  assert.equal(skyKind({...c,conditions:weatherFor(c,Sky.After,7)}),'sunbreak')
 }
}
// Rain in Doha is not rain in Dublin.
const mean=(site:number,sky:Sky,of:(w:Conditions)=>number)=>seeds.reduce((n,s)=>n+of(weatherFor(visit(tracks[0],site,0,true),sky,s)!),0)/seeds.length
const dublin=3,doha=7
assert(mean(dublin,Sky.Rain,w=>w.rain)>mean(doha,Sky.Rain,w=>w.rain)+.2)
assert(mean(dublin,Sky.After,w=>w.wet)>mean(doha,Sky.After,w=>w.wet)+.15)
const share=seeds.filter(s=>weatherFor(all[0],Sky.Changing,s)!.rain===0).length/seeds.length
assert(share>.3&&share<.7,'as often one as the other')

// Fine hands over the very same course, so old records and gold stay what they are.
chosen.seed=99;chosen.sky=Sky.Fine
const ring=visit(coursesAt(1)[3],1,2,false);assert(challenge(ring))
assert.equal(withWeather(ring),ring);assert.equal(withWeather(trails[0]),trails[0]);assert.equal(toRider(ring),'Good ground. It is all up to you.')
chosen.sky=Sky.Rain
const wet=withWeather(ring),land=withWeather(trails[0])
assert.notEqual(wet,ring);assert.equal(ring.conditions,undefined);assert(everWet(conditionsOf(wet)))
const words=new Set(seeds.flatMap(s=>[Sky.After,Sky.Rain,Sky.Changing].flatMap(k=>[true,false].map(sand=>{const c=visit(tracks[0],1,0,sand);return toRider({...c,conditions:weatherFor(c,k,s)})}))))
assert.equal(words.size,3)

// A best of its own, and no key that another course or an old save uses.
const ride=(c:typeof ring,version=22)=>({c,version,help:1,follow:false}) as unknown as Ride
assert.equal(bestKey(ride(ring)),ring.id+'m2-a1-0');assert.equal(bestKey(ride(wet)),ring.id+'m2w-a1-0')
assert.equal(bestKey(ride(trails[0],21)),trails[0].id+'-1-0');assert.equal(bestKey(ride(land,21)),trails[0].id+'w-1-0')
assert(!bestKey(ride(wet)).startsWith(ring.id+'m2-'));assert.match(bestKey(ride(wet)),/^[a-z0-9]+-(?:[0-2]|a\d{1,2})-[01]$/)
// A dry record rides like none.
assert.equal(bestKey(ride({...ring,conditions:{...conditionsOf(wet),rain:0,wet:0}})),ring.id+'m2-a1-0')
const ids=new Set([...all,...stops.flatMap((_,i)=>coursesAt(i))].map(c=>c.id));for(const id of ids)assert(!ids.has(id+'w'))
for(const c of [all[2],all[6],all[14]])for(const k of [1,2,3])console.log(placeOf(c),skies[k],JSON.stringify(weatherFor(c,k,5)))
console.log('The chosen weather fits each place, and rain never meets a dry best')
