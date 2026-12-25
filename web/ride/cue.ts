// What the page asks of the player next, and nothing about how it looks. The
// scripted keyboard rider in tools/riding/players.ts reads exactly this, so what
// a new player can reach is measured with the page he really has.
import type {Course} from '../../content/courses'
import {St,type Assists} from '../../content/ride-events'
import {counts,power,type Approach} from '../stride'

export type Ask=''|'back'|'canter'|'gallop'|'forward'|'soon'|'jump'|'power'|'collect'
export type Cue={
 ask:Ask
 way:-1|0|1  // shorten or lengthen, besides what is asked
 side:-1|0|1 // steer to the left or right, besides it too: the legs go on
 fill:number // how far the thing asked for has come, 1 = enough
}
// What the player has been taught. A lesson asks for nothing it has not explained.
export type Taught={collect:boolean,power:boolean,stretch:boolean}
const everything:Taught={collect:true,power:true,stretch:true}
// Sees the distance, as a trainer at the rail would, and says it once. The mark
// "miss" speaks of the canter of this moment and jumps by a metre while he still
// finds his feet after a fence, or while leg and hand take hold. So the eye waits
// for a canter that is steady, works out how long he has to hold a longer or a
// shorter stride, and counts along while he does. It takes the horse half a
// second to take up another stride and as long to come back from it.
const change=.12,quick=1.8 // lengthen in sim/tuning.h, and how fast he takes it up
// How much a horse mends by himself, as a share of each stride (eyeOff,
// eyeLittle and eyeFull in sim/tuning.h).
const himself=[.012,.07,.09]
export class Eye{
 way:-1|0|1=0     // what he should do: ride shorter, leave it, ride longer
 private at=0     // how far the horse is with it, -1 to 1
 private need=0   // seconds of a full change that are missing
 private tick=0;private speed=0;private calm=0;private next=-1
 // Once a picture. `held` is what the rider does with the stride, `help` how
 // much the horse helps with the distance (Assists.eye).
 look(s:Float32Array,held:number,help=1):-1|0|1{
  const dt=(s[0]-this.tick)/120,left=s[St.Left];this.tick=s[0]
  if(dt<0||dt>1||s[24]!==this.next){this.next=s[24];this.at=this.way=this.calm=0;this.speed=s[4]}
  if(dt<=0||dt>1)return this.way
  this.at+=Math.min(quick*dt,Math.max(-quick*dt,held-this.at))
  this.speed+=(s[4]-this.speed)*Math.min(1,dt/.12)
  const ready=counts(s)&&s[19]<0&&s[5]===3&&s[20]===s[24]&&left>1.2&&left<6.5
  this.calm=ready&&Math.abs(s[4]-this.speed)<.05&&!this.at?this.calm+dt:0
  if(!ready)return this.way=0
  if(this.way){
   // Letting go takes him a moment, and the horse gives back the rest by himself.
   const on=this.at*this.way;this.need-=on*dt
   if(this.need<=(on>0?on*on/(2*quick)+.28*on:0))this.way=0
  }else if(this.calm>.12&&left>1.7){
   const way=(left-.9)*s[9],miss=s[St.Miss],more=miss>0?1:-1,alone=himself[help]*way*.85
   // What he can still change after he has found the key. Half a stride too far
   // is half a stride too close, so there is a second choice. When neither fits
   // the horse is better left alone: he puts in a short one.
   const room=change*(way-.6*s[4])+.6,first=Math.abs(miss)-alone,second=s[9]-Math.abs(miss)-alone
   const [turn,much]=first<=room?[more,first]:second<=room?[-more,second]:[0,0]
   if(much>.35){this.way=turn as -1|1;this.need=Math.max(.45,much/(change*s[4]))}
  }
  return this.way
 }
}
// From version 25 on the page says next to nothing: where to begin, and an aid the
// rider has not found yet. An aid that has worked three times is known, and the page is
// silent about it from then on. Everything else the horse says.
// With every help on the canter is ridden for him, from version 30 on, and one thing is left: the leg in
// the last strides before a fence that takes more than a canter. The page says it while it is worth something.
export const bigger=1.12
export const asksLeg=(s:ArrayLike<number>,g:{h:number,k?:number,l?:number})=>s[19]<0&&s[5]>=3&&(g.h>bigger||g.k===2)&&s[21]<21&&s[21]>2.4&&s[St.Impulsion]<.84
export type Known={leg:number,hand:number,turn:number,gallop?:number,check?:number} // the last two across the country, from version 27 on
const forgets=3 // seconds in a canter with the way open
export class Quiet{
 private was=0;private idle=0;private tick=0;private held=0;private wide=0;private round=0;private runs=0;private fast=false;private slow=0
 constructor(public known:Known){}
 ask(c:Course,s:Float32Array,next:number,help:Assists,big=false):Ask|'leg'|'hands'|'turn'|'check'{
  const dt=Math.min(.2,Math.max(0,(s[0]-this.tick)/120));this.tick=s[0]
  const leg=s[St.Leg]
  if(leg>.95&&this.was<=.95){if(s[St.Beat]>.55)this.known.leg++;this.idle=0}else this.idle+=dt
  this.was=leg
  // A hand that took and was let go again before he leaned on it.
  if(s[St.Frame]>.5&&s[St.Against]<.15){this.held+=dt;if(this.held>1.2){this.known.hand++;this.held=-1.5}}
  // Where he is a body that the aids push on, the look alone does not bring him round.
  const looks=Math.abs(s[14])>.6&&s[6]>=3,comes=Math.abs(s[32])>.6&&s[32]*s[14]>0
  this.wide=looks&&!comes?this.wide+dt:0
  if(looks&&comes){this.round+=dt;if(this.round>.9){this.known.turn++;this.round=-1.5}}
  if(!c.g[next]||s[19]>=0||s[29])return ''
  if(s[28]&&s[5]===0&&s[21]<3.2)return 'back'
  if(s[5]<3)return 'canter'
  if(s[St.Aids]>1&&!help.turn&&this.known.turn<3&&this.wide>.6)return 'turn'
  if(c.mode===2&&s[St.Aids]>1){
   // He gallops when his rider stands in the stirrups and leaves him his neck, and comes back
   // when they sit down and take him up. Both are said until they have worked three times.
   const {gallop=0,check=0}=this.known,far=(s[1]-c.g[next].p[0])**2+(s[2]-c.g[next].p[1])**2
   if(s[5]===4){this.runs+=dt;if(this.runs>2){this.known.gallop=gallop+1;this.runs=-99}}else this.runs=0
   if(s[4]>8.8)this.fast=true
   else if(this.fast&&s[4]<7.6){this.fast=false;if(far<50**2)this.known.check=check+1}
   // Water and combinations bring him back to a canter, and who has just learned the gallop
   // stays in it to the finish. On a long open way he is told again.
   this.slow=s[5]===3&&far>75**2?this.slow+dt:0
   const hard=c.g[next].w<2.4||[4,6,7].includes(c.g[next].k!)||c.g[next].part>0
   if(s[5]===3&&far>75**2&&(gallop<3||this.slow>forgets))return 'gallop'
   if(this.fast&&hard&&far<48**2&&far>14**2&&check<3)return 'check'
  }else if(c.mode===2&&s[5]===3&&s[21]>18)return 'gallop'
  if(help.takeOff&&big&&s[20]===next&&asksLeg(s,c.g[next]))return 'leg'
  if(!help.takeOff&&this.known.leg<3&&this.idle>1.4)return 'leg'
  if(!help.balance&&this.known.leg>=3&&this.known.hand<3&&s[11]<.68)return 'hands'
  return ''
 }
}
// `way` is what the eye says about the distance, `filling` whether he holds leg
// and hand together. Who does is told to go on, who does not and has power
// enough all the same is left alone.
export function cueOf(c:Course,s:Float32Array,near:Approach|undefined,next:number,way:-1|0|1=0,filling=false,taught=everything):Cue{
 const cue:Cue={ask:'',way:0,side:0,fill:1},g=c.g[next],xc=c.mode===2,own=counts(s)
 const say=(ask:Ask,fill=1)=>{cue.ask=ask;cue.fill=fill;return cue}
 if(!g||s[19]>=0||s[29])return cue
 if(s[28]&&s[5]===0&&s[21]<3.2)return say('back')
 if(s[5]<3)return say('canter')
 if(xc&&s[5]===3&&s[21]>18)return say('gallop')
 if(taught.stretch)cue.way=way
 if(near?.last&&near.strides<3.4){
  const side=s[22],free=c.g[near.index].w*.5-.17
  if(Math.abs(side)>free*.8)cue.side=side>0?-1:1
  if(s[4]<4.2)return say('forward')
 }
 if(near?.last&&near.left<near.zone+.16*s[4])return say(near.ready?'jump':'soon')
 if(near?.last&&near.strides<7&&taught.power){
  // Leg and hand together fill the canter. That is what clears a big fence.
  const full=power(g,s)
  if(full<(filling?1:.99))return say('power',full)
  if(own&&g.k===2)return s[4]<6.5?say('forward'):cue
 }
 // The hand alone costs pace, and pace is distance: only when balance is gone.
 const low=own?.6:.8
 if(taught.collect&&g.k&&s[11]<low&&(s[20]===s[24]&&s[21]<22||Math.abs(s[32])>.3))return say('collect',s[11]/low)
 return cue
}
