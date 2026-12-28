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
const knocks=asked.length,tells=knocks+15,hooves=tells+10,hide=hooves+20,rig=hide+4,bones=24,shoulders=rig+16*bones,where=shoulders+12,before=where+4,handed=2*before-rig
// The kinds of ground, for `soil`: Footing in engine/physics/ground/soil.h, one more. `surface` is that of a ride, content/going.ts.
export const soils={turf:1,sand:2,fibre:3,strand:4,track:5,gravel:6,mud:7,water:8} as const
export const soilOf=(surface:number)=>[1,5,2,3,4,6,8,7][surface]??soils.turf
export const legs=4

export type Bones={readonly trunk:Matrix4,readonly hips:Matrix4,readonly neck:Matrix4,readonly head:Matrix4,readonly limbs:readonly (readonly Matrix4[])[],readonly shoulders:readonly Vector3[],x:number,y:number,z:number,yaw:number}
export class Horse implements Bones{
 private readonly at:number
 // As articulate() in web/anatomy.ts takes them.
 readonly trunk=new Matrix4();readonly hips=new Matrix4();readonly neck=new Matrix4();readonly head=new Matrix4()
 readonly limbs=Array.from({length:legs},()=>Array.from({length:5},()=>new Matrix4()))
 readonly shoulders=Array.from({length:legs},()=>new Vector3())
 x=0;y=0;z=0;yaw=0
 constructor(private readonly e:Engine){this.at=e.run(x=>x.eq_horse_make())}
 // The memory of the engine may move, so these are asked for each time.
 private get f(){return this.e.f32(this.at,handed+stateWords)}
 ask(q:Partial<Asked>){const f=this.f;for(const k in q)f[asked.indexOf(k as keyof Asked)]=q[k as keyof Asked]!}
 // N s that a hoof, or with leg 4 the trunk, gets in the next tick.
 knock(leg:number,x:number,y:number,z:number){const f=this.f,i=knocks+3*leg;f[i]+=x;f[i+1]+=y;f[i+2]+=z}
 enter(x:number,z:number){this.e.run(q=>q.eq_horse_enter(this.at,x,z))}
 // The drawn horse, now or a moment ago (then), in the same bones and with its place in the world.
 draw(q:Bones,then=false){
  const f=this.f,o=then?before-rig:0;[q.trunk,q.hips,q.neck,q.head].forEach((m,i)=>m.toArray(f,o+rig+16*i))
  q.limbs.forEach((l,k)=>l.forEach((m,i)=>m.toArray(f,o+rig+16*(4+5*k+i))));q.shoulders.forEach((p,k)=>p.toArray(f,o+shoulders+3*k))
  f.set([q.x,q.y,q.z,q.yaw],o+where)
 }
 // From there on he goes by his own weight. seconds: how long ago `then` was, nought for a pose that nothing is known before.
 // tips: he falls, over his right shoulder above nought, over his left below. rad/s.
 take(seconds:number,x:number,y:number,z:number,tips=0){this.e.run(q=>q.eq_horse_take(this.at,seconds,x,y,z,tips))}
 // The riding has him: how he is after this tick, in the way of the riding, put to x, y, z and turned by yaw.
 hand(state:Float32Array,x:number,y:number,z:number,yaw:number){this.f.set(state,handed);this.e.run(q=>q.eq_horse_hand(this.at,x,y,z,yaw))}
 // Between the last two of these, and between the drawn horse (draw) and him: body 0 only the drawn one. Then the bones are as with show().
 mix(share:number,body:number){this.e.run(q=>q.eq_horse_mix(this.at,share,body));this.read()}
 // He could not save himself. From how he was handed over last he falls and lies.
 fall(){this.e.run(q=>q.eq_horse_fall(this.at))}
 clear(){this.e.run(q=>q.eq_horse_clear(this.at))}
 // Half its size across, up and along.
 block(x:number,y:number,z:number,yaw:number,across:number,up:number,along:number){this.e.run(q=>q.eq_horse_block(this.at,x,y,z,yaw,across,up,along))}
 // Twigs that give way, from `firm` metres up to `high`. And still water between two corners, over the ground that he stands on.
 brush(x:number,y:number,z:number,yaw:number,wide:number,deep:number,high:number,firm:number){this.e.run(q=>q.eq_horse_brush(this.at,x,y,z,yaw,wide,deep,high,firm))}
 water(x0:number,z0:number,x1:number,z1:number,y:number){this.e.run(q=>q.eq_horse_water(this.at,x0,z0,x1,z1,y))}
 step(seconds=1/120){this.e.run(q=>q.eq_horse_step(this.at,seconds))}
 // share: 0 is the tick before the last, 1 the last.
 show(share=1){
  this.e.run(q=>q.eq_horse_show(this.at,share));this.read()
 }
 private read(){
  const f=this.f
  ;[this.trunk,this.hips,this.neck,this.head].forEach((m,i)=>m.fromArray(f,rig+16*i))
  this.limbs.forEach((l,k)=>l.forEach((m,i)=>m.fromArray(f,rig+16*(4+5*k+i))))
  this.shoulders.forEach((p,k)=>p.fromArray(f,shoulders+3*k))
  this.x=f[where];this.y=f[where+1];this.z=f[where+2];this.yaw=f[where+3]
 }
 get tells(){
  const f=this.f,q=tells
  return {centre:[f[q],f[q+1],f[q+2]],goes:[f[q+3],f[q+4],f[q+5]],off:f[q+6],strain:f[q+7],down:f[q+8],phase:f[q+9],
   hoof:Array.from({length:legs},(_,k)=>{const h=hooves+5*k;return {x:f[h],y:f[h+1],z:f[h+2],load:f[h+3],slides:f[h+4]}})}
 }
 // What the ground does to him where he has no hoof: newtons, the middle of it, and how all of him goes over it.
 get hide(){const f=this.f;return {vx:f[tells+3],vz:f[tells+5],x:f[hide],y:f[hide+1],z:f[hide+2],load:f[hide+3]}}
 free(){this.e.run(q=>q.eq_horse_free(this.at))}
}
