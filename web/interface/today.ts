// The class of the day in words: one fact for each day, and the month on a
// sheet of paper. Nothing here knows the page.
import {stops} from '../../content/circuit'
import {horses} from '../../content/horses'
import {keyOf,oxers,today,widestAt,type Day,type Days} from '../../content/today'
import {counted,say,tr} from '../../content/text'
const jumps=(d:Day)=>d.course.g.filter(g=>g.k&&!g.alt)
// What each horse is known for, with the name the player has given.
const known:((name:string)=>string)[]=[
 n=>tr`on ${n}, who forgives one mistake`,
 n=>tr`on ${n}, who does not mind a rail`,
 n=>tr`on ${n}, who is hot and already going`,
 n=>tr`on ${n}, who wants to be asked for every stride`,
 n=>tr`on ${n}, who makes five strides out of six`,
 n=>tr`on ${n}, who would rather not see the water`
]
// Small numbers are words in a sentence.
const digits=[tr`no`,tr`one`,tr`two`,tr`three`,tr`four`,tr`five`,tr`six`,tr`seven`,tr`eight`,tr`nine`,tr`ten`,tr`eleven`,tr`twelve`]
const few=(n:number,one:string,more=one+'s')=>counted(n,one,more,digits[n]??n)
function combined(d:Day){
 const all=jumps(d),of=(part:number)=>all.filter(g=>g.part===part).length,trebles=of(3),doubles=of(2)-trebles
 const t=trebles===1?tr`a treble`:few(trebles,'treble'),two=doubles===1?tr`a double`:few(doubles,'double')
 return trebles&&doubles?tr`${t} and ${two}`:trebles?t:two
}
const wide=(d:Day)=>tr`${few(oxers(d.course).length,'oxer')}, the widest at fence ${widestAt(d.course)}`
const wet=(d:Day)=>stops[d.site].sand?tr`in the rain, on wet sand`:tr`in the rain, on wet grass`
const late=(d:Day)=>d.course.circuit!.floodlights?tr`under floodlights`:tr`in the evening light`
// The one thing the day asks, as the end of a sentence. Every number is counted
// on the course itself.
export function factOf(d:Day,horse:string):string{
 switch(d.ask){
  case 'clock':return tr`${few(jumps(d).filter(g=>g.part<2).length,'fence')} against the clock`
  case 'rain':return wet(d)
  case 'light':return late(d)
  case 'horse':return known[d.mount](horse)
  case 'oxers':return wide(d)
  case 'lines':return combined(d)
 }
}
// The same as a whole sentence, for the page of the day.
export function taskOf(d:Day,horse:string):string{
 switch(d.ask){
  case 'clock':return tr`Everybody rides ${horse} today, over ${few(jumps(d).filter(g=>g.part<2).length,'fence')} against the clock.`
  case 'rain':case 'light':return tr`Everybody rides ${horse} today, ${d.ask==='rain'?wet(d):late(d)}.`
  case 'horse':return tr`Everybody rides ${horse} today.`
  case 'oxers':return tr`Everybody rides ${horse} today. On the course are ${wide(d)}.`
  case 'lines':return tr`Everybody rides ${horse} today. On the course: ${combined(d)}.`
 }
}
// What a rider says who knows the horse.
export const saidOf=(d:Day)=>say(horses[d.mount].says)
export const placeOf=(d:Day)=>stops[d.site].city
export const lineOf=(d:Day,horse:string)=>tr`${placeOf(d)}, ${factOf(d,horse)}`
export const tomorrow=(d:Day,horse:string)=>tr`Tomorrow: ${placeOf(d)}, ${factOf(d,horse)}.`
// One square for each day of a month, from Monday on. A day that was not ridden
// is an empty square and nothing else.
export type Square={day:number,key:string,today:boolean,later:boolean,ridden?:Days[string]}
export function month(n:number,days:Days={}):{lead:number,squares:Square[]}{
 const [y,m]=keyOf(n).split('-').map(Number),first=Date.UTC(y,m-1,1)/864e5,many=new Date(Date.UTC(y,m,0)).getUTCDate()
 return {lead:(first+3)%7,squares:Array.from({length:many},(_,i)=>{const at=first+i,key=keyOf(at);return {day:i+1,key,today:at===n,later:at>n,...(days[key]?{ridden:days[key]}:{})}})}
}
export {today}
