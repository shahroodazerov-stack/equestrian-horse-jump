// The words of the week: labels, the notes of the groom and the trainer, and what
// waits for an answer. The numbers come from web/yard/board.ts. The page has the
// name of the horse above it, so only a line about another horse says a name.
import {counted,say,tr} from '../text'
import {nameOfWork} from './work'
import type {Skill} from '../../web/yard/life'

export const weekdays=():string[]=>[tr`Monday`,tr`Tuesday`,tr`Wednesday`,tr`Thursday`,tr`Friday`,tr`Saturday`,tr`Sunday`]
export const shortDays=():string[]=>[tr`Mon`,tr`Tue`,tr`Wed`,tr`Thu`,tr`Fri`,tr`Sat`,tr`Sun`]
export const skillNames:Record<Skill,()=>string>={strength:()=>tr`Strength`,stamina:()=>tr`Stamina`,supple:()=>tr`Suppleness`,rideable:()=>tr`Rideability`,technique:()=>tr`Jump`,courage:()=>tr`Courage`}
export const bodyNames:Record<'legs'|'mood'|'trust'|'weight',()=>string>={legs:()=>tr`Legs`,mood:()=>tr`Mood`,trust:()=>tr`Trust`,weight:()=>tr`Weight`}
export const boardName=(k:string)=>say(k)
// How hard a day is, in one word.
export const effort=(load:number,limb:number)=>limb>=1.5?tr`Hard`:load>=30?tr`Work`:load>=10?tr`Easy`:tr`Rest`

// --- The week to come ---------------------------------------------------------------
type Line=(name:string,...more:(string|number)[])=>string
const work=(k:string|number)=>nameOfWork(Number(k)),on=(d:string|number)=>weekdays()[Number(d)]
export const remarks:Record<string,Line>={
 away:()=>tr`At the show.`,
 infoal:()=>tr`In foal. Field and hacks only.`,
 foal:()=>tr`Foal at foot. Stays in the field.`,
 ill:(_,w)=>tr`Off work for ${counted(Number(w),'week')}.`,
 spared:(_,d,k,to)=>tr`${on(d)}: ${work(to)} instead of ${work(k)}, see the note of the groom.`,
 back:()=>tr`Back from a long rest. The groom starts with an easier week.`,
 close:(_,a,b)=>tr`${on(a)} and ${on(b)} are both hard. Leave two easy days between them.`,
 weeks:()=>tr`Too many hard weeks in a row. Plan an easy one.`,
 hot:()=>tr`Gets hot in the arena. Hack once.`,
 shut:(_,d)=>tr`Arena on ${on(d)} and ${on(Number(d)+1)}. Hack in between.`,
 heavy:()=>tr`Heavy horse. Hill or gallop once a week.`,
 timid:(_,d)=>tr`Course on ${on(d)}. Do poles one or two days before.`,
 quick:(_,k)=>tr`${work(k)} three times. Take one out.`,
 same:()=>tr`Two kinds of work all week. Change one day.`,
 much:()=>tr`Too much work. Take one hard day out.`,
 little:()=>tr`Light week. Nothing gained.`,
 walls:()=>tr`No day outside. Field or hack once.`,
 late:(_,d,k)=>tr`${work(k)} on ${on(d)}: too late with a show next week.`
}

// --- The week that was ----------------------------------------------------------------
export const pasts:Record<string,Line>={
 none:()=>tr`No week on record.`,show:()=>tr`At the show.`,ill:()=>tr`Off work.`,empty:()=>tr`Too much work.`,up:(_,k)=>tr`Most gained: ${k}.`,even:()=>tr`No change.`,down:()=>tr`Lost fitness.`,rest:()=>tr`Rest week.`
}
export const instead=(d:number,asked:number,did:number)=>tr`${on(d)}: ${work(did)} instead of ${work(asked)}, by the groom.`

// --- What is new, and what waits for an answer ------------------------------------------
export const waits:Record<string,Line>={
 name:n=>tr`${n}: no name yet.`,
 box:n=>tr`${n}: four years old and ridden. Ready for a box.`,
 raw:n=>tr`${n}: four years old, not ridden yet.`,
 lesson:(n,k)=>tr`${n}: ${say(String(k))} this week.`,
 due:(n,w)=>Number(w)<1?tr`${n}: foals this week.`:tr`${n}: foals in ${counted(Number(w),'week')}.`,
 scan:(n,w)=>tr`${n}: scan in ${counted(Number(w),'week')}.`
}
// A line of the diary among the news needs the name of the horse.
export const about=(name:string,line:string)=>line&&tr`${name}: ${line}`
// --- The sheet itself ----------------------------------------------------------------------
export const plans=(better:boolean)=>better?tr`Your week is better`:tr`Week plans`
export const leads=(_name:string,to?:{city:string,weeks:number})=>!to?'':to.weeks<1?tr`${to.city} this week.`:to.weeks===1?tr`${to.city} next week.`:tr`${to.city} in ${counted(to.weeks,'week')}.`
export const aims:Record<'build'|'show'|'rest',(most:string)=>string>={build:k=>k?tr`Builds ${k}`:tr`Builds`,show:()=>tr`For the show`,rest:()=>tr`Rest for the legs`}
export const against=(n:number)=>n>0?'+'+n:n<0?'−'+-n:''
// The answer to a sign, once it has been given.
export const answered:readonly Line[]=[()=>tr`Goes on as planned.`,()=>tr`Easy week written in.`,()=>tr`Comes this afternoon.`]
// The nearest thing ahead, under the name of a horse.
export const showIn=(city:string,days:number,tall:string)=>tall?tr`${city} in ${counted(days,'day')}, ${tall}`:tr`${city} in ${counted(days,'day')}`
export const foalIn=(weeks:number)=>weeks<1?tr`Foal this week`:tr`Foal in ${counted(weeks,'week')}`
export const scanIn=(weeks:number)=>tr`Scan in ${counted(weeks,'week')}`
export const groomsWeek=()=>tr`Groom's week`
export const forMare=(name:string)=>tr`For ${name}`
export const useHim=()=>tr`Use him`
