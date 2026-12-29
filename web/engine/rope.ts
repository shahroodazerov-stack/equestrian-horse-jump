// Script's side of engine/soft/rope.h: a lead rope with a weight, and its three strands. It is worked out and laid on the second core.
import type {BufferAttribute,BufferGeometry,Color,Vector3} from 'three'
import {ending,engine,lateOf,type Engine,type Errand,type Exports,type Looks} from './engine'
interface Ropes{eq_rope_make(rows:number,ring:number):number,eq_rope_free(r:number):void,eq_rope_part(r:number,part:number):number,eq_rope_lay(r:number,errand:number):void}
type Floats=Float32Array<ArrayBuffer>
// thick: half its width. lay: metres for one turn of a strand. hangs: metres of it below the fist.
export type Twine={thick:number,lay:number,hangs:number,colour:Color,second:Color}
const named=[['position',2],['normal',3],['color',4]] as const
export class EngineRope implements Looks{
 private now!:Floats;private wound!:Floats;private readonly x:Exports&Ropes;private clock=NaN;private seen=-1
 constructor(private readonly e:Engine,private readonly r:number,private readonly places:number,private readonly g:BufferGeometry,private readonly errand:Errand){this.x=e.x as Exports&Ropes}
 private at(i:number,n:number){return this.e.f32(this.x.eq_rope_part(this.r,i),n) as Floats}
 look(){this.now=this.at(1,21);this.wound=this.at(5,1);for(const [name,i] of named){const a=this.g.getAttribute(name) as BufferAttribute;a.array=this.at(i,3*this.places);a.needsUpdate=true}}
 still(){this.errand.end()}
 ready(o:Twine){this.at(0,9).set([o.thick,o.lay,o.hangs,...o.colour.toArray(),...o.second.toArray()])}
 // t: the second it is. Without one, or after a gap, it hangs still, as the formula has it.
 lay(from:Vector3,into:Vector3,out:Vector3,long:number,swing:Vector3,spare?:readonly [Vector3,Vector3],t=NaN){
  this.errand.end();const f=this.now,dt=t-this.clock;this.clock=t
  from.toArray(f,0);into.toArray(f,3);out.toArray(f,6);f[9]=long;swing.toArray(f,10);spare?.[0].toArray(f,13);spare?.[1].toArray(f,16);f[19]=+!!spare;f[20]=dt>=0&&dt<.12?dt:-1
  // Its colours go with the strands, and those stay as they are until it is much longer or shorter.
  const a=this.g.attributes;if(this.wound[0]!==this.seen){this.seen=this.wound[0];a.color.needsUpdate=true}
  this.e.run(()=>this.x.eq_rope_lay(this.r,this.errand.at));this.errand.begun();a.position.needsUpdate=a.normal.needsUpdate=true
 }
}
export function engineRope(g:BufferGeometry,rows:number,ring:number,twine:Twine){
 const e=engine();if(!e)return
 const r=e.run(x=>(x as Exports&Ropes).eq_rope_make(rows,ring)),errand=e.errand(),o=e.keep(new EngineRope(e,r,(rows+1)*(ring+1),g,errand),ending('eq_rope_free',r),errand)
 o.ready(twine);for(const [name] of named)lateOf(g.getAttribute(name) as BufferAttribute,'array',errand);return o
}
