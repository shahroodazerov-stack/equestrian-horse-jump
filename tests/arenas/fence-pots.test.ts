// The flower pots beside the fences as weights: what the ride gets to know of them is what one sees, none of them stands in a
// wing or in the way, and a pot that was knocked over lies the way it fell and stands again when one winds back.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {backlot} from '../rig-canvas'
import type {Rails} from '../../web/rail-motion'
await backlot()
const {across,feetOf}=await import('../../web/arena/fence-feet'),{setOut}=await import('../../web/arena/fence-plants'),{potMost,potsOf,pottedAt,potWords}=await import('../../web/arena/fence-pots')
const {abs,hypot,PI,sin,cos}=Math
let all=0,with_=0,fences=0
for(let site=0;site<stops.length;site++)for(const c of coursesAt(site)){
 const rows=potsOf(c),plants=pottedAt(c);assert.equal(rows.length,c.g.length)
 rows.forEach((row,i)=>{
  assert(row.length%potWords===0&&row.length<=potWords*potMost&&row.every(v=>Number.isInteger(v)&&abs(v)<3e4));assert.equal(row.length/potWords,plants[i].length)
  if(c.mode!==0&&c.mode!==3||c.home)assert.equal(row.length,0);else if(c.g[i].k===1){fences++;with_+=+(row.length>0);all+=row.length/potWords}
  plants[i].forEach((p,k)=>{
   const [x,z,long,wide,high]=row.slice(potWords*k).map(v=>v/100),[ahead,right]=across(c.g[i],p.x,p.v)
   assert(abs(x-right)<.006&&abs(z+ahead)<.006);assert(long>=.05&&wide>=.05&&high>=.05&&high<1.2,`${c.name}: a pot of ${long} x ${wide} x ${high} m`)
  })
 })
}
assert(with_>.6*fences,`only ${with_} of ${fences} fences have a pot that something can fall on`)
// Every fence of the ring looks another way, so that a mistake in the turning shows.
const c=visit(coursesAt(4)[3],4,0,stops[4].sand),group=new T.Group(),feet=feetOf(c),out=setOut(group,c,false,feet)!,told=pottedAt(c,feet),pots=potsOf(c,feet)
const knocked=group.userData.knocked as (r:Rails|undefined,tick:number)=>void,at=(i:number,o=out.pots)=>{const m=new T.Matrix4();o.getMatrixAt(i,m);return m},off=(a:T.Matrix4,b:T.Matrix4)=>Math.max(...a.elements.map((v,k)=>abs(v-b.elements[k])))
const before=out.plants.map((_,i)=>at(i))
// Forty centimetres along the way of the jump, twenty to the right, and fallen forwards.
const lies=[.2,.1,.4,sin(PI/4),0,0,cos(PI/4)],rails={pots,stand:(_:number,which:number,tick:number)=>which===4&&tick>100?lies:[0,0,0,0,0,0,1]} as unknown as Rails
knocked(rails,50);before.forEach((m,i)=>assert(off(m,at(i))<1e-6))
knocked(rails,150);let fell=0
told.forEach((list,g)=>list.forEach((p,k)=>{
 const i=out.plants.indexOf(p),now=at(i);if(k){assert(off(before[i],now)<1e-6);return}
 fell++;const [dx,dv]=c.g[g].d,foot=new T.Vector3().setFromMatrixPosition(now),top=new T.Vector3(0,1,0).transformDirection(now)
 assert(hypot(foot.x-(p.x+.4*dx+.2*dv),foot.y-.1,-foot.z-(p.v+.4*dv-.2*dx))<1e-3);assert(top.dot(new T.Vector3(dx,0,-dv))>.999,'it fell another way than it was pushed')
 assert(new T.Vector3().setFromMatrixPosition(at(i,out.leaves)).distanceTo(new T.Vector3(p.x,p.role==='ball'?-.02:0,-p.v))>.3,'the plant stayed where its pot was')
}))
assert(fell>4)
knocked(rails,60);before.forEach((m,i)=>assert(off(m,at(i))<1e-6,'wound back, it stands again'))
// A ride from a year with other pots moves none of today's, and one without them neither.
knocked({...rails,pots:pots.map(r=>r.map(v=>v+1))} as unknown as Rails,150);knocked(undefined,150);before.forEach((m,i)=>assert(off(m,at(i))<1e-6))
console.log({fences,'with pots':with_,'pots in all':all,'knocked over':fell})
