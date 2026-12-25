// A course across the country as the two at the microphone know it. Everybody else has
// been round, and you go last.
import {nations} from '../../content/people'
import {mounts} from '../../content/circuit'
import {lands} from '../../content/country'
import type {Course} from '../../content/courses'
import type {Line} from '../show'
import {boardOf,mares,type You} from './from-single'
import type {Situation} from './situation'

// What the place is called. The lines about it go by the town.
export const landing=(id:string)=>{const l=lands.find(l=>l.id===id)!;return {venue:l.name,city:l.city}}
const code:Record<string,string>={us:'USA',br:'BRA',gb:'GBR',jp:'JPN',it:'ITA'}
// Where a round over one of the lands is ridden.
export function outThere(c:Course):Situation['show']|undefined{
 const land=lands.find(l=>l.id===c.land);return land&&{...landing(land.id),nation:code[land.flag],indoor:false,sand:false,light:'day'}
}
export function fromTrail(c:Course,build:number,you:You,rows:readonly Line[]):Situation|undefined{
 const land=lands.find(l=>l.id===c.land);if(!land)return
 const went=boardOf(c,rows),k=mounts.findIndex(m=>m[0]===you.horse),mount=k<0?build:k
 return {
  show:outThere(c)!,
  class:{name:land.name,kind:'country',tall:Math.round(Math.max(...c.g.map(g=>g.k?g.h:0))*100),stage:'only'},
  start:{pos:went.length+1,of:went.length+1},went,
  rider:{name:you.name,nation:you.team,country:nations[you.team]?.country,you:true,pronoun:'they'},
  horse:{name:you.horse,...(k>=0?{sex:mares.includes(mount)?'mare' as const:'gelding' as const,colour:mounts[mount][1]}:{})}
 }
}
