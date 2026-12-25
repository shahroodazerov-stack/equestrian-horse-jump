// Which side of the beat a rider's leg comes on, for the word on the page. Everybody is off
// now and then. Who is off to the same side again and again can do something about it, and a
// screen or a loudspeaker that is late does it to a good rider too.
import {St} from '../../content/ride-events'
// Where in the stride of a canter the middle of a press belongs, and how far beside it still
// is no fault. What counts is the whole press: a long one may begin before the beat. From
// riding 30 on the horse takes the leg a little later, so that who presses on the beat he
// feels is right.
export const middle=(version:number)=>version>=30?.61:.55
export const near=.11
const clip=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
export type Side='early'|'late'
export class Rhythm{
 private on=false;private from=0;private long=0;private off=0;private told=0;private until=0
 clear(){this.on=false;this.off=this.told=this.until=0}
 // After every step of a ride with legs of his own.
 step(s:Float32Array,version:number){
  const on=s[St.LegL]!>0||s[St.LegR]!>0,was=this.on;this.on=on
  if(on&&!was){this.from=s[7]!;this.long=0}
  if(on)this.long+=s[10]!/120
  if(on||!was||s[6]!==3||s[19]!>=0)return
  // A leg that stays on for most of a stride belongs to no beat.
  if(this.long>.5)return
  const by=((this.from+this.long/2-middle(version)+1.5)%1)-.5,side=Math.sign(by)
  if(Math.abs(by)<=near)this.off*=.5
  else this.off=clip((side===Math.sign(this.off)?this.off:0)+side,-6,6)
 }
 // What to tell him now: after four misses to one side, for three seconds, and then not again
 // for a while. What he does about it needs time.
 word(tick:number):Side|undefined{
  if(tick<this.until)return Math.abs(this.off)<1.5?undefined:this.told<0?'early':'late'
  if(Math.abs(this.off)<4||tick<this.until+960&&this.told)return
  this.told=this.off;this.until=tick+360
  return this.off<0?'early':'late'
 }
}
