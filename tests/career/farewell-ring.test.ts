// The farewell in the ring has to find its places in every ring that a career rides in: the
// spot in front of the stand, eighteen metres beside the boards, and the lenses with nothing
// between them and what they look at.
import test from 'node:test'
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {plant} from '../show/planted'
import {rests,strideFor} from '../../web/career/last/body'
import {boards,clears,cuts,lasts,lens,setOf,type Name} from '../../web/career/last/shots'
// All courses of all places take two minutes. Each place comes with half of them, and ALL=1
// takes the rest as well.
const rings=stops.flatMap((s,i)=>coursesAt(i).flatMap((_,k)=>{if(!process.env.ALL&&k%2!==i%2)return [];const c=visit(coursesAt(i)[k],i,0,s.sand,false,false);return c.mode!==0&&c.mode!==3||c.land?[]:[1,-1].map(side=>({name:`${s.city} ${k} ${side}`,c,side:side as 1|-1}))}))
// The places are looked for once in each ring.
const found=new Map<string,ReturnType<typeof setOf>>()
const placeIn=(name:string,c:Parameters<typeof setOf>[0],side:1|-1)=>{let q=found.get(name);if(!q){if(side===1)plant(c);found.set(name,q=setOf(c,side))}return q}
test('every ring has a place for the farewell and a free view of it',()=>{
 assert.ok(rings.length>120);const tight:string[]=[],blind:string[]=[]
 for(const {name,c,side} of rings){
  const q=placeIn(name,c,side);for(const [shot,room] of Object.entries(q.rooms))if(room<=0)(shot==='walk'?blind:tight).push(`${name}, ${shot}: ${room.toFixed(2)} m`)
  const f=floorOf(c),mid=q.walk.from[1]+Math.cos(q.walk.yaw)*8.5;assert.ok(f.outline?inside(f,q.walk.from[0],-mid)>3&&inside(f,q.walk.from[0],-mid)<14:f.half-Math.abs(q.walk.from[0])>2&&f.half-Math.abs(q.walk.from[0])<12,name+', the walk is beside the boards')
 }
 assert.deepEqual(tight,[]);assert.ok(blind.length<=rings.length*.02,'The stage walks with them there: '+blind.join('; '))
})
// The finish of Doha stood exactly where the last lens stands, so its board filled the picture.
test('no lens stands in a board of the start or the finish, or has one before the horse',()=>{
 const doha=stops.findIndex(s=>s.city==='Doha'),bad:string[]=[]
 const own=coursesAt(doha).flatMap((o,k)=>{const c=visit(o,doha,0,stops[doha].sand,false,false);return (c.mode===0||c.mode===3)&&!c.land?[{name:`Doha ${k} 1`,c,side:1 as const}]:[]})
 assert.ok(own.length>3) // Doha has four of its own.
 for(const {name,c,side} of [...rings.filter(r=>r.side===1),...own]){
  const q=placeIn(name,c,side),list=boards(c);assert.ok(list.length>=2,name)
  for(const [shot,at] of Object.entries(q.eyes) as [Name,typeof q.eyes.gate][]){
   if(shot==='beside')continue
   const near=Math.min(...list.map(([u,v])=>Math.hypot(u-at[0],v+at[2])));if(near<1.2)bad.push(`${name}, ${shot}: a board at ${near.toFixed(2)} m`)
  }
  // The last picture in full: the way out from the first step to the last, at the height of their backs.
  for(const d of [0,8,14]){const room=clears(list,q.eyes.gate,[q.out.from[0],1.5,-(q.out.from[1]-d)]);if(room<0)bad.push(`${name}, gate after ${d} m: ${room.toFixed(2)} m`)}
 }
 assert.deepEqual(bad,[])
})
test('the lens never leaves the ring or looks from the ground',()=>{
 for(const {name,c,side} of rings.filter((_,i)=>i%7===0)){
  const q=placeIn(name,c,side),names:Name[]=['alone','face','saddle','rug','walk','beside','gate']
  for(const n of names)for(const t of [0,.5,1])for(const aspect of [16/9,9/16]){
   const d=t*8,w=n==='gate'?q.out:n==='walk'||n==='beside'?q.walk:{from:q.slot.at,yaw:q.slot.yaw},go=n==='gate'||n==='walk'||n==='beside'?d:0
   const e=lens(q,n,t,[w.from[0]+Math.sin(w.yaw)*go,0,-(w.from[1]+Math.cos(w.yaw)*go)],w.yaw,aspect)
   const f=floorOf(c);assert.ok((f.outline?inside(f,e.at[0],e.at[2])>.5:Math.abs(e.at[0])<f.half+.5&&e.at[2]>-f.north-.5&&e.at[2]<f.south+.5)&&e.at[1]>1.2&&e.fov>6&&e.fov<75,`${name} ${n} ${t} ${aspect}: ${e.at.map(v=>v.toFixed(1))} ${e.fov.toFixed(0)}`)
  }
 }
})
test('it lasts between forty and sixty seconds',()=>assert.ok(lasts(cuts)>=40&&lasts(cuts)<=60))
test('whoever goes somewhere has both feet together at the end',()=>{
 for(const way of [.6,1.2,1.8,6.4]){const k=way/strideFor(way)*2;assert.ok(Math.abs(k-Math.round(k))<1e-9);assert.ok(rests>0)}
})
