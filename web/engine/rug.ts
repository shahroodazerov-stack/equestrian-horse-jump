// Script's side of engine/soft/rug.h: the rug of a winner, cloth that lies on the horse and flies in the canter.
import type {BufferAttribute,BufferGeometry,Object3D,Skeleton} from 'three'
import {ending,engine,lateOf,type Engine,type Errand,type Exports,type Looks} from './engine'
interface Rugs{
 eq_rug_make(strips:number,rows:number,bones:number):number,eq_rug_free(r:number):void,eq_rug_part(r:number,part:number):number
 eq_rug_ready(r:number):void,eq_rug_lay(r:number,errand:number):void
}
type Floats=Float32Array<ArrayBuffer>
// How it was cut: each half from the left to the right, strip after strip, from the back down. `strip`: four bones and how much each of them carries. `coat`: under each
// place, where the coat is, and its bones in the same way.
export type Cut={strips:number,rows:number,place:ArrayLike<number>,normal:ArrayLike<number>,strip:readonly (readonly number[])[],coat:readonly (readonly number[])[]}
export class EngineRug implements Looks{
 private now!:Floats;private joint!:Floats;private readonly x:Exports&Rugs;private clock=-9;private readonly was=[0,0,0,0,0,0,1]
 constructor(private readonly e:Engine,private readonly r:number,private readonly cut:Cut,private readonly bones:Skeleton['bones'],private readonly g:BufferGeometry,private readonly errand:Errand){this.x=e.x as Exports&Rugs}
 private at(i:number,n:number){return this.e.f32(this.x.eq_rug_part(this.r,i),n) as Floats}
 look(){
  this.now=this.at(4,19);this.joint=this.at(3,16*this.bones.length);const n=6*this.cut.strips*(this.cut.rows+1)
  for(const [name,i] of [['position',5],['normal',6]] as const){const a=this.g.getAttribute(name) as BufferAttribute;a.array=this.at(i,n);a.needsUpdate=true}
 }
 still(){this.errand.end()}
 ready(){
  const {strips,rows,place,normal,strip,coat}=this.cut,each=2*rows+1,cut=this.at(0,3*strips*each),face=this.at(1,3*strips*each),spot=this.at(7,11*strips*each)
  for(const side of [0,1])for(let k=0;k<strips;k++)for(let d=0;d<=rows;d++){const i=(side*strips+k)*(rows+1)+d,o=k*each+rows+(side?d:-d),from=3*i,to=3*o;spot.set(coat[i],11*o);for(let c=0;c<3;c++){cut[to+c]=place[from+c];face[to+c]=normal[from+c]}}
  this.at(2,8*strips).set(strip.flat());this.e.run(()=>this.x.eq_rug_ready(this.r))
 }
 // The horse in the world, t: the second of the show, wind: there, along x and z, metres a second.
 lay(horse:Object3D,t:number,wind:readonly [number,number]){
  this.errand.end();const {position:p,quaternion:q}=horse,f=this.now,w=this.was,to=[p.x,p.y,p.z,q.x,q.y,q.z,q.w],dt=t-this.clock,runs=dt>=0&&dt<.12;this.clock=t
  for(let i=0;i<7;i++){f[i]=i<3?0:w[i];f[7+i]=i<3?runs?to[i]-w[i]:0:to[i];w[i]=to[i]}
  f[14]=runs?dt:-1;f[15]=t;f[16]=wind[0];f[17]=0;f[18]=wind[1]
  this.bones.forEach((b,i)=>this.joint.set(b.matrix.elements,16*i));this.x.eq_rug_lay(this.r,this.errand.at);this.errand.begun()
  this.g.getAttribute('position').needsUpdate=this.g.getAttribute('normal').needsUpdate=true
 }
}
// g: what is drawn. Its places and normals are those of the engine from here on.
export function engineRug(cut:Cut,bones:Skeleton['bones'],g:BufferGeometry){
 const e=engine();if(!e)return
 const r=e.run(x=>(x as Exports&Rugs).eq_rug_make(cut.strips,cut.rows,bones.length)),errand=e.errand(),o=e.keep(new EngineRug(e,r,cut,bones,g,errand),ending('eq_rug_free',r),errand)
 o.ready();for(const name of ['position','normal'])lateOf(g.getAttribute(name) as BufferAttribute,'array',errand);return o
}
