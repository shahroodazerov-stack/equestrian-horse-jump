// What a place works out while it loads, engine/stream/making.h in C++, on every core. Each function has an older way in
// script beside it, for a browser without the engine and to compare with (tests/engine/making.test.ts).
import * as T from 'three'
import type {Block,Engine} from './engine'
import {plain} from './shapes'
declare module './engine'{interface Exports{
 eq_sky(roofed:number):number
 eq_sky_add(sky:number,points:number,count:number,corners:number,many:number,matrix:number):void
 eq_sky_count(sky:number,places:number,many:number,sided:number,open:number):void
 eq_sky_solid(sky:number):number
 eq_sky_top(sky:number):number
 eq_sky_free(sky:number):void
 eq_stand_shade(sun:number,pools:number,many:number,parts:number,count:number,depth:number,out:number):void
 eq_stand_bounce(b:number,depth:number,pools:number,many:number,parts:number,count:number,tiles:number,riding:number,out:number):void
 eq_air(sun:number,depth:number,to:number,crowns:number,count:number,out:number):void
 eq_fence_depth(points:number,normals:number,colours:number,count:number,corners:number,many:number,feet:number,room:number):number
 eq_passing(p:number,out:number):void
}}
type Attribute=T.BufferAttribute|T.InterleavedBufferAttribute
type Spot={x:number,y:number,z:number}
// Memory for one of these functions. All of it goes back at the end, also after a mistake.
function room<X>(e:Engine,f:(take:(bytes:number)=>Block)=>X):X{
 const all:Block[]=[];try{return f(n=>{const b=e.alloc(Math.max(8,n),'stream');all.push(b);return b})}finally{for(const b of all)b.free()}
}
const doubles=(b:Block,from:number,v:readonly number[])=>{const u=b.u8;new Float64Array(u.buffer,u.byteOffset+from,v.length).set(v)}
// The bare numbers of an attribute, three to a point, wherever and however they lie.
function points(take:(n:number)=>Block,a:Attribute){
 const b=take(12*a.count),own=plain(a),f=b.f32
 if(own)f.set(own.subarray(0,3*a.count));else for(let i=0;i<a.count;i++){f[3*i]=a.getX(i);f[3*i+1]=a.getY(i);f[3*i+2]=a.getZ(i)}
 return b
}
function giveBack(a:Attribute,b:Block){
 const own=plain(a),f=b.f32
 if(own)own.set(f.subarray(0,3*a.count));else for(let i=0;i<a.count;i++)a.setXYZ(i,f[3*i],f[3*i+1],f[3*i+2])
 a.needsUpdate=true
}
function corners(take:(n:number)=>Block,index:ArrayLike<number>|undefined,count:number){
 const n=index?.length??count,b=take(4*n);if(index)b.u32.set(index);else{const u=b.u32;for(let i=0;i<n;i++)u[i]=i};return {at:b.at,n}
}

// The sky over each place, see openness().
export function skyOver(e:Engine,walls:readonly {position:Attribute,index:T.BufferAttribute|null,matrix:T.Matrix4}[],places:Float32Array,{roofed=false,sided=false}={}){
 const sky=e.run(x=>x.eq_sky(+roofed))
 try{
  for(const w of walls)room(e,take=>{
   const p=points(take,w.position),c=corners(take,w.index?.array,w.position.count),m=take(64);m.f32.set(w.matrix.elements)
   e.run(x=>x.eq_sky_add(sky,p.at,w.position.count,c.at,c.n,m.at))
  })
  return room(e,take=>{
   const n=places.length/3,at=take(places.byteLength),out=take(4*n);at.f32.set(places);e.run(x=>x.eq_sky_count(sky,at.at,n,+sided,out.at))
   return {open:out.f32.slice(0,n),solid:e.x.eq_sky_solid(sky),top:roofed?e.f32(e.x.eq_sky_top(sky),170*170).slice():undefined}
  })
 }finally{e.x.eq_sky_free(sky)}
}

// The view of the sun on the stands, 256 metres wide.
export type Sunward={u:Spot,v:Spot,n:Spot,size:number,night:boolean,depth:Uint16Array}
const sunward=(b:Block,at:number,s:Omit<Sunward,'depth'>)=>{doubles(b,at,[s.u.x,s.u.y,s.u.z,s.v.x,s.v.y,s.v.z,s.n.x,s.n.y,s.n.z]);b.u32.set([s.size,+s.night],at/4+18)}
// Shapes that share their corners come once.
function stands(take:(n:number)=>Block,shapes:readonly T.BufferGeometry[]){
 const pools=new Map<Attribute,number>(),rows:number[]=[],list:{colour:Attribute,block:Block}[]=[],lists=new Map<ArrayLike<number>,{at:number,n:number}>(),parts:number[]=[]
 for(const g of shapes){
  const {position,normal,color}=g.attributes;let k=pools.get(color)
  if(k===undefined){pools.set(color,k=pools.size);const block=points(take,color);rows.push(points(take,position).at,points(take,normal).at,block.at,position.count,0);list.push({colour:color,block})}
  const index=g.index!.array;let c=lists.get(index);if(!c)lists.set(index,c=corners(take,index,0));parts.push(k,c.at,c.n)
 }
 const a=take(4*rows.length),b=take(4*parts.length);a.u32.set(rows);b.u32.set(parts)
 return {pools:a.at,many:pools.size,parts:b.at,count:parts.length/3,give(){for(const l of list)giveBack(l.colour,l.block)}}
}
export function standShade(e:Engine,shapes:readonly T.BufferGeometry[],s:Omit<Sunward,'depth'>){
 return room(e,take=>{
  const q=stands(take,shapes),depth=take(2*s.size**2),head=take(80),out=take(12);sunward(head,0,s)
  e.run(x=>x.eq_stand_shade(head.at,q.pools,q.many,q.parts,q.count,depth.at,out.at));q.give()
  const [triangles,vertices,sheltered]=out.u32;return {depth:depth.u16.slice(0,s.size**2),triangles,vertices,sheltered}
 })
}
export function standBounce(e:Engine,shapes:readonly T.BufferGeometry[],s:Sunward,o:{sun:Spot,sky:T.Color,ground:readonly number[],row:number,rays:number,soft:boolean,tiles?:Float32Array}){
 return room(e,take=>{
  const q=stands(take,shapes),depth=take(s.depth.byteLength),head=take(168),out=take(16),riding=take(47*18*63*4),tiles=o.tiles&&take(o.tiles.byteLength)
  depth.u16.set(s.depth);if(tiles)tiles.f32.set(o.tiles!);sunward(head,0,s);doubles(head,80,[o.sun.x,o.sun.y,o.sun.z,o.sky.r,o.sky.g,o.sky.b,...o.ground]);head.u32.set([o.row,o.rays,+o.soft,+!!tiles],38)
  e.run(x=>x.eq_stand_bounce(head.at,depth.at,q.pools,q.many,q.parts,q.count,tiles?.at??0,riding.at,out.at));q.give()
  const [faces,occupied,vertices,probes]=out.u32;return {faces,occupied,vertices,probes,riding:tiles?riding.u8.slice(0,47*18*63*4):undefined}
 })
}
export function beams(e:Engine,s:Sunward,sun:Spot,crowns:readonly {x:number,y:number,z:number,w:number,height:number,r:number,h:number,a:number}[]){
 const bytes=160*36*192*2
 return room(e,take=>{
  const head=take(80),depth=take(s.depth.byteLength),to=take(24),list=take(64*crowns.length),out=take(bytes)
  sunward(head,0,s);depth.u16.set(s.depth);doubles(to,0,[sun.x,sun.y,sun.z]);doubles(list,0,crowns.flatMap(q=>[q.x,q.y,q.z,q.w,q.height,q.r,q.h,q.a]))
  e.run(x=>x.eq_air(head.at,depth.at,to.at,list.at,crowns.length,out.at));return out.u8.slice(0,bytes)
 })
}
// Darkens the colours and gives the lowest thing in each column near the ground.
export function feetOf(e:Engine,g:T.BufferGeometry){
 const {position,normal,color}=g.attributes,most=1<<16
 return room(e,take=>{
  const p=points(take,position),n=points(take,normal),k=points(take,color),c=corners(take,g.index!.array,0),feet=take(12*most)
  const many=e.run(x=>x.eq_fence_depth(p.at,n.at,k.at,position.count,c.at,c.n,feet.at,most));giveBack(color,k);return feet.f32.slice(0,3*many)
 })
}
// How much of the pair is hidden from a camera beside it, for each metre of its way and each way to go.
export function besideTheWay(e:Engine,bits:Uint32Array,line:readonly (readonly number[])[],ways:readonly (readonly number[])[],o:{ahead:number,high:number,half:number,north:number,south:number,skin:number,room:number,clear:number,beside:readonly number[]}){
 return room(e,take=>{
  const b=take(bits.byteLength),l=take(48*line.length),w=take(24*ways.length),head=take(112),out=take(4*line.length*ways.length)
  b.u32.set(bits);doubles(l,0,line.flat());doubles(w,0,ways.flat());head.u32.set([b.at,l.at,w.at,line.length,ways.length]);doubles(head,24,[o.ahead,o.high,o.half,o.north,o.south,o.skin,o.room,o.clear,...o.beside])
  e.run(x=>x.eq_passing(head.at,out.at));return out.f32.slice(0,line.length*ways.length)
 })
}
