// What a week at home is called in two words, and what the trainer says about it: what will
// be easier for the horse at the next show, by the fences that stand there. The number of
// good tries comes first, because that is what the ride is for.
import {tr} from './text'
import type {Course} from './courses'
import type {Skill} from './exercises'
export const names:Record<Skill,string>={oxer:tr`Oxers`,double:tr`The double`,late:tr`Going forward`,water:tr`Water`,turn:tr`Tight turns`,calm:tr`Short strides`,line:tr`Narrow fences`,distance:tr`Counting strides`}
const some=[tr`None`,tr`One`,tr`Two`,tr`Three`,tr`Four`,tr`Five`]
const few=[tr`no`,tr`the`,tr`the two`,tr`the three`,tr`the four`,tr`the five`,tr`the six`,tr`the seven`,tr`the eight`,tr`the nine`,tr`the ten`]
// `there` is the course of the big class at the next show, `city` where that is.
export function easier(k:Skill,horse:string,there:Pick<Course,'g'>,city:string):string{
 const g=there.g.filter(q=>q.k&&!q.alt),single=g.filter(q=>q.k===1&&!q.part),oxers=single.filter(q=>q.l).length,uprights=single.length-oxers,both=g.find(q=>q.part>1),water=g.find(q=>q.k===2),last=g.at(-1)!.num
 switch(k){
  case 'oxer':return oxers>1?tr`${horse} has power to spare at ${few[oxers]??tr`all the`} oxers in ${city}`:tr`${horse} has power to spare in ${city}`
  case 'double':return both?g.filter(q=>q.num===both.num).length>2?tr`${horse} takes care in the treble in ${city}, number ${both.num}`:tr`${horse} takes care in the double in ${city}, number ${both.num}`:tr`${horse} takes more care in ${city}`
  case 'distance':return uprights>1?tr`${horse} takes care at ${few[uprights]??tr`all the`} uprights in ${city}`:tr`${horse} takes more care in ${city}`
  case 'turn':return tr`${horse} leaves the poles up after a short turn in ${city}`
  case 'line':return tr`${horse} takes more care with the poles in ${city}`
  case 'late':return tr`${horse} still has something left for number ${last} in ${city}`
  case 'water':return water?tr`${horse} looks less at the water in ${city}, number ${water.num}`:tr`${horse} looks less at the fences in ${city}`
  case 'calm':return tr`${horse} trusts your hand in ${city}`
 }
}
export const asks=(need:number,then:string)=>tr`${some[need]??need} good ones, and ${then}.`
