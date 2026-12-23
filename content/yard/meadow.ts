// The field: those who are not in a box, and those who grow up in it.
import {counted,tr} from '../text'
type Line=(n:string)=>string
export const groups={due:()=>tr`In foal`,young:()=>tr`Growing up`,old:()=>tr`Out to grass`,others:()=>tr`Other people’s fields`}
export const born=(w:number)=>w<1?tr`born this week`:w<9?tr`${counted(w,'week')} old`:w<52?tr`${counted(Math.round(w/4.33),'month')} old`:''
export const years=(n:number,her:boolean)=>n===1?her?tr`yearling filly`:tr`yearling colt`:n<4?her?tr`filly, ${n}`:tr`colt, ${n}`:her?tr`mare, ${n}`:tr`stallion, ${n}`
export const due=(w:number)=>w<1?tr`Any night now.`:w<9?tr`About ${counted(w,'week')} more. The box with the lamp is made up.`:tr`About ${counted(Math.round(w/4.33),'month')} to go. She eats for herself and for somebody else.`
export const waits=()=>tr`The vet has not looked yet. Until then she is a mare who has been on a journey.`
export const old:Line=n=>tr`${n} has nothing to do, and does it well.`
// Three ways to teach a thing. None is better than the others: one of them is
// better for this one, and who has watched it knows which.
export const manners={
 look:[()=>tr`Let it find out by itself`,()=>tr`For one that goes up to things, or thinks fast.`],
 friend:[()=>tr`An old horse goes first`,()=>tr`For one that would rather not be the first.`],
 again:[()=>tr`Little, and then the same again`,()=>tr`For one that boils over, or takes its time.`]
} as const
export type Manner3=keyof typeof manners
export const went:Record<'well'|'so'|'badly',readonly Line[]>={
 well:[n=>tr`That was the right way for ${n}. It will not have to be shown again.`,n=>tr`${n} looks round to see whether there is more of it.`],
 so:[n=>tr`${n} has done it and has not quite understood it. Good enough for this week.`,n=>tr`It worked. ${n} would have liked it another way.`],
 badly:[n=>tr`Not like that. ${n} stood in the corner afterwards, and it was not the lesson’s fault. Try it another way next week.`]
}
export const none:Line=n=>tr`Nothing new for ${n} this week. Growing is work too.`
export const done:Line=n=>tr`That was enough for ${n} this week.`
export const post={birth:()=>tr`born`,at:(y:number)=>y===1?tr`one`:y===2?tr`two`:y===3?tr`three`:tr`four`,now:()=>tr`today`}
export const empty=()=>tr`Only grass. It waits for a foal, for somebody else’s youngster, or for one of yours who has earned it.`
// The day when one of them comes in.
export const move={
 title:(n:string)=>tr`${n} comes in`,
 then:()=>tr`Then`,today:()=>tr`Today`,
 grew:(from:string,to:string)=>tr`From ${from} m to ${to} m at the withers.`,
 knows:(list:string)=>tr`Has learned: ${list}.`,
 door:()=>tr`Open the door`,
 stands:(n:string)=>tr`${n} stands in a box, turns round twice, and looks out to see who else lives here.`,
 next:(n:string)=>tr`The first show is next year. Until then ${n} learns the trade at home.`,
 to:()=>tr`Go to the box`
}
export const offers=()=>tr`Other people’s youngsters. New ones every quarter of a year.`
export const short=(sum:string)=>tr`You are ${sum} short for this one.`
export const sees:Line=n=>tr`What one sees of ${n} over the fence. The rest is a guess.`
