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
 young:n=>tr`${n} is too young. At four, perhaps.`,
 old:n=>tr`${n} has earned her peace.`,
 full:n=>tr`${n} is in foal already.`,
 season:n=>tr`${n} is not in season. The mares wait for the longer days, from the middle of February to the end of July.`,
 soon:n=>tr`${n} had her foal the other day. Give her two weeks.`,
 ill:n=>tr`${n} has to be well first.`,
 money:()=>tr`The account does not cover it.`,
 room:()=>tr`There is no more room in the field.`,
 boxes:()=>tr`There is no box free.`,
 stud:()=>tr`This stallion is not in the book any more.`,
 way:()=>tr`He covers from the tank only.`,
 early:n=>tr`${n} is not four yet. Another winter in the field.`,
 raw:n=>tr`${n} has never carried a rider. That comes first.`,
 name:n=>tr`It needs a name before it goes to a show.`,
 away:()=>tr`Not while you are at a show.`,
 last:()=>tr`You would have nothing to ride.`,
 taught:n=>tr`One new thing a week is enough for ${n}.`
}
// Why a horse has to stay at home this week, for the page of a show.
export const barredFor=(why:'infoal'|'foal'|'ill'|'young',n:string)=>why==='young'?tr`${n} is four and learns the trade at home. The first show is next year.`:why==='ill'?tr`${n} is not well and stays at home.`:why==='infoal'?tr`${n} is in foal and has nothing to do at a show any more.`:tr`${n} has a foal at foot. One of them would have to stay behind, and neither will.`
// What has happened, for the board in the tack room. One line each.
export type NewsLine=(name:string,...more:(string|number)[])=>string
export const news:Record<string,NewsLine>={
 empty:n=>tr`${n}: nothing on the screen. She comes into season again in a week.`,
 infoal:n=>tr`${n} is in foal. A grey bean on the screen, and it has a heartbeat.`,
 lost:(n,why)=>why==='nature'?tr`${n} is not in foal any more. It happens to one in five, and nobody has done anything wrong.`:why==='frame'?tr`${n} has lost her foal. Both parents carried the frame gene. A test before the next time would tell.`:tr`${n} has lost her foal. Both parents carried the gene for fragile foals. A test before the next time would tell.`,
 both:n=>tr`${n} is empty again. There were two of them, and it was too much for both. She may go once more, the fee is paid.`,
 letter:n=>tr`There is a letter in the tack room. It is about ${n}.`,
 soon:(n,w)=>tr`${n} stands with her hind feet apart and looks at her side. ${counted(Number(w),'week')} more, perhaps less.`,
 born:n=>tr`There are two of them in the box of ${n} this morning.`,
 weaned:n=>tr`${n} shares a box with a friend now and calls half as long.`,
 backed:n=>tr`Somebody sat on ${n} today, and ${n} turned an ear.`,
 four:n=>tr`${n} is four. There is a horse in the field that could stand in a box.`,
 field:n=>tr`${n} has gone to the field for good, shoes off.`,
 friend:n=>tr`${n} lives with a friend down the road now, who has a pony that needed company.`,
 sold:n=>tr`${n} has been sold, and the box looks larger than it is.`
}
export const says=(what:string,name:string,...more:(string|number)[])=>news[what]?.(name,...more)??''
export const reason=(k:string,name='')=>k?reasons[k]?.(name)??say(k):''
// What a youngster is called before it has a name.
export const unnamed=(her:boolean,dam:string)=>dam?her?tr`Filly of ${dam}`:tr`Colt of ${dam}`:her?tr`Filly without a name`:tr`Colt without a name`
