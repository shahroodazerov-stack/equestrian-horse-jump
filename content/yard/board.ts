// What the board in the tack room says: the week to come, the week that was, how
// ready a horse is, and what is new. The numbers come from web/yard/board.ts,
// here they are put into words. A number is for those who want one. The sentence
// has to do without it.
import {counted,say,tr} from '../text'
import {nameOfWork} from './work'
import type {Skill} from '../../web/yard/life'

export const weekdays=():string[]=>[tr`Monday`,tr`Tuesday`,tr`Wednesday`,tr`Thursday`,tr`Friday`,tr`Saturday`,tr`Sunday`]
export const shortDays=():string[]=>[tr`Mon`,tr`Tue`,tr`Wed`,tr`Thu`,tr`Fri`,tr`Sat`,tr`Sun`]
export const skillNames:Record<Skill,()=>string>={strength:()=>tr`Strength`,stamina:()=>tr`Wind`,supple:()=>tr`Suppleness`,rideable:()=>tr`Obedience`,technique:()=>tr`Jump`,courage:()=>tr`Courage`}
export const bodyNames:Record<'legs'|'mood'|'trust'|'weight',()=>string>={legs:()=>tr`Legs`,mood:()=>tr`Mood`,trust:()=>tr`Trust`,weight:()=>tr`Weight`}
export const boardName=(k:string)=>say(k)
// How hard a day is, in one word.
export const effort=(load:number,limb:number)=>limb>=1.5?tr`Hard`:load>=30?tr`Work`:load>=10?tr`Easy`:tr`Rest`

// --- The week to come ---------------------------------------------------------------
type Line=(name:string,...more:(string|number)[])=>string
const turn=(t:unknown,all:(()=>string)[])=>all[Math.abs(Number(t)||0)%all.length]()
const work=(k:string|number)=>nameOfWork(Number(k)),on=(d:string|number)=>weekdays()[Number(d)]
export const remarks:Record<string,Line>={
 away:n=>tr`${n} is at the show. The board waits until Monday.`,
 infoal:n=>tr`${n} is in foal. Whatever stands here, the groom makes it field and hedges.`,
 foal:n=>tr`${n} has a foal at foot and stays in the field.`,
 ill:(n,w)=>tr`${n} is not well. For ${counted(Number(w),'week')} the groom decides, not the board.`,
 spared:(n,d,k,to)=>tr`${on(d)}: ${work(to)} instead of ${work(k)}, because of what the groom has seen. Not a day for ${n} to be brave.`,
 back:n=>tr`${n} comes back from a long rest. The groom begins more gently than it says here.`,
 close:(n,a,b)=>tr`${on(a)} and ${on(b)} are both hard on the legs. A tendon wants two quiet days in between.`,
 weeks:n=>tr`${n} carries the last weeks with it. A quiet week would be worth more now than another good one.`,
 hot:n=>tr`${n} boils over in the arena. Without a day in the lanes nobody is at home in that head.`,
 shut:(n,d)=>tr`${on(d)} and ${on(Number(d)+1)} both in the arena. ${n} needs the lanes in between.`,
 heavy:n=>tr`There is a lot of horse to carry up that hill, and ${n} pays for it with its legs. Once a week is enough.`,
 timid:(n,d)=>tr`A course on ${on(d)} out of nowhere takes courage from ${n}. Poles a day or two before, and it gives some.`,
 quick:(n,k)=>tr`${n} understood ${work(k).toLowerCase()} the second time. The third time it thinks of something else.`,
 same:n=>tr`The same few things again. What wears legs out is not work, it is the same work.`,
 much:n=>tr`This is more than ${n} can carry. It will be tired and no better.`,
 little:(n,t)=>turn(t,[()=>tr`A quiet week. ${n} keeps what it has and gains nothing.`,()=>tr`Nobody gets tired in this week, and nobody gets better.`]),
 walls:n=>tr`Not one day outside. ${n} will tell the door what it thinks of that.`,
 late:(n,d,k)=>tr`${work(k)} on ${on(d)}: too late in the week, if ${n} goes to a show in the next one.`,
 good:(n,t)=>turn(t,[()=>tr`Hard days, quiet days, and something to look at. ${n} can live with this.`,()=>tr`Nothing in here that a horse would complain about.`,()=>tr`Work, grass, work. After a week like this ${n} sleeps lying down.`,()=>tr`The hard days stand far enough apart. ${n} will thank you with its legs.`])
}

// --- The week that was ----------------------------------------------------------------
export const pasts:Record<string,Line>={
 none:n=>tr`Nobody has written anything about ${n} yet. After the first week there is something to read.`,
 show:n=>tr`${n} was at the show. What it learned there stands below, and so does what it cost.`,
 ill:n=>tr`${n} walked, ate and waited.`,
 empty:n=>tr`${n} did everything that was asked, and it was too much.`,
 up:(n,k)=>tr`A good week for ${n}. What grew most: ${k}.`,
 even:n=>tr`${n} is where it was. That is allowed.`,
 down:n=>tr`${n} has lost a little. It comes back faster than it came the first time.`,
 rest:n=>tr`A week for the legs of ${n} and not for the ribbons.`
}
export const instead=(d:number,asked:number,did:number)=>tr`${on(d)}: ${work(did)} instead of ${work(asked)}. The groom had his reasons.`

// --- What is new, and what waits for an answer ------------------------------------------
export const waits:Record<string,Line>={
 name:n=>tr`${n} has no name yet. Somebody has to say it first.`,
 box:n=>tr`${n} is four and has carried a rider. It could have a box.`,
 raw:n=>tr`${n} is old enough for a box and has never carried a rider.`,
 lesson:(n,k)=>tr`${n} could learn something this week. ${say(String(k))}.`,
 due:(n,w)=>Number(w)<1?tr`${n} will foal this week.`:tr`${n} will foal in about ${counted(Number(w),'week')}.`,
 scan:(n,w)=>tr`The vet looks at ${n} in ${counted(Number(w),'week')}. Until then nobody knows.`
}
export const quiet=(week=0)=>turn(week,[
 ()=>tr`Nothing new. Hay is in, all four corners are swept, and the cat is asleep.`,
 ()=>tr`Nothing new. Somebody has oiled the gate, and nobody admits it.`,
 ()=>tr`Nothing new. The cat has moved from the oats to the straw.`,
 ()=>tr`Nothing new. One bucket is missing, and one horse looks innocent.`,
 ()=>tr`Nothing new. The swallows have looked at the third beam again.`,
 ()=>tr`Nothing new. The radio plays, and all ears point the other way.`,
 ()=>tr`Nothing new. The groom has whistled all morning, so the horses must have eaten up.`,
 ()=>tr`Nothing new. The cat has had a mouse and tells everybody.`
])

// What your own week looks like to somebody who has written a thousand of them.
export const wrote=(who:string)=>tr`What ${who} would write`
export const beaten=(who:string)=>tr`${who} reads yours twice and puts the pencil down.`
// --- The sheet itself ----------------------------------------------------------------------
// Where the week leads to. Without a show it leads to a better horse.
export const leads=(n:string,to?:{city:string,weeks:number})=>!to?tr`No show on the plan for ${n}. Time to build.`:to.weeks<1?tr`${to.city} is this week. ${n} goes as it stands today.`:to.weeks===1?tr`${to.city} is next week. ${n} goes as it stands on Sunday.`:tr`${to.city} is in ${counted(to.weeks,'week')}. Time to build before it is time to rest.`
export const aims:Record<'build'|'show'|'rest',(most:string)=>string>={build:k=>k?tr`To bring it on, most of all: ${k}`:tr`To bring it on`,show:()=>tr`To have it right on Sunday`,rest:()=>tr`To give its legs back`}
export const against=(n:number)=>n>0?tr`${n} better than before`:n<0?tr`${-n} worse than before`:''
// The answer to a sign, once it has been given.
export const answered:readonly Line[]=[n=>tr`The groom nods and says nothing. He will look at ${n} again tomorrow.`,n=>tr`Good. ${n} gets a quiet week, and the board makes way for it.`,n=>tr`Somebody comes this afternoon. ${n} stands at the gate already.`]
