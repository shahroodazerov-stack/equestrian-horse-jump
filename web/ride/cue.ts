// What the page asks of the player next, and nothing about how it looks. The
// scripted keyboard rider in tools/riding/players.ts reads exactly this, so what
// a new player can reach is measured with the page he really has.
import type {Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import {counts,power,type Approach} from '../stride'

export type Ask=''|'back'|'canter'|'gallop'|'left'|'right'|'forward'|'soon'|'jump'|'power'|'collect'
export type Cue={
 ask:Ask
 way:-1|0|1  // shorten or lengthen, besides what is asked
 fill:number // how far the thing asked for has come, 1 = enough
}
// Which way the canter has to change to meet the fence. From six strides out,
// and until little is left of the error: whoever has begun goes on, because half
// a stride too far is half a stride too close as well.
export function stretch(s:Float32Array,held=0):-1|0|1{
 const left=s[St.Left],miss=s[St.Miss]
 if(!counts(s)||s[19]>=0||s[20]!==s[24]||left<1.2||left>6.5)return 0
 if(held&&Math.abs(miss)>.3*s[9])return held>0?1:-1
 return Math.abs(miss)>(held?.12:.3)?miss>0?1:-1:0
}
// `held` is what he does with the stride just now, `filling` whether he holds
// leg and hand together. Who does is told to go on, who does not and has power
// enough all the same is left alone.
export function cueOf(c:Course,s:Float32Array,near:Approach|undefined,next:number,held=0,filling=false):Cue{
 const cue:Cue={ask:'',way:0,fill:1},g=c.g[next],xc=c.mode===2,own=counts(s)
 const say=(ask:Ask,fill=1)=>{cue.ask=ask;cue.fill=fill;return cue}
 if(!g||s[19]>=0||s[29])return cue
 if(s[28]&&s[5]===0&&s[21]<3.2)return say('back')
 if(s[5]<3)return say('canter')
 if(xc&&s[5]===3&&s[21]>18)return say('gallop')
 cue.way=stretch(s,held)
 if(near?.last&&near.strides<3.4){
  const side=s[22],free=c.g[near.index].w*.5-.17
  if(Math.abs(side)>free*.8)return say(side>0?'left':'right')
  if(s[4]<4.2)return say('forward')
 }
 if(near?.last&&near.left<near.zone+.16*s[4])return say(near.ready?'jump':'soon')
 if(near?.last&&near.strides<7){
  // Leg and hand together fill the canter. That is what clears a big fence.
  const full=power(g,s)
  if(full<(filling?1:.99))return say('power',full)
  if(own&&g.k===2)return s[4]<6.5?say('forward'):cue
 }
 // The hand alone costs pace, and pace is distance: only when balance is gone.
 const low=own?.6:.8
 if(g.k&&s[11]<low&&(s[20]===s[24]&&s[21]<22||Math.abs(s[32])>.3))return say('collect',s[11]/low)
 return cue
}
