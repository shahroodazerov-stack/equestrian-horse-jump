// Script's side of engine/anim/neck.h: the neck of a horse, and the reins and their loose end that lie on it.
import type {BufferAttribute,BufferGeometry,Object3D,Quaternion,SkinnedMesh,Vector3} from 'three'
import {ending,engine,lateOf,type Engine,type Errand,type Exports,type Looks} from './engine'
import {canonicalSkeleton,type EngineSkeleton} from './skeleton'
interface Necks{
 eq_neck_make(spots:number,bones:number):number
 eq_neck_free(n:number):void
 eq_neck_part(n:number,part:number):number
 eq_neck_bind?(n:number,skel:number):void
 eq_neck_bones(n:number):void
 eq_neck_fit(n:number):void
 eq_neck_crest(n:number):void
 eq_neck_middle(n:number):number
 eq_neck_out(n:number,x:number,y:number,side:number,free:number,widest:number):number
 eq_neck_seen(n:number,x:number,y:number,side:number,free:number):number
 eq_rein_make(neck:number,side:number):number
 eq_rein_free(r:number):void
 eq_rein_part(r:number,part:number):number
 eq_rein_lay(r:number):void
 eq_rein_high(r:number):number
 eq_bight_make(neck:number,rings:number,hair:number):number
 eq_bight_free(b:number):void
 eq_bight_part(b:number,part:number):number
 eq_bight_lay(b:number,errand:number):void
}
type Floats=Float32Array<ArrayBuffer>
export type Spot={bind:Vector3,bones:readonly number[],weights:readonly number[]}
const row=({bind:{x,y,z},bones,weights}:Spot)=>[x,y,z,...[0,1,2,3].map(k=>bones[k]??0),...[0,1,2,3].map(k=>weights[k]??0)]
export class EngineNeck implements Looks{
 readonly x:Exports&Necks
 private inn!:Floats;private lens!:Floats;swell!:Floats
 private skel?:EngineSkeleton
 constructor(readonly e:Engine,readonly n:number,private horse:SkinnedMesh,private count:number){
  this.x=e.x as Exports&Necks
  if(typeof this.x.eq_neck_bind==='function'){
   this.skel=canonicalSkeleton(e,horse.skeleton.bones)
   if(this.skel)this.x.eq_neck_bind(n,this.skel.ptr)
  }
 }
 look(){const at=(i:number,n:number)=>this.e.f32(this.x.eq_neck_part(this.n,i),n) as Floats;this.inn=at(2,16*this.horse.skeleton.bones.length);this.lens=at(3,3);this.swell=at(4,2*this.count)}
 spots(list:readonly Spot[]){this.e.f32(this.x.eq_neck_part(this.n,0),11*list.length).set(list.flatMap(row))}
 // The grid over the top line, once: 18 rows of 11.
 crest(list:readonly Spot[]){this.e.f32(this.x.eq_neck_part(this.n,1),11*list.length).set(list.flatMap(row))}
 // Of those who read this neck while script goes on. It keeps still until they are done.
 readonly busy:Errand[]=[]
 bones(){
  for(let i=0;i<this.busy.length;i++)this.busy[i].end()
  if(!this.skel){
   const list=this.horse.skeleton.bones,inn=this.inn
   for(let i=0;i<list.length;i++)inn.set((list[i] as Object3D).matrix.elements,16*i)
  }
  this.x.eq_neck_bones(this.n)
 }
 fit(){this.bones();this.x.eq_neck_fit(this.n)}
 fitCrest(){this.bones();this.x.eq_neck_crest(this.n)}
 // How far to the side the neck stands.
 middle(){return this.x.eq_neck_middle(this.n)}
 eyes(at:ArrayLike<number>){this.lens[0]=at[0];this.lens[1]=at[1];this.lens[2]=at[2]}
 out(x:number,y:number,side:number,free:number,widest=false){return this.x.eq_neck_out(this.n,x,y,side,free,+widest)}
 seen(x:number,y:number,side:number,free:number){return this.x.eq_neck_seen(this.n,x,y,side,free)}
}
export function engineNeck(horse:SkinnedMesh,spots:readonly Spot[]){
 const e=engine();if(!e)return
 const n=e.run(x=>(x as Exports&Necks).eq_neck_make(spots.length,horse.skeleton.bones.length)),o=e.keep(new EngineNeck(e,n,horse,spots.length),ending('eq_neck_free',n))
 o.spots(spots);return o
}
// The attributes of a strap (web/horse/rein-strap.ts) over the memory of the engine. What is sewn and gripped stays as it is.
const names=['position','normal','core','face','uv','color']
const lend=(g:BufferGeometry,at:(i:number,n:number)=>Floats)=>names.forEach((name,i)=>{const a=g.getAttribute(name) as BufferAttribute;a.array=at(i,a.count*a.itemSize);a.needsUpdate=true})
const moves=(g:BufferGeometry)=>{for(let i=0;i<5;i++)g.getAttribute(names[i]).needsUpdate=true}
export type Hung={sag:number,bow:number,time:number,speed:number}
export class EngineRein implements Looks{
 private now!:Floats;private off!:Floats;private dyed=false;high=0
 constructor(private neck:EngineNeck,readonly r:number,private g:BufferGeometry){}
 moved(){moves(this.g)}
 look(){const {e,x}=this.neck,at=(i:number,n:number)=>e.f32(x.eq_rein_part(this.r,i),n) as Floats;lend(this.g,at);this.now=at(6,16);this.off=at(7,21)}
 // off: how far the neck pushes each place out, for whoever asks where the rein lies.
 lay(bit:Vector3,hand:Vector3,{sag,bow,time,speed}:Hung,much:number,beat:number,eyes:boolean,poll:Vector3,off:Float64Array){
  const {x}=this.neck,f=this.now;f[0]=bit.x;f[1]=bit.y;f[2]=bit.z;f[3]=hand.x;f[4]=hand.y;f[5]=hand.z;f[6]=sag;f[7]=bow;f[8]=Math.min(99,time);f[9]=speed;f[10]=much;f[11]=beat;f[12]=+eyes;f[13]=poll.x;f[14]=poll.y;f[15]=poll.z
  x.eq_rein_lay(this.r);this.high=x.eq_rein_high(this.r);off.set(this.off);moves(this.g);if(!this.dyed){this.dyed=true;this.g.getAttribute('color').needsUpdate=true}
 }
}
export function engineRein(neck:EngineNeck|undefined,side:number,g:BufferGeometry){
 if(!neck)return
 const r=neck.e.run(()=>neck.x.eq_rein_make(neck.n,side));return neck.e.keep(new EngineRein(neck,r,g),ending('eq_rein_free',r))
}
// The horse in the world and the wind there, along x and z, metres a second. t: the second of the ride.
export type Rides={home:Object3D,t:number,wind?:readonly [number,number]}
type Hand={position:Vector3,quaternion:Quaternion}
export class EngineBight implements Looks{
 private now!:Floats;private at!:Floats;private dyed=false
 constructor(private neck:EngineNeck,readonly b:number,private g:BufferGeometry,private rings:number,private errand:Errand){}
 moved(){moves(this.g)}
 still(){this.errand.end()}
 look(){const {e,x}=this.neck,at=(i:number,n:number)=>e.f32(x.eq_bight_part(this.b,i),n) as Floats;lend(this.g,at);this.now=at(6,38);this.at=at(8,3*(this.rings+1))}
 ends(list:readonly {over:Vector3,way:Vector3}[]){this.neck.e.f32(this.neck.x.eq_bight_part(this.b,7),12).set(list.flatMap(({over,way})=>[...over.toArray(),...way.toArray()]))}
 lay(hands:readonly Hand[],clock:number,close:number,swing:number,lean:number,joined:readonly number[],flies?:Rides){
  this.errand.end();const f=this.now;this.goes(flies)
  for(let i=0;i<hands.length;i++){
   const {position:p,quaternion:q}=hands[i],po=3*i,qo=6+4*i
   f[po]=p.x;f[po+1]=p.y;f[po+2]=p.z;f[qo]=q.x;f[qo+1]=q.y;f[qo+2]=q.z;f[qo+3]=q.w
  }
  f[14]=clock;f[15]=close;f[16]=f[37]?0:swing;f[17]=lean;f[18]=joined[0];f[19]=joined[1]
  this.neck.x.eq_bight_lay(this.b,this.errand.at);this.errand.begun();moves(this.g);if(!this.dyed){this.dyed=true;this.g.getAttribute('color').needsUpdate=true}
 }
 // As long as the pictures follow one another it swings by its own weight. The first one has it at rest.
 private clock=-9;private readonly was=new Float64Array([0,0,0,0,0,0,1])
 private goes(r?:Rides){
  const f=this.now,dt=r?r.t-this.clock:-1,runs=dt>=0&&dt<.12;f[37]=+runs;this.clock=r?r.t:-9;if(!r)return
  const {position:p,quaternion:q}=r.home,w=this.was
  if(!runs){w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q.x;w[4]=q.y;w[5]=q.z;w[6]=q.w;return}
  f[20]=0;f[21]=0;f[22]=0;f[23]=w[3];f[24]=w[4];f[25]=w[5];f[26]=w[6]
  f[27]=p.x-w[0];f[28]=p.y-w[1];f[29]=p.z-w[2];f[30]=q.x;f[31]=q.y;f[32]=q.z;f[33]=q.w
  w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q.x;w[4]=q.y;w[5]=q.z;w[6]=q.w
  f[34]=dt;f[35]=r.wind?r.wind[0]:0;f[36]=r.wind?r.wind[1]:0
 }
 points(to:readonly Vector3[]){this.errand.end();const a=this.at;for(let i=0;i<to.length;i++)to[i].set(a[3*i],a[3*i+1],a[3*i+2])}
}
export function engineBight(neck:EngineNeck|undefined,crest:readonly Spot[],rings:number,hair:number,ends:readonly {over:Vector3,way:Vector3}[],g:BufferGeometry){
 if(!neck)return
 neck.crest(crest)
 const b=neck.e.run(()=>neck.x.eq_bight_make(neck.n,rings,hair)),errand=neck.e.errand(),o=neck.e.keep(new EngineBight(neck,b,g,rings,errand),ending('eq_bight_free',b),errand)
 neck.busy.push(errand);for(const name of names)lateOf(g.getAttribute(name) as BufferAttribute,'array',errand);o.ends(ends);return o
}
