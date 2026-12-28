// What the drawing side of the engine (engine/render/web) offers to script. Arrays over its memory
// are asked for anew each time, because growing the memory leaves the old ones empty.
import {engine as whole,type Exports} from '../engine'
declare module '../engine'{interface Exports{
 render_lamps_room(lamps:number):number
 render_lamps_layout(small:number):number
 render_lamps_build(lamps:number,small:number,x0:number,y0:number,z0:number,x1:number,y1:number,z1:number):number
 render_lamps_things(triangles:number):number
 render_lamps_rows(place:number):number
 render_lamps_report():number
 render_lamps_dim(place:number,share:number):void
 render_lamps_move(place:number,slot:number,on:number):void
 render_lamps_free(place:number):void
 render_lamps_irradiance(place:number,x:number,y:number,z:number,nx:number,ny:number,nz:number):number
 render_bounced_room(kind:number,count:number):number
 render_bounced_build(numbers:number,lamps:number):number
 render_pieces_build(position:number,normal:number,uv:number,more:number,weight:number,extras:number,vertices:number,index:number,count:number,prune:number):number
 render_lens():number
 render_lens_set():void
 render_pieces_choose(pieces:number,fours:number,world:number,backs:number,margin:number,bytes:number,starts:number,counts:number):number
 render_pieces_level(pieces:number,fours:number,metres:number,bytes:number,starts:number,counts:number):number
}}
export type Render=Exports
export const engine=():Render|undefined=>whole()?.x
export const floats=(e:Render,at:number,n:number)=>new Float32Array(e.memory.buffer,at,n)
export const words=(e:Render,at:number,n:number)=>new Uint32Array(e.memory.buffer,at,n)
