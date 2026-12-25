// What a rider with his own legs and hands is told in a dressage test, from version 28 on: the
// aids of the figure for as long as the horse does not do it yet, and nothing when he does.
import {tr} from '../../content/text'
import {St} from '../../content/ride-events'
import type {Judge} from '../dressage'
import {figure} from '../ride/figures'
import {insideAt} from '../ride/court'
type Side='L'|'R'
const other=(a:Side):Side=>a==='L'?'R':'L'
export type Aid='legs'|'reins'|'back'|'forward'|'lead'|'left'|'right'|`leg${Side}`|`rein${Side}`
export type Told={aids:Aid[],text:string}
// Follows how well it goes and lets a cue stand for a while, so that it can be read.
export class Coach{
 private well=0;private last='';private since=0;private told?:Told
 ask(s:Float32Array,j:Judge):Told|undefined{
  const next=this.find(s,j),key=next?next.aids.join()+next.text:''
  if(key!==this.last&&(s[0]-this.since>70||s[0]<this.since)){this.last=key;this.since=s[0];this.told=next}
  return this.told
 }
 private find(s:Float32Array,j:Judge):Told|undefined{
  const m=j.m,kind=m.special,gait=s[6],speed=s[4],spring=s[St.Spring]
  if(gait<m.gait)return m.gait===3?{aids:['lead','legs'],text:tr`Canter`}:{aids:['legs'],text:m.gait===2?tr`Trot`:tr`Walk`}
  if(gait>m.gait)return {aids:['back','reins'],text:m.gait===2?tr`Trot, legs quiet`:tr`Walk, legs quiet`}
  if(m.lead&&gait===3&&s[8]!==m.lead)return {aids:['lead'],text:tr`Change lead`}
  this.well+=(figure(s,m,j.j)-this.well)*.02
  if(this.well>.62)return
  if(kind===1)return speed>.8?{aids:['back','reins'],text:tr`Hold him on the spot`}:{aids:['legs'],text:tr`Legs in the beat`}
  if(kind===2)return speed>2.2?{aids:['reins'],text:tr`Shorter`}:spring<.7||s[St.Lofty]<.3?{aids:['legs','reins'],text:tr`Up, not ahead`}:undefined
  if(kind===3){const to=m.lead>0?'right':'left';return speed>3.2?{aids:['back','reins'],text:tr`Shorter first`}:{aids:['legs','reins',to],text:tr`Legs, hold and look round`}}
  if(kind===4){const inn:Side=insideAt(s)>0?'R':'L';return {aids:[`leg${inn}`,`rein${other(inn)}`],text:tr`Inside leg, outside rein`}}
  if(Math.abs(kind)===5){const to:Side=kind>0?'R':'L';return {aids:[`leg${other(to)}`,to==='R'?'right':'left'],text:tr`Outside leg, and look where you go`}}
  if(kind===6)return j.j>m.path.length-10?{aids:['back','reins'],text:tr`Shorter again`}:{aids:['legs'],text:tr`Legs, and let the reins go`}
  if(kind===7)return s[St.Length]>(gait===3?2.7:2.6)?{aids:['reins'],text:tr`Take, and give`}:spring<.45?{aids:['legs','reins'],text:tr`Legs into the hand`}:undefined
  if(kind===8)return {aids:['lead'],text:tr`Change lead, a few strides apart`}
 }
}
