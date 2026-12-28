// The filling of every ring keeps off the horse, on every course of the place:
// nothing on the line, nothing in front of or behind a fence, nothing between
// two fences that hides the next one, and nothing that costs too much.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf,inside,share as partOf} from '../../content/small'
import {berth,type Disc} from '../../web/arena/ring-plan'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {openRing}=await import('../../web/arena/planters'),{dressRing,share}=await import('../../web/arena/ring-dress')
// Only the count of the triangles matters here, not where each corner lands.
const {Craft}=await import('../../web/arena/fences-craft'),{Leaves}=await import('../../web/arena/planters-leaves')
for(const kind of [Craft,Leaves] as {prototype:{take:unknown}}[])kind.prototype.take=function(this:{idx:number[]},o:{idx:number[]}){this.idx.length+=o.idx.length}
const {hypot,abs,max,min}=Math
const beside=(p:number[],a:number[],b:number[])=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
let courses=0,least=99
for(let site=0;site<stops.length;site++)for(const [n,own] of coursesAt(site).entries())for(const low of n%4===3?[false,true]:[true]){
 // What stands in a ring that is built as it really is, its own place puts there (web/arena/real).
 if((stops[site] as {real?:boolean}).real)continue
 const c=visit(own,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3)continue
 // What stands in the ring of a real event is in its own list: web/arena/real/gear.ts.
 if(stops[site].real)continue
 const sc=new T.Scene(),at=stops[site].city+', '+c.name+(low?', Performance':'')
 openRing(sc,site,low);dressRing(sc,c,low)
 const {things,groups,tris}=sc.userData.ringThings as {things:Disc[],groups:number,tris:number}
 courses++;least=min(least,groups)
 assert(tris<=(low?share.low:share.high),at+': '+tris+' triangles')
 // Half as many as before round 21: a real ring is sand and fences, and what stands on it is planted,
 // larger than it was and in fewer places. Tokyo is quieter still; a smaller ring has as much for each acre.
 const floor=floorOf(c)
 // The rings that are built after their photographs are as bare as those are: there the fences and their flowers are all there is.
 if(!stops[site].real)assert(groups>=(stops[site].city==='Tokyo'?4:low?4:9)*partOf(floor),at+': only '+groups+' groups')
 const jumps=c.g.filter(g=>g.k)
 assert(groups<=(low?13:22),at+': '+groups+' groups, the ring is full again')
 for(const t of things){
  const p=[t.x,-t.z],where=at+': a thing at '+t.x.toFixed(1)+', '+t.z.toFixed(1)
  assert(inside(floor,t.x,t.z)-t.r>.8,where+' stands in the rail')
  for(const q of c.route)assert(hypot(p[0]-q[0],p[1]-q[1])>berth+t.r-.35,where+' is on the line')
  for(const g of jumps){
   const u=(p[0]-g.p[0])*g.d[0]+(p[1]-g.p[1])*g.d[1],v=(p[0]-g.p[0])*g.d[1]-(p[1]-g.p[1])*g.d[0]
   assert(!(u>-10&&u<g.l+10&&abs(v)<g.w/2+.8+t.r),where+' stands before or behind fence '+g.num)
  }
  if(t.h>.95)jumps.forEach((g,i)=>{const o=jumps[i-1];if(o)assert(beside(p,[o.p[0]+o.d[0]*4,o.p[1]+o.d[1]*4],g.p)>g.w/2+t.r-.3,where+', '+t.h.toFixed(1)+' m high, hides fence '+g.num)})
 }
}
console.log(courses+' rings are clear, the emptiest has '+least+' groups')
