// The page's side of sim/world/tail.h: nine heavy ropes that hang from the dock and lead
// the hair of a tail. Everything in the horse's own frame, metres: x ahead, y up, z to
// his right, from the point on the ground below him.
import {worldModule} from './module'
export const ropes=9,points=12
type P=readonly [number,number,number]
export type Capsule={a:P,b:P,half:number}
// The end of the dock, the way it points and its upper side, at the tick of this call.
export type Dock={at:P,along:P,up:P}
export type Pull={
 dock:Dock
 x:number,y:number,v:number,yaw:number // where the horse is on the course, his height there and his heading, as in the ride's state 1, 33, 2, 3
 speed?:number                         // m/s, state 4: only for a tail that is hung up anew
 wind?:readonly [number,number]        // over the course, along x and v, m/s
 swing?:number,side?:number            // how hard he swings it himself, 0 to 1, and to which side at this moment, -1 to 1
 length?:number                        // from the dock to the ends
 round?:readonly Capsule[]             // croup and hocks, at most six
}
type Out={memory:WebAssembly.Memory,tail_in():number,tail_step(ticks:number):void,tail_hang():void,tail_carry(ahead:number):void,tail_points():number,tail_state():number,tail_size():number}
const most=6
export class Tail{
 private o:Out;private f:Float32Array;private n:Int32Array;private a:number
 private tick=NaN;private x=0;private y=0;private v=0;private yaw=0
 // points[3*(12*rope+point)], the middle rope first, from the dock down. The same array
 // all the time: read it, do not keep it.
 readonly points:Float32Array
 constructor(module=worldModule()){
  if(!module)throw Error('world.wasm is not loaded')
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out
  this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer);this.a=this.o.tail_in()/4
  this.points=new Float32Array(this.o.memory.buffer,this.o.tail_points(),3*ropes*points)
 }
 // Goes on to a tick. The dock and the legs move evenly from the last call to this one,
 // so call it for each tick or for each picture. After a jump in time, or for the first
 // time, the tail is hung up anew and falls for a second, until it streams as it would.
 to(tick:number,p:Pull){
  const {f,a}=this,far=tick-this.tick,fresh=!(far>=0&&far<=30)
  if(far===0)return this.points
  const turned=fresh?0:p.yaw-this.yaw,s=Math.sin(p.yaw),c=Math.cos(p.yaw),dx=fresh?0:p.x-this.x,dv=fresh?0:p.v-this.v,wind=p.wind??[0,0],round=p.round??[],rush=fresh?p.speed??0:0
  f.set([...p.dock.at,...p.dock.along,...p.dock.up,dx*s+dv*c,fresh?0:p.y-this.y,dx*c-dv*s,Math.cos(turned),Math.sin(turned),wind[0]*s+wind[1]*c-rush,0,wind[0]*c-wind[1]*s,p.swing??0,p.side??0,p.length??1.1],a)
  round.slice(0,most).forEach((r,i)=>f.set([...r.a,...r.b,r.half],a+20+7*i));this.n[a+20+7*most]=Math.min(most,round.length)
  this.tick=tick;this.x=p.x;this.y=p.y;this.v=p.v;this.yaw=p.yaw
  if(fresh){this.o.tail_hang();this.o.tail_step(120);this.o.tail_carry(rush)}else this.o.tail_step(far)
  return this.points
 }
 save(){return {hair:new Uint8Array(this.o.memory.buffer).slice(this.o.tail_state(),this.o.tail_state()+this.o.tail_size()),at:[this.tick,this.x,this.y,this.v,this.yaw]}}
 restore(k:ReturnType<Tail['save']>){new Uint8Array(this.o.memory.buffer).set(k.hair,this.o.tail_state());[this.tick,this.x,this.y,this.v,this.yaw]=k.at}
}
