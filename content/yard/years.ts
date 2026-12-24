// The years of one horse on one line: how old it is, how tall, and at a mark
// the line that stands in its diary.
import {counted,tr} from '../text'

export const yearsName=()=>tr`Years`
// As one says it of a horse: hours, days, weeks, months, years. A youngster is so many
// years and so many months, a grown one only years.
export function ageSaid(weeks:number):string{
 if(weeks<.55)return tr`First day`
 if(weeks<9)return counted(Math.max(1,Math.round(weeks)),'week')
 const months=Math.floor(weeks/52*12+1e-6);if(months<12)return counted(months,'month')
 const y=Math.floor(months/12),m=months%12
 return m&&y<4?[counted(y,'year'),counted(m,'month')].join(', '):counted(y,'year')
}
export const metres=(cm:number)=>(cm/100).toFixed(2)
export const alongIt=()=>tr`Age`
