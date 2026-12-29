// Script's side of engine/anim/stirrup_leather.h: the leather between the saddle and the iron.
import type {BufferAttribute,BufferGeometry,Quaternion,Vector3} from 'three'
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
interface Leathers{eq_leather_make(links:number):number,eq_leather_free(l:number):void,eq_leather_part(l:number,part:number):number,eq_leather_lay(l:number,side:number,hangs:number):void}
type Floats=Float32Array<ArrayBuffer>
export class EngineLeather implements Looks{
 private at!:Floats;private iron!:Floats;private readonly x:Exports&Leathers
 constructor(private readonly e:Engine,private readonly l:number,private readonly links:number,private readonly g:BufferGeometry){this.x=e.x as Exports&Leathers}
 look(){
  const part=(i:number,n:number)=>this.e.f32(this.x.eq_leather_part(this.l,i),n) as Floats;this.at=part(0,3*this.links);this.iron=part(1,4)
  for(const [name,i] of [['position',2],['normal',3]] as const){const a=this.g.getAttribute(name) as BufferAttribute;a.array=part(i,3*a.count);a.needsUpdate=true}
 }
 // Through these places. side: which way is away from the horse. iron: how the iron is turned, if the strap hangs in it.
 lay(at:readonly Vector3[],side:number,iron?:Quaternion){
  for(let i=0;i<at.length;i++)at[i].toArray(this.at,3*i);iron?.toArray(this.iron)
  this.x.eq_leather_lay(this.l,side,+!!iron);const a=this.g.attributes;a.position.needsUpdate=a.normal.needsUpdate=true
 }
}
export function engineLeather(links:number,g:BufferGeometry){
 const e=engine();if(!e)return
 const l=e.run(x=>(x as Exports&Leathers).eq_leather_make(links));return e.keep(new EngineLeather(e,l,links,g),ending('eq_leather_free',l))
}
