// Script's side of engine/anim/locks.h: every lock of a tail along the lines that web/tail.ts has found.
import type {Bar} from '../clearance'
import {engine,type Engine,type Exports} from './engine'
interface Locks{
 locks_make(count:number,joints:number,fine:number,lines:number,curves:number):number
 locks_part(l:number,part:number):number
 locks_ready(l:number):void
 locks_lay(l:number):void
 locks_free(l:number):void
}
// As LocksIn in C++, number by number.
const names=['open','gale','fans','bursts','soaked','damp','wet','held','puffs','frays','trails','step','keeps','air0','air1','stirs','wind','sx','sy','dockZ','back','rise'] as const
const WAVE=0,SLOW=12,NAMED=16,HOCK=NAMED+names.length,SITS=HOCK+4,BARS=SITS+17,FLAGS=BARS+60
export type Now=Record<typeof names[number],number>
export class TailLocks{
 // For three.js. New ones whenever the memory grows, see web/engine/engine.ts.
 position!:Float32Array<ArrayBuffer>;normal!:Float32Array<ArrayBuffer>;flow!:Float32Array<ArrayBuffer>;curves!:Float32Array<ArrayBuffer>;ends!:Float32Array<ArrayBuffer>
 moved=()=>{}
 private middle!:Float32Array;private spun!:Float32Array;private cross!:Float32Array;private in!:Float32Array;private flags!:Int32Array
 private x:Exports&Locks
 constructor(private e:Engine,private l:number,private count:number,private joints:number,private fine:number,private lines:number){this.x=e.x as Exports&Locks}
 private at(i:number,n:number){return this.e.f32(this.x.locks_part(this.l,i),n) as Float32Array<ArrayBuffer>}
 look(){
  const {count,joints,fine,lines}=this,verts=9*count*joints
  this.position=this.at(6,verts);this.normal=this.at(7,verts);this.flow=this.at(8,verts);this.curves=this.at(9,8*count*joints);this.ends=this.at(10,3*count)
  this.middle=this.at(4,3*(fine+1));this.spun=this.at(3,3*(fine+1)*lines);this.cross=this.at(5,9*(fine+1));this.in=this.at(11,FLAGS);this.flags=new Int32Array(this.in.buffer,this.in.byteOffset+4*FLAGS,2);this.moved()
 }
 // How each place of each lock was given, once: 30 numbers and 3 steps a place, 6 numbers a lock.
 ready(given:ArrayLike<number>,steps:ArrayLike<number>,locks:readonly (readonly number[])[]){
  this.at(0,given.length).set(given);new Int32Array(this.in.buffer,this.x.locks_part(this.l,1),steps.length).set(steps);const own=this.at(2,6*this.count);locks.forEach((l,i)=>own.set(l,6*i));this.x.locks_ready(this.l)
 }
 lay(t:number,now:Now,lines:{middle:Float64Array,spun:Float64Array,cross:Float64Array},hocks:readonly {x:number,y:number}[],sits:readonly number[],bars:readonly Bar[],ropes:boolean,whole:boolean){
  this.middle.set(lines.middle);this.spun.set(lines.spun);this.cross.set(lines.cross)
  const {sin,cos}=Math,f=this.in;let i=WAVE;for(const w of [4.2,10,3.7,9,7.1,11.3]){f[i++]=cos(w*t);f[i++]=sin(w*t)}
  f[SLOW]=sin(1.7*t);f[SLOW+1]=cos(1.7*t);f[SLOW+2]=sin(1.3*t);f[SLOW+3]=cos(1.3*t)
  for(let k=0;k<names.length;k++)f[NAMED+k]=now[names[k]]
  f[HOCK]=hocks[0].x;f[HOCK+1]=hocks[0].y;f[HOCK+2]=hocks[1].x;f[HOCK+3]=hocks[1].y
  for(let k=0;k<17;k++)f[SITS+k]=sits[Math.min(15,k)]
  for(let k=0,o=BARS;k<6;k++){const {a:p,delta:d,inverse,radius,taper,side}=bars[k];f[o++]=p.x;f[o++]=p.y;f[o++]=p.z;f[o++]=d.x;f[o++]=d.y;f[o++]=d.z;f[o++]=inverse;f[o++]=radius;f[o++]=taper;f[o++]=side}
  this.flags[0]=+ropes;this.flags[1]=+whole;this.x.locks_lay(this.l)
 }
}
export function tailLocks(count:number,joints:number,fine:number,lines:number){
 const e=engine();if(!e)return
 const l=e.run(x=>(x as Exports&Locks).locks_make(count,joints,fine,lines,1))
 return e.keep(new TailLocks(e,l,count,joints,fine,lines),x=>(x as Exports&Locks).locks_free(l))
}
