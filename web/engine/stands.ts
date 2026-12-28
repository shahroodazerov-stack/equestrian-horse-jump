// What stands in a place and is not ridden through, engine/physics/field/stands.h: surfaces and round things go in
// once, while the place is loaded, and out come round things on a plan, as few as keep a horse from slipping through.
import {engine,type Block,type Engine} from './engine'
declare module './engine'{interface Exports{
 eq_stands_make():number
 eq_stands_free(s:number):void
 eq_stands_rounds(s:number,at:number,count:number,open:number):void
 eq_stands_mesh(s:number,high:number,way:number,x0:number,z0:number,cell:number,nx:number,nz:number,cut:number,cuts:number,corners:number,triangles:number,move:number,far:number):void
 eq_stands_finish(s:number):number
 eq_stands_all(s:number):number
 eq_stands_near(s:number,x:number,z:number,reach:number,out:number,room:number):number
}}
export type Round=readonly [x:number,z:number,r:number]
const batch=8192 // triangles that go over at once
// The hills of a place (web/wild-relief.ts) and the steps cut into them.
export type Hills={h:Float32Array,route:Float32Array,x0:number,z0:number,nx:number,nz:number,cell:number,steps:readonly (readonly number[])[]}
export class Stands{
 private of:Engine;private at:number;private room:Block;private land?:Block;private hills?:Hills
 // Nothing where there is no engine: then nothing is known to stand there.
 static make(){const e=engine();return e&&new Stands(e)}
 private constructor(e:Engine){this.of=e;this.at=e.run(x=>x.eq_stands_make());this.room=e.alloc(64+batch*36,'physics')}
 private send(list:readonly Round[],open:number){
  for(let i=0;i<list.length;i+=batch*3){const part=list.slice(i,i+batch*3);this.room.f32.set(part.flat());this.of.run(x=>x.eq_stands_rounds(this.at,this.room.at,part.length,open))}
 }
 rounds(list:readonly Round[]){this.send(list,0);return this}
 // Places that are ridden through, whatever lies there.
 keepOpen(list:readonly Round[]){this.send(list,1);return this}
 // What is drawn, one triangle after the other, against the ground under it and as far from the way as `far` metres.
 over(hills:Hills){
  const n=hills.h.length,b=this.land=this.of.alloc(4*(2*n+9*hills.steps.length),'physics');b.f32.set(hills.h);b.f32.set(hills.route,n);b.f32.set(hills.steps.flat(),2*n);this.hills=hills;return this
 }
 mesh(corners:Float32Array,move:readonly number[],far:number){
  const g=this.hills!,l=this.land!.at,n=4*g.h.length,to=this.room.at+64
  for(let i=0;i<corners.length;i+=9*batch){
   const part=corners.subarray(i,i+9*batch),f=this.room.f32;f.set(move);f.set(part,16)
   this.of.run(x=>x.eq_stands_mesh(this.at,l,l+n,g.x0,g.z0,g.cell,g.nx,g.nz,l+2*n,g.steps.length,to,part.length/9,this.room.at,far))
  }
 }
 // Everything that stands there. The engine keeps nothing of it afterwards.
 finish():Round[]{
  const n=this.of.run(x=>x.eq_stands_finish(this.at)),f=this.of.f32(this.of.run(x=>x.eq_stands_all(this.at)),n*3),all:Round[]=[]
  for(let i=0;i<n;i++)all.push([f[3*i],f[3*i+1],f[3*i+2]])
  this.of.run(x=>x.eq_stands_free(this.at));this.room.free();this.land?.free();return all
 }
}
