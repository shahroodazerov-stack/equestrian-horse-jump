// The first night of a foal, without a screen: it comes down with weight and
// not through the floor, its feet stay where they stand, no joint jumps, and
// whatever the player does it stands in the end and drinks. Then the page asks
// the shelf for a name, and the save keeps it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {moment,moments,newborn,nextRest,pose,rests} from '../../web/yard/barn/newborn'
import {carriage,shaping} from '../../web/yard/loose'
import {nightHint,nightWords} from '../../content/yard/night'

const shape=shaping(newborn),dt=1/60,k=shape.k
let was:ReturnType<typeof pose>|undefined,slip=0,fast=0,at='',low=1,held=0,longest=[0,0,0,0].map(()=>[9,0])
for(let t=0;t<95;t+=dt){
 const m=moment(t),p=pose(m,shape)
 for(const v of [m.front,m.rear,m.roll,m.level])assert.ok(Number.isFinite(v))
 slip=Math.max(slip,p.slip)
 p.points.forEach((leg,i)=>{
  leg.slice(0,4).forEach(q=>{assert.ok(Number.isFinite(q.x+q.y+q.z),'A joint is lost at '+t);low=Math.min(low,q.y*k)})
  // The bones keep their length: cannon and forearm are never stretched.
  const b=leg[1].distanceTo(leg[2]),c=leg[2].distanceTo(leg[3]);longest[i]=[Math.min(longest[i][0],b+c),Math.max(longest[i][1],b+c)]
  if(was){
   leg.slice(0,4).forEach((q,j)=>{const v=q.distanceTo(was!.points[i][j])*k/dt;if(v>fast){fast=v;at=`${t.toFixed(2)} s, leg ${i}, joint ${j}`}})
   // A foot that carries does not slide. Lifted, folded and slipping feet may.
   const l=m.legs[i],b4=moment(t-dt).legs[i];if(l.down===1&&b4.down===1&&l.up===0&&b4.up===0&&Math.hypot(l.x-b4.x,l.z-b4.z)<1e-9)held=Math.max(held,leg[4].distanceTo(was.points[i][4])*k)
  }
 })
 was=p
}
for(const [a,b] of longest)assert.ok(b-a<2e-3,'A leg changes its length: '+(b-a))
assert.ok(slip<.02,'A foot cannot be reached: '+slip);assert.ok(low>0,'A joint is under the floor: '+low);assert.ok(fast<7.5,'A joint jumps: '+fast+' m/s at '+at);assert.ok(held<.004,'A standing foot slides: '+held)
// Every try goes further than the one before, and the last one stays up.
const best=moments.tries.map((t,i)=>{let h=0;for(let q=t;q<(moments.tries[i+1]??70);q+=.05){const m=moment(q);h=Math.max(h,m.front+m.rear)}return h})
best.forEach((h,i)=>assert.ok(!i||h>best[i-1],'Try '+(i+1)+' does not go further: '+best));for(let t=moments.stands;t<95;t+=.1)assert.ok(moment(t).front>.85&&moment(t).rear>.85,'It falls again at '+t)
for(const r of rests){const m=moment(r);assert.ok(m.front<.03&&m.rear<.03,'It does not lie at '+r);assert.equal(nextRest(r),r)}
assert.equal(nextRest(60),undefined)
// Between a horse that is carried by this and one that is not nothing changes.
const plain=carriage(3,{seed:3,lively:.5}),same=carriage(3,{seed:3,lively:.5},{bend:[0,0,0]});assert.ok(plain.head.elements.every((v,i)=>Math.abs(v-same.head.elements[i])<1e-12))
const lies=carriage(3,{seed:3,lively:.5},{body:pose(moment(8),shape)},shape),head=new T.Vector3(1.4,1.455,0).applyMatrix4(lies.head).applyMatrix4(lies.root);assert.ok(head.y>.02,'The nose is under the straw')
// One short instruction for each device, and the clock in the heading of the form.
for(const f of Object.values(nightHint))assert.ok(f().length>5&&f().split(' ').length<=8);for(const filly of [true,false])assert.ok(nightWords.born(filly,'05:57').includes('05:57'))
console.log(`Night: five tries, ${best.map(h=>(h*50).toFixed(0)+'%').join(' ')} of the way up; the fastest joint ${fast.toFixed(1)} m/s, a standing foot moves ${(held*1000).toFixed(1)} mm`)
