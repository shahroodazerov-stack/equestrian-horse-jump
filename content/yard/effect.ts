// One line under a round, when something that was done in the yard could be seen
// in it. What was seen comes first, with the number of the fence. Then what was
// done or left undone. There is no line for a round in which nothing showed.
import {counted,tr} from '../text'

// At the bucket, before the number.
export const energyWord=()=>tr`Energy Friday`

export type Why='oats'|'work'|'in'|'none'|'few'|'fat'|'thin'|'fuss'|'late'
// Begins with a word: after the number of the fence a second number reads as one.
const fed=(n:number,work:number)=>work?tr`Fed ${counted(n,'scoop')} of oats for ${counted(work,'day')} of work.`:tr`Fed ${counted(n,'scoop')} of oats and did no work.`
export const why:Record<Why,(n:number,work:number)=>string>={
 oats:fed,
 work:(_,work)=>work?tr`Only ${counted(work,'day')} of work this week.`:tr`No work this week.`,
 in:()=>tr`In the box all week.`,
 none:()=>tr`No oats this week.`,
 few:fed,
 fat:n=>tr`Too heavy, weight ${n}.`,
 thin:n=>tr`Too light, weight ${n}.`,
 fuss:()=>tr`Did not rest last night.`,
 late:()=>tr`Walked out late last night.`
}
export const strong=(from:number|string,cause:string)=>tr`Strong from fence ${from}. ${cause}`
export const tired=(from:number|string,cause:string)=>tr`Tired from fence ${from}. ${cause}`
export type Stiff='box'|'iced'|'leg'|'in'
const stiffFrom:Record<Stiff,()=>string>={box:()=>tr`Stiff, stood all night.`,iced:()=>tr`Stiff, iced last night and not walked.`,leg:()=>tr`Stiff, warm leg not iced last night.`,in:()=>tr`Stiff, in the box all week.`}
export const behind=([a,b]:(number|string)[],cause:Stiff)=>tr`Hit ${a} and ${b} behind. ${stiffFrom[cause]()}`
export const helped=(at:number|string,trust:number)=>tr`Got you over fence ${at}. Trust ${trust}.`
export const quiet=(last:number|string)=>tr`Quiet in the hand to fence ${last}. Was out in the field this week.`
