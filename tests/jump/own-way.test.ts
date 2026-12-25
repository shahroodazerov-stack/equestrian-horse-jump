// Each of the six jumps in a way of his own (top in web/horse/style-table.ts): over the same fence, ridden the same, neck, forelegs and
// hind legs of any two are in different places. And no leg pays for it: a rail that the core calls cleared is cut by none of them.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton,type Joints} from '../../tools/jump/joints'
import {brushes} from '../../tools/jump/rails'
import {ridden} from '../../tools/shoot/scripted'
import {ownWay} from '../../web/jump/flight'
// ---- By itself -------------------------------------------------------------------
const all={hangs:1,throws:1,holds:1,heels:1,trails:1,tucks:1,aside:1}
for(const fore of [true,false])for(const first of [true,false]){
 const at={fore,first,flight:.5,until:.4,gap:.05,past:false,left:1,room:.02}
 const low=ownWay({hangs:1,trails:1,throws:1},at);assert(low.up>=0||fore&&first,'close over a rail nothing is let down')
 assert.deepEqual(ownWay({},{...at,gap:2,past:true,room:1}),{ahead:0,up:0,aside:0,curl:0},'whoever has nothing of his own is moved by nothing')
 for(const [flight,until] of [[0,.8],[1,-.3]]){const o=ownWay(all,{...at,flight,until,gap:3,past:true,room:1});assert(Math.hypot(o.ahead,o.up,o.aside)<.02,'at the ground the hooves are where the core has them')}
}
// ---- On the six ------------------------------------------------------------------
const names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper'],run=ridden({rider:'near',seed:1,site:5,tall:150,most:6200})
const lands=run.rec.events.filter(e=>e.type===Happens.Landing).slice(1,4),offs=lands.map(e=>run.rec.events.filter(o=>o.type===Happens.TakeOff&&o.tick<e.tick).at(-1)!.tick)
// Where his poll and his hooves are, seen from the withers and the croup: what one sees of him against the sky.
const shape=(j:Joints)=>[j.poll.clone().sub(j.withers),j.nose.clone().sub(j.withers),...[0,1,2,3].map(i=>j.legs[i][5].clone().sub(i%2?j.withers:j.croup))]
const seen:number[][][]=[]
for(const horse of [0,1,2,3,4,5]){
 const bodies=await skeleton(run,horse),mine:number[][]=[]
 for(const [n,land] of lands.entries())for(const part of [.45,.7,.92]){
  const tick=Math.round(offs[n]+(land.tick-offs[n])*part);mine.push(shape(bodies.at(tick)).flatMap(p=>[p.x,p.y,p.z]))
 }
 seen.push(mine)
 const cuts=brushes(run,bodies).filter(b=>!b.said);assert(cuts.length>=3)
 for(const b of cuts)assert(b.gap>-.045,`${names[horse]}: fence ${b.fence} is clear, but the ${b.where} is cut by ${(-100*b.gap).toFixed(1)} cm`)
 console.log(names[horse],`nearest to a cleared rail ${(100*Math.min(...cuts.map(b=>b.gap))).toFixed(1)} cm`)
}
// The largest way that any of these places is apart in any of the nine pictures.
const apart=(a:number,b:number)=>Math.max(...seen[a].flatMap((p,k)=>[0,1,2,3,4,5].map(i=>Math.hypot(...[0,1,2].map(d=>p[3*i+d]-seen[b][k][3*i+d])))))
for(let a=0;a<6;a++)for(let b=0;b<a;b++){const d=apart(a,b);console.log(`${names[b]} and ${names[a]}: ${(100*d).toFixed(0)} cm apart at most`);assert(d>.18,`${names[b]} and ${names[a]} jump alike`)}
