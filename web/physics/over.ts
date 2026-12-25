// The page's side of sim/world/over.h: the way over a fence where the poles decide.
import {groundAt,type Course} from '../../content/courses'
import {floorAt} from '../arena/fence-floor'
import {polesAt,rowOf} from '../arena/fence-style'
// The numbers of over::Gate, in their order. The ride gets the same ones, so both
// build the same fence to the last bit. Rides before 30 know nothing of what lies on the
// ground, and their poles turn by a simpler law (whirl() in fence.h): their gate ends after the boards.
export const gateWords=49,shortGate=26,mostLines=3
// The poles of each fence as a ride keeps them: rows in front, rows behind, how high the
// filling stands, and height, breadth, thickness and mass of each board. A fence that is
// built in another way next year leaves the old rides as they were.
export const builtOf=(c:Course):number[][]=>c.g.map(g=>g.k===1?rowOf(polesAt(c,g)):[])
// What stands and lies on the ground there, for rides from 30 on.
export const floorsOf=(c:Course):number[][]=>c.g.map(g=>g.k===1?[...floorAt(c,g)]:[])
export function gatesOf(c:Course,built=builtOf(c),floor?:number[][],gateWords=shortGate){
 const all=new ArrayBuffer(4*gateWords*c.g.length),f=new Float32Array(all),n=new Int32Array(all)
 c.g.forEach((g,i)=>{
  const a=gateWords*i,hills=c.mode===2;f.set([g.p[0],g.p[1],g.d[0],g.d[1],g.w,g.l,g.h],a)
  if(g.k===1){const [front,back,room,...hung]=built[i];n[a+7]=front;n[a+8]=back;f[a+9]=room;n[a+13]=hung.length/4;f.set(hung,a+14)}
  const low=floor?.[i];if(g.k===1&&low){f.set(low.slice(0,3),a+26);n[a+29]=(low.length-3)/6;f.set(low.slice(3),a+30);n[a+48]=1}
  n[a+10]=c.circuit?.sand?1:0;f[a+11]=hills?groundAt(c,...g.p):0;n[a+12]=hills?1:0
 })
 return all
}
// What over::step says of one tick.
export type Told={gate:number,down:number,touched:number,blow:[number,number,number],hard:number,behind:number,low:number}
type Out={memory:WebAssembly.Memory,over_gate(i:number):number,over_state():number,over_clear():void,over_step(n:number):number}
// The ride's side of it on its own, for the bench and the tests.
export class Over{
 private o:Out;private n:number
 constructor(module:WebAssembly.Module,c:Course,built?:number[][],floor?:number[][]){
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out;this.n=c.g.length
  putGates(this.o,c,built,floor);this.o.over_clear()
 }
 step(s:Float32Array):Told{
  const b=this.o.memory.buffer;new Float32Array(b,this.o.over_state(),64).set(s.subarray(0,64))
  const a=this.o.over_step(this.n)/4,f=new Float32Array(b),n=new Int32Array(b)
  return {gate:n[a],down:n[a+1],touched:n[a+2],blow:[f[a+3],f[a+4],f[a+5]],hard:f[a+6],behind:f[a+7],low:n[a+8]}
 }
}
export function putGates(o:Pick<Out,'memory'|'over_gate'>,c:Course,built?:number[][],floor?:number[][]){new Uint8Array(o.memory.buffer).set(new Uint8Array(gatesOf(c,built,floor,gateWords)),o.over_gate(0))}
