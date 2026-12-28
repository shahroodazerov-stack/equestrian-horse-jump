// The way over the fences of a course with the engine's own poles, cups, wings and walls, engine/physics/fence/course.h.
// It takes the gates and gives the answers of web/physics/over.ts, so one can stand where the other stood.
import {engine,type Engine} from './engine'
import type {Told} from '../physics/over'
declare module './engine'{interface Exports{
 eq_course_make():number
 eq_course_free(c:number):void
 eq_course_gates(c:number):number
 eq_course_state(c:number):number
 eq_course_clear(c:number):void
 eq_course_step(c:number,gates:number):number
 eq_course_keep(c:number):number
 eq_course_kept(c:number):number
 eq_course_back(c:number):void
 eq_course_lost(c:number):number
 eq_course_pose(c:number,gate:number):number
}}
const words=49
export class Fences{
 private of:Engine;private at:number;private n:number
 // gates: gatesOf(course,built,floor,gateWords)
 static make(gates:ArrayBuffer){const e=engine();return e&&new Fences(e,gates)}
 private constructor(e:Engine,gates:ArrayBuffer){
  this.of=e;this.n=gates.byteLength/4/words;this.at=e.run(x=>x.eq_course_make())
  e.f32(e.run(x=>x.eq_course_gates(this.at)),gates.byteLength/4).set(new Float32Array(gates))
 }
 step(s:Float32Array):Told{
  this.of.f32(this.of.run(x=>x.eq_course_state(this.at)),64).set(s.subarray(0,64))
  const a=this.of.run(x=>x.eq_course_step(this.at,this.n)),f=this.of.f32(a,9),n=new Int32Array(f.buffer,f.byteOffset,9)
  return {gate:n[0],down:n[1],touched:n[2],blow:[f[3],f[4],f[5]],hard:f[6],behind:f[7],low:n[8]}
 }
 // A snapshot: a few words, and 100 KB for each fence that something is going on at.
 keep(){const bytes=this.of.run(x=>x.eq_course_keep(this.at));return new Uint32Array(this.of.f32(this.of.run(x=>x.eq_course_kept(this.at)),bytes/4).slice().buffer)}
 back(kept:Uint32Array){new Uint8Array(this.of.f32(this.of.run(x=>x.eq_course_kept(this.at)),kept.length).buffer,this.of.run(x=>x.eq_course_kept(this.at)),kept.byteLength).set(new Uint8Array(kept.buffer));this.of.run(x=>x.eq_course_back(this.at))}
 // Not 0: something had no room in the last step.
 get lost(){return this.of.run(x=>x.eq_course_lost(this.at))}
 clear(){this.of.run(x=>x.eq_course_clear(this.at))}
 free(){this.of.run(x=>x.eq_course_free(this.at))}
}
