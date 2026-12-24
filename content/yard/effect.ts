// One line under a round, when something that was done in the yard could be seen
// in it. What was seen comes first, with the number of the fence. Then what was
// done or left undone. There is no line for a round in which nothing showed.
import {counted,tr} from '../text'

// At the bucket, before the number.
export const energyWord=()=>tr`Energy Friday`

export type Why='oats'|'work'|'in'|'none'|'few'|'fat'|'thin'|'fuss'|'late'
export const why:Record<Why,(n:number,work:number)=>string>={
 oats:(n,work)=>tr`${counted(n,'scoop')} of oats, ${counted(work,'day')} of work.`,
 work:(_,work)=>work?tr`Only ${counted(work,'day')} of work this week.`:tr`No work this week.`,
 in:()=>tr`In the box all week.`,
 none:()=>tr`No oats this week.`,
 few:(n,work)=>tr`${counted(n,'scoop')} of oats for ${counted(work,'day')} of work.`,
 fat:n=>tr`Too heavy, weight ${n}.`,
 thin:n=>tr`Too light, weight ${n}.`,
 fuss:()=>tr`Did not rest last night.`,
 late:()=>tr`Walked out late last night.`
}
export const strong=(from:number|string,cause:string)=>tr`Strong from ${from}. ${cause}`
export const tired=(from:number|string,cause:string)=>tr`Tired from ${from}. ${cause}`
export type Stiff='box'|'iced'|'leg'|'in'
const stiffFrom:Record<Stiff,()=>string>={box:()=>tr`Stiff, stood all night.`,iced:()=>tr`Stiff, iced last night and not walked.`,leg:()=>tr`Stiff, warm leg not iced last night.`,in:()=>tr`Stiff, in the box all week.`}
export const behind=([a,b]:(number|string)[],cause:Stiff)=>tr`Hit ${a} and ${b} behind. ${stiffFrom[cause]()}`
export const helped=(at:number|string,trust:number)=>tr`Got you over ${at}. Trust ${trust}.`
export const quiet=(last:number|string)=>tr`Quiet in the hand to ${last}. Was out in the field this week.`
