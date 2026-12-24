// The field: those who are not in a box, and those who grow up in it.
import {counted,tr} from '../text'
type Line=(n:string)=>string
export const groups={due:()=>tr`In foal`,young:()=>tr`Growing up`,old:()=>tr`Out to grass`,others:()=>tr`Other people’s fields`}
export const born=(w:number)=>w<1?tr`born this week`:w<9?tr`${counted(w,'week')} old`:w<52?tr`${counted(Math.round(w/4.33),'month')} old`:''
export const years=(n:number,her:boolean)=>n===1?her?tr`yearling filly`:tr`yearling colt`:n<4?her?tr`filly, ${n}`:tr`colt, ${n}`:her?tr`mare, ${n}`:tr`stallion, ${n}`
export const due=(w:number)=>w<1?tr`Any night now.`:w<9?tr`About ${counted(w,'week')} more. The box with the lamp is made up.`:tr`About ${counted(Math.round(w/4.33),'month')} to go. She eats for herself and for somebody else.`
export const waits=()=>tr`The vet has not looked yet. Until then she is a mare who has been on a journey.`
export const old:Line=n=>tr`${n} has nothing to do, and does it well.`
// Three ways to teach a thing. None is better than the others. What is right
// comes out of two things together: what the lesson is, and who it is.
export const manners={
 look:[()=>tr`Let it find out by itself`,()=>tr`Gate open, nobody pulls, and an afternoon to spare.`],
 friend:[()=>tr`An old horse goes first`,()=>tr`He has done it four hundred times and yawns.`],
 again:[()=>tr`Little, and then the same again`,()=>tr`Two minutes, a scratch, out again. Twice a day.`]
} as const
export type Manner3=keyof typeof manners
// What sort of thing it is. Something that stands there and waits, a way that
// leads off from the others, or something that goes on the skin. That is what
// the three ways are good for, before one knows the foal.
export type Sort='thing'|'way'|'skin'
export const sorts:Record<string,Sort>={touch:'thing',halter:'skin',follow:'way',feet:'skin',wean:'way',show:'thing',lorry:'way',hack:'thing',loose:'thing',lunge:'skin',saddle:'skin',back:'skin',poles:'thing',field:'way',course:'way'}
export const sortSays:Record<Sort,()=>string>={
 thing:()=>tr`It only stands there. Nobody has to go near it who does not want to.`,
 way:()=>tr`It leads away from the others, and once in there it is narrow.`,
 skin:()=>tr`It goes on the skin, and the skin has a long memory.`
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
export const went:Record<'well'|'so',readonly Line[]>={
 well:[n=>tr`That was the right way for ${n}. It will not have to be shown again.`,n=>tr`${n} looks round to see whether there is more of it.`,n=>tr`${n} did it as if it had been its own idea. Perhaps it was.`],
 so:[n=>tr`${n} has done it and has not quite understood it. Good enough for this week.`,n=>tr`It worked. ${n} would have liked it another way.`,n=>tr`Done, with a sigh. The sigh was from ${n}.`]
}
// How it went wrong. By the way that was taken and by what it was.
export const wrong:Record<Manner3,Record<Sort,Line>>={
 look:{
  thing:n=>tr`${n} went up to it, over it and on to the next field. Whatever it was has to be mended first.`,
  way:n=>tr`The gate was open all afternoon. ${n} spent it at the far end, looking at anything but the gate.`,
  skin:n=>tr`${n} found out by itself how one gets out of it, and has taught that to the one in the next field.`},
 friend:{
  thing:n=>tr`The old horse walked past it and ${n} walked past behind him. Neither of them has seen anything.`,
  way:n=>tr`${n} did not want to go behind anybody, overtook the old horse in the narrow part and got stuck. The old horse has asked for a day off.`,
  skin:n=>tr`The old horse stood like a statue to show how it is done. ${n} chewed his tail the whole time, and that was the lesson.`},
 again:{
  thing:n=>tr`The first time ${n} looked. The second time ${n} yawned. The fifth time ${n} ate a piece of it.`,
  way:n=>tr`In, out, in, out. ${n} has understood that one always comes out again, and sees no reason to go in.`,
  skin:n=>tr`On, off, on, off. At the sixth time ${n} took it off alone and laid it on your foot.`}
}
export const wrongEnds=()=>tr`Try it another way next week.`
// What one remembers of the last lesson, beside the new one.
export const last:Record<Manner3,Record<'well'|'so'|'badly',(what:string)=>string>>={
 look:{well:w=>tr`${w}: went up to it alone, and nobody was allowed to help.`,so:w=>tr`${w}: went up to it alone in the end, after a very long look.`,badly:w=>tr`${w}: left to itself, and it left.`},
 friend:{well:w=>tr`${w}: glued to the tail of the old horse, and happy there.`,so:w=>tr`${w}: went behind the old horse, and would sooner have been in front.`,badly:w=>tr`${w}: with the old horse in front it saw nothing but the old horse.`},
 again:{well:w=>tr`${w}: a little better every time, and quieter every time.`,so:w=>tr`${w}: the first three times with interest.`,badly:w=>tr`${w}: the same again, and again, until it was enough for everybody.`}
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
// What one sees of them from the gate, when something happens out there.
export const outs:Record<'comes'|'stays'|'rolls'|'plays'|'drinks'|'greets',readonly Line[]>={
 comes:[n=>tr`${n} lifts its head, thinks about it, and comes.`,n=>tr`${n} was on its way to you anyway, it says.`],
 stays:[n=>tr`${n} has seen the hand. The grass is better.`,n=>tr`An ear comes round. The rest of ${n} stays where it is.`],
 rolls:[n=>tr`${n} goes down, once over and back, and gets up with half of the field in its mane.`],
 plays:[n=>tr`${n} bucks at nothing in particular and wins.`],
 drinks:[n=>tr`${n} has found the milk without looking.`],
 greets:[n=>tr`${n} blows on your hand. There is nothing in it, and that is all right.`]
}
export const calls={hand:()=>tr`Hold out a hand`,out:()=>tr`Out for the day`,known:(n:string)=>tr`${n} lives in a box and is out for the day.`}
