// What stands in a place and is not ridden through, engine/physics/field/stands.h: surfaces and round things go in
// once, while the place is loaded, and out come round things on a plan, as few as keep a horse from slipping through.
import {engine,type Block,type Engine} from './engine'
declare module './engine'{interface Exports{
 eq_stands_make():number
 eq_stands_free(s:number):void
 eq_stands_rounds(s:number,at:number,count:number,open:number):void
 eq_stands_surface(s:number,at:number,triangles:number):void
 eq_stands_finish(s:number):number
 eq_stands_all(s:number):number
 eq_stands_near(s:number,x:number,z:number,reach:number,out:number,room:number):number
}}
export type Round=readonly [x:number,z:number,r:number]
const batch=2048 // triangles that go over at once
export class Stands{
 private of:Engine;private at:number;private room:Block;private waiting=0
 // Nothing where there is no engine: then nothing is known to stand there.
 static make(){const e=engine();return e&&new Stands(e)}
 private constructor(e:Engine){this.of=e;this.at=e.run(x=>x.eq_stands_make());this.room=e.alloc(batch*36,'physics')}
 private send(list:readonly Round[],open:number){
  for(let i=0;i<list.length;i+=batch*3){const part=list.slice(i,i+batch*3);this.room.f32.set(part.flat());this.of.run(x=>x.eq_stands_rounds(this.at,this.room.at,part.length,open))}
 }
 rounds(list:readonly Round[]){this.pass();this.send(list,0);return this}
 // Places that are ridden through, whatever lies there.
 keepOpen(list:readonly Round[]){this.pass();this.send(list,1);return this}
 // Three corners, x, height over the ground, z.
 triangle(a:number,b:number,c:number,d:number,e:number,f:number,g:number,h:number,i:number){
  const o=this.waiting*9,r=this.room.f32;r[o]=a;r[o+1]=b;r[o+2]=c;r[o+3]=d;r[o+4]=e;r[o+5]=f;r[o+6]=g;r[o+7]=h;r[o+8]=i;if(++this.waiting===batch)this.pass()
 }
 private pass(){if(this.waiting){this.of.run(x=>x.eq_stands_surface(this.at,this.room.at,this.waiting));this.waiting=0}}
 // Everything that stands there. The engine keeps nothing of it afterwards.
 finish():Round[]{
  this.pass();const n=this.of.run(x=>x.eq_stands_finish(this.at)),f=this.of.f32(this.of.run(x=>x.eq_stands_all(this.at)),n*3),all:Round[]=[]
  for(let i=0;i<n;i++)all.push([f[3*i],f[3*i+1],f[3*i+2]])
  this.of.run(x=>x.eq_stands_free(this.at));this.room.free();return all
 }
}
