// The page's side of engine/world/water.h (with fallback to sim/world/water.h in world.wasm):
// the water around the horse, 12.8 m square in cells of 10 cm. It steps with the ride, so it is
// the same water in a replay. After a jump in time it starts from still water and the ride's own
// run-up, up to two seconds, stirs it again.
import {fordsOf,groundAt,type Course} from '../../content/courses'
import {landOf,waterAt} from '../../content/country'
import {ending,engine,type Engine,type Exports,type Looks} from '../engine/engine'
import {worldModule} from './module'
const {abs,cos,floor,max,min,sin}=Math
export const cells=128,cell=.1
const block=4,wrap=cells-1,allCells=cells*cells
const belly=[[0.52,0.98],[0.12,0.86],[-0.28,0.90],[-0.66,1.02]] as const
type Out={memory:WebAssembly.Memory,water_at():number,water_still():void,water_step():void,water_part(i:number):number}
interface EngineWaterExports{
 eq_water_make():number
 eq_water_free(w:number):void
 eq_water_still(w:number):void
 eq_water_step(w:number):void
 eq_water_part(w:number,i:number):number
 eq_water_height(w:number,x:number,v:number):number
}
class EngineWaterHandle implements Looks{
 f!:Float32Array;n!:Int32Array
 readonly part=new Int32Array(12)
 rest!:Float32Array;high!:Float32Array;foam!:Float32Array
 constructor(readonly e:Engine,readonly x:Exports&EngineWaterExports,readonly w:number){}
 look(){
  this.f=this.e.heapF32;this.n=this.e.heapI32
  for(let i=0;i<12;i++)this.part[i]=this.x.eq_water_part(this.w,i)>>>2
  this.rest=this.f.subarray(this.part[0],this.part[0]+allCells)
  this.high=this.f.subarray(this.part[1],this.part[1]+allCells)
  this.foam=this.f.subarray(this.part[4],this.part[4]+allCells)
 }
}
// Water that a leg threw up at a tick: litres, where, and how fast along x and v and up.
export type Splash={tick:number,x:number,v:number,litres:number,vx:number,vv:number,up:number,limb:number}
const ease=(x:number,a:number,b:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// How deep the still water is at a place on the course, 0 and less on land. Its bed has the banks and
// steps that the horse jumps into it from. A little below 0 the shore keeps its place between two corners.
export function depthOf(c:Course){
 if(landOf(c))return (x:number,v:number)=>max(-.1,(waterAt(c,x,v)??-1e3)-groundAt(c,x,v))
 const pools=c.g.filter(g=>g.k===2||c.mode===2&&fordsOf(c).includes(g.num)&&!g.alt)
 if(!pools.length)return
 return (x:number,v:number)=>{
  let deep=0
  for(let i=0;i<pools.length;i++){
   const g=pools[i],a=x-g.p[0],b=v-g.p[1],on=a*g.d[0]+b*g.d[1],off=abs(a*g.d[1]-b*g.d[0])
   deep=max(deep,g.k===2?.14*ease(on,.05,1.3)*(1-ease(on,g.l-.5,g.l+.05))*(1-ease(off,g.w/2-.3,g.w/2)):.12*ease(on,.3,2.5)*(1-ease(on,12,14))*(1-ease(off,6,9)))
  }
  return deep
 }
}
export class Water{
 private ew?:EngineWaterHandle
 private o?:Out;private f!:Float32Array;private n!:Int32Array;private part=new Int32Array(12)
 private _rest?:Float32Array;private _high?:Float32Array;private _foam?:Float32Array
 private readonly _sq={i:0,j:0}
 private depth;private last=NaN;private bi=NaN;private bj=NaN;private corner=new Map<number,number>();private any=false
 // The tick at which something was last in it. Water that nobody has touched needs no work.
 private stirred=-Infinity
 // Everything thrown up so far, in order of time.
 readonly splashes:Splash[]=[]
 constructor(private c:Course){this.depth=c.mode===1?undefined:depthOf(c)}
 private init(){
  if(this.ew||this.o)return true
  const e=engine(),ex=e?.x as (Exports&Partial<EngineWaterExports>)|undefined
  if(e&&ex&&typeof ex.eq_water_make==='function'){
   const w=e.run(()=>ex.eq_water_make!())
   this.ew=e.keep(new EngineWaterHandle(e,ex as Exports&EngineWaterExports,w),ending('eq_water_free',w))
   return true
  }
  const module=worldModule()
  if(!module)return false
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out
  this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer)
  const at=this.o.water_at()
  for(let i=0;i<12;i++)this.part[i]=(at+this.o.water_part(i))>>>2
  this._rest=this.f.subarray(this.part[0],this.part[0]+allCells)
  this._high=this.f.subarray(this.part[1],this.part[1]+allCells)
  this._foam=this.f.subarray(this.part[4],this.part[4]+allCells)
  return true
 }
 step(s:Float32Array){
  const tick=s[0];if(!this.depth||tick===this.last||!this.init())return
  const ew=this.ew,f=ew?ew.f:this.f,n=ew?ew.n:this.n,part=ew?ew.part:this.part
  const fresh=tick!==this.last+1;this.last=tick
  if(fresh){
   this.bi=NaN;this.stirred=-Infinity
   if(ew)ew.x.eq_water_still(ew.w);else this.o!.water_still()
   while(this.splashes.length&&this.splashes[this.splashes.length-1].tick>=tick)this.splashes.pop()
  }
  this.move(s[1],s[2],f,n,part)
  if(!this.any){n[part[7]]=0;f[part[9]]=0;return}
  const dx=sin(s[3]),dz=cos(s[3]),land=landOf(this.c),sx=s[1],sv=s[2],sy=s[33],lift=max(0,s[17])
  let k=part[5]
  for(let i=0;i<4;i++){
   const ahead=s[48+4*i],right=s[50+4*i],y=s[49+4*i],half=i&1?.050:.046
   const x=sx+ahead*dx+right*dz,v=sv+ahead*dz-right*dx
   const level=(land?waterAt(this.c,x,v):groundAt(this.c,x,v)+this.depth(x,v))??-99
   const low=sy+y-level;f[k++]=x;f[k++]=v;f[k++]=low;f[k++]=half;if(low<.06)this.stirred=tick
  }
  // Chest, girth, belly and flanks, for deep water.
  for(let i=0;i<4;i++){
   const b=belly[i],ahead=b[0],y=b[1]+lift
   const x=sx+ahead*dx,v=sv+ahead*dz
   const level=(land?waterAt(this.c,x,v):groundAt(this.c,x,v)+this.depth(x,v))??-99
   const low=sy+y-level;f[k++]=x;f[k++]=v;f[k++]=low;f[k++]=.23;if(low<.06)this.stirred=tick
  }
  if(tick-this.stirred>600){
   if(this.stirred>0){if(ew)ew.x.eq_water_still(ew.w);else this.o!.water_still();this.stirred=-Infinity}
   n[part[8]]=0;return
  }
  n[part[7]]=8
  if(ew)ew.x.eq_water_step(ew.w);else this.o!.water_step()
  const count=n[part[8]],sp=part[6]
  for(let i=0;i<count;i++){const a=sp+7*i;this.splashes.push({tick,x:f[a],v:f[a+1],litres:f[a+2],vx:f[a+3],vv:f[a+4],up:f[a+5],limb:n[a+6]})}
 }
 // Depth at the corner of a block of four by four cells.
 private deep(i:number,j:number){
  const key=i*65536+j;let d=this.corner.get(key)
  if(d===undefined){if(this.corner.size>40000)this.corner.clear();this.corner.set(key,d=this.depth!(i*block*cell,j*block*cell))}
  return d
 }
 private move(x:number,v:number,f:Float32Array,n:Int32Array,part:Int32Array){
  const side=cells/block,bi=floor(x/(block*cell))-side/2,bj=floor(v/(block*cell))-side/2
  if(bi===this.bi&&bj===this.bj)return
  const rest=part[0],high=part[1],u=part[2],w=part[3],foam=part[4]
  let any=false
  for(let j=bj;j<bj+side;j++)for(let i=bi;i<bi+side;i++){
   const old=i>=this.bi&&i<this.bi+side&&j>=this.bj&&j<this.bj+side
   const a=this.deep(i,j),b=this.deep(i+1,j),c=this.deep(i,j+1),d=this.deep(i+1,j+1);if(max(a,b,c,d)>0)any=true
   if(old)continue
   for(let q=0;q<block;q++)for(let p=0;p<block;p++){
    const k=((j*block+q)&wrap)*cells+((i*block+p)&wrap),s=(p+.5)/block,t=(q+.5)/block,deep=(a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t
    f[rest+k]=deep>.012?deep:0;f[high+k]=f[u+k]=f[w+k]=f[foam+k]=0
   }
  }
  this.bi=bi;this.bj=bj;this.any=any;n[part[10]]=bi*block;n[part[11]]=bj*block
 }
 // Whether there is water around him now.
 get near(){return this.any}
 // Newtons with which the water holds him back.
 get drag(){return this.ew?this.ew.f[this.ew.part[9]]:this.o?this.f[this.part[9]]:0}
 // The square now: its first cell, counted from the zero of the course in cells of 10 cm.
 // Cell (i, j) is at [(j&127)*128+(i&127)], its middle at ((i+.5)/10, (j+.5)/10) metres.
 // So a texture of 128 by 128 that repeats can take the arrays as they are.
 get square(){
  if(this.ew){this._sq.i=this.ew.n[this.ew.part[10]];this._sq.j=this.ew.n[this.ew.part[11]]}
  else{this._sq.i=this.n[this.part[10]];this._sq.j=this.n[this.part[11]]}
  return this._sq
 }
 // Metres over still water, 0 to 1 of foam, depth of the still water.
 get high(){return this.any?(this.ew?this.ew.high:this._high):undefined}
 get foam(){return this.any?(this.ew?this.ew.foam:this._foam):undefined}
 get rest(){return this.any?(this.ew?this.ew.rest:this._rest):undefined}
 height(x:number,v:number){
  if(!this.any)return 0
  if(this.ew)return this.ew.x.eq_water_height(this.ew.w,x,v)
  const h=this._high;if(!h)return 0
  const i=this.n[this.part[10]],j=this.n[this.part[11]]
  const a=x/cell-.5,b=v/cell-.5,p=floor(a),q=floor(b);if(p<i||q<j||p>i+cells-2||q>j+cells-2)return 0
  const s=a-p,t=b-q,r0=(q&wrap)*cells,r1=((q+1)&wrap)*cells,c0=p&wrap,c1=(p+1)&wrap
  return (h[r0+c0]*(1-s)+h[r0+c1]*s)*(1-t)+(h[r1+c0]*(1-s)+h[r1+c1]*s)*t
 }
}
