// The page's side of engine/world/ground.h (with fallback to sim/world/ground.h in world.wasm):
// what the hoofs of a ride do to the ground. Every hoof that lands leaves one hole, and the next
// hoof lands on what is there. No picture in here. Whoever draws, sounds or tells reads `prints`, `height`, `patch`.
import {going,type Surface} from '../../content/going'
import type {Course} from '../../content/courses'
import {ending,engine,type Engine,type Exports,type Looks} from '../engine/engine'
import {worldModule} from './module'
const {cos,max,min,sin}=Math
type Out={memory:WebAssembly.Memory,ground_clear():void,ground_back(tick:number):void,ground_in():number,ground_press(limb:number,on:number,tick:number):number
 ground_count():number,ground_prints():number,ground_height(x:number,v:number,now:number):number,ground_patch(x:number,v:number,step:number,n:number,m:number,now:number):number}
interface EngineGroundExports{
 eq_ground_make():number
 eq_ground_free(g:number):void
 eq_ground_clear(g:number):void
 eq_ground_back(g:number,tick:number):void
 eq_ground_in(g:number):number
 eq_ground_press(g:number,limb:number,on:number,tick:number):number
 eq_ground_press_args(g:number,limb:number,on:number,tick:number,x:number,v:number,dx:number,dz:number,soft:number,rub:number,shear:number,steep:number,loose:number,speed:number,turn:number,gain:number,rise:number,closes:number):number
 eq_ground_count(g:number):number
 eq_ground_prints(g:number):number
 eq_ground_height(g:number,x:number,v:number,now:number):number
 eq_ground_patch(g:number,x:number,v:number,step:number,n:number,m:number,now:number):number
}
class EngineGroundHandle implements Looks{
 f!:Float32Array;n!:Int32Array;printsOff=0
 constructor(readonly e:Engine,readonly x:Exports&EngineGroundExports,readonly g:number){}
 look(){
  this.f=this.e.heapF32;this.n=this.e.heapI32
  this.printsOff=this.x.eq_ground_prints(this.g)>>>2
 }
}
// One hole. x and v as on the plan of the course. (ax,av) is where the toe points,
// (sx,sv) which way the hoof slid, `level` the height of what it landed on and `sink`
// how far it went in from there. `litres` flew off at (tx,tv) and `ty` upwards, m/s,
// when it left. `closes` is the share of the hole that runs full again, see `open`. `most` is the tick of the greatest weight, `load`, in newtons.
export type Print={x:number,v:number,ax:number,av:number,level:number,sink:number,slide:number,sx:number,sv:number,toe:number,dig:number,rim:number,load:number
 litres:number,tx:number,tv:number,ty:number,edge:number,closes:number,limb:number,from:number,most:number,to:number,surface:Surface}
export type Soil=readonly [soft:number,rub:number,shear:number,steep:number,loose:number,closes:number]
// How much of a hole is still open at a tick, 1 to 0, for whoever draws one from its numbers.
export const open=(p:Print,tick:number)=>{const gone=p.to?max(0,tick-p.to)/120:0;return 1-p.closes*gone/(gone+1.6)}
// How far a firmly loaded hoof goes into dry ground, in metres, how much deeper into
// ground as deep as it gets, metres of slip, how steep an edge stands, how much flies.
// Judgements for the game, set beside photographs of shoe prints: turf holds a clean
// cut edge, dry sand runs back into the hole, mud closes slowly behind it.
const kinds:Record<Exclude<Surface,'water'>,readonly number[]>={
 turf:[.011,.085,.005,2.6,.42],track:[.009,.10,.006,1.8,.36],sand:[.030,.045,.011,.72,.62],fibre:[.021,.035,.007,1.05,.44],
 strand:[.016,.05,.006,1.5,.36],gravel:[.007,.03,.012,.8,.3],mud:[.034,.10,.014,1.1,.55]
}
export function soilOf(surface:Surface,grip:number,depth:number):Soil{
 const [dry,more,shear,steep,loose]=kinds[surface==='water'?'mud':surface]
 // Wet soil sticks together: less of it flies, in heavier lumps.
 return [dry+more*depth,.95*grip,shear,steep,loose*(1-.45*depth),surface==='mud'||surface==='water'?.30+.40*depth:0]
}
const words=23,most=129*129
export type Rain={grip:number,deep:number,wet?:number,passes?:number}
export class Ground{
 private eg?:EngineGroundHandle
 private o?:Out;private f!:Float32Array;private n!:Int32Array;private input=0;private last=0
 private kinds:Surface[]=[]
 private yaw=0;private speed=0
 private stood=[false,false,false,false]
 constructor(private c:Course,private rain:Rain={grip:1,deep:0}){}
 private init(){
  if(this.eg||this.o)return true
  const e=engine(),ex=e?.x as (Exports&Partial<EngineGroundExports>)|undefined
  if(e&&ex&&typeof ex.eq_ground_make==='function'){
   const g=e.run(()=>ex.eq_ground_make!())
   this.eg=e.keep(new EngineGroundHandle(e,ex as Exports&EngineGroundExports,g),ending('eq_ground_free',g))
   return true
  }
  const module=worldModule()
  if(!module)return false
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out;this.o.ground_clear()
  this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer);this.input=this.o.ground_in()>>>2
  return true
 }
 step(s:Float32Array){
  const tick=s[0]
  if(tick<=this.last||this.c.mode===1||!this.init())return
  // After a gap the pull of a turn cannot be known from two moments far apart.
  const joined=tick===this.last+1&&this.last>0,dx=sin(s[3]),dz=cos(s[3])
  const turn=max(-12,min(12,joined?s[4]*(s[3]-this.yaw)*120:0))
  const gain=max(-6,min(6,joined?(s[4]-this.speed)*120:0))
  this.last=tick;this.yaw=s[3];this.speed=s[4]
  const rising=s[19]>=0||s[23]>0&&s[23]<.1,rain=this.rain,wet=rain.wet??0,passes=rain.passes??0
  const eg=this.eg,o=this.o,f=this.f,inp=this.input
  for(let k=0;k<4;k++){
   const at=48+4*k,x=s[1]+s[at]*dx+s[at+2]*dz,v=s[2]+s[at]*dz-s[at+2]*dx
   const on=(s[15]&1<<k)!==0
   const had=eg?eg.x.eq_ground_count(eg.g):o!.ground_count()
   let surface:Surface='turf',soft=0,rub=1,shear=.01,steep=1,loose=0,closes=0
   if(on||this.stood[k]){
    const g=going(this.c,x,v,wet,passes)
    surface=g.surface
    const grip=min(rain.grip,g.grip),depth=max(rain.deep,g.depth)
    const row=kinds[surface==='water'?'mud':surface]
    soft=row[0]+row[1]*depth;rub=.95*grip;shear=row[2];steep=row[3];loose=row[4]*(1-.45*depth)
    closes=surface==='mud'||surface==='water'?.30+.40*depth:0
   }
   const pressed=+(on&&surface!=='water'),rise=rising&&(k&1)===0?1:0
   if(eg){
    eg.x.eq_ground_press_args(eg.g,k,pressed,tick,x,v,dx,dz,soft,rub,shear,steep,loose,s[4],turn,gain,rise,closes)
    this.stood[k]=on
    if(eg.x.eq_ground_count(eg.g)>had)this.kinds[had]=surface
   }else{
    f[inp]=x;f[inp+1]=v;f[inp+2]=dx;f[inp+3]=dz;f[inp+4]=soft;f[inp+5]=rub;f[inp+6]=shear;f[inp+7]=steep;f[inp+8]=loose
    f[inp+9]=s[4];f[inp+10]=turn;f[inp+11]=gain;f[inp+12]=rise;f[inp+13]=closes
    o!.ground_press(k,pressed,tick);this.stood[k]=on
    if(o!.ground_count()>had)this.kinds[had]=surface
   }
  }
 }
 // The ride is taken up again at this tick and goes another way from here.
 back(tick:number){
  this.last=min(this.last,tick)
  if(this.eg){this.eg.x.eq_ground_back(this.eg.g,tick);this.kinds.length=this.eg.x.eq_ground_count(this.eg.g)}
  else if(this.o){this.o.ground_back(tick);this.kinds.length=this.o.ground_count()}
  this.stood[0]=this.stood[1]=this.stood[2]=this.stood[3]=false
 }
 get count(){return this.eg?this.eg.x.eq_ground_count(this.eg.g):this.o?.ground_count()??0}
 print(k:number):Print{
  const eg=this.eg,f=eg?eg.e.heapF32:this.f,n=eg?eg.e.heapI32:this.n
  const a=(eg?eg.printsOff:this.o!.ground_prints()>>>2)+k*words
  return {x:f[a],v:f[a+1],ax:f[a+2],av:f[a+3],level:f[a+4],sink:f[a+5],slide:f[a+6],sx:f[a+7],sv:f[a+8],toe:f[a+9],dig:f[a+10],rim:f[a+11],load:f[a+12],litres:f[a+13],tx:f[a+14],tv:f[a+15],ty:f[a+16],edge:f[a+17],closes:f[a+22],
   limb:n[a+18],from:n[a+19],most:n[a+20],to:n[a+21],surface:this.kinds[k]}
 }
 // Metres over the ground as it was laid, at a moment. Below 0 in a hole.
 height(x:number,v:number,tick=Infinity){
  const t=min(tick,1e9)
  return this.eg?this.eg.x.eq_ground_height(this.eg.g,x,v,t):this.o?.ground_height(x,v,t)??0
 }
 // The same for n by m points, at most 129 each way, x first. Read it before the next call.
 patch(x:number,v:number,step:number,n:number,m:number,tick=Infinity){
  if((!this.eg&&!this.o)||n*m>most)return
  const t=min(tick,1e9)
  if(this.eg){
   const ptr=this.eg.x.eq_ground_patch(this.eg.g,x,v,step,n,m,t);if(!ptr)return
   const a=ptr>>>2;return this.eg.e.heapF32.subarray(a,a+n*m)
  }
  const a=this.o!.ground_patch(x,v,step,n,m,t)>>>2;return this.f.subarray(a,a+n*m)
 }
}
