// The tarn of the Highlands (web/nature/tarn.ts): one of the two waters, never both; a wall round it that keeps off the ways
// and out of every sight of a fence. And the rings at whatever stands in water (web/nature/foot-rings.ts).
import assert from 'node:assert/strict'
import '../../web/country-fence'
import {trails,inWater} from '../../content/country'
import {feetInWater} from '../../web/nature/foot-rings'
import {hides,sightsOf} from '../../web/nature/rooms'
import {tarnOf,tarnWall} from '../../web/nature/tarn'
import {relief} from '../../web/wild-relief'
let rings=0
for(const c of trails){
 const r=relief(c)!,o=tarnOf(c),wall=tarnWall(r,[]),feet=feetInWater(r)
 // Every flag post that stands in the river has its rings, and none stands on dry land.
 for(const g of c.g)if(g.k&&c.land!=='shore')for(const s of [-1,1]){const x=g.p[0]+s*g.d[1]*(g.w/2+.16),v=g.p[1]-s*g.d[0]*(g.w/2+.16);if(inWater(c,x,v))assert.ok(feet.some(f=>Math.hypot(f.x-x,f.z+v)<.4),`${c.land} fence ${g.num}: a post in the water without a ripple`)}
 for(const f of feet)if(c.land!=='shore')assert.ok(f.deep>0,`${c.land}: rings on dry ground`)
 rings+=feet.length
 if(c.land!=='heather'){assert.ok(!o&&!wall.length);continue}
 assert.ok(o&&c.fords!.length===2&&o.g.num===c.fords!.at(-1));assert.ok(wall.length>30,`only ${wall.length} pieces of wall`)
 const sights=sightsOf(c).filter(s=>s.gx!==s.ex||s.gv!==s.ev);for(const p of wall){assert.ok(r.near(p.x,p.v)>7.4,'the wall stands on the way');assert.ok(!sights.some(s=>hides(s,p.x,p.v,.4)),'the wall hides a fence')
  assert.ok(Math.hypot(p.x-o!.x,p.v-o!.v)<o!.half+32,'the wall has left the tarn')}
 // It goes round: from the middle of the water one sees it on both banks, above and below the ways.
 const round=new Set(wall.map(p=>Math.floor((Math.atan2(p.v-o!.v,p.x-o!.x)/Math.PI+1)*4)%8));assert.ok(round.size>=4,`the wall stands on ${round.size} of 8 sides`)
}
console.log(rings,'posts stand in water')
