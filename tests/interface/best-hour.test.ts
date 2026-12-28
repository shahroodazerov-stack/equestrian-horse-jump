// Every place is offered in the light that it is known for. Where that is the evening, somebody has
// made an evening for this place alone, and not the plain one of six o'clock.
import assert from 'node:assert/strict'
import {coursesAt,firstHour,hours,stops,visit} from '../../content/circuit'
import {evenings,spotFor} from '../../web/light/places'
const late=stops.flatMap((s,site)=>firstHour(site)==='evening'?[site]:[])
stops.forEach((s,site)=>assert.ok(hours(site).includes(firstHour(site)),s.city+' has the light that it opens in'))
for(const site of late){
 const s=stops[site],c=visit(coursesAt(site)[0],site,0,s.sand,false,true)
 assert.equal(spotFor(c),evenings[s.place!],s.city+' opens in an evening of its own')
}
// The same evening everywhere would be no evening at all. New York has left them: the pictures of its Grand Prix are of the early afternoon.
assert.ok(late.length>=1&&late.length<=10,late.length+' places open in the evening')
console.log(late.map(site=>stops[site].city).join(', ')+' open in the evening')
