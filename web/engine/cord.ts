// Script's side of engine/soft/cord.h: a rope, a strap or a ribbon that is held at one end or at both and is in nobody's way.
import {ending,engine,type Engine,type Exports,type Looks} from './engine'
interface Cords{eq_cord_make(places:number):number,eq_cord_free(c:number):void,eq_cord_part(c:number,part:number):number,eq_cord_begin(c:number):void,eq_cord_step(c:number):void}
type Floats=Float32Array<ArrayBuffer>
type Place=readonly [number,number,number]
// weight: kilograms a metre. stiff: newton metres to bend a metre of it round a metre. thick: how far its middle stays off what it lies on.
// rub and clings: friction there and on the plane. inner: what it loses of its swing in a second. broad: to the air, metres.
// slips: how much of what the air does across it, it does along it.
export type Cordage={weight:number,stiff:number,thick:number,rub:number,clings:number,inner:number,broad:number,slips?:number}
// All of it in the world. ends: where it is held, or nothing. goes: how fast that goes which it hangs on. plane: it stays on the side to which this
// looks. bars: what it may not go into, both ends and how thick there. shift: it is counted from there after the step.
// torn: whirls in the air, as a share of the wind, and how large, metres.
export type Around={ends:readonly [Place|undefined,Place|undefined],goes:Place,wind:Place,plane?:{up:Place,at:number},bars?:readonly (readonly number[])[],shift?:Place,torn?:{clock:number,whirl:number,size:number}}
export class EngineCord implements Looks{
 private made!:Floats;private now!:Floats;at!:Floats;out!:Floats;private readonly x:Exports&Cords;private before?:readonly (readonly number[])[]
 constructor(private readonly e:Engine,private readonly c:number,readonly places:number){this.x=e.x as Exports&Cords}
 private part(i:number,n:number){return this.e.f32(this.x.eq_cord_part(this.c,i),n) as Floats}
 look(){this.made=this.part(0,8);this.now=this.part(1,123);this.at=this.part(2,3*this.places);this.out=this.part(3,3*this.places)}
 begin(at:ArrayLike<number>,m:Cordage,goes:Place=[0,0,0]){this.made.set([m.weight,m.stiff,m.thick,m.rub,m.clings,m.inner,m.broad,m.slips??1]);this.at.set(at);this.now.set(goes,8);this.before=undefined;this.e.run(()=>this.x.eq_cord_begin(this.c))}
 step(dt:number,{ends,goes,wind,plane,bars=[],shift=[0,0,0],torn}:Around,steps=Math.max(2,Math.round(dt*480))){
  const f=this.now;ends.forEach((p,i)=>{if(p)f.set(p,3*i);f[6+i]=+!!p});f.set(goes,8);f.set(wind,11);f.set(plane?.up??[0,1,0],14);f[17]=plane?.at??-1e9
  f[18]=bars.length;bars.forEach((b,i)=>{f.set(b,19+8*i);f.set(this.before?.[i]??b,67+8*i)})
  f[115]=dt;f[116]=steps;f.set(shift,117);f[120]=torn?.clock??0;f[121]=torn?.whirl??0;f[122]=torn?.size??1
  this.x.eq_cord_step(this.c);this.before=bars.map(b=>b.map((v,i)=>i<6?v-shift[i%3]:v))
 }
}
export function engineCord(places:number){
 const e=engine();if(!e)return
 const c=e.run(x=>(x as Exports&Cords).eq_cord_make(places));return e.keep(new EngineCord(e,c,places),ending('eq_cord_free',c))
}
