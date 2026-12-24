// A week at home is one ride: why, what has to be reached, and what it is good for. The
// words. The rules and the numbers are in web/career/training.ts.
import type {Drill} from './home-rides'
import {nth,type Lang} from './season-weekend'
import {secs} from './season-horizons'

export type Why={n:number,city:string,part?:number,time?:number}
const rails=(n:number,l:Lang)=>l==='de'?n===1?'1 Abwurf':n+' Abwürfe':n===1?'1 rail':n+' rails'
export function why(k:Drill,o:Why,l:Lang):string{
 const de=l==='de'
 switch(k){
  case 'oxer':return de?`${rails(o.n,l)} an Oxern in ${o.city}`:`${rails(o.n,l)} at oxers in ${o.city}`
  case 'double':return de?`${rails(o.n,l)} in der Kombination in ${o.city}`:`${rails(o.n,l)} in the combination in ${o.city}`
  case 'late':return de?`${rails(o.n,l)} auf dem Heimweg in ${o.city}`:`${rails(o.n,l)} on the way home in ${o.city}`
  case 'water':return de?`${o.n===1?'1 Verweigerung':o.n+' Verweigerungen'} am Wasser in ${o.city}`:`${o.n===1?'1 stop':o.n+' stops'} at the water in ${o.city}`
  case 'turn':return de?`${secs(o.time!,l)} s zu langsam in ${o.city}, ${nth(o.n,l)} Platz`:`${secs(o.time!,l)} s too slow in ${o.city}, ${nth(o.n,l)} place`
  case 'calm':return de?`Nicht im Ziel in ${o.city}, Sprung ${o.n}`:`Not home in ${o.city}, fence ${o.n}`
  case 'line':return de?`${rails(o.n,l)} an Steilsprüngen in ${o.city}`:`${rails(o.n,l)} at uprights in ${o.city}`
 }
}
export function goal(k:Drill,n:number,time:number,l:Lang):string{
 const de=l==='de'
 switch(k){
  case 'oxer':return de?`${n} Oxer, ohne anzuschlagen`:`${n} oxers without a touch`
  case 'double':return de?`${n} Kombinationen, ohne anzuschlagen`:`${n} combinations without a touch`
  case 'late':return de?`Die letzten ${n}, ohne anzuschlagen`:`The last ${n} without a touch`
  case 'water':return de?`${n} hintereinander, zweimal Wasser, ohne Verweigerung und ohne anzuschlagen`:`${n} in a row, twice over water, no stop, no touch`
  case 'turn':return de?`${n} Sprünge in ${secs(time,l)} s`:`${n} fences in ${secs(time,l)} s`
  case 'calm':return de?`${n} hintereinander, ohne Verweigerung und ohne anzuschlagen`:`${n} in a row, no stop, no touch`
  case 'line':return de?`${n} gute Distanzen`:`${n} good distances`
 }
}
export function gives(k:Drill,horse:string,l:Lang):string{
 const de=l==='de',next=de?'beim nächsten Turnier':'at the next show'
 switch(k){
  case 'oxer':case 'double':case 'line':return de?`${horse}: 1 Abwurf weniger in 5 Runden, ${next}`:`${horse}: 1 rail less in 5 rounds, ${next}`
  case 'late':return de?`${horse}: mehr Kraft auf dem Heimweg, ${next}`:`${horse}: more left for the way home, ${next}`
  case 'water':return de?`${horse}: guckt weniger, ${next}`:`${horse}: looks less, ${next}`
  case 'turn':return de?`${horse}: wendet enger, ${next}`:`${horse}: turns tighter, ${next}`
  case 'calm':return de?`${horse}: traut dir mehr, ${next}`:`${horse}: trusts you more, ${next}`
 }
}
