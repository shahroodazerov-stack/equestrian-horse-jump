// A week at home is one ride: why, what has to be reached, and what it is good for. The
// words. The rules and the numbers are in web/career/training.ts.
import type {Skill as Drill} from './exercises'
import {nth,type Lang} from './season-weekend'
import {secs} from './season-horizons'

export type Why={n:number,city:string,part?:number,time?:number}
const rails=(n:number,l:Lang)=>l==='de'?n===1?'1 Abwurf':n+' Abwürfe':n===1?'1 rail':n+' rails'
// What went wrong at the show. The exercise that belongs to it is chosen in the rules.
export type Cause='oxer'|'double'|'upright'|'home'|'water'|'stop'|'out'|'slow'
export function why(k:Cause,o:Why,l:Lang):string{
 const de=l==='de'
 switch(k){
  case 'oxer':return de?`${rails(o.n,l)} an Oxern in ${o.city}`:`${rails(o.n,l)} at oxers in ${o.city}`
  case 'double':return de?`${rails(o.n,l)} in der Kombination in ${o.city}`:`${rails(o.n,l)} in the combination in ${o.city}`
  case 'upright':return de?`${rails(o.n,l)} an Steilsprüngen in ${o.city}`:`${rails(o.n,l)} at uprights in ${o.city}`
  case 'home':return de?`${rails(o.n,l)} auf dem Heimweg in ${o.city}`:`${rails(o.n,l)} on the way home in ${o.city}`
  case 'water':return de?`${o.n===1?'1 Verweigerung':o.n+' Verweigerungen'} am Wasser in ${o.city}`:`${o.n===1?'1 stop':o.n+' stops'} at the water in ${o.city}`
  case 'stop':return de?`Verweigert in ${o.city}, Sprung ${o.n}`:`A stop in ${o.city} at fence ${o.n}`
  case 'out':return (de?`Ausgeschieden in ${o.city}`:`Out in ${o.city}`)+(o.n?de?`, Sprung ${o.n}`:` at fence ${o.n}`:'')
  case 'slow':return de?`${secs(o.time!,l)} s zu langsam in ${o.city}, ${nth(o.n,l)} Platz`:`${secs(o.time!,l)} s too slow in ${o.city}, ${nth(o.n,l)} place`
 }
}
export const goal=(name:string,n:number,of:number,l:Lang)=>l==='de'?`${name}. ${n} von ${of} müssen stimmen`:`${name}. ${n} of ${of} have to be right`
export function gives(k:Drill,horse:string,l:Lang):string{
 const de=l==='de',next=de?'beim nächsten Turnier':'at the next show'
 switch(k){
  case 'oxer':case 'double':case 'line':case 'turn':case 'distance':return de?`${horse}: 1 Abwurf weniger in 3 Runden, ${next}`:`${horse}: 1 rail less in 3 rounds, ${next}`
  case 'late':return de?`${horse}: mehr Kraft auf dem Heimweg, ${next}`:`${horse}: more left for the way home, ${next}`
  case 'water':return de?`${horse}: guckt weniger, ${next}`:`${horse}: looks less, ${next}`
  case 'calm':return de?`${horse}: traut dir mehr, ${next}`:`${horse}: trusts you more, ${next}`
 }
}
