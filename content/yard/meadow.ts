// The field: those who are not in a box, and those who grow up in it.
import {counted,tr} from '../text'
type Line=(n:string)=>string
export const groups={due:()=>tr`In foal`,young:()=>tr`Youngsters`,old:()=>tr`Retired`,others:()=>tr`For sale`}
export const born=(w:number)=>w<1?tr`born this week`:w<9?tr`${counted(w,'week')} old`:w<52?tr`${counted(Math.round(w/4.33),'month')} old`:''
export const years=(n:number,her:boolean)=>n===1?her?tr`yearling filly`:tr`yearling colt`:n<4?her?tr`filly, ${n}`:tr`colt, ${n}`:her?tr`mare, ${n}`:tr`stallion, ${n}`
export const due=(w:number)=>w<1?tr`Due this week.`:w<9?tr`Due in ${counted(w,'week')}.`:tr`Due in ${counted(Math.round(w/4.33),'month')}.`
export const waits=()=>tr`Not scanned yet.`
// Three ways to teach a thing. None is better than the others. What is right
// comes out of two things together: what the lesson is, and who it is.
export const manners={look:()=>tr`Loose`,friend:()=>tr`With a lead horse`,again:()=>tr`Short sessions`} as const
export type Manner3=keyof typeof manners
// What sort of thing it is. Something that stands there and waits, a way that
// leads off from the others, or something that goes on the skin. That is what
// the three ways are good for, before one knows the foal.
export type Sort='thing'|'way'|'skin'
export const sorts:Record<string,Sort>={touch:'thing',halter:'skin',follow:'way',feet:'skin',wean:'way',show:'thing',lorry:'way',hack:'thing',loose:'thing',lunge:'skin',saddle:'skin',back:'skin',poles:'thing',field:'way',course:'way'}
export const sortSays:Record<Sort,()=>string>={
 thing:()=>tr`Something to look at.`,
 way:()=>tr`Away from the others, narrow.`,
 skin:()=>tr`Something on the body.`
}
// What each way is worth for each sort, and how much of it is up to the foal:
// [on its own, bold, quick, calm, friendly]. A bold one goes straight up to a
// thing and through it, so it has to be told twice. A timid one wants to come by
// itself, and will, if nobody asks. On a way that leads off it is the other way
// round. The numbers are ours, the order is that of people who start young horses.
type Pull=readonly [base:number,bold:number,quick:number,calm:number,friendly:number]
export const pulls:Record<Sort,Record<Manner3,Pull>>={
 thing:{look:[.50,-.80,.25,.05,0],friend:[.06,-.05,-.10,-.10,.65],again:[.20,.95,-.20,-.35,-.05]},
 way:{look:[.10,1.05,.20,.05,-.10],friend:[.48,-.85,-.05,-.15,.25],again:[.18,-.05,-.85,.10,-.15]},
 skin:{look:[.06,.05,.75,.55,0],friend:[.10,-.10,-.15,.05,.75],again:[.50,-.05,-.45,-.75,-.20]}
}
export const went:Record<'well'|'so',Line>={
 well:n=>tr`${n} did it calmly.`,
 so:n=>tr`${n} did it, but is not confident yet.`
}
// How it went wrong. By the way that was taken and by what it was.
export const wrong:Record<Manner3,Record<Sort,Line>>={
 look:{
  thing:()=>tr`Went straight over it.`,
  way:()=>tr`Stayed at the far end.`,
  skin:()=>tr`Got it off alone.`},
 friend:{
  thing:()=>tr`Followed the lead horse and did not look.`,
  way:()=>tr`Pushed past the lead horse and got stuck.`,
  skin:()=>tr`Chewed the lead horse’s tail, stood for nothing.`},
 again:{
  thing:()=>tr`Bored after the second time.`,
  way:()=>tr`Stopped going in after the third time.`,
  skin:()=>tr`Fidgets more each time.`}
}
export const wrongEnds=()=>tr`Try another way next week.`
// The last lesson, beside the new one.
const ends:Record<'well'|'so'|'badly',()=>string>={well:()=>tr`went well`,so:()=>tr`not confident`,badly:()=>tr`went wrong`}
const lastly=(k:Manner3)=>Object.fromEntries((['well','so','badly'] as const).map(g=>[g,(what:string)=>tr`${what}: ${manners[k]().toLowerCase()}, ${ends[g]()}.`])) as Record<'well'|'so'|'badly',(what:string)=>string>
export const last:Record<Manner3,Record<'well'|'so'|'badly',(what:string)=>string>>={look:lastly('look'),friend:lastly('friend'),again:lastly('again')}
export const done=()=>tr`Lesson done this week.`
export const post={birth:()=>tr`born`,at:(y:number)=>y===1?tr`one`:y===2?tr`two`:y===3?tr`three`:tr`four`,now:()=>tr`today`}
export const empty=()=>tr`No horses in the field.`
// The day when one of them comes in.
export const move={
 title:(n:string)=>tr`${n} moves in`,
 then:()=>tr`At birth`,today:()=>tr`Today`,
 grew:(from:string,to:string)=>tr`${from} m, now ${to} m.`,
 knows:(list:string)=>tr`Knows: ${list}.`,
 door:()=>tr`Move in`,
 next:()=>tr`First show next year.`,
 to:()=>tr`To the box`
}
export const offers=()=>tr`New list every three months.`
export const short=(sum:string)=>tr`${sum} short.`
export const calls={hand:()=>tr`Call`}
