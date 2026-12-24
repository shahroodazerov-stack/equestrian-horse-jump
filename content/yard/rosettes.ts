// The rosettes of a career, seen from close by. Only what stands on a list of
// results: the place, the town, the class, the numbers and the week.
import {say,tr} from '../text'
import {kinds} from '../../web/contest'

export const rosettesName=()=>tr`Rosettes`
// "1st", as an English speaking show office calls it. Other languages have
// their own sentence for it in the table of texts.
export const placed=(n:number)=>{const t=n%100,k=n%10;return t>10&&t<14?tr`${n}th`:k===1?tr`${n}st`:k===2?tr`${n}nd`:k===3?tr`${n}rd`:tr`${n}th`}
export const classed=(town:string,kind:keyof typeof kinds,cm:number)=>[town,[say(kinds[kind]),cm?tr`${(cm/100).toFixed(2)} m`:''].filter(Boolean).join(' ')].filter(Boolean).join(', ')
// Faults of one round, or of the first and the last with a line between, and the time.
export const ridden=(faults:number[],time:number)=>[faults.join(' / '),time>0?time.toFixed(2):''].filter(Boolean).join(', ')
export const inWeek=(season:number,week:number)=>tr`Season ${season}, week ${week}`
export const seasonName=(n:number)=>tr`Season ${n}`
export const ofAll=(n:number,all:number)=>tr`${n} of ${all}`
