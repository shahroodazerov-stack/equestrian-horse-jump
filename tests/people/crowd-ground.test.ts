// On every cross-country course: nobody in the lake, on a steep bank, in a hedge, a
// stone or a house. All who come are asked, also those whom the landscape has placed.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,waterAt} from '../../content/country'
import {xc} from '../../content/courses'
import {audience,fieldAudience} from '../../web/banks'
import {roster} from '../../web/crowd'
import {landmarks} from '../../web/nature/landmarks'
import {stones} from '../../web/nature/stones'
import {park} from '../../web/nature/park'
import {fieldPeople} from '../../web/people/crowd-field'
import {firm,onTheirFeet,solids} from '../../web/people/crowd-ground'
import {heightOn,relief} from '../../web/wild-relief'

let saved=0
for(const c of [xc,...trails]){
 roster.length=0;fieldAudience(audience(c));const root=new T.Group();if(c.land){const r=relief(c)!;const keep:never[]=[];landmarks(root,r,false);park(root,r,keep,[],[],false);try{stones(root,r,keep,new T.Vector3(.4,.7,.3),new T.Vector3(1,1,1),1,{value:0},false)}catch{/* stones that need a canvas are left out here */}}
 const t0=performance.now(),solid=c.land?solids(c,root):undefined,ms=performance.now()-t0,asked=roster.length,all=onTheirFeet(c,[...roster],solid),wet=roster.filter(p=>heightOn(c,p.x,-p.z)<(waterAt(c,p.x,-p.z)??-99)).length
 const field=fieldPeople(c,all,false,solid),name=c.land??'attica'
 for(const p of [...all,...field.people,...field.things]){
  assert(firm(c,p.x,-p.z),`${name}: somebody stands in the water or on a slope at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
  assert(heightOn(c,p.x,-p.z)>(waterAt(c,p.x,-p.z)??-99)+.05)
 }
 for(const p of field.people)assert(!solid?.(p.x,p.z,.1),`${name}: somebody stands inside something at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
 // Those who walk to the next fence keep dry feet as well.
 for(const g of field.walkers)for(let t=0;t<c.limit;t+=4){g.walk!(t);assert(heightOn(c,g.x,-g.z)>(waterAt(c,g.x,-g.z)??-99)+.02,`${name}: somebody walks into the water`)}
 assert(all.length>asked*.8,`${name}: only ${all.length} of ${asked} may stay`);saved+=wet
 console.log(name.padEnd(10),asked,'placed by others,',wet,'of them in the water,',asked-all.length,'sent away,',field.people.length,'came by themselves, solids in',ms.toFixed(0)+' ms')
}
console.log(saved,'of all who were placed stood in the water')
// The landscape keeps its people on the bank itself now (web/nature/ashore.ts), so nobody has to be saved
// any more. Two are put into the lake at Burghley here, to see that they would be sent out of it.
const lake=trails.find(t=>t.land==='autumn')!,deep=lake.route.flatMap(([x,v])=>[[x+12,v],[x-12,v]]).filter(([x,v])=>heightOn(lake,x,v)<(waterAt(lake,x,v)??-99)-.1)
assert(deep.length>1,'the ride at Burghley passes deep water')
roster.length=0;for(const [x,v] of [deep[0],deep.at(-1)!])roster.push({...audience(lake)[0],x,z:-v})
for(const p of onTheirFeet(lake,[...roster]))assert(firm(lake,p.x,-p.z),'one of the two in the lake was left there')
