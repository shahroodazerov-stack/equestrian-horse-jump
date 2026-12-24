// The scripted riders of tools/riding on a horse that their aids push on, which is the
// horse from version 26 on. Two things they do not do there by themselves, and the
// career needs both: get away from the bell, and hurry.
//
// In front of a tall first fence they take him together before he canters, and with
// that hand he walks to it for a minute. Nobody holds a horse who is to go off. And
// where somebody wants to be quick, they are at six metres a second in every turn and
// at every fence all the same. Whoever rides against the clock lets the hand go a
// little and takes the speed through the turn.
import type {Course} from '../../../content/courses'
import type {Wish} from '../../../tools/riding/horseman'
import {Rider,type Skill} from '../../../tools/riding/players'
import type {Run} from '../../run'
import type {Ride} from '../../vault'

type Mind={think(s:Float32Array,...rest:unknown[]):void,idea:Wish}
// The quickest canter that anybody asks for, in metres a second.
const most=8.4
// `fast` is how many metres a second more than a quiet round he would like to have. Who
// only holds a leg and does nothing else holds more of it.
export function aboard(course:Course,skill:Skill,seed:number|string,fast=0):Rider{
 if(skill.pace!==undefined)return new Rider(course,{...skill,pace:Math.min(1,Math.max(-1,skill.pace+fast))},seed)
 const rider=new Rider(course,skill,seed,fast),mind=rider as unknown as Mind,think=mind.think.bind(rider)
 mind.think=(s,...rest)=>{
  think(s,...rest);const q=mind.idea
  // In a turn he has half of it already, and here he takes the other half as well.
  const turning=Math.abs(q.speed-6-.5*fast)<1e-6
  if(s[5]<3)mind.idea={...q,speed:Math.max(q.speed,6.5),gather:0}
  else if(fast>0)mind.idea={...q,speed:Math.min(most,q.speed+fast*(turning?.5:1)),gather:q.gather*Math.max(.3,1-.4*fast)}
 }
 return rider
}
// The sheet of a round. A horse of 26 can slip or throw the rider about in the very step in
// which the judge ends the round, and the sheet refuses to read past the decision. What comes
// behind it is no part of the round.
export function sheeted(run:Run,status=0):Ride{
 const e=run.rec.events,i=e.findIndex(q=>q.type===9||q.type===11);if(i>=0)e.length=i+1
 return run.finish(status)
}
