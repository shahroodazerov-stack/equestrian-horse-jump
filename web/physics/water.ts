// The page's side of sim/world/water.h: the water around the horse, 12.8 m square in
// cells of 10 cm. It steps with the ride, so it is the same water in a replay. After a
// jump in time it starts from still water and the ride's own run-up, up to two seconds,
// stirs it again.
import {fordsOf,groundAt,type Course} from '../../content/courses'
import {landOf,waterAt} from '../../content/country'
import {worldModule} from './module'
const {abs,cos,floor,max,min,sin}=Math
export const cells=128,cell=.1
const block=4,wrap=cells-1
type Out={memory:WebAssembly.Memory,water_at():number,water_still():void,water_step():void,water_part(i:number):number}
// Water that a leg threw up at a tick: litres, where, and how fast along x and v and up.
export type Splash={tick:number,x:number,v:number,litres:number,vx:number,vv:number,up:number,limb:number}
const ease=(x:number,a:number,b:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// How deep the still water is at a place on the course, 0 on land. Its bed has the banks and
// steps that the horse jumps into it from.
// The picture has a level of its own at the fords (web/nature/water-line.ts) and hands it in as `line`.
export function depthOf(c:Course,line:typeof waterAt=waterAt){
 if(landOf(c))return (x:number,v:number)=>max(0,(line(c,x,v)??-1e3)-groundAt(c,x,v))
 const pools=c.g.filter(g=>g.k===2||c.mode===2&&fordsOf(c).includes(g.num)&&!g.alt)
 if(!pools.length)return
 return (x:number,v:number)=>{
  let deep=0
  for(const g of pools){
   const a=x-g.p[0],b=v-g.p[1],on=a*g.d[0]+b*g.d[1],off=abs(a*g.d[1]-b*g.d[0])
   deep=max(deep,g.k===2?.14*ease(on,.05,1.3)*(1-ease(on,g.l-.5,g.l+.05))*(1-ease(off,g.w/2-.3,g.w/2)):.12*ease(on,.3,2.5)*(1-ease(on,12,14))*(1-ease(off,6,9)))
  }
  return deep
 }
}
export class Water{
 private o?:Out;private f!:Float32Array;private n!:Int32Array;private part:number[]=[]
 private depth;private last=NaN;private bi=NaN;private bj=NaN;private corner=new Map<number,number>();private any=false
 // The tick at which something was last in it. Water that nobody has touched needs no work.
 private stirred=-Infinity
 // Everything thrown up so far, in order of time.
 readonly splashes:Splash[]=[]
 constructor(private c:Course,private line:typeof waterAt=waterAt){this.depth=c.mode===1?undefined:depthOf(c,line)}
 step(s:Float32Array){
  const module=worldModule(),tick=s[0];if(!module||!this.depth||tick===this.last)return
  if(!this.o){
   this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out
   this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer)
   const at=this.o.water_at();this.part=Array.from({length:12},(_,i)=>(at+this.o!.water_part(i))/4)
  }
  const {f,n,part}=this,fresh=tick!==this.last+1;this.last=tick
  if(fresh){this.bi=NaN;this.stirred=-Infinity;this.o.water_still();while(this.splashes.length&&this.splashes.at(-1)!.tick>=tick)this.splashes.pop()}
  this.move(s[1],s[2])
  if(!this.any){n[part[7]]=0;f[part[9]]=0;return}
  const dx=sin(s[3]),dz=cos(s[3]),land=landOf(this.c);let k=part[5]
  const thing=(ahead:number,right:number,y:number,half:number)=>{
   const x=s[1]+ahead*dx+right*dz,v=s[2]+ahead*dz-right*dx,level=(land?this.line(this.c,x,v):groundAt(this.c,x,v)+this.depth!(x,v))??-99
   const low=s[33]+y-level;f[k++]=x;f[k++]=v;f[k++]=low;f[k++]=half;if(low<.06)this.stirred=tick
  }
  for(let i=0;i<4;i++)thing(s[48+4*i],s[50+4*i],s[49+4*i],i%2?.050:.046)
  // Chest, girth, belly and flanks, for deep water.
  for(const [a,y] of [[.52,.98],[.12,.86],[-.28,.90],[-.66,1.02]])thing(a,0,y+max(0,s[17]),.23)
  if(tick-this.stirred>600){if(this.stirred>0){this.o.water_still();this.stirred=-Infinity}n[part[8]]=0;return}
  n[part[7]]=8;this.o.water_step()
  for(let i=0;i<n[part[8]];i++){const a=part[6]+7*i;this.splashes.push({tick,x:f[a],v:f[a+1],litres:f[a+2],vx:f[a+3],vv:f[a+4],up:f[a+5],limb:n[a+6]})}
 }
 // Depth at the corner of a block of four by four cells.
 private deep(i:number,j:number){
  const key=i*65536+j;let d=this.corner.get(key)
  if(d===undefined){if(this.corner.size>40000)this.corner.clear();this.corner.set(key,d=this.depth!(i*block*cell,j*block*cell))}
  return d
 }
 private move(x:number,v:number){
  const side=cells/block,bi=floor(x/(block*cell))-side/2,bj=floor(v/(block*cell))-side/2
  if(bi===this.bi&&bj===this.bj)return
  const {f,n,part}=this,[rest,high,u,w,foam]=part
  let any=false
  for(let j=bj;j<bj+side;j++)for(let i=bi;i<bi+side;i++){
   const old=i>=this.bi&&i<this.bi+side&&j>=this.bj&&j<this.bj+side
   const a=this.deep(i,j),b=this.deep(i+1,j),c=this.deep(i,j+1),d=this.deep(i+1,j+1);if(a+b+c+d>0)any=true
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
 get drag(){return this.o?this.f[this.part[9]]:0}
 // The square now: its first cell, counted from the zero of the course in cells of 10 cm.
 // Cell (i, j) is at [(j&127)*128+(i&127)], its middle at ((i+.5)/10, (j+.5)/10) metres.
 // So a texture of 128 by 128 that repeats can take the arrays as they are.
 get square(){return {i:this.n[this.part[10]],j:this.n[this.part[11]]}}
 private field(k:number){return this.o&&this.any?this.f.subarray(this.part[k],this.part[k]+cells*cells):undefined}
 // Metres over still water, 0 to 1 of foam, depth of the still water.
 get high(){return this.field(1)}
 get foam(){return this.field(4)}
 get rest(){return this.field(0)}
 height(x:number,v:number){
  const h=this.high,{i,j}=h?this.square:{i:0,j:0};if(!h)return 0
  const a=x/cell-.5,b=v/cell-.5,p=floor(a),q=floor(b);if(p<i||q<j||p>i+cells-2||q>j+cells-2)return 0
  const at=(p:number,q:number)=>h[(q&wrap)*cells+(p&wrap)],s=a-p,t=b-q
  return (at(p,q)*(1-s)+at(p+1,q)*s)*(1-t)+(at(p,q+1)*(1-s)+at(p+1,q+1)*s)*t
 }
}
