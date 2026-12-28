// The horse as a body: weight, muscles, ground and a rider in the saddle, engine/horse in C++. Script says what is asked of
// him and reads where every bone is. Metres, seconds, newtons; x to the right, y up, -z north, yaw to the right.
import {Matrix4,Vector3} from 'three'
import type {Engine} from './engine'
declare module './engine'{interface Exports{
 eq_horse_make():number
 eq_horse_free(horse:number):void
 eq_horse_enter(horse:number,x:number,z:number):void
 eq_horse_step(horse:number,seconds:number):void
 eq_horse_show(horse:number,share:number):void
}}
export const Gaits={Halt:0,Walk:1,Trot:2,Canter:3,Gallop:4,Back:5} as const
export const Down={On:0,Falls:1,Lies:2,Rolls:3,Rises:4} as const
// Asked in engine/horse/web/horse.cpp.
const asked=['gait','speed','lead','run','spring','yaw','turn','drift','lean','slope','phase','bend','frame','led','x','z','high','ahead','seat','fold','floor','grip'] as const
export type Asked={[k in typeof asked[number]]:number}
const knocks=asked.length,tells=knocks+15,hooves=tells+10,rig=hooves+20,bones=24,shoulders=rig+16*bones,where=shoulders+12
export const legs=4

export class Horse{
 private readonly at:number
 // As articulate() in web/anatomy.ts takes them.
 readonly trunk=new Matrix4();readonly hips=new Matrix4();readonly neck=new Matrix4();readonly head=new Matrix4()
 readonly limbs=Array.from({length:legs},()=>Array.from({length:5},()=>new Matrix4()))
 readonly shoulders=Array.from({length:legs},()=>new Vector3())
 x=0;y=0;z=0;yaw=0
 constructor(private readonly e:Engine){this.at=e.run(x=>x.eq_horse_make())}
 // The memory of the engine may move, so these are asked for each time.
 private get f(){return this.e.f32(this.at,where+4)}
 ask(q:Partial<Asked>){const f=this.f;for(const k in q)f[asked.indexOf(k as keyof Asked)]=q[k as keyof Asked]!}
 // N s that a hoof, or with leg 4 the trunk, gets in the next tick.
 knock(leg:number,x:number,y:number,z:number){const f=this.f,i=knocks+3*leg;f[i]+=x;f[i+1]+=y;f[i+2]+=z}
 enter(x:number,z:number){this.e.run(q=>q.eq_horse_enter(this.at,x,z))}
 step(seconds=1/120){this.e.run(q=>q.eq_horse_step(this.at,seconds))}
 // share: 0 is the tick before the last, 1 the last.
 show(share=1){
  this.e.run(q=>q.eq_horse_show(this.at,share));const f=this.f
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
 free(){this.e.run(q=>q.eq_horse_free(this.at))}
}
