// The two lanes of a race: the same for both, apart from each other, and inside the ring.
import assert from 'node:assert/strict'
import {bothLanes,heights,laneOf,places} from '../../content/parallel'
import {stops} from '../../content/circuit'
import {nextPlace,placeOf} from '../../web/race/rules'
for(const site of places)for(const tall of heights){
 const a=laneOf(0,site,tall),b=laneOf(1,site,tall),both=bothLanes(site,tall)
 assert.equal(a.g.length,b.g.length);assert(Math.abs(a.len-b.len)<1e-6)
 a.g.forEach((g,i)=>{
  const h=b.g[i];assert(Math.abs(g.p[0]+h.p[0])<1e-9&&g.p[1]===h.p[1],'Fence '+i+' is no mirror')
  assert.deepEqual([g.k,g.h,g.l,g.w,g.num],[h.k,h.h,h.l,h.w,h.num],'Fence '+i+' is another one')
  // Neither wing reaches over the middle, where the other one rides.
  if(g.k)assert(Math.abs(g.p[0])-(g.w??4)/2>2.5,'Fence '+i+' is in the way of the other lane')
 })
 a.route.forEach((p,i)=>{const q=b.route[i];assert(Math.abs(p[0]+q[0])<1e-6&&Math.abs(p[1]-q[1])<1e-6);assert(p[0]*Math.sign(a.route[0][0])>1.5,'The line crosses the middle')})
 assert.deepEqual(both.g,[...a.g,...b.g]);assert.equal(both.circuit!.site,site)
 assert(Math.max(...a.g.map(g=>g.h||0))<=tall/100+.02,'Higher than it says')
}
assert.equal(placeOf(5),places[0],'A hall that is too narrow');assert.equal(placeOf(places[2]),places[2])
let site:number=places[0];const seen=new Set<number>();for(let i=0;i<places.length;i++){seen.add(site);site=nextPlace(site)}
assert.deepEqual([seen.size,site],[places.length,places[0]]);for(const s of places)assert(stops[s])
console.log(`${places.length} places and ${heights.length} heights: both lanes are the same`)
