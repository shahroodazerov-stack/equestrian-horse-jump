// The farewell in the ring has to find its places in every ring that a career rides in: the
// spot in front of the stand, eighteen metres beside the boards, and the lenses with nothing
// between them and what they look at.
import test from 'node:test'
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {plant} from '../show/planted'
import {rests,strideFor} from '../../web/career/last/body'
import {cuts,lasts,lens,setOf,type Name} from '../../web/career/last/shots'
// All courses of all places take two minutes. Each place comes with four of them, and ALL=1
// takes the rest as well.
const rings=stops.flatMap((s,i)=>coursesAt(i).flatMap((_,k)=>{if(!process.env.ALL&&k%3!==i%3)return [];const c=visit(coursesAt(i)[k],i,0,s.sand,false,false);return c.mode!==0&&c.mode!==3||c.land?[]:[1,-1].map(side=>({name:`${s.city} ${k} ${side}`,c,side:side as 1|-1}))}))
test('every ring has a place for the farewell and a free view of it',()=>{
 assert.ok(rings.length>120);const tight:string[]=[],blind:string[]=[]
 for(const {name,c,side} of rings){
  if(side===1)plant(c)
  const q=setOf(c,side);for(const [shot,room] of Object.entries(q.rooms))if(room<=0)(shot==='walk'?blind:tight).push(`${name}, ${shot}: ${room.toFixed(2)} m`)
  assert.ok(Math.abs(q.walk.from[0])<42&&Math.abs(q.walk.from[0])>32,name+', the walk is beside the boards')
 }
 assert.deepEqual(tight,[]);assert.ok(blind.length<=rings.length*.02,'The stage walks with them there: '+blind.join('; '))
})
test('the lens never leaves the ring or looks from the ground',()=>{
 for(const {name,c,side} of rings.filter((_,i)=>i%7===0)){
  const q=setOf(c,side),names:Name[]=['alone','face','saddle','rug','walk','beside','gate']
  for(const n of names)for(const t of [0,.5,1])for(const aspect of [16/9,9/16]){
   const d=t*8,w=n==='gate'?q.out:n==='walk'||n==='beside'?q.walk:{from:q.slot.at,yaw:q.slot.yaw},go=n==='gate'||n==='walk'||n==='beside'?d:0
   const e=lens(q,n,t,[w.from[0]+Math.sin(w.yaw)*go,0,-(w.from[1]+Math.cos(w.yaw)*go)],w.yaw,aspect)
   assert.ok(Math.abs(e.at[0])<44.5&&Math.abs(e.at[2])<59.5&&e.at[1]>1.2&&e.fov>6&&e.fov<75,`${name} ${n} ${t} ${aspect}: ${e.at.map(v=>v.toFixed(1))} ${e.fov.toFixed(0)}`)
  }
 }
})
test('it lasts between forty and sixty seconds',()=>assert.ok(lasts(cuts)>=40&&lasts(cuts)<=60))
test('whoever goes somewhere has both feet together at the end',()=>{
 for(const way of [.6,1.2,1.8,6.4]){const k=way/strideFor(way)*2;assert.ok(Math.abs(k-Math.round(k))<1e-9);assert.ok(rests>0)}
})
