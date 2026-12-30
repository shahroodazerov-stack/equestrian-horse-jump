// What the rider has of the horse under them, in every tick: engine/horse/felt.h. How heavy they are in the saddle, how his back swings, which
// leg he stands on and with how much, his push at a fence, and how much there is in each rein. It follows the movement that is drawn, so camera,
// controller, sound and the rider on the screen that ask here all have the same moment. The ride does not hang on it.
import {St} from '../../content/ride-events'
import type {Engine,Exports} from '../engine/engine'
import type {Landed} from './landed'
import type {Footed} from '../ride/footing'
declare module '../engine/engine'{interface Exports{
 eq_felt_make():number
 eq_felt_free(at:number):void
 eq_felt_step(at:number):void
 eq_felt_clear(at:number):void
}}
const asks=22,says=14
export class Felt{
 private readonly f:number
 private buf?:ArrayBuffer
 private view?:Float32Array
 private readonly runStep:(x:Exports)=>void
 private readonly runClear:(x:Exports)=>void
 private readonly runFree:(x:Exports)=>void
 constructor(private readonly e:Engine){
  this.f=e.run(x=>x.eq_felt_make())
  const f=this.f
  this.runStep=x=>x.eq_felt_step(f)
  this.runClear=x=>x.eq_felt_clear(f)
  this.runFree=x=>x.eq_felt_free(f)
 }
 private get a():Float32Array{
  const b=this.e.x.memory.buffer
  if(this.buf!==b){this.buf=b;this.view=new Float32Array(b,this.f,asks+says)}
  return this.view!
 }
 // How much higher his own body stood than the riding had him, as he began to look for his feet.
 private higher=0
 private looks=false
 // After each tick of the ride, and after the landing of it. footed: he has stumbled, and his own body looks for its feet. Then the saddle goes with
 // that one. Which legs save him it does not say: they are those of the riding.
 step(s:Float32Array,landed?:Landed,footed?:Footed){
  const a=this.a,own=landed?.felt
  a[0]=s[16]+s[33];a[21]=s[33];a[1]=s[18]
  const now=footed&&footed.now.seen>0&&!footed.now.fell?footed.now:undefined
  if(now){
   const st=now.state,nose=Math.asin(Math.max(-1,Math.min(1,2*(st[3]*st[6]-st[4]*st[5]))))
   if(!this.looks)this.higher=st[1]-now.floor-s[16]
   a[0]+=(st[1]-now.floor-this.higher-s[16])*now.seen;a[1]+=(nose-s[18])*now.seen
  }
  this.looks=!!now
  a[2]=s[4];a[3]=s[32]
  for(let k=0;k<4;k++){a[4+k]=s[48+4*k];a[8+k]=s[15]>>k&1;a[17+k]=0}
  // He is over the fence as soon as he leaves for it: his hind feet stand a moment longer.
  a[12]=s[19]>=0?1:0;a[13]=s[St.Forehand];a[14]=s[St.PullL];a[15]=s[St.PullR];a[16]=own?.seen??0
  if(own)for(let k=0;k<4;k++)a[17+k]=own.legs[k]
  this.e.run(this.runStep)
 }
 // How much of his weight is on each leg: left hind, left fore, right hind, right fore. 1 is all of him.
 leg(k:number){return this.a[asks+k]}
 // How heavy the rider is in the saddle: 1 as at the halt, 2 where he comes up under them, nought where he falls away.
 get seat(){return this.a[asks+4]}
 // The saddle against where it is in the mean of a stride or two: metres, and metres a second.
 get up(){return this.a[asks+5]}
 get rises(){return this.a[asks+6]}
 // His trunk, nose up, against the mean: radians, and radians a second.
 get nose(){return this.a[asks+7]}
 get nods(){return this.a[asks+8]}
 // m/s2 ahead, on top of what he gets faster: in every stride he brakes in front and pushes from behind.
 get surge(){return this.a[asks+9]}
 // What a turn presses the rider outward with, as a share of their weight. In a turn to the right it is above nought and presses to the left.
 get aside(){return this.a[asks+10]}
 // His hind legs as he jumps, as a share of his weight, from the moment he leaves to when they have left the ground too.
 get push(){return this.a[asks+11]}
 // N in the left rein and in the right one.
 get left(){return this.a[asks+12]}
 get right(){return this.a[asks+13]}
 back(){this.looks=false;this.e.run(this.runClear)}
 free(){this.e.run(this.runFree)}
}
