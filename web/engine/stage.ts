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
 eq_grass(look:number,squares:number,count:number,pattern:number,ends:number,roots:number,metres:number,nx:number,nz:number,x0:number,z0:number,step:number,out:number,most:number):number
 eq_hang(cloths:number,count:number,columns:number,rows:number,seconds:number,positions:number,normals:number):void
 eq_grass_find(look:number,known:number,cells:number,out:number,most:number,missing:number,room:number):number
 eq_ripple(rest:number,room:number,splashes:number,count:number,seconds:number,corners:number,positions:number,normals:number,colours:number):number
 eq_spray(plumes:number,count:number,damp:number,grain:number,out:number,room:number):number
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

// Cloths around the ring that hang and move in one breeze (Cloth in engine/stage/stage.h), all of one mesh. The arrays of the
// picture lie in the engine from then on.
export type ClothShape={x:number,y:number,z:number,s:number,c:number,width:number,phase:number,use?:number,lot?:number,kind:'tied'|'rail'|'hung'}
export function hanging(e:Engine,cloths:readonly ClothShape[],columns:number,rows:number,position:Attribute,normal:Attribute){
 const n=cloths.length*(columns+1)*(rows+1)*3,list=e.alloc(40*cloths.length,'anim'),out=e.alloc(8*n,'anim')
 if(position.array.length!==n||normal.array.length!==n)throw Error('The cloths do not fit their arrays')
 cloths.forEach((q,i)=>{list.f32.set([q.x,q.y,q.z,q.s,q.c,q.width,q.phase,q.use??.5,q.lot??.5],10*i);list.u32[10*i+9]=['tied','rail','hung'].indexOf(q.kind)})
 lend(position,out,0,n);lend(normal,out,n,n)
 return {
  move(seconds:number){e.x.eq_hang(list.at,cloths.length,columns,rows,seconds,out.at,out.at+4*n)},
  free(){list.free();out.free()}
 }
}

// Open water in a pool (web/open-water.ts). `rest`: for each corner x, z, its height at rest and how freely it moves, one run after
// the other. Positions, normals and colours live in the engine from then on, with what they hold now.
export function rippling(e:Engine,rest:readonly Float32Array[],position:Attribute,normal:Attribute,colour:Attribute){
 const n=rest[0].length,room=n+3&~3,most=16,still=e.alloc(16*room+12*most,'anim'),out=e.alloc(40*n,'anim')
 rest.forEach((r,i)=>still.f32.set(r,i*room))
 ;([[position,0,3],[normal,3,3],[colour,6,4]] as const).forEach(([a,from,size])=>{const was=Float32Array.from(a.array);lend(a,out,from*n,size*n);out.f32.set(was,from*n)})
 return {
  // True when there is foam on it.
  draw(seconds:number,hits:readonly {x:number,z:number,tick:number}[],tick:number){
   const f=still.f32,count=Math.min(most,hits.length)
   for(let i=0,k=4*room;i<count;i++){const h=hits[i];f[k++]=h.x;f[k++]=h.z;f[k++]=(tick-h.tick)/120}
   return !!e.x.eq_ripple(still.at,room,still.at+16*room,count,seconds,n,out.at,out.at+12*n,out.at+24*n)
  },
  free(){still.free();out.free()}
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
// chosen. `cells` is the pattern, `ends` how far from the camera each root is there, `route` how far the way is, on a grid.
export function grassRoots(e:Engine,cells:readonly Float32Array[],ends:readonly Float32Array[],map:{route:Float32Array,nx:number,nz:number,x0:number,z0:number},step:number,most:number){
 const squares=2048,all=cells.reduce((n,c)=>n+c.length,0),fixed=e.alloc(4*(all*5/4+map.route.length),'render'),room=e.alloc(32*squares+16*most,'render')
 // The lens and the ring, where the roots of each cell begin, and what is known of the squares (GrassLook and GrassPatch in engine/stage/stage.h).
 const asked=64*64,known=e.alloc(248+512+24*asked,'render'),begin=248/4
 let k=0;cells.forEach((c,i)=>{known.u32[begin+2*i]=k/4;known.u32[begin+2*i+1]=c.length>>2;fixed.f32.set(c,k);fixed.f32.set(ends[i],all+k/4);k+=c.length})
 fixed.f32.set(map.route,all*5/4);let n=0
 return {
  // Chooses the squares that this lens sees. `tell` says what never changes about one, when it is met for the first time.
  find(sides:Float64Array,x:number,z:number,ring:{cell:number,reach:number,full:number},stalks:boolean,sinks:boolean,slack:number,tell:(a:number,b:number)=>{y:number,way:number,own:number,wet:boolean}){
   const look=known.f64;look.set(sides,0);look[24]=x;look[25]=z;look[26]=ring.cell;look[27]=ring.reach;look[28]=ring.full;look[29]=slack;known.u32[60]=+stalks;known.u32[61]=+sinks
   for(;;){
    n=e.x.eq_grass_find(known.at,known.at+760,known.at+248,room.at,squares,room.at,squares)|0;if(n>=0)return
    const f=known.f32,i=known.i32,u=known.u32,list=room.i32.slice(0,-2*n)
    for(let k=0;k<list.length;k+=2){const a=list[k],b=list[k+1],q=tell(a,b),at=190+6*((b&63)*64+(a&63));i[at]=a;i[at+1]=b;f[at+2]=q.y;f[at+3]=q.way;f[at+4]=q.own;u[at+5]=q.wet?2:1}
   }
  },
  // For the same lens.
  grow(out:Float32Array){
   const had=e.x.eq_grass(known.at,room.at,n,fixed.at,fixed.at+4*all,all>>2,fixed.at+5*all,map.nx,map.nz,map.x0,map.z0,step,room.at+32*squares,most)
   out.set(room.f32.subarray(8*squares,8*squares+4*had));return had
  },
  free(){fixed.free();room.free();known.free()}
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
// The sand that hoofs throw up (web/spray.ts). Eleven numbers for each plume lie in `plumes`, the first two and the last whole ones.
export const plumeSize=11
const plumeU32=new WeakMap<ArrayBufferLike,Uint32Array>()
export function sprayed(e:Engine,plumes:Float32Array,count:number,damp:number,grain:readonly number[],matrices:Float32Array,colours:Float32Array,first:number,most:number){
 const words=plumeSize*count,at=12+4*words,b=room(e,at+76*most),f=b.f32,u=b.u32;f[0]=grain[0];f[1]=grain[1];f[2]=grain[2]
 let src=plumeU32.get(plumes.buffer)
 if(!src){src=new Uint32Array(plumes.buffer);plumeU32.set(plumes.buffer,src)}
 const off=plumes.byteOffset>>>2
 for(let i=0;i<words;i++)u[3+i]=src[off+i]
 const n=e.x.eq_spray(b.at+12,count,damp,b.at,b.at+at,most),from=at/4
 matrices.set(f.subarray(from,from+16*n),16*first);colours.set(f.subarray(from+16*most,from+16*most+3*n),3*first);return n
}
