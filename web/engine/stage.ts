// What moves around the ring and is not the pair, engine/stage in C++: waving
// flags, prints in the sand, the light around the rider, wings that rock, grass, which plants are in sight. The older ways in
// script stay beside each for a browser without the engine and to compare with.
import {lend,type Engine} from './engine'
declare module './engine'{interface Exports{
 eq_wave(flags:number,count:number,banners:number,many:number,seconds:number,still:number,positions:number,normals:number,numbers:number,errand:number):void
 eq_sand_press(step:number,x0:number,v0:number,left:number,top:number,segments:number,prints:number,count:number,heights:number):void
 eq_sand_cover(step:number,x0:number,v0:number,left:number,top:number,segments:number,heights:number,x:number,v:number,reach:number,whole:number,stain:number,tint:number,positions:number,normals:number,colours:number):void
 eq_light_around(room:number,rays:number,near:number,sky:number):void
 eq_wings_find(positions:number,count:number,to:number,fence:number,which:number):number
 eq_wings_turn(built:number,which:number,count:number,moves:number,moving:number,out:number):void
 eq_grass(squares:number,count:number,pattern:number,roots:number,metres:number,nx:number,nz:number,x0:number,z0:number,step:number,x:number,z:number,out:number,most:number):number
 eq_rows_in_sight(balls:number,count:number,front:number,view:number,room:number):number
 eq_rows_balls(matrices:number,count:number,world:number,shape:number,more:number,balls:number):void
}}
type Spot={x:number,y:number,z:number}
type Attribute={array:ArrayLike<number>}

export type FlagShape={grip:Spot,phase:number,s:number,c:number,span:number,height:number,width:number,rows:number,start:number}
export type BannerShape={a:Spot,b:Spot,centre:Spot,depth:number,s:number,c:number,width:number,rows:number,start:number,visiting:boolean,swedish:boolean}
// Corners and normals live in the engine and the picture reads them from there.
export function waving(e:Engine,flags:readonly FlagShape[],banners:readonly BannerShape[],position:Attribute,normal:Attribute){
 const numbers=position.array.length
 const shapes=e.alloc(48*flags.length+64*banners.length+16,'anim'),out=e.alloc(8*numbers,'anim'),errand=e.errand()
 {
  const f=shapes.f32,u=shapes.u32
  flags.forEach((q,i)=>{const k=12*i;f.set([q.grip.x,q.grip.y,q.grip.z,q.phase,q.s,q.c,q.span,q.height,0],k);u.set([q.width,q.rows,q.start],k+9)})
  banners.forEach((q,i)=>{const k=12*flags.length+16*i;f.set([q.a.x,q.a.y,q.a.z,q.b.x,q.b.y,q.b.z,q.centre.x,q.centre.z,q.depth,q.s,q.c,0],k);u.set([q.width,q.rows,q.start,q.swedish?2:q.visiting?1:0],k+12)})
 }
 lend(position,out,0,numbers,errand);lend(normal,out,numbers,numbers,errand)
 return {
  amplitude(i:number,v:number){errand.end();shapes.f32[12*i+8]=v},
  cheer(i:number,v:number){errand.end();shapes.f32[12*flags.length+16*i+11]=v},
  // Goes on beside script until the picture is drawn.
  wave(seconds:number,still:number){
   const at=shapes.at
   e.run(x=>x.eq_wave(at,flags.length,at+48*flags.length,banners.length,seconds,still,out.at,out.at+4*numbers,numbers,errand.at));errand.begun()
  },
  free(){errand.free();shapes.free();out.free()}
 }
}

// The tiles of pressed sand around the horse: `capacity` places in the arrays of
// the picture, each with the heights of its tile as they are without the camera.
export type PrintShape={x:number,v:number,s:number,c:number,load:number,weight:number,travel:number,scuff:number,turn:number,limb:number}
export function sandTiles(e:Engine,capacity:number,segments:number,step:number,x0:number,v0:number,position:Attribute,normal:Attribute,colour:Attribute){
 const width=segments+1,samples=width*width,halo=(width+2)**2,most=256
 const kept=e.alloc(4*capacity*(halo+samples),'anim'),out=e.alloc(36*capacity*samples,'anim'),list=e.alloc(40*most,'anim')
 ;[position,normal,colour].forEach((a,i)=>lend(a,out,3*capacity*samples*i,3*capacity*samples))
 const heights=(slot:number)=>kept.at+4*slot*(halo+samples)
 return {
  tint(slot:number){const k=slot*(halo+samples)+halo;return kept.f32.subarray(k,k+samples)},
  press(slot:number,left:number,top:number,prints:readonly PrintShape[]){
   // More than that on one tile are long pressed flat by those that came after.
   const from=Math.max(0,prints.length-most),f=list.f32
   for(let i=from,k=0;i<prints.length;i++){const m=prints[i];f[k++]=m.x;f[k++]=m.v;f[k++]=m.s;f[k++]=m.c;f[k++]=m.load;f[k++]=m.weight;f[k++]=m.travel;f[k++]=m.scuff;f[k++]=m.turn;f[k++]=m.limb%2}
   e.run(x=>x.eq_sand_press(step,x0,v0,left,top,segments,list.at,prints.length-from,heights(slot)))
  },
  cover(slot:number,left:number,top:number,x:number,v:number,reach:number,full:boolean,stain:number){
   const at=out.at+12*slot*samples,n=12*capacity*samples,h=heights(slot)
   e.x.eq_sand_cover(step,x0,v0,left,top,segments,h,x,v,reach,+full,stain,h+4*halo,at,at+n,at+2*n)
  },
  free(){kept.free();out.free();list.free()}
 }
}

// The light around a point of the ring, for one look at a place.
export function lightAround(e:Engine,look:{rays:Float32Array,room:Float32Array,sky:Float32Array}){
 const n=look.rays.length+look.room.length+look.sky.length,b=e.alloc(4*(36+n),'render'),rays=36,room=rays+look.rays.length,sky=room+look.room.length
 b.f32.set(look.rays,rays);b.f32.set(look.room,room);b.f32.set(look.sky,sky)
 return {
  read(half:Spot,eye:Spot,at:Spot,out:{set(x:number,y:number,z:number):unknown}[]){
   let f=b.f32
   f[0]=half.x;f[1]=half.y;f[2]=half.z;f[3]=eye.x;f[4]=eye.y;f[5]=eye.z;f[6]=at.x;f[7]=at.y;f[8]=at.z
   e.x.eq_light_around(b.at,b.at+4*rays,b.at+4*room,b.at+4*sky)
   f=b.f32;for(let i=0;i<9;i++)out[i].set(f[9+3*i],f[10+3*i],f[11+3*i])
  },
  free(){b.free()}
 }
}

// The wings of a fence (web/venue/lean.ts). They rock for a second or two after a
// blow, so their corners come here for one call and go back, all through one block.
const rooms=new WeakMap<Engine,ReturnType<Engine['alloc']>>()
function room(e:Engine,bytes:number){let b=rooms.get(e);if(!b||b.bytes<bytes){b?.free();rooms.set(e,b=e.alloc(Math.max(1<<19,bytes),'anim'))}return b}
export function findWings(e:Engine,positions:Float32Array,to:ArrayLike<number>,width:number,spread:number,top:number,which:Uint8Array){
 const n=which.length,b=room(e,80+13*n),f=b.f32;f.set(to);f[16]=width;f[17]=spread;f[18]=top;f.set(positions,20)
 const found=e.x.eq_wings_find(b.at+80,n,b.at,b.at+64,b.at+80+12*n);which.set(b.u8.subarray(80+12*n,80+13*n));return found
}
export function turnWings(e:Engine,built:Float32Array,which:Uint8Array|undefined,moves:Float32Array,moving:number,out:Float32Array,from:number){
 const n=built.length/3,b=room(e,256+13*n),f=b.f32,at=b.at+256;f.set(moves);f.set(built,64);if(which)b.u8.set(which,256+12*n)
 e.x.eq_wings_turn(at,which?at+12*n:0,n,b.at,moving,at);out.set(f.subarray(64,64+3*n),from)
}

// The roots of one ring of grass (web/nature/grass-tufts.ts) in the squares that script has
// chosen. `cells` is the pattern, `metres` how far the way is, on a grid.
export function grassRoots(e:Engine,cells:readonly Float32Array[],map:{route:Float32Array,nx:number,nz:number,x0:number,z0:number},step:number,most:number){
 const squares=2048,all=cells.reduce((n,c)=>n+c.length,0),fixed=e.alloc(4*(all+map.route.length),'render'),room=e.alloc(28*squares+16*most,'render'),from:number[]=[]
 let k=0;for(const c of cells){from.push(k/4);fixed.f32.set(c,k);k+=c.length}
 fixed.f32.set(map.route,all);let n=0
 return {
  begin(){n=0},
  // `cell`: which one of the pattern.
  square(cell:number,x:number,z:number,keep:number,own:number,trodden:boolean){
   if(n===squares)return
   const f=room.f32,u=room.u32,at=7*n++;f[at]=x;f[at+1]=z;f[at+2]=keep;f[at+3]=own;u[at+4]=from[cell];u[at+5]=cells[cell].length>>2;u[at+6]=+trodden
  },
  grow(x:number,z:number,out:Float32Array){
   const had=e.x.eq_grass(room.at,n,fixed.at,all>>2,fixed.at+4*all,map.nx,map.nz,map.x0,map.z0,step,x,z,room.at+28*squares,most)
   out.set(room.f32.subarray(7*squares,7*squares+4*had));return had
  },
  free(){fixed.free();room.free()}
 }
}

// How many of the first `all` balls are in sight or nearly, or -1 when one behind the first
// `front` is in sight (web/in-sight.ts). planes: six of four numbers, reach: one for each.
export function rowsInSight(e:Engine,balls:Float32Array,all:number,front:number,planes:Float32Array,reach:Float32Array,near:number){
 const b=room(e,128+16*all),f=b.f32;f.set(planes);f.set(reach,24);f.set(balls.length===4*all?balls:balls.subarray(0,4*all),32)
 return e.x.eq_rows_in_sight(b.at+128,all,Math.min(front,0x7fffffff),b.at,near)|0
}
// The balls of the first n rows of an instanced mesh. shape: the ball of what is drawn, x y z r.
export function ballsOfRows(e:Engine,matrices:Float32Array,n:number,world:ArrayLike<number>,shape:ArrayLike<number>,more:number,balls:Float32Array){
 const b=room(e,80+80*n),f=b.f32,out=20+16*n;f.set(world);f.set(shape,16);f.set(matrices.subarray(0,16*n),20)
 e.x.eq_rows_balls(b.at+80,n,b.at,b.at+64,more,b.at+4*out);balls.set(f.subarray(out,out+4*n))
}
