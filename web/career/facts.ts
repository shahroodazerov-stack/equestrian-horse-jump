// The memory of a career: true facts in the order in which they happened. The
// season writes them (notice.ts), the people read them (story.ts). A scene
// speaks of nothing that is not in here.
//
// Facts are fat and few: one for each round, one for each class, a handful for
// each week. What they mean ("he stopped at the water again", "two tenths") is
// worked out when they are read, so that a later version can see more in an
// old career. Fields are only ever added.
import type {Kind} from '../contest'

// The six people of every career. Three of them ride and stand in the world
// list like everybody else, under the numbers in Memory.ids.
export const cast=['hanneke','tomek','philippa','halvard','luana','valentin'] as const
export type Who=typeof cast[number]
export const riders=['halvard','luana','valentin'] as const satisfies readonly Who[]
export type Rider=typeof riders[number]

// What stood in the way. A fence inside a combination is a combination first.
export type FenceKind='upright'|'oxer'|'water'|'combination'|'timber'|'brush'|'bank'|'ford'
// `n` is the number on the fence, `part` 1 to 3 for A to C, `last` the final fence.
export type Spot={n:number,kind:FenceKind,part?:number,first?:1,last?:1}

// `at` is stamp(season,week) of rivals.ts. `day` counts from Wednesday, 0 to 4.
type When={at:number,day?:number}
type Class={place:string,level:number,cls:Kind,tall:number}
export type Round=When&Class&{
 k:'round',stage:number,h:number
 fresh:number                 // freshness at the start, 0 to 100
 end:number                   // Ends of content/ride-events.ts
 faults:number,time:number,limit:number
 rails?:Spot[],stops?:Spot[]  // poles down, refusals and run-outs
 fell?:Spot                   // where the rider came off
 late?:number                 // faults for time
 fright?:Spot[]               // looked hard at it, or shied, and went all the same
 saved?:Spot[]                // a bad distance that the horse made good
 lost?:Spot                   // a stirrup, and the round ridden to the end
 best?:Spot                   // the jump of the round
}
export type Result=When&Class&{
 k:'result',h:number,pos:number,of:number   // pos 0: no place
 prize:number,points:number
 off?:1                       // reached the jump-off or the last round
 clear?:1                     // clear in the first round
 // The one who counted: the winner if you lost, the second if you won.
 // `s` seconds between you, or `f` faults, always from your side: above 0 is yours.
 with?:{id:number,s?:number,f?:number}
 cast?:{who:Rider,pos:number,s?:number,f?:number}[] // the three, where they rode the same class
 led?:1                       // had the lead and lost it to a later starter
 team?:number
 // The big class of a show: when you started, and your place in the qualifier
 // that decided it, 0 if you had not ridden it.
 start?:number,q?:number
 // The first class of a show: the fence that most had down, and the fence of the
 // big class that asks the same.
 seen?:{spot:Spot,down:number,of:number,then?:number}
}
// What the three did where you were not, or were not in the class.
export type Theirs=When&Class&{k:'theirs',who:Rider,pos:number,of:number,horse:string,fell?:1}
// A week without a show. `rested` were tired and got their rest, `open` is a
// show that would have taken you and that you let go for it.
export type Home=When&{k:'home',rested?:number[],open?:string}
export type Trade=When&{k:'trade',what:'bought'|'sold'|'gone'|'offer'|'refused'|'retired'|'returned',h:number,price?:number,to?:Who,from?:Who
 place?:string                 // retired: where it was led out of the ring for the last time
 hand?:number                  // sold: how you had ridden it, from -3 to 3, see suits() in web/career/hand/habit.ts
 first?:1}                    // gone: a horse you had looked at and could not or would not pay for
export type Raised=When&{k:'raised',h:number,tall:number}
// Doors: licence, 1 to 5 the first show of that many stars, a final, the team.
export type Door=When&{k:'door',what:'licence'|'stars'|'final'|'team'|'rank',n:number}
export type Money=When&{k:'money',what:'owing'|'even'|'lift'|'big',n:number}
export type Body=When&{k:'body',h:number,what:'hurt'|'sound'|'shoe'|'sour',weeks?:number}
// Something from the yard that people talk about, in the yard's own words.
export type Care=When&{k:'care',h:number,what:string,n?:number}
export type Vow=When&{k:'vow',id:number,to:Who,what:string,until:number,h?:number,place?:string,n?:number}
export type Kept=When&{k:'kept'|'broke',vow:number}
// What was said, and what you answered. `n` counts from 0.
export type Said=When&{k:'said',scene:string,take?:number,who:Who,answer?:number,h?:number}
export type Year=When&{k:'year',season:number,rank:number,starts:number,wins:number}
// The warm-up before the first class of a day: goals met, and how many there were.
export type Warmed=When&{k:'warm',place:string,level:number,h:number,n:number,of:number}
// What a horse had hidden when you bought it, in the week in which it came out.
// `what` is a Flaw of content/season-market.ts, `knew` if you had found it before.
export type Found=When&{k:'found',h:number,what:string,knew?:1}
// You are out yourself. `what` is a Bone of content/season-setback.ts. It is over
// after `weeks`, and nobody writes that down.
export type Off=When&{k:'off',what:string,weeks:number}
// Somebody wanted something of this season and got it, or did not. `what` is an Ask
// of content/season-wishes.ts.
export type Wished=When&{k:'wish',who:'federation'|'owner'|'sponsor',what:string,ok:0|1,h?:number}
// One ride at home between two shows. `what` is a Drill of content/exercises.ts, `n` of
// `need` were reached.
export type Drilled=When&{k:'drill',h:number,what:string,n:number,need:number,ok:0|1}
// A habit that a horse has from you, see web/career/hand: it is there, or a bad one has gone
// again. `end` is the end of it, 0 for the left one.
export type Habitual=When&{k:'habit',h:number,what:'pace'|'leg'|'hand'|'turn',end:0|1,did:'came'|'went'}
// Something nobody saw coming at a show. `what` is an Odd of content/season-sudden.ts,
// `did` the answer counted from 0, `who` a rider of the world list by number, `h` a horse:
// the one that was ridden for somebody, or yours.
export type Sudden=When&{k:'odd',place:string,what:string,did:number,who?:number,h?:number}
// An owner rang about a horse: taken or let go, and what became of it. `who` is a Patron
// of content/season-owners.ts.
export type Rang=When&{k:'call',who:string,did:'took'|'let'|'kept'|'lost'|'sold'|'bought',h?:number}
// In your own ring between two shows. `asked`: somebody comes to ride a jump-off against
// you, with that horse. `guest`: how it went, faults and seconds of both, `won` 1 for you,
// 0 for the guest and 2 for neither, `sum` what the loser paid. `line`: the line of the
// next show, ridden at home, `n` of `of` times clear; `course` is the id of that course and
// `from`, `to` the gates of the line on it.
export type Ring=When&{k:'ring',what:'asked'|'guest'|'line'|'rematch',h?:number,who?:number,horse?:string,plan?:string,
 mine?:[number,number],theirs?:[number,number],won?:0|1|2,stake?:string,sum?:number,tries?:number,
 place?:string,course?:string,from?:number,to?:number,n?:number,of?:number}
export type Fact=Habitual|Ring|Rang|Sudden|Drilled|Wished|Round|Result|Theirs|Home|Trade|Raised|Door|Money|Body|Care|Vow|Kept|Said|Year|Warmed|Found|Off
export type FactOf<K extends Fact['k']>=Extract<Fact,{k:K}>

// What is remembered of a horse after it has left.
export type Known={name:string,sex:number,look:number,born:number,from?:Who|'market'|'home',owner?:Who,call?:string}
// The first three are chosen in the first weeks. The others are what is left to want once
// one of those is done, or was not done in time.
export const dreams=['aachen','own','best','win','medal','ten','first'] as const
export type Dream=typeof dreams[number]
export type Memory={v:1,ids:Partial<Record<Rider,number>>,horses:Record<number,Known>,facts:Fact[],dream?:Dream,next:number}
export const blank=():Memory=>({v:1,ids:{},horses:{},facts:[],next:1})
