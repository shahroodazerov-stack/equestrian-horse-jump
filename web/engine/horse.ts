// The horse as a body: weight, muscles, ground and a rider in the saddle, engine/horse in C++. Script says what is asked of
// him and reads where every bone is. Metres, seconds, newtons; x to the right, y up, -z north, yaw to the right.
import {Matrix4,Vector3} from 'three'
import {stateWords} from '../ride/footing'
import type {Engine} from './engine'
declare module './engine'{interface Exports{
 eq_horse_make():number
 eq_horse_free(horse:number):void
 eq_horse_enter(horse:number,x:number,z:number):void
 eq_horse_step(horse:number,seconds:number):void
 eq_horse_take(horse:number,seconds:number,x:number,y:number,z:number,tips:number):void
 eq_horse_clear(horse:number):void
 eq_horse_hand(horse:number,x:number,y:number,z:number,yaw:number):void
 eq_horse_mix(horse:number,share:number,body:number):void
 eq_horse_fall(horse:number):void
 eq_horse_block(horse:number,x:number,y:number,z:number,yaw:number,across:number,up:number,along:number):void
 eq_horse_brush(horse:number,x:number,y:number,z:number,yaw:number,wide:number,deep:number,high:number,firm:number):void
 eq_horse_water(horse:number,x0:number,z0:number,x1:number,z1:number,y:number):void
 eq_horse_show(horse:number,share:number):void
}}
export const Gaits={Halt:0,Walk:1,Trot:2,Canter:3,Gallop:4,Back:5} as const
export const Down={On:0,Falls:1,Lies:2,Rolls:3,Rises:4} as const
// Asked in engine/horse/web/horse.cpp.
const asked=['gait','speed','lead','run','spring','yaw','turn','drift','lean','slope','phase','bend','frame','led','x','z','high','ahead','seat','fold','floor','east','south','grip','soil','wet'] as const
export type Asked={[k in typeof asked[number]]:number}
const askedIdx=Object.fromEntries(asked.map((k,i)=>[k,i])) as Record<keyof Asked,number>
const knocks=asked.length,tells=knocks+15,hooves=tells+10,hide=hooves+20,rig=hide+4,bones=24,shoulders=rig+16*bones,where=shoulders+12,before=where+4,handed=2*before-rig
// The kinds of ground, for `soil`: Footing in engine/physics/ground/soil.h, one more. `surface` is that of a ride, content/going.ts.
export const soils={turf:1,sand:2,fibre:3,strand:4,track:5,gravel:6,mud:7,water:8} as const
export const soilOf=(surface:number)=>[1,5,2,3,4,6,8,7][surface]??soils.turf
export const legs=4

export type Bones={readonly trunk:Matrix4,readonly hips:Matrix4,readonly neck:Matrix4,readonly head:Matrix4,readonly limbs:readonly (readonly Matrix4[])[],readonly shoulders:readonly Vector3[],x:number,y:number,z:number,yaw:number}
export class Horse implements Bones{
 private readonly at:number
 private _buf?:ArrayBuffer
 private _f!:Float32Array
 private readonly _tells={centre:[0,0,0],goes:[0,0,0],off:0,strain:0,down:0,phase:0,hoof:[{x:0,y:0,z:0,load:0,slides:0},{x:0,y:0,z:0,load:0,slides:0},{x:0,y:0,z:0,load:0,slides:0},{x:0,y:0,z:0,load:0,slides:0}]}
 private readonly _hide={vx:0,vz:0,x:0,y:0,z:0,load:0}
 // As articulate() in web/anatomy.ts takes them.
 readonly trunk=new Matrix4();readonly hips=new Matrix4();readonly neck=new Matrix4();readonly head=new Matrix4()
 readonly limbs=Array.from({length:legs},()=>Array.from({length:5},()=>new Matrix4()))
 readonly shoulders=Array.from({length:legs},()=>new Vector3())
 x=0;y=0;z=0;yaw=0
 constructor(private readonly e:Engine){this.at=e.run(x=>x.eq_horse_make())}
 // Cached view over WASM memory, refreshed only when memory.buffer grows.
 private get f(){
  const b=this.e.x.memory.buffer as ArrayBuffer
  if(this._buf!==b){this._buf=b;this._f=new Float32Array(b,this.at,handed+stateWords)}
  return this._f
 }
 ask(q:Partial<Asked>){const f=this.f;for(const k in q)f[askedIdx[k as keyof Asked]]=q[k as keyof Asked]!}
 // N s that a hoof, or with leg 4 the trunk, gets in the next tick.
 knock(leg:number,x:number,y:number,z:number){const f=this.f,i=knocks+3*leg;f[i]+=x;f[i+1]+=y;f[i+2]+=z}
 enter(x:number,z:number){this.e.run(q=>q.eq_horse_enter(this.at,x,z))}
 // The drawn horse, now or a moment ago (then), in the same bones and with its place in the world.
 draw(q:Bones,then=false){
  const f=this.f,o=then?before-rig:0
  q.trunk.toArray(f,o+rig);q.hips.toArray(f,o+rig+16);q.neck.toArray(f,o+rig+32);q.head.toArray(f,o+rig+48)
  for(let k=0;k<legs;k++){
   const l=q.limbs[k]
   for(let i=0;i<l.length;i++)l[i].toArray(f,o+rig+16*(4+5*k+i))
   q.shoulders[k].toArray(f,o+shoulders+3*k)
  }
  f[o+where]=q.x;f[o+where+1]=q.y;f[o+where+2]=q.z;f[o+where+3]=q.yaw
 }
 // From there on he goes by his own weight. seconds: how long ago `then` was, nought for a pose that nothing is known before.
 // tips: he falls, over his right shoulder above nought, over his left below. rad/s.
 take(seconds:number,x:number,y:number,z:number,tips=0){try{this.e.x.eq_horse_take(this.at,seconds,x,y,z,tips)}catch(e){this.e.fail(e)}}
 // The riding has him: how he is after this tick, in the way of the riding, put to x, y, z and turned by yaw.
 hand(state:Float32Array,x:number,y:number,z:number,yaw:number){this.f.set(state,handed);try{this.e.x.eq_horse_hand(this.at,x,y,z,yaw)}catch(e){this.e.fail(e)}}
 // Between the last two of these, and between the drawn horse (draw) and him: body 0 only the drawn one. Then the bones are as with show().
 mix(share:number,body:number){try{this.e.x.eq_horse_mix(this.at,share,body)}catch(e){this.e.fail(e)}this.read()}
 // He could not save himself. From how he was handed over last he falls and lies.
 fall(){try{this.e.x.eq_horse_fall(this.at)}catch(e){this.e.fail(e)}}
 clear(){try{this.e.x.eq_horse_clear(this.at)}catch(e){this.e.fail(e)}}
 // Half its size across, up and along.
 block(x:number,y:number,z:number,yaw:number,across:number,up:number,along:number){try{this.e.x.eq_horse_block(this.at,x,y,z,yaw,across,up,along)}catch(e){this.e.fail(e)}}
 // Twigs that give way, from `firm` metres up to `high`. And still water between two corners, over the ground that he stands on.
 brush(x:number,y:number,z:number,yaw:number,wide:number,deep:number,high:number,firm:number){try{this.e.x.eq_horse_brush(this.at,x,y,z,yaw,wide,deep,high,firm)}catch(e){this.e.fail(e)}}
 water(x0:number,z0:number,x1:number,z1:number,y:number){try{this.e.x.eq_horse_water(this.at,x0,z0,x1,z1,y)}catch(e){this.e.fail(e)}}
 step(seconds=1/120){try{this.e.x.eq_horse_step(this.at,seconds)}catch(e){this.e.fail(e)}}
 // share: 0 is the tick before the last, 1 the last.
 show(share=1){
  try{this.e.x.eq_horse_show(this.at,share)}catch(e){this.e.fail(e)}
  this.read()
 }
 private read(){
  const f=this.f
  this.trunk.fromArray(f,rig);this.hips.fromArray(f,rig+16);this.neck.fromArray(f,rig+32);this.head.fromArray(f,rig+48)
  for(let k=0;k<legs;k++){
   const l=this.limbs[k]
   for(let i=0;i<5;i++)l[i].fromArray(f,rig+16*(4+5*k+i))
   this.shoulders[k].fromArray(f,shoulders+3*k)
  }
  this.x=f[where];this.y=f[where+1];this.z=f[where+2];this.yaw=f[where+3]
 }
 get tells(){
  const f=this.f,q=tells,o=this._tells
  o.centre[0]=f[q];o.centre[1]=f[q+1];o.centre[2]=f[q+2]
  o.goes[0]=f[q+3];o.goes[1]=f[q+4];o.goes[2]=f[q+5]
  o.off=f[q+6];o.strain=f[q+7];o.down=f[q+8];o.phase=f[q+9]
  for(let k=0;k<legs;k++){const h=hooves+5*k,dst=o.hoof[k];dst.x=f[h];dst.y=f[h+1];dst.z=f[h+2];dst.load=f[h+3];dst.slides=f[h+4]}
  return o
 }
 // What the ground does to him where he has no hoof: newtons, the middle of it, and how all of him goes over it.
 get hide(){
  const f=this.f,o=this._hide
  o.vx=f[tells+3];o.vz=f[tells+5];o.x=f[hide];o.y=f[hide+1];o.z=f[hide+2];o.load=f[hide+3]
  return o
 }
 free(){this.e.run(q=>q.eq_horse_free(this.at))}
}
