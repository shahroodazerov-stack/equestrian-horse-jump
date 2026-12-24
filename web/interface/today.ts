// The class of the day in words: one fact for each day, and the month on a
// sheet of paper. Nothing here knows the page.
import {stops} from '../../content/circuit'
import {horses} from '../../content/horses'
import {keyOf,oxers,today,widestAt,type Day,type Days} from '../../content/today'
import {counted,say,tr} from '../../content/text'
const jumps=(d:Day)=>d.course.g.filter(g=>g.k&&!g.alt)
// What each horse is known for, with the name the player has given.
const known:((name:string)=>string)[]=[
 n=>tr`on ${n}, forgives a mistake`,
 n=>tr`on ${n}, careless with rails`,
 n=>tr`on ${n}, hot`,
 n=>tr`on ${n}, lazy`,
 n=>tr`on ${n}, long stride`,
 n=>tr`on ${n}, spooky at water`
]
function combined(d:Day){
 const all=jumps(d),of=(part:number)=>all.filter(g=>g.part===part).length,trebles=of(3),doubles=of(2)-trebles
 const t=counted(trebles,'treble'),two=counted(doubles,'double')
 return trebles&&doubles?tr`${t} and ${two}`:trebles?t:two
}
const wide=(d:Day)=>tr`${counted(oxers(d.course).length,'oxer')}, widest at ${widestAt(d.course)}`
const wet=(d:Day)=>stops[d.site].sand?tr`in the rain, on wet sand`:tr`in the rain, on wet grass`
const late=(d:Day)=>d.course.circuit!.floodlights?tr`under floodlights`:tr`in the evening`
// The one thing the day asks, as the end of a sentence. Every number is counted
// on the course itself.
export function factOf(d:Day,horse:string):string{
 switch(d.ask){
  case 'clock':return tr`${counted(jumps(d).filter(g=>g.part<2).length,'fence')} against the clock`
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
  case 'clock':return tr`Everybody rides ${horse}. ${counted(jumps(d).filter(g=>g.part<2).length,'fence')} against the clock.`
  case 'rain':case 'light':return tr`Everybody rides ${horse}, ${d.ask==='rain'?wet(d):late(d)}.`
  case 'horse':return tr`Everybody rides ${horse}.`
  case 'oxers':return tr`Everybody rides ${horse}. ${wide(d)}.`
  case 'lines':return tr`Everybody rides ${horse}. ${combined(d)}.`
 }
}
// How the horse is, in a few words.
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
