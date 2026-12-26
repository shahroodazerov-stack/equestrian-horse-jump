// The event round the start and the first three fences (web/nature/event.ts) and the deep beds at the feet of the fences
// (web/nature/deep-beds.ts): off every way, on dry ground, out of every sight of a fence; and flowers that neither hide the
// number, nor stand higher than the lower third of a fence, nor in the line of another one.
import assert from 'node:assert/strict'
import '../../web/country-fence'
import {fordsOf} from '../../content/courses'
import {trails,inWater} from '../../content/country'
import {ropeOffset} from '../../web/banks'
import {bedsOf,third} from '../../web/nature/deep-beds'
import {eventOf} from '../../web/nature/event'
import {hides,sightsOf} from '../../web/nature/rooms'
import {inStream} from '../../web/nature/streams'
import {relief} from '../../web/wild-relief'
const ok=(b:boolean,say:string)=>assert.ok(b,say)
for(const c of trails){
 const r=relief(c)!,sights=sightsOf(c),event=eventOf(r,[]),jumps=c.g.filter(g=>g.k&&!g.alt&&!(g.part>1)).slice(0,3)
 for(const p of event){
  const say=`${c.land}: ${p.what} at place ${p.place}`
  ok(r.near(p.x,p.v)>=9,say+' stands on the way');ok(!inWater(c,p.x,p.v)&&!inStream(r,p.x,p.v,1),say+' stands in the water')
  if(p.place){const g=jumps[p.place-1],a=Math.abs((p.x-g.p[0])*g.d[1]-(p.v-g.p[1])*g.d[0]);ok(a>=ropeOffset(c,g)+13.5,`${say} is ${a.toFixed(1)} m from the line`)}
  if(!['car','hoard','bins'].includes(p.what))ok(!sights.some(s=>hides(s,p.x,p.v,.6)),say+' hides a fence')
 }
 for(const [i,a] of event.entries())for(const b of event.slice(i+1))ok(Math.hypot(a.x-b.x,a.v-b.v)>(a.what==='car'&&b.what==='car'?2.4:1.3),`${c.land}: ${a.what} in ${b.what}`)
 for(const place of [0,1,2])ok(event.filter(p=>p.place===place).length>=6,`${c.land}: nothing goes on at place ${place}`)
 const beds=bedsOf(r)
 for(const g of jumps)if(!fordsOf(c).includes(g.num))ok(beds.filter(b=>b.g===g).length>=20,`${c.land} fence ${g.num} has no bed`)
 for(const b of beds){
  const {g}=b,x=(b.x-g.p[0])*g.d[1]-(b.v-g.p[1])*g.d[0],say=`${c.land} fence ${g.num}: ${b.kind}`
  if(Math.abs(x)<g.w/2)ok(b.tall<=third(g)+.02,`${say} between the flags is ${b.tall.toFixed(2)} m tall`)
  ok(!inWater(c,b.x,b.v),say+' stands in the water')
  for(const o of c.g)if(o.k&&o!==g){const X=b.x-o.p[0],V=b.v-o.p[1];ok(Math.abs(X*o.d[1]-V*o.d[0])>=o.w/2||Math.abs(X*o.d[0]+V*o.d[1])>=3,`${say} in the line of fence ${o.num}`)}
 }
 console.log(`${c.land}: ${event.length} things of the event, ${beds.length} pieces of the beds`)
}
