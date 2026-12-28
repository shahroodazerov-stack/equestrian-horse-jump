// Script's side of engine/anim/tail.h: a horse's tail from the dock to what three.js draws. Script says once how the
// hair is divided, and in each picture what the horse does. web/tail.ts has the same in script.
import type {Matrix4,Object3D,Vector3} from 'three'
import type {Bar} from '../clearance'
import type {Gaits} from '../horse/gait-trunk'
import {still} from '../horse/tail-ropes'
import {ending,engine,type Engine,type Errand,type Exports} from './engine'
interface Tails{
 eq_tail_make(count:number,joints:number,wisps:number,which:number,low:number,level:number,ropes:number,full:number):number
 eq_tail_free(t:number):void
 eq_tail_part(t:number,part:number):number
 eq_tail_ready(t:number):void
 eq_tail_begin(t:number):number
 eq_tail_lay(t:number,errand:number):void
}
type Air=(seconds:number)=>readonly [x:number,v:number]
type Floats=Float32Array<ArrayBuffer>
type Shorts=Int16Array<ArrayBuffer>
// One place of the flesh that the hair may not go into, on the standing horse: a capsule, and the joint that carries it.
export type Flesh={joint:Object3D,a:readonly number[],b:readonly number[],half:number}
export type Given={
 count:number,joints:number,which:number,low:boolean,level:boolean,full:number
 places:ArrayLike<number>,steps:ArrayLike<number>,locks:readonly (readonly number[])[]  // 30 numbers and 3 steps a place, 6 numbers a lock
 wisps:readonly (readonly number[])[]                                                  // 9 numbers each, Wisp in tail.h
 reach:readonly number[],root:readonly [number,number],rest:Vector3
 dock:Object3D,horse:Object3D|undefined,pelvis:Object3D|undefined,flesh:readonly Flesh[]|undefined,air:Air|undefined
}
// TailNow in C++, number by number.
const names=['speed','phase','k','bend','seek','receive','touch','lead','pitch','x','y','z','flight','prepare','gathering','clamp','flag','swish','lay','open','still','walk','trot','canter','gallop','turning','calmed','wet','near','moves'] as const
export type Now=Omit<Record<typeof names[number],number>,keyof Gaits|'moves'>
const HOCK=names.length,TRUNK=HOCK+4,GROUP=TRUNK+16,JOINTS=GROUP+16,BARS=JOINTS+80,WIND=BARS+60,WINDS=31,FLOOR=WIND+2*WINDS,SIZE=FLOOR+5,WAY=3/120
export class EngineTail{
 // For three.js. The locks are laid while script goes on, so nobody may read these before errand.end(). New ones whenever the memory grows, see keep() in engine.ts.
 // position, normal and flow are those of a band under each lock: two corners at every second joint and at the last one.
 position!:Floats;normal!:Shorts;flow!:Shorts;curves!:Floats;ends!:Floats
 readonly corners:number
 moved=()=>{}
 private wide!:Float64Array;private now!:Float32Array;private x:Exports&Tails
 constructor(private e:Engine,private t:number,private g:Given,readonly errand:Errand){this.x=e.x as Exports&Tails;this.corners=2*g.count*((g.joints>>1)+1)}
 private at(i:number,n:number){return this.e.f32(this.x.eq_tail_part(this.t,i),n) as Floats}
 look(){
  const {count,joints}=this.g,shorts=(i:number)=>new Int16Array(this.x.memory.buffer as ArrayBuffer,this.x.eq_tail_part(this.t,i),4*this.corners)
  this.position=this.at(10,3*this.corners);this.normal=shorts(11);this.flow=shorts(12);this.curves=this.at(13,8*count*joints);this.ends=this.at(14,3*count)
  this.wide=new Float64Array(this.x.memory.buffer,this.x.eq_tail_part(this.t,8),33);this.now=this.at(9,SIZE);this.moved()
 }
 ready(){
  const {g,x,t}=this
  this.at(0,g.places.length).set(g.places);new Int32Array(x.memory.buffer,x.eq_tail_part(t,1),g.steps.length).set(g.steps)
  const own=this.at(2,6*g.count),wisps=this.at(3,9*g.wisps.length);g.locks.forEach((l,i)=>own.set(l,6*i));g.wisps.forEach((w,i)=>wisps.set(w,9*i))
  this.at(4,16).set(g.reach);this.at(5,2).set(g.root);g.rest.toArray(this.at(6,3))
  if(g.flesh){const f=this.at(7,35);g.flesh.forEach(({a,b,half},i)=>f.set([...a,...b,half],7*i))}
  x.eq_tail_ready(t)
 }
 // hocks: the left one, then the right one. bars: what the hair goes round between the hind legs.
 // floor: off his feet, which way the ground looks where he lies and how far it is over the place of the horse, and
 // how far the muscles have let go since, as web/horse/lying.ts has it.
 lay(clock:number,n:Now,gait:Gaits,hocks:readonly {x:number,y:number}[],bars:readonly Bar[],floor?:ArrayLike<number>){
  this.errand.end();const {g,now:f,wide}=this,{dock,horse,pelvis,flesh}=g,trunk=dock.parent!;let i=0
  // Seconds, and the many of a clock that has not come yet, are the same to it.
  for(const k of names)f[i++]=k==='moves'?+!!pelvis:k==='touch'?Math.max(-99,Math.min(99,n.touch)):(k in gait?gait[k as keyof Gaits]:n[k as keyof Now])
  f[HOCK]=hocks[0].x;f[HOCK+1]=hocks[0].y;f[HOCK+2]=hocks[1].x;f[HOCK+3]=hocks[1].y
  if(pelvis){
   for(const o of [trunk,dock])if(o.matrixAutoUpdate)o.updateMatrix()
   f.set(trunk.matrix.elements,TRUNK);f.set(dock.matrix.elements,GROUP)
   if(flesh)flesh.forEach(({joint},k)=>f.set(joint.matrix.elements,JOINTS+16*k));else f.set(pelvis.matrix.elements,JOINTS+64)
  }
  for(let k=0,o=BARS;k<6;k++){const {a:p,delta:d,inverse,radius,taper,side}=bars[k];f[o++]=p.x;f[o++]=p.y;f[o++]=p.z;f[o++]=d.x;f[o++]=d.y;f[o++]=d.z;f[o++]=inverse;f[o++]=radius;f[o++]=taper;f[o++]=side}
  for(let k=0;k<5;k++)f[FLOOR+k]=floor?.[k]??0
  wide[0]=clock
  if(flesh&&horse){
   horse.updateWorldMatrix(true,false);dock.updateWorldMatrix(true,false)
   wide.set(horse.matrixWorld.elements,1);wide.set(dock.matrixWorld.elements,17)
  }
  const anew=this.x.eq_tail_begin(this.t);if(flesh)for(let k=0;k<(anew?WINDS:1);k++){const w=(g.air??still)(clock-WAY*k);f[WIND+2*k]=w[0];f[WIND+2*k+1]=w[1]}
  this.x.eq_tail_lay(this.t,this.errand.at);this.errand.begun()
 }
}
export function engineTail(g:Given){
 const e=engine();if(!e)return
 const t=e.run(x=>(x as Exports&Tails).eq_tail_make(g.count,g.joints,g.wisps.length,g.which,+g.low,+g.level,+!!g.flesh,g.full)),errand=e.errand()
 const o=e.keep(new EngineTail(e,t,g,errand),ending('eq_tail_free',t),errand)
 o.ready();return o
}
