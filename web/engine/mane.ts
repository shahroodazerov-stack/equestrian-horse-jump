// Script's side of engine/soft/mane.h: the locks of a loose mane, which have weight there. Script lays them out on the standing horse
// (web/horse/mane-strands.ts) and says in each picture how he stands and what he does.
import type {DataTexture,Matrix4,SkinnedMesh} from 'three'
import type {Stride} from '../horse/hair-swing'
import {ending,engine,lateOf,type Engine,type Errand,type Exports,type Looks} from './engine'
import {canonicalSkeleton,type EngineSkeleton} from './skeleton'
interface Manes{
 eq_mane_make(rows:number,crest:number,n:number,bones:number):number
 eq_mane_free(m:number):void
 eq_mane_part(m:number,part:number):number
 eq_mane_bind?(m:number,skel:number):void
 eq_mane_ready(m:number,root:number,end:number,air:number,pace:number):void
 eq_mane_lay(m:number,errand:number):void
}
type Floats=Float32Array<ArrayBuffer>
export type Laid={
 rows:number,crest:number,n:number,step:Float32Array,own:Float32Array,half:Float32Array,room:Float32Array,share:Float32Array
 at:Float32Array,skin:Float32Array,out:Float32Array,bones:Uint16Array,wisp:Uint8Array,pace:number
}
// In the order of eq_mane_part: step, own, half, room, share, at, skin, out, bones, string, hangs, seconds, now, joint, world, line, fist, p, skinNow, outNow, curves.
export class EngineMane implements Looks{
 private f!:Record<'now'|'joint'|'world'|'line'|'fist',Floats>;private seconds!:Float64Array
 private laid!:Record<'points'|'skin'|'out',Floats>
 private skel?:EngineSkeleton
 get points(){this.errand.end();return this.laid.points}
 get skin(){this.errand.end();return this.laid.skin}
 get out(){this.errand.end();return this.laid.out}
 // Off: every picture for itself, by the formula of the stride.
 free=true
 private x:Exports&Manes
 constructor(private e:Engine,private m:number,private o:Laid,private horse:SkinnedMesh,private curves:DataTexture,private errand:Errand){
  this.x=e.x as Exports&Manes
  if(typeof this.x.eq_mane_bind==='function'){
   this.skel=canonicalSkeleton(e,horse.skeleton.bones)
   if(this.skel){this.x.eq_mane_bind(m,this.skel.ptr);this.skel.addReader(errand)}
  }
 }
 private at(i:number,n:number){return this.e.f32(this.x.eq_mane_part(this.m,i),n) as Floats}
 look(){
  const {rows,n}=this.o,k=rows*(n+1),image=this.curves.image as unknown as {data:Floats}
  this.f={now:this.at(12,24),joint:this.at(13,16*this.horse.skeleton.bones.length),world:this.at(14,16),line:this.at(15,126),fist:this.at(16,6)}
  this.seconds=new Float64Array(this.x.memory.buffer,this.x.eq_mane_part(this.m,11),1)
  this.laid={points:this.at(17,3*k),skin:this.at(18,3*k),out:this.at(19,3*k)};image.data=this.at(20,8*k)
 }
 ready([root,end]:readonly number[],air:number){
  const {o}=this;[o.step,o.own,o.half,o.room,o.share,o.at,o.skin,o.out].forEach((a,i)=>this.at(i,a.length).set(a))
  this.e.u16(this.x.eq_mane_part(this.m,8),o.bones.length).set(o.bones)
  // The strings of a wet mane, counted from nought.
  const all=[...new Set(o.wisp)];this.e.u8(this.x.eq_mane_part(this.m,9),o.rows).set(Uint8Array.from(o.wisp,w=>all.indexOf(w)))
  this.x.eq_mane_ready(this.m,root,end,air,o.pace)
 }
 lay(t:number,speed:number,sweep:number,wet:number,few:boolean,held:number,line:ArrayLike<number>,fists:ArrayLike<number>,world:Matrix4,ride?:Stride,floor?:ArrayLike<number>){
  this.errand.end();const {now,joint}=this.f
  const steps=ride?.steps,sLen=steps?steps.length:0,sStart=sLen>2?sLen-2:0,sCount=sLen-sStart
  now[0]=speed;now[1]=sweep;now[2]=wet;now[3]=+few;now[4]=held;now[5]=+!!ride
  now[6]=ride?ride.ground:0;const touch=ride?ride.touch:99;now[7]=touch<-99?-99:touch>99?99:touch
  now[8]=ride?ride.flight:0;now[9]=ride?ride.bounce:0;now[10]=sCount
  for(let i=0;i<sCount;i++){
   const st=steps![sStart+i],g=st.gaits,o=11+4*i
   now[o]=st.phase;now[o+1]=g.walk;now[o+2]=g.trot;now[o+3]=g.canter
  }
  now[19]=+this.free
  if(floor){now[20]=floor[0]??0;now[21]=floor[1]??0;now[22]=floor[2]??0;now[23]=floor[3]??0}else{now[20]=now[21]=now[22]=now[23]=0}
  if(!this.skel){
   const bones=this.horse.skeleton.bones
   for(let i=0;i<bones.length;i++)joint.set(bones[i].matrix.elements,16*i)
  }
  this.f.world.set(world.elements);this.f.line.set(line);this.f.fist.set(fists);this.seconds[0]=t
  this.x.eq_mane_lay(this.m,this.errand.at);this.errand.begun()
 }
}
export function engineMane(o:Laid,horse:SkinnedMesh,curves:DataTexture,hangs:readonly number[],air:number){
 const e=engine();if(!e)return
 const m=e.run(x=>(x as Exports&Manes).eq_mane_make(o.rows,o.crest,o.n,horse.skeleton.bones.length)),errand=e.errand(),own=e.keep(new EngineMane(e,m,o,horse,curves,errand),ending('eq_mane_free',m),errand)
 own.ready(hangs,air);lateOf(curves.image as unknown as {data:Floats},'data',errand);return own
}
