// Script's side of engine/soft/flesh.h: what hangs loose on a horse swings by its own weight. web/horse/muscles.ts has the same as formulas of
// the stride. That is what a picture out of the blue shows and what this begins with.
import type {Matrix4,Skeleton} from 'three'
import {shakeAt,type Shake} from '../horse/muscles'
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
import {canonicalSkeleton,type EngineSkeleton} from './skeleton'
interface Fleshes{eq_flesh_make(lumps:number,bones:number):number,eq_flesh_free(f:number):void,eq_flesh_part(f:number,part:number):number,eq_flesh_bind?(f:number,skel:number):void,eq_flesh_step(f:number):void}
// Where it is and on which joint, how often it swings in a second and how soon it is still, how much it feels of its bone up and to the side, how far
// it may go, what it gets of a blow on each foot (left and right in front, left and right behind) and how much later.
// A belly full of hay swings slowly and for long, the hard end of a thigh fast and briefly.
type Lump={up:Shake,side?:Shake,joint:string,at:readonly [number,number,number],hertz:number,damp:number,feels:readonly [number,number],most:number,blow:readonly [number,number,number,number],late:number}
export const lumps:readonly Lump[]=[
 {up:'bellyUp',side:'bellySide',joint:'Spine',at:[-.08,1.02,0],hertz:3.1,damp:.24,feels:[.27,.12],most:.040,blow:[.016,.016,.020,.020],late:.022},
 {up:'quartersLeft',joint:'LHHip',at:[-.80,1.13,-.2],hertz:6.5,damp:.13,feels:[.13,0],most:.016,blow:[0,0,.095,.010],late:.016},
 {up:'quartersRight',joint:'RHHip',at:[-.80,1.13,.2],hertz:6.5,damp:.13,feels:[.13,0],most:.016,blow:[0,0,.010,.095],late:.016},
 {up:'armLeft',joint:'LFUpper',at:[.575,1.15,-.2],hertz:7.5,damp:.14,feels:[.06,0],most:.016,blow:[.070,.008,0,0],late:.012},
 {up:'armRight',joint:'RFUpper',at:[.575,1.15,.2],hertz:7.5,damp:.14,feels:[.06,0],most:.016,blow:[.008,.070,0,0],late:.012},
 {up:'throat',joint:'Nape',at:[1.00,1.66,0],hertz:5,damp:.15,feels:[.11,0],most:.016,blow:[.040,.040,0,0],late:.028},
 {up:'breast',joint:'Spine',at:[.80,1.20,0],hertz:6,damp:.15,feels:[.18,0],most:.018,blow:[.060,.060,0,0],late:.016}
]
const feet=['LFFoot','RFFoot','LHFoot','RHFoot'],soles=[[.699,0,-.167],[.699,0,.167],[-.710,0,-.167],[-.710,0,.167]]
export class EngineFlesh implements Looks{
 private out!:Float32Array;private joint!:Float32Array;private world!:Float32Array;private seconds!:Float64Array;private x:Exports&Fleshes
 private atUp=Int32Array.from(lumps,l=>shakeAt(l.up))
 private atSide=Int32Array.from(lumps,l=>l.side?shakeAt(l.side):-1)
 private skel?:EngineSkeleton
 constructor(private e:Engine,private f:number,private bones:Skeleton['bones']){
  this.x=e.x as Exports&Fleshes
  if(typeof this.x.eq_flesh_bind==='function'){
   this.skel=canonicalSkeleton(e,bones)
   if(this.skel)this.x.eq_flesh_bind(f,this.skel.ptr)
  }
 }
 private part(i:number,n:number){return this.e.f32(this.x.eq_flesh_part(this.f,i),n)}
 look(){this.out=this.part(3,24);this.world=this.part(5,16);this.joint=this.part(6,16*this.bones.length);this.seconds=new Float64Array(this.x.memory.buffer,this.x.eq_flesh_part(this.f,4),1)}
 ready(){
  const of=(name:string)=>this.bones.findIndex(b=>b.name===name)
  this.part(0,14*lumps.length).set(lumps.flatMap(l=>[...l.at,l.hertz,l.damp,...l.feels,l.most,...l.blow,l.late,Math.max(0,of(l.joint))]))
  new Int32Array(this.x.memory.buffer,this.x.eq_flesh_part(this.f,1),4).set(feet.map(of));this.part(2,12).set(soles.flat())
 }
 // work: the numbers of muscles.ts. Those that shake are read for the start and written.
 step(t:number,world:Matrix4,work:Float32Array){
  const out=this.out,up=this.atUp,side=this.atSide,n=up.length
  for(let i=0;i<n;i++){out[2*i]=work[up[i]];const s=side[i];out[2*i+1]=s<0?0:work[s]}
  if(!this.skel){
   const bones=this.bones,joint=this.joint
   for(let i=0;i<bones.length;i++)joint.set(bones[i].matrix.elements,16*i)
  }
  this.world.set(world.elements);this.seconds[0]=t;this.x.eq_flesh_step(this.f)
  for(let i=0;i<n;i++){work[up[i]]=out[2*i];const s=side[i];if(s>=0)work[s]=out[2*i+1]}
 }
}
export function engineFlesh(bones:Skeleton['bones']){
 const e=engine();if(!e)return
 const f=e.run(x=>(x as Exports&Fleshes).eq_flesh_make(lumps.length,bones.length)),o=e.keep(new EngineFlesh(e,f,bones),ending('eq_flesh_free',f));o.ready();return o
}
