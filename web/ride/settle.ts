import type {Course} from '../../content/courses'
import type {Controls} from '../sim'
import {unpackAssists} from '../../content/ride-events'
const clip=(x:number,a=-1,b=1)=>Math.min(b,Math.max(a,x))
export const tuned={answers:.6,lasts:.35,soft:1.2,ramp:1.5}
export class Settled{
 private odd=0;pace=9
 hand(cmd:Controls,s:ArrayLike<number>,c:Course){
  const dt=1/120
  if(c.mode!==2||s[19]>=0||s[6]<3||s[29]||!unpackAssists(cmd[6]).takeOff){this.odd=0;return}
  const own=cmd[8]||cmd[9]
  this.odd+=(own?0:s[169]-s[170])*dt-this.odd*dt/tuned.lasts
  const x=tuned.answers*this.odd*8
  if(Math.abs(x)>.02)cmd[0]=Math.round(clip(cmd[0]+x)*64)/64
 }
}
