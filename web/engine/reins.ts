// Script's side of engine/soft/reins.h: the reins that nobody holds.
import type {Matrix4,Vector3} from 'three'
import {ending,type Engine,type Exports,type Looks} from './engine'
import type {EngineBight,EngineNeck,EngineRein} from './neck'
interface Loose{
 eq_reins_make(neck:number,left:number,loose:number,right:number,bars:number):number
 eq_reins_free(r:number):void
 eq_reins_part(r:number,part:number):number
 eq_reins_drop(r:number):void
 eq_reins_lay(r:number):void
}
type Floats=Float32Array<ArrayBuffer>
// Both ends of a bar on the standing horse, the bone that each goes with, and how thick it is there.
export type Bar=[ax:number,ay:number,az:number,with_:number,bx:number,by:number,bz:number,along:number,at:number,bt:number]
export class EngineReins implements Looks{
 private now!:Floats;private readonly x:Exports&Loose;private dx=0;private dy=0;private dz=0
 constructor(private readonly e:Engine,private readonly r:number,private readonly neck:EngineNeck,private readonly straps:readonly [EngineRein,EngineBight,EngineRein]){this.x=e.x as Exports&Loose}
 look(){this.now=this.e.f32(this.x.eq_reins_part(this.r,1),30) as Floats}
 bars(list:readonly Bar[]){this.e.f32(this.x.eq_reins_part(this.r,0),10*list.length).set(list.flat())}
 // Everything before the next pictures is counted from here, so that the numbers stay short.
 private tell(world:Matrix4,bits:readonly Vector3[],floor:ArrayLike<number>|undefined,dt:number){
  const f=this.now,m=world.elements;for(let i=0;i<16;i++)f[i]=m[i]
  f[12]=m[12]-this.dx;f[13]=m[13]-this.dy;f[14]=m[14]-this.dz
  bits.forEach((b,i)=>b.toArray(f,16+3*i));for(let i=0;i<4;i++)f[22+i]=floor?.[i]??0
  f[29]=dt
 }
 // The hands open. go: how fast he goes, in the world.
 drop(world:Matrix4,bits:readonly Vector3[],go:Vector3){
  this.straps[1].still();this.neck.bones();[this.dx,this.dy,this.dz]=world.elements.slice(12,15);this.tell(world,bits,undefined,0);go.toArray(this.now,26)
  this.e.run(()=>this.x.eq_reins_drop(this.r))
 }
 lay(world:Matrix4,bits:readonly Vector3[],floor:ArrayLike<number>|undefined,dt:number){
  this.straps[1].still();this.neck.bones();this.tell(world,bits,floor,dt);this.x.eq_reins_lay(this.r);for(const s of this.straps)s.moved()
 }
}
export function engineReins(neck:EngineNeck,left:EngineRein,loose:EngineBight,right:EngineRein,bars:readonly Bar[]){
 const {e}=neck,r=e.run(x=>(x as Exports&Loose).eq_reins_make(neck.n,left.r,loose.b,right.r,bars.length)),o=e.keep(new EngineReins(e,r,neck,[left,loose,right]),ending('eq_reins_free',r))
 o.bars(bars);return o
}
