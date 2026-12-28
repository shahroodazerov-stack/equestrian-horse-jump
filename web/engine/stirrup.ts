// Script's side of engine/soft/stirrup.h: an iron that has no foot in it.
import {Quaternion,Vector3,type Matrix4} from 'three'
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
interface Irons{
 eq_stirrup_make():number,eq_stirrup_free(s:number):void,eq_stirrup_part(s:number,part:number):number
 eq_stirrup_begin(s:number,dt:number,kick:number):void,eq_stirrup_step(s:number,dt:number):void
}
type Floats=Float32Array<ArrayBuffer>
const wide=31,high=28,apart=.04,held=8+wide*high,one=new Vector3(),p=new Vector3(),q=new Quaternion()
export class EngineStirrup implements Looks{
 private made!:Floats;private now!:Floats;private readonly x:Exports&Irons;private readonly far=new Vector3()
 constructor(private readonly e:Engine,private readonly s:number){this.x=e.x as Exports&Irons}
 look(){const at=(i:number,n:number)=>this.e.f32(this.x.eq_stirrup_part(this.s,i),n) as Floats;this.made=at(0,held);this.now=at(1,24)}
 // The bar on the standing horse, on its side of him, how long the leather is, how far the tread is below the eye, how the iron is turned when it lies flat, and the side of the horse.
 fit(bar:Vector3,leather:number,tall:number,lies:number,side:(x:number,y:number)=>number){
  const left=bar.x-wide/2*apart,low=.45;this.made.set([bar.x,bar.y,bar.z,leather,tall,lies,left,low])
  for(let j=0;j<high;j++)for(let i=0;i<wide;i++)this.made[8+j*wide+i]=side(left+i*apart,low+j*apart)
 }
 // The ribs in the world, `ground` metres high there. at: 0 the last picture, 1 this one.
 ribs(at:0|1,world:Matrix4,ground:number){
  world.decompose(p,q,one);if(!at)this.far.copy(p)
  this.now.set([p.x-this.far.x,p.y-this.far.y,p.z-this.far.z,q.x,q.y,q.z,q.w,ground-this.far.y],8*at)
 }
 // From where it was seen in the last picture. ribs() is told for both.
 begin(eye:Vector3,turn:Quaternion,dt:number,kick:number){eye.toArray(this.now,16);turn.toArray(this.now,19);this.x.eq_stirrup_begin(this.s,dt,kick)}
 step(dt:number){this.x.eq_stirrup_step(this.s,dt);this.now.copyWithin(0,8,16)}
 // Where it is on the standing horse.
 show(eye:Vector3,turn:Quaternion){eye.fromArray(this.now,16);turn.fromArray(this.now,19)}
 // Metres a second at which it has just knocked against him.
 get hits(){return this.now[23]}
}
export function engineStirrup(){
 const e=engine();if(!e)return
 const s=e.run(x=>(x as Exports&Irons).eq_stirrup_make());return e.keep(new EngineStirrup(e,s),ending('eq_stirrup_free',s))
}
