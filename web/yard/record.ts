// Where the life of a horse meets the rest of the game. The life is kept in
// the slot `life` of its record, and everything else in the record that belongs
// to the yard is worked out from it here and nowhere else.
import {recordOf,type HorseRecord,type Slot} from '../../content/horse'
import {horseOf,type Horse as Wear} from '../../content/wardrobe'
import {coatOf} from './genes'
import {homebred} from './growth'
import {wardrobe} from '../wardrobe'
import {buildOf,clamp,moment,sound,traitsOf,type Life,type Moment} from './life'
import {clipWord,stillShows} from '../horse/shorn'
import {lifeFor} from './origin'
import {tuned} from './training'
import {brought} from './effect'

// As much of the career and its horses as is needed here.
export type Kept={id:number,name:string,look:number,sex:number,age:number,grade:number,scope:number,fit?:number,rides?:number,clear?:number,record?:HorseRecord}
export type Home={seed:number,week:number,horses:Kept[]}

export function lifeOf(y:{seed:number},h:Kept,at:Moment):Life{
 const own=h.record?.life
 if(sound(own))return own
 const wear={...horseOf(wardrobe(),h.look),...h.record?.looks}
 return lifeFor({...h,coat:wear.coat,face:wear.face,legs:wear.legs},y.seed,at)
}
// What a horse wears. One that was bred or bought young has the coat of its
// genes, whatever the wardrobe has done to the horse whose shape it shares, and
// a grey gets lighter every year. All others wear what the player gave them.
export function wornBy(h:Kept,at:Moment):Wear{
 const wear={...horseOf(wardrobe(),h.look),...h.record?.looks},l=h.record?.life
 // What the clippers took this winter is seen on him everywhere until it has grown out.
 if(sound(l)&&l.clip){const word=clipWord(...stillShows(l.clip,at));if(word!=='none')wear.clip=word}
 return sound(l)&&homebred(l)?{...wear,coat:coatOf(l.genes,(at-l.born)/52),face:l.face as Wear['face'],legs:l.legs as Wear['legs']}:wear
}
const whole=(n:number)=>Math.round(clamp(n))
// What it was born with stands under traits, what it has learned under training.
// And how it is today lies over both: the last seven days are felt in the ride,
// and so is what was in the bucket and who brushed it.
export const settled=(r:HorseRecord,l:Life,at:Moment):HorseRecord=>brought(tuned(able(r,l,at),l,at),l,at)
// Without the last week: what this horse can do on an ordinary day.
export function able(r:HorseRecord,l:Life,at:Moment):HorseRecord{
 const now=traitsOf(l,at),born=traitsOf({...l,skill:[l.cap[0],l.skill[1],l.cap[2],l.skill[3],l.cap[4],l.skill[5]]},at),[strength,,supple,rideable,technique]=l.skill,b=l.body
 const sore=clamp(60-b.legs)*.6,dull=clamp(Math.abs(b.weight-50)-12)*.5,hurt=b.hurt&&b.hurt[1]>at?b.hurt:undefined
 return {...r,traits:{power:born.power,scope:born.scope,care:now.care,courage:now.courage,temper:now.temper,stamina:now.stamina,stride:now.stride},
  training:{strength:whole(strength-sore-dull),suppleness:whole(supple-sore),rideability:whole(rideable-l.sour*.1),technique:whole(technique)},trust:now.trust,
  health:{condition:whole(b.weight),soundness:whole(b.legs),feet:whole(100-Math.max(0,at-b.shod)*11),...(hurt?{hurts:[{what:hurt[0],where:String(hurt[2]),since:at,until:hurt[1]}]}:{})},
  life:l as unknown as Slot}
}
export function keep(y:{seed:number},h:Kept,l:Life,at:Moment){
 // His age is the one in the list of the career, so that an old horse has an old body.
 h.record=settled({...(h.record??recordOf(h,y.seed)),age:h.age,gait:h.record?.gait??buildOf(l)},l,at);return h
}
// Every horse of a career gets its life the first time the yard looks at it.
export function settle(y:Home,season:number){const at=moment(season,y.week);for(const h of y.horses)if(!sound(h.record?.life))keep(y,h,lifeOf(y,h,at),at);return y}
