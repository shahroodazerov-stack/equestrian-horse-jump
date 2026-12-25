// What a rider with his own legs and hands is told in a dressage test, from version 28 on: the
// aids of the figure for as long as the horse does not do it yet, and nothing when he does.
import {tr} from '../../content/text'
import {St} from '../../content/ride-events'
import type {Judge} from '../dressage'
import {figure} from '../ride/figures'
import {atLetter,insideAt} from '../ride/court'
type Side='L'|'R'
const other=(a:Side):Side=>a==='L'?'R':'L'
export type Aid='legs'|'reins'|'back'|'forward'|'lead'|'left'|'right'|`leg${Side}`|`rein${Side}`
export type Told={aids:Aid[],text:string}
// Follows how well it goes and lets a cue stand for a while, so that it can be read.
export class Coach{
 private well=0;private last='';private before='';private changed=0;private changes=0;private index=-1;private trots=0;private since=0;private told?:Told
 ask(s:Float32Array,j:Judge):Told|undefined{
  const next=this.find(s,j),key=next?next.aids.join()+next.text:'',stood=s[0]-this.since,off=s[6]!==j.m.gait
  // What was said just before does not come back at once, or he is sent to and fro.
  if(key!==this.last&&(stood<0||stood>(key&&key===this.before&&!off?200:70))){this.before=this.last;this.last=key;this.since=s[0];this.told=next}
  return this.told
 }
 private find(s:Float32Array,j:Judge):Told|undefined{
  const m=j.m,kind=m.special,gait=s[6],speed=s[4],spring=s[St.Spring]
  // He stands somewhere else, or is still on his way to the letter of the halt.
  if(m.gait===0&&kind!==1){const p=m.path.at(-1)!;return Math.hypot(p[0]-s[1],p[1]-s[2])>atLetter&&!j.hold?{aids:['legs'],text:gait?tr`On to X`:tr`Not there yet. On to X`}:undefined}
  // The legs are the word for a trot. A nudge forward is enough for a walk, and from the trot into
  // it the seat alone: with both reins as well he often stands before anybody has let go.
  if(m.gait===1&&!gait)return {aids:['forward'],text:tr`Walk on`}
  this.trots=m.gait===1&&gait===2?this.trots+1:0
  if(this.trots&&this.trots<150)return {aids:['back'],text:tr`Sit back, and let go as he walks`}
  if(gait===1&&kind===1)return {aids:['legs','reins'],text:tr`Trot, hands closed`}
  if(gait<m.gait)return m.gait===3?{aids:['lead','legs'],text:tr`Canter`}:{aids:['legs'],text:m.gait===2?tr`Trot`:tr`Walk`}
  if(gait>m.gait)return m.gait===2?{aids:['back','reins'],text:tr`Trot, legs quiet`}:{aids:['reins'],text:tr`Walk, legs quiet`}
  if(m.lead&&gait===3&&s[8]!==m.lead)return {aids:['lead'],text:tr`Change lead`}
  // Four changes, and he does only those that he is asked for. The first is asked for soon, the others leave him two strides to straighten.
  if(j.changes!==this.changes||this.index!==j.index){this.index=j.index;this.changes=j.changes;this.changed=s[0]}
  if(kind===8)return j.changes<4&&j.j>3&&s[0]-this.changed>(j.changes?200:60)?{aids:['lead'],text:tr`Change lead, ${j.changes+1} of 4`}:undefined
  // A piaffe is ridden into, and nobody is on the spot at once out of a passage of two metres a second.
  const end=m.path.at(-1)!
  if(kind!==1&&j.moves[j.index+1]?.special===1&&speed>1.1&&Math.hypot(end[0]-s[1],end[1]-s[2])<4.5)return {aids:['legs','reins'],text:tr`Shorter and shorter`}
  this.well+=(figure(s,m,j.j)-this.well)*.02
  // The piaffe lasts for six seconds. Whoever lets go because the words have gone has lost it.
  if(this.well>.62&&kind!==1)return
  // On the spot he needs both at once: the hand alone lets him die, and the moment it opens he goes.
  if(kind===1)return speed>1.9?{aids:['back','reins'],text:tr`Hold him on the spot`}:speed<.3&&s[St.Lofty]<.3?{aids:['legs'],text:tr`Legs in the beat`}:{aids:['legs','reins'],text:tr`Legs in the beat, hands closed`}
  if(kind===2)return speed<.6?{aids:['legs'],text:tr`Give, and legs`}:speed>2.2?{aids:['reins'],text:tr`Shorter`}:spring<.7||s[St.Lofty]<.3?{aids:['legs','reins'],text:tr`Up, not ahead`}:undefined
  if(kind===3){const to=m.lead>0?'right':'left';return speed>3.2?{aids:['back','reins'],text:tr`Shorter first`}:{aids:['legs','reins',to],text:tr`Legs, hold and look round`}}
  if(kind===4){const inn:Side=insideAt(s)>0?'R':'L';return {aids:[`leg${inn}`,`rein${other(inn)}`],text:tr`Inside leg, outside rein`}}
  if(Math.abs(kind)===5){const to:Side=kind>0?'R':'L';return {aids:[`leg${other(to)}`,to==='R'?'right':'left'],text:tr`Outside leg, and look where you go`}}
  // In the walk a leg in every stride brings the trot. Forward and a long rein are enough there.
  if(kind===6&&gait===1&&j.j<=m.path.length-10)return {aids:['forward','reinR'],text:tr`Long rein, and let him stride out`}
  if(kind===6)return j.j>m.path.length-10?{aids:['back','reins'],text:tr`Shorter again`}:{aids:['legs'],text:tr`Legs, and let the reins go`}
  if(kind===7)return s[St.Length]>(gait===3?2.7:2.6)?{aids:['reins'],text:tr`Take, and give`}:spring<.45?{aids:['legs','reins'],text:tr`Legs into the hand`}:undefined
 }
}
// The halt that is next. It has to be asked for while he still has the way to stop in and the rider a moment to read it, and once
// it is said it stands: slowing down makes that way shorter, and the page must not take it back.
export class Halting{
 private at=-1
 shows(s:Float32Array,j:Judge){
  if(j.still||j.moves[j.index+1]?.gait!==0)return false
  if(this.at===j.index)return true
  const e=j.m.path.at(-1)!,near=j.progress>.72&&Math.hypot(e[0]-s[1],e[1]-s[2])<Math.max(1.75,s[4]*s[4]/9.4+.4*s[4]+.92)
  if(near)this.at=j.index
  return near
 }
}
