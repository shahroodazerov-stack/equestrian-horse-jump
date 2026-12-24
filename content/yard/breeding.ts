// What breeding costs, and what the yard tells about it. All prices are ours,
// set beside those of the career: a fee is that of the stud book, a week of a
// youngster in the field costs a quarter of that of a horse in work.
import {counted,say,tr} from '../text'

export const prices={
 scan:180,          // the vet with the mare: before, on the day, two weeks later
 chilled:140,frozen:110,natural:220,   // the parcel, the tank, or two days on the road
 lent:3800,         // another mare carries the foal, and yours goes on jumping
 camera:420,        // in the box with the lamp. It stays there for all who come after
 lab:85,            // colour, WFFS and frame from thirty hairs
 young:55,old:30    // a week in the field, hay, feet and the needle included
} as const
export const most={young:8,due:6,old:12}
// A mare does not compete from here on: four months, the rule of the FEI.
export const barredFrom=17
// Why not. The first that is true is said.
export const reasons:Record<string,(name:string)=>string>={
 mare:n=>tr`${n} is not a mare.`,
 young:n=>tr`${n} is too young. From four on.`,
 old:n=>tr`${n} is too old.`,
 full:n=>tr`${n} is already in foal.`,
 season:n=>tr`${n} is not in season. Mid-February to the end of July.`,
 soon:n=>tr`${n} has just foaled. Wait two weeks.`,
 ill:n=>tr`${n} is not healthy.`,
 money:()=>tr`Not enough money.`,
 room:()=>tr`The field is full.`,
 boxes:()=>tr`No box free.`,
 stud:()=>tr`This stallion is no longer available.`,
 way:()=>tr`Frozen semen only.`,
 early:n=>tr`${n} is not four yet.`,
 raw:n=>tr`${n} has not been backed yet.`,
 name:()=>tr`Needs a name first.`,
 away:()=>tr`Not during a show.`,
 last:()=>tr`Your last horse has to stay.`,
 taught:n=>tr`${n} has had its lesson this week.`
}
// Why a horse has to stay at home this week, for the page of a show.
export const barredFor=(why:'infoal'|'foal'|'ill'|'young',n:string)=>why==='young'?tr`${n} is four. First show next year.`:why==='ill'?tr`${n} is not fit to compete.`:why==='infoal'?tr`${n} is in foal.`:tr`${n} has a foal at foot.`
// What has happened, for the board in the tack room. One line each.
export type NewsLine=(name:string,...more:(string|number)[])=>string
export const news:Record<string,NewsLine>={
 empty:n=>tr`${n}: not in foal. In season again in a week.`,
 infoal:n=>tr`${n}: in foal, heartbeat seen.`,
 lost:(n,why)=>why==='nature'?tr`${n} has lost the pregnancy.`:why==='frame'?tr`${n} has lost her foal. Both parents carry the frame gene.`:tr`${n} has lost her foal. Both parents carry WFFS.`,
 both:n=>tr`${n} has lost both twins. She can be covered again, fee paid.`,
 letter:n=>tr`New letter: ${n}.`,
 soon:(n,w)=>tr`${n}: udder filling. Due in ${counted(Number(w),'week')}.`,
 born:n=>tr`${n} has foaled.`,
 weaned:n=>tr`${n} is weaned.`,
 backed:n=>tr`${n} is backed.`,
 four:n=>tr`${n} is four and can move into a box.`,
 field:n=>tr`${n} is retired.`,
 friend:n=>tr`${n} has gone to a new home.`,
 sold:n=>tr`${n} has been sold.`
}
export const says=(what:string,name:string,...more:(string|number)[])=>news[what]?.(name,...more)??''
export const reason=(k:string,name='')=>k?reasons[k]?.(name)??say(k):''
// What a youngster is called before it has a name.
export const unnamed=(her:boolean,dam:string)=>dam?her?tr`Filly of ${dam}`:tr`Colt of ${dam}`:her?tr`Filly without a name`:tr`Colt without a name`
