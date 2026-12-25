// The large piece of a ring: every course of the place finds the ground for it, the horse goes
// close past it, and it costs what it may.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {footOf,isleCost,isleTrees,isles,islesFor}=await import('../../web/arena/isle'),{Craft}=await import('../../web/arena/fences-craft'),{Leaves}=await import('../../web/arena/planters-leaves')
const {Body}=await import('../../web/arena/body'),{group}=await import('../../web/mesh'),{identity}=await import('../../web/arena/identity'),T=await import('three')
const {hypot,min,max}=Math
let rides=0,both=0,widest=0
for(const site of Object.keys(isles).map(Number))for(const own of coursesAt(site)){
 const c=visit(own,site,0,stops[site].sand),list=islesFor(c),at=stops[site].city+', '+c.name;if(c.mode!==0&&c.mode!==3)continue
 rides++;if(list.length===isles[site].length)both++
 assert(list.length>0,at+' has no ground for '+isles[site][0].name)
 for(const s of list){
  let gap=99;for(const f of footOf(s)){assert(inside(floorOf(c),f.x,f.z)-f.r>.2,at+': '+s.isle.name+' stands in the rail');for(const q of c.route)gap=min(gap,hypot(q[0]-f.x,q[1]+f.z)-f.r)}
  assert(gap>2.6,at+': '+s.isle.name+' is on the line, '+gap.toFixed(1)+' m');widest=max(widest,gap)
 }
 assert(isleTrees(c).length===list.reduce((n,s)=>n+(s.isle.grown?.length??0),0))
}
assert(both>rides*.9,'the second piece is missing on '+(rides-both)+' of '+rides+' courses')
assert(widest<9,'he passes one at '+widest.toFixed(1)+' m')
for(const [site,list] of Object.entries(isles))for(const low of [false,true]){
 let n=0;for(const isle of list){
  if(isle.build){const k=new Craft(low,7,low?.4:.5),l=new Leaves(low,7,low?.4:.5);isle.build({k,l,size:'corner',site:+site,paint:identity(+site).paint,d:[],r:l.r} as unknown as Parameters<NonNullable<typeof isle.build>>[0]);n+=k.tris+l.tris}
  if(isle.raise){const b=new Body(),g=group(new T.Scene());isle.raise(b,low);b.into(g);g.traverse(o=>{if(o instanceof T.Mesh)n+=o.geometry.attributes.position.count/3})}
 }
 assert(n<=(low?isleCost.low:isleCost.high),stops[+site].city+(low?', Performance':'')+': '+n+' triangles')
}
console.log(`${Object.keys(isles).length} rings have their large pieces, ${rides} courses, ${both} with all of them, the furthest is passed at ${widest.toFixed(1)} m`)
