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
import {fieldPeople,offTheTrack} from '../../web/people/crowd-field'
import {firm,onTheirFeet,solids} from '../../web/people/crowd-ground'
import {heightOn,relief} from '../../web/wild-relief'

let saved=0
for(const c of [xc,...trails]){
 roster.length=0;fieldAudience(audience(c));const root=new T.Group();if(c.land){const r=relief(c)!;const keep:never[]=[];landmarks(root,r,false);park(root,r,keep,[],[],false);try{stones(root,r,keep,new T.Vector3(.4,.7,.3),new T.Vector3(1,1,1),1,{value:0},false)}catch{/* stones that need a canvas are left out here */}}
 const t0=performance.now(),solid=c.land?solids(c,root):undefined,ms=performance.now()-t0,asked=roster.length,open=offTheTrack(c),all=onTheirFeet(c,[...roster],solid,open),wet=roster.filter(p=>heightOn(c,p.x,-p.z)<(waterAt(c,p.x,-p.z)??-99)).length
 const field=fieldPeople(c,all,false,solid),name=c.land??'attica'
 for(const p of [...all,...field.people,...field.things]){
  assert(firm(c,p.x,-p.z),`${name}: somebody stands in the water or on a slope at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
  assert(heightOn(c,p.x,-p.z)>(waterAt(c,p.x,-p.z)??-99)+.05)
 }
 // Whoever has stepped back from the waves has not stepped before a horse, nor on somebody's feet.
 const moved=all.filter(p=>!roster.includes(p));assert(c.land==='shore'?moved.length>8:!moved.length,`${name}: ${moved.length} stepped back`);for(const p of moved)assert(open(p.x,p.z)&&all.every(q=>q===p||Math.hypot(q.x-p.x,q.z-p.z)>.45),`${name}: stepped back to a bad place`)
 for(const p of field.people)assert(!solid?.(p.x,p.z,.1),`${name}: somebody stands inside something at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
 // Those who walk to the next fence keep dry feet as well.
 for(const g of field.walkers)for(let t=0;t<c.limit;t+=4){g.walk!(t);assert(heightOn(c,g.x,-g.z)>(waterAt(c,g.x,-g.z)??-99)+.02,`${name}: somebody walks into the water`)}
 assert(all.length>asked*.8,`${name}: only ${all.length} of ${asked} may stay`);saved+=wet
 console.log(name.padEnd(10),asked,'placed by others,',wet,'of them in the water,',asked-all.length,'sent away,',field.people.length,'came by themselves, solids in',ms.toFixed(0)+' ms')
}
// Since the shore was walked by the people who placed them, nobody is put into a lake any more.
// So two are put there here, and neither of them may stay where the water is.
{
 const c=trails.find(t=>t.land==='autumn')!;roster.length=0;fieldAudience(audience(c));const wet=(x:number,z:number)=>heightOn(c,x,-z)<(waterAt(c,x,-z)??-99)-.08
 const [x,v]=c.route.find(([x,v])=>wet(x,-v)&&wet(x+1.5,-v))!,two=[0,1.5].map(d=>({...roster[0],x:x+d,z:-v}));assert(two.every(p=>!firm(c,p.x,-p.z)))
 const left=onTheirFeet(c,[...roster,...two]);assert(left.length>=roster.length*.8);for(const p of left)assert(!wet(p.x,p.z)&&firm(c,p.x,-p.z),`somebody still stands in the lake at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`)
}
if(saved)console.log(saved+' of those who were placed stood in the water')
