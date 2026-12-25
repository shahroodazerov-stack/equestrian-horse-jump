// What a Novice can do so that a wide fence stays up. His horse comes a little too close to it, and
// both reins for a moment with each squeeze, over the last strides, bring him back to his hocks. Of
// 260 scripted first Saturdays (tools/interface/first-weekend.ts) 94 were clear without it and 120 with
// it, and of the Sundays 167 and 174. Riding forward to it, which the page used to say, made it
// 132 on the Sundays. A Club rider gains nothing by it, so he is not told.
//   It is said just before such a fence, in his first rides or after one of them has cost him a
// rail, four times in a ride at the most. Pure state, so that a test can ride it.
import {St} from '../../content/ride-events'
import {tr} from '../../content/text'
import type {Course,Gate} from '../../content/courses'
import {approach} from '../stride'
import type {Why} from './verdict'
const from=7,enough=4
export const tooNear:Why[]=['wide','inside','deep']
const takesBack=(g:Gate)=>g.k===1&&(g.l>0||g.part>1)
export const takeBack=()=>tr`Tap {collect} with each squeeze.`
export const wideStep=(why:Why)=>why==='deep'?tr`Tap {collect} in the last strides.`:tr`Before a wide fence tap {collect} with each squeeze.`
export class BeforeWide{
 private at=-1;private said=0;private owes=false
 begin(){this.at=-1;this.said=0}
 // A rail came down because he was too near.
 fell(){this.owes=true}
 // Whether it stands on the page now. `young`: one of his first rides.
 look(c:Course,s:Float32Array,young:boolean){
  const n=s[St.Against]>.3||s[6]<3?undefined:approach(c,s)
  if(!n||n.strides>from||!takesBack(c.g[n.index])||!young&&!this.owes)return false
  if(this.at!==n.index){if(this.said>=enough)return false;this.at=n.index;this.said++}
  return true
 }
}
