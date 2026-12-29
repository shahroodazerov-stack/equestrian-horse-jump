// The feet of a horse who comes down by his own weight (landed.ts), for the ear and for the hands. His hind feet take him a third
// of a second after his forefeet, and not in the beat of the canter that the ride counts on. One hears and feels them when one sees
// them. That is so for half a second. From then on the ride's own beat is told again, because the leg of the rider belongs into it.
import {Happens} from '../../content/ride-events'
import type {Weight} from '../feel'
import type {RideEvent} from '../sim'
const until=62,since=14   // ticks from the first forefoot on: what he does himself, and what the ride and he have in common
const on=.3,off=.12       // shares of his weight from which a pair of feet is down, and below which it is up again
const gathers=5           // ticks in which it takes its load. So long one waits to know how hard it is
export type Own=RideEvent&{own:number}
export class OwnFeet{
 private down=-1e9;private air=false;private bears=false;private at=-1;private most=0;private last=-1
 // The ride's own steps are left out as long as that lasts.
 silent(e:RideEvent,w?:Weight){return e.type===Happens.Step&&!!w&&w.seen>.5&&e.tick-this.down>since&&e.tick-this.down<until}
 // After every tick. It answers once for each time that the hind feet take him: `own` is how much of his weight they had to stop.
 step(s:Float32Array,w?:Weight):Own|undefined{
  const tick=s[0],air=s[19]>=0
  if(tick!==this.last+1){this.bears=false;this.at=-1;if(tick<this.down||tick>this.last+240)this.down=-1e9}
  this.last=tick
  if(this.air&&!air)this.down=tick
  this.air=air;const age=tick-this.down
  if(!w||w.seen<=.5||air||age<=since||age>=until){this.bears=false;this.at=-1;return}
  if(!this.bears&&w.hind>on){this.bears=true;this.at=tick;this.most=0}
  else if(this.bears&&w.hind<off)this.bears=false
  if(this.at<0)return
  this.most=Math.max(this.most,w.hind)
  if(tick-this.at<gathers)return
  this.at=-1
  const lead=s[8]>0,back=.75
  return {tick,type:Happens.Step,index:s[24],value:s[4],limb:lead?0:2,plane:-1,u:s[1]-back*Math.sin(s[3]),v:s[2]-back*Math.cos(s[3]),own:this.most}
 }
}
