// The hind legs open behind the fence (web/jump/flight.ts), and never into it. The riding core judges
// where the hooves go over the rails, the picture opens the legs afterwards. So over every rail the drawn hoof
// has to be as high as the judged one, and only behind the last rail it goes back and out.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {good,plain} from '../../web/horse/jump-form'
import {opens} from '../../web/jump/flight'
// ---- By itself -------------------------------------------------------------------
assert.equal(opens(.2,0,.85,good,plain).back,0,'over the rail he keeps them folded');assert.equal(opens(.6,3,.85,good,plain).back,0);assert.equal(opens(-.16,3,.85,good,plain).back,0,'and he lands where the core lands')
const big=opens(.05,3,.85,good,plain).back,small=opens(.05,3,.55,good,plain).back;assert(big>.30&&small<.7*big&&small>.05)
// It goes back slower than the rail goes away, or the hoof would return into it.
for(let gap=0;gap<2;gap+=.02)assert(opens(.05,gap+.02,.85,{...good,over:1},{...plain,fling:1.45}).back-opens(.05,gap,.85,{...good,over:1},{...plain,fling:1.45}).back<.0165)
// ---- On the horse -----------------------------------------------------------------
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:6200}),bodies=await skeleton(run),lands=run.rec.events.filter(e=>e.type===Happens.Landing)
assert(lands.length>4);let least=9,wide=0
for(const e of lands.slice(0,5)){
 const g=run.course.g[e.index!],over:Record<string,{core:number,drawn:number}>={},far=[0,0],apart=[0,0],croup:number[]=[];let before:number[][]=[]
 for(let i=-75;i<=16;i++){
  const j=bodies.at(e.tick+i,i/120),s=run.s;croup.push(j.croup.y);const dx=Math.sin(s[3]),dz=Math.cos(s[3]),now:number[][]=[]
  const along=(x:number,z:number)=>(s[1]+dx*x+dz*z-g.p[0])*g.d[0]+(s[2]+dz*x-dx*z-g.p[1])*g.d[1]
  for(const [n,leg] of [0,2].entries()){
   const f=48+4*leg,toe=j.legs[leg][5],here=[along(s[f],s[f+2]),s[f+1],along(toe.x,toe.z),toe.y];now.push(here)
   // Where each of the two crosses a rail between this tick and the last one.
   for(const rail of new Set([0,g.l]))for(const [q,who] of [[0,'core'],[2,'drawn']] as const){const a=before[n];if(a&&a[q]<rail&&here[q]>=rail){const k=(rail-a[q])/(here[q]-a[q]);(over[leg+' '+rail.toFixed(1)]??={core:9,drawn:9})[who]=a[q+1]+k*(here[q+1]-a[q+1])}}
   if(i>=-3&&i<=3)far[n]=Math.max(far[n],s[f]-toe.x);apart[n]=Math.max(apart[n],Math.abs(toe.z)-Math.abs(s[f+2]))
  }
  before=now
 }
 // The quarters come down in one bow. They hung in the air, dropped by 5 cm a tick and stopped again before the forefeet stood.
 const turns=Math.max(...croup.slice(2).map((y,k)=>Math.abs(y-2*croup[k+1]+croup[k])));assert(turns<.009,`the croup turns by ${(1000*turns).toFixed(1)} mm in one tick`)
 const spare=Object.values(over).map(o=>o.drawn-o.core);assert(spare.length>=2,'both hind feet cross the rail');least=Math.min(least,...spare);wide=Math.max(wide,...far)
 console.log(`fence ${g.num}, ${g.h.toFixed(2)} m, ${g.l.toFixed(1)} wide: back ${far.map(x=>(x*100).toFixed(0)).join(' ')} cm, out ${apart.map(x=>(x*100).toFixed(0)).join(' ')} cm, over the rails ${Object.values(over).map(o=>((o.drawn-g.h)*100).toFixed(0)+' (core '+((o.core-g.h)*100).toFixed(0)+')').join(', ')} cm`)
 assert(Object.values(over).every(o=>o.drawn>Math.min(o.core-.035,g.h+.10)),'the picture carries a hoof through a rail that the core has cleared')
}
assert(wide>.25,'the hind legs do not open')
