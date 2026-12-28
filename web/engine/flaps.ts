// Script's side of engine/soft/flaps.h: the two skirts of a rider's coat, each on its seam at the small of the back.
import {Quaternion,Vector3,type Matrix4} from 'three'
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
interface Skirted{
 eq_flaps_make():number,eq_flaps_free(f:number):void,eq_flaps_part(f:number,part:number):number
 eq_flaps_begin(f:number,dt:number):void,eq_flaps_step(f:number,dt:number):void
}
type Floats=Float32Array<ArrayBuffer>
const p=new Vector3(),q=new Quaternion(),one=new Vector3()
// Lined wool, as it is cut: 13 cm from the seam to the middle of its weight.
const cut=[-.07,.09,-.06,-.07,.09,.06, -.45,-.893,0, -.893,.45,0, .13,.050,.045,.028,5]
export class EngineFlaps implements Looks{
 private now!:Floats;private readonly x:Exports&Skirted;private readonly home=new Vector3()
 constructor(private readonly e:Engine,private readonly f:number){this.x=e.x as Exports&Skirted}
 look(){(this.e.f32(this.x.eq_flaps_part(this.f,0),cut.length) as Floats).set(cut);this.now=this.e.f32(this.x.eq_flaps_part(this.f,1),23) as Floats}
 // The hips in the world. at: 0 the last picture, 1 this one. Told anew for every picture, both.
 hips(at:0|1,world:Matrix4){world.decompose(p,q,one);if(!at)this.home.copy(p);this.now.set([p.x-this.home.x,p.y-this.home.y,p.z-this.home.z,q.x,q.y,q.z,q.w],7*at)}
 begin(off:readonly number[],side:readonly number[],dt:number){this.now.set(off,18);this.now.set(side,20);this.x.eq_flaps_begin(this.f,dt)}
 // wind: in the world, metres a second. clock: the second of the ride.
 step(dt:number,clock:number,wind:readonly [number,number]){this.now[14]=wind[0];this.now[15]=0;this.now[16]=wind[1];this.now[17]=clock;this.x.eq_flaps_step(this.f,dt)}
 // How far each stands off his seat and to the right, radians, left and right.
 get off():[number,number]{return [this.now[18],this.now[19]]}
 get side():[number,number]{return [this.now[20],this.now[21]]}
 // Metres a second at which one has just come down on him.
 get claps(){return this.now[22]}
}
export function engineFlaps(){
 const e=engine();if(!e)return
 const f=e.run(x=>(x as Exports&Skirted).eq_flaps_make());return e.keep(new EngineFlaps(e,f),ending('eq_flaps_free',f))
}
