// The page's side of sim/world/strap.h: leather that hangs. A rein between hand and bit,
// the loop behind the hands, a stirrup without a foot. Places as in physics/tail.ts.
import {worldModule} from './module'
import type {Capsule} from './tail'
type P=readonly [number,number,number]
export type Hold={
 a:P,b?:P                              // where it is held. Without b its end hangs free
 length:number
 weight?:number,iron?:number           // kg for a metre, and what hangs at the free end
 stiff?:number,half?:number            // 0 soft to 1 a thick new strap; half its thickness, m
 round?:readonly Capsule[]             // what it can lie on, at most eight
}
export type Where={x:number,y:number,v:number,yaw:number,speed?:number,wind?:readonly [number,number]} // as Pull in tail.ts
type Out={memory:WebAssembly.Memory,strap_in():number,strap_step(i:number,ticks:number):void,strap_hang(i:number):void,strap_carry(i:number,ahead:number):void,strap_at(i:number):number,strap_size():number}
const most=24,balls=8
// Several pieces of one horse share a module; each has its own number, 0 to 7.
export class Leather{
 private o:Out;private f:Float32Array;private n:Int32Array;private a:number
 private last:({tick:number,x:number,y:number,v:number,yaw:number}|undefined)[]=[]
 constructor(module=worldModule()){
  if(!module)throw Error('world.wasm is not loaded')
  this.o=new WebAssembly.Instance(module,{}).exports as unknown as Out
  this.f=new Float32Array(this.o.memory.buffer);this.n=new Int32Array(this.o.memory.buffer);this.a=this.o.strap_in()/4
 }
 // Goes on to a tick and gives the points, three numbers each, from a on. The array is
 // always the same one: read it, do not keep it.
 to(i:number,tick:number,h:Hold,w:Where,points=16){
  const {f,n,a,o}=this,was=this.last[i],far=was?tick-was.tick:NaN,fresh=!(far>=0&&far<=30),at=o.strap_at(i)/4
  points=Math.max(3,Math.min(most,points))
  const out=f.subarray(at,at+3*points);if(far===0)return out
  const turned=fresh?0:w.yaw-was!.yaw,s=Math.sin(w.yaw),c=Math.cos(w.yaw),dx=fresh?0:w.x-was!.x,dv=fresh?0:w.v-was!.v,wind=w.wind??[0,0],round=(h.round??[]).slice(0,balls),rush=fresh?w.speed??0:0
  f.set([...h.a,...(h.b??h.a),dx*s+dv*c,fresh?0:w.y-was!.y,dx*c-dv*s,Math.cos(turned),Math.sin(turned),wind[0]*s+wind[1]*c-rush,0,wind[0]*c-wind[1]*s,h.length,h.weight??.12,h.iron??0,h.stiff??.2,h.half??.006],a)
  n[a+19]=points;n[a+20]=h.b?1:0;round.forEach((r,k)=>f.set([...r.a,...r.b,r.half],a+21+7*k));n[a+21+7*balls]=round.length
  this.last[i]={tick,x:w.x,y:w.y,v:w.v,yaw:w.yaw}
  if(fresh){o.strap_hang(i);o.strap_step(i,90);o.strap_carry(i,rush)}else o.strap_step(i,far)
  return out
 }
 // Newtons at a; and for the ear, metres a second: how it came tight, how the iron knocked.
 felt(i:number){const a=this.o.strap_at(i)/4+6*most+6+1+7*balls+3;return {tight:this.f[a],snap:this.f[a+1],knock:this.f[a+2]}}
 save(){const b=new Uint8Array(this.o.memory.buffer),n=this.o.strap_size();return {all:b.slice(this.o.strap_at(0),this.o.strap_at(0)+8*n),last:this.last.map(l=>l&&{...l})}}
 restore(k:ReturnType<Leather['save']>){new Uint8Array(this.o.memory.buffer).set(k.all,this.o.strap_at(0));this.last=k.last.map(l=>l&&{...l})}
}
