// The page's side of sim/world/ground.h: what the hoofs of a ride do to the ground.
// Every hoof that lands leaves one hole, and the next hoof lands on what is there.
// No picture in here. Whoever draws, sounds or tells reads `prints`, `height`, `patch`.
import {going,type Surface} from '../../content/going'
import type {Course} from '../../content/courses'
import {worldModule} from './module'
const {cos,max,min,sin}=Math
type Out={memory:WebAssembly.Memory,ground_clear():void,ground_back(tick:number):void,ground_in():number,ground_press(limb:number,on:number,tick:number):number
 ground_count():number,ground_prints():number,ground_height(x:number,v:number,now:number):number,ground_patch(x:number,v:number,step:number,n:number,m:number,now:number):number}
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
export type Rain={grip:number,deep:number,wet?:number,passes?:number}
const words=23,most=129*129
export class Ground{
 private o?:Out;private f!:Float32Array;private n!:Int32Array;private input=0;private last=0
 private kinds:Surface[]=[]
 private yaw=0;private speed=0
 constructor(private c:Course,private rain:Rain={grip:1,deep:0}){}
 private soil(x:number,v:number):[Surface,Soil]{
  const {rain}=this,at=going(this.c,x,v,rain.wet??0,rain.passes??0)
  return [at.surface,soilOf(at.surface,min(rain.grip,at.grip),max(rain.deep,at.depth))]
 }
 step(s:Float32Array){
  const module=worldModule(),tick=s[0]
  if(!module||tick<=this.last||this.c.mode===1)return
  if(!this.o){
   this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out;this.o.ground_clear()
   this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer);this.input=this.o.ground_in()/4
  }
  // After a gap the pull of a turn cannot be known from two moments far apart.
  const joined=tick===this.last+1&&this.last>0,dx=sin(s[3]),dz=cos(s[3])
  const turn=joined?s[4]*(s[3]-this.yaw)*120:0,gain=joined?(s[4]-this.speed)*120:0
  this.last=tick;this.yaw=s[3];this.speed=s[4]
  const rising=s[19]>=0||s[23]>0&&s[23]<.1
  for(let k=0;k<4;k++){
   const at=48+4*k,x=s[1]+s[at]*dx+s[at+2]*dz,v=s[2]+s[at]*dz-s[at+2]*dx
   const on=!!(s[15]&1<<k),had=this.o.ground_count()
   let surface:Surface='turf',soil:Soil=still
   if(on||this.stood[k])[surface,soil]=this.soil(x,v)
   const wades=on&&surface==='water'
   this.f.set([x,v,dx,dz,...soil.slice(0,5),s[4],max(-12,min(12,turn)),max(-6,min(6,gain)),rising&&k%2===0?1:0,soil[5]],this.input)
   this.o.ground_press(k,+(on&&!wades),tick);this.stood[k]=on
   if(this.o.ground_count()>had)this.kinds[had]=surface
  }
 }
 private stood=[false,false,false,false]
 // The ride is taken up again at this tick and goes another way from here.
 back(tick:number){this.last=min(this.last,tick);this.o?.ground_back(tick);if(this.o)this.kinds.length=this.o.ground_count();this.stood.fill(false)}
 get count(){return this.o?.ground_count()??0}
 print(k:number):Print{
  const a=this.o!.ground_prints()/4+k*words,{f,n}=this,at=(j:number)=>f[a+j]
  return {x:at(0),v:at(1),ax:at(2),av:at(3),level:at(4),sink:at(5),slide:at(6),sx:at(7),sv:at(8),toe:at(9),dig:at(10),rim:at(11),load:at(12),litres:at(13),tx:at(14),tv:at(15),ty:at(16),edge:at(17),closes:at(22),
   limb:n[a+18],from:n[a+19],most:n[a+20],to:n[a+21],surface:this.kinds[k]}
 }
 // Metres over the ground as it was laid, at a moment. Below 0 in a hole.
 height(x:number,v:number,tick=Infinity){return this.o?.ground_height(x,v,min(tick,1e9))??0}
 // The same for n by m points, at most 129 each way, x first. Read it before the next call.
 patch(x:number,v:number,step:number,n:number,m:number,tick=Infinity){
  if(!this.o||n*m>most)return
  const a=this.o.ground_patch(x,v,step,n,m,min(tick,1e9))/4;return this.f.subarray(a,a+n*m)
 }
}
const still:Soil=[0,1,.01,1,0,0]
