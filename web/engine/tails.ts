// Script's side of engine/soft/tails.h: the two long tails of a dressage coat on the saddle and the horse behind it.
import {Quaternion,Vector3,type Matrix4} from 'three'
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
interface Tailed{
 eq_tails_make():number,eq_tails_free(t:number):void,eq_tails_part(t:number,part:number):number
 eq_tails_begin(t:number,dt:number):void,eq_tails_step(t:number,dt:number):void
}
type Floats=Float32Array<ArrayBuffer>
const FRAME=21,PLACES=8,AT=2*FRAME+4,p=new Vector3(),q=new Quaternion(),one=new Vector3()
// Lined wool and what is sewn into the hem: kilograms, square metres, newton metres.
const cloth=[.010,.008,.021,.0006,6]
export type Seams={at:readonly Vector3[],way:readonly Vector3[],croup:readonly number[]}
export class EngineTails implements Looks{
 private made!:Floats;private now!:Floats;private readonly x:Exports&Tailed;private readonly home=new Vector3()
 constructor(private readonly e:Engine,private readonly t:number,private readonly cut:readonly number[]){this.x=e.x as Exports&Tailed}
 look(){this.made=this.e.f32(this.x.eq_tails_part(this.t,0),this.cut.length) as Floats;this.made.set(this.cut);this.now=this.e.f32(this.x.eq_tails_part(this.t,1),AT+6*PLACES) as Floats}
 // The saddle in the world, and in its frame where the tails begin. at: 0 the last picture, 1 this one. Told anew for every picture, both.
 saddle(at:0|1,world:Matrix4,s:Seams){
  world.decompose(p,q,one);if(!at)this.home.copy(p);const o=at*FRAME,n=this.now
  n.set([p.x-this.home.x,p.y-this.home.y,p.z-this.home.z,q.x,q.y,q.z,q.w],o)
  for(const i of [0,1]){s.at[i].toArray(n,o+7+3*i);s.way[i].toArray(n,o+13+3*i);n[o+19+i]=s.croup[i]??0}
 }
 begin(places:readonly (readonly Vector3[])[],dt:number){places.forEach((l,s)=>l.forEach((v,i)=>v.toArray(this.now,AT+3*(s*PLACES+i))));this.x.eq_tails_begin(this.t,dt)}
 // wind: in the world along x and z, metres a second.
 step(dt:number,clock:number,wind:readonly [number,number]=[0,0]){this.now.set([wind[0],0,wind[1],clock],2*FRAME);this.x.eq_tails_step(this.t,dt)}
 // The joints of one side in the frame of the saddle.
 show(side:number,places:readonly Vector3[]){places.forEach((v,i)=>v.fromArray(this.now,AT+3*(side*PLACES+i)))}
}
// link: from one joint to the next. from, apart, under: how high saddle and back are, from in front of the hip backwards.
export function engineTails(link:number,from:number,apart:number,under:readonly number[]){
 const e=engine();if(!e)return
 const t=e.run(x=>(x as Exports&Tailed).eq_tails_make());return e.keep(new EngineTails(e,t,[link,...cloth,from,apart,...under]),ending('eq_tails_free',t))
}
