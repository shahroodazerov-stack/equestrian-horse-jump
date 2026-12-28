// The large piece of a ring: every course of the place finds the ground for it, the horse goes
// close past it, and it costs what it may. What does not belong into a ring (`out`) stands
// behind the boards on ground that is free there, or not at all: then a planted bed has its place.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {entryOf} from '../../web/arena/entry'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {footOf,garden,isleCost,isleTrees,isles,islesFor,passing,reach}=await import('../../web/arena/isle'),{Craft}=await import('../../web/arena/fences-craft'),{Leaves}=await import('../../web/arena/planters-leaves')
const {depthAt}=await import('../../web/arena/verge')
const {Body}=await import('../../web/arena/body'),{group}=await import('../../web/mesh'),{identity}=await import('../../web/arena/identity'),T=await import('three')
const {hypot,abs,min,max}=Math
let rides=0,both=0,widest=0,outer=0,beds=0
// A ring that stands as it really is has nothing of this in it (web/venue.ts).
for(const site of Object.keys(isles).map(Number).filter(s=>!stops[s].real))for(const own of coursesAt(site)){
 const c=visit(own,site,0,stops[site].sand),list=islesFor(c),at=stops[site].city+', '+c.name;if(c.mode!==0&&c.mode!==3)continue
 rides++;if(list.length>=min(2,isles[site].length))both++
 let close=0;assert(list.length>0,at+' has no ground for '+isles[site][0].name)
 const f0=floorOf(c)
 for(const s of list){
  const own=isles[site].includes(s.isle);assert(own||s.isle===garden,at+': '+s.isle.name+' is of another ring');if(!own)beds++;if(s.isle.out)outer++
  let gap=99;for(const f of footOf(s)){
   for(const q of c.route)gap=min(gap,hypot(q[0]-f.x,q[1]+f.z)-f.r)
   if(!s.isle.out){assert(inside(f0,f.x,f.z)-f.r>.2,at+': '+s.isle.name+' stands in the rail');continue}
   // Behind the boards and the walk along them, on ground that was found free, and not in the gate.
   const over=[-f0.north-f.z,-f0.half-f.x,f.z-f0.south,f.x-f0.half],side=over.indexOf(max(...over)),u=side%2?f.z:f.x
   assert(over[side]-f.r>4,at+': '+s.isle.name+' stands on the boards, '+(over[side]-f.r).toFixed(1)+' m')
   for(const e of [-f.r,0,f.r])assert(depthAt(site,side,u+e*.9,f0)+4.5>=over[side]+f.r-.6,at+': '+s.isle.name+' stands where something is')
   assert(side!==2||abs(f.x-entryOf(c))-f.r>5,at+': '+s.isle.name+' stands in the gate')
  }
  assert(gap>2.6,at+': '+s.isle.name+' is on the line, '+gap.toFixed(1)+' m')
  // What stands outside counts only if he comes close; it may be further off, but not out of sight.
  if(gap<=passing)close++;else assert(s.isle.out&&gap<=reach,at+': '+s.isle.name+' is passed at '+gap.toFixed(1)+' m');if(!s.isle.out)widest=max(widest,gap)
 }
 assert(close>0,at+': he passes nothing large close')
 assert(isleTrees(c).length===list.reduce((n,s)=>n+(s.isle.grown?.length??0),0))
}
assert(both>=rides*.9,'the second piece is missing on '+(rides-both)+' of '+rides+' courses')
assert(widest<=passing&&passing<=9,'he passes one at '+widest.toFixed(1)+' m')
const tint=[new T.Color(),new T.Color(),new T.Color()]
for(const [site,list] of Object.entries(isles))for(const low of [false,true]){
 for(const lot of list.some(i=>i.out)?[[...list,garden]]:[list]){
 let n=0;for(const isle of lot){
  if(isle.build){const k=new Craft(low,7,low?.4:.5),l=new Leaves(low,7,low?.4:.5);isle.build({k,l,size:'corner',site:+site,paint:identity(+site).paint,d:[tint,tint,tint],r:l.r} as unknown as Parameters<NonNullable<typeof isle.build>>[0]);n+=k.tris+l.tris}
  if(isle.raise){const b=new Body(),g=group(new T.Scene());isle.raise(b,low);b.into(g);g.traverse(o=>{if(o instanceof T.Mesh)n+=o.geometry.attributes.position.count/3})}
 }
 assert(n<=(low?isleCost.low:isleCost.high),stops[+site].city+(low?', Performance':'')+': '+n+' triangles')
}}
console.log(`${Object.keys(isles).length} rings have their large pieces, ${rides} courses, ${both} with two of them, ${outer} pieces stand outside, ${beds} beds in place of one, the furthest is passed at ${widest.toFixed(1)} m`)
