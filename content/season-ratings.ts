// Ratings: the names, and one sentence for why yours moved. The numbers come from
// web/career/ratings.ts, every one of them counted out of rounds.
import {count,high,tongue,up,type Lang} from './season-weekend'

type Say=Record<Lang,string>
export const riderKeys=['precision','speed','nerve','experience'] as const
export const horseKeys=['power','care','courage','stamina','rideability'] as const
export type RiderKey=typeof riderKeys[number]
export type HorseKey=typeof horseKeys[number]
export const ratingName:Record<RiderKey|HorseKey,Say>={
 precision:{en:'Precision',de:'Genauigkeit'},speed:{en:'Speed',de:'Tempo'},nerve:{en:'Nerve',de:'Nerven'},experience:{en:'Experience',de:'Erfahrung'},
 power:{en:'Power',de:'Sprungkraft'},care:{en:'Care',de:'Vorsicht'},courage:{en:'Courage',de:'Mut'},stamina:{en:'Stamina',de:'Ausdauer'},rideability:{en:'Rideability',de:'Rittigkeit'}}
// What each one does. The test holds them to it.
export const ratingAbout:Record<RiderKey|HorseKey,Say>={
 precision:{en:'Fewer rails at the same height.',de:'Weniger Abwürfe bei gleicher Höhe.'},
 speed:{en:'Faster where the time decides.',de:'Schneller, wo die Zeit entscheidet.'},
 nerve:{en:'As good in the big class as in the others.',de:'In der großen Prüfung so gut wie in den anderen.'},
 experience:{en:'Fewer rounds that end at a stop.',de:'Weniger Runden, die an einer Verweigerung enden.'},
 power:{en:'More room over high fences.',de:'Mehr Luft über hohen Sprüngen.'},
 care:{en:'Does not like to touch a rail.',de:'Fasst ungern eine Stange an.'},
 courage:{en:'Looks less, stops less.',de:'Guckt weniger, bleibt seltener stehen.'},
 stamina:{en:'Jumps the last fences like the first.',de:'Springt die letzten Sprünge wie die ersten.'},
 rideability:{en:'Easier to shorten and to turn.',de:'Leichter aufzunehmen und zu wenden.'}}
// The same for somebody who has never sat on a horse: what one has more of than the others in the
// row, and what it has less of.
export const ratingPlain:Record<HorseKey,{most:Say,least:Say}>={
 power:{most:{en:'Plenty of room over high fences.',de:'Viel Luft über hohen Sprüngen.'},least:{en:'High fences are hard work.',de:'Hohe Sprünge kosten viel Kraft.'}},
 care:{most:{en:'Hates to touch a rail.',de:'Fasst höchst ungern eine Stange an.'},least:{en:'Does not mind a rail.',de:'Eine Stange stört nicht weiter.'}},
 courage:{most:{en:'Brave at new things.',de:'Mutig bei allem, was neu ist.'},least:{en:'Likes a look at new things first.',de:'Sieht sich Neues lieber erst an.'}},
 stamina:{most:{en:'Still fresh at the last fence.',de:'Am letzten Sprung noch frisch.'},least:{en:'Not made for long courses.',de:'Nicht für lange Parcours gemacht.'}},
 rideability:{most:{en:'Easy to turn.',de:'Leicht zu wenden.'},least:{en:'Hard to turn at speed.',de:'Im Tempo schwer zu wenden.'}}}
export type Why=
 {k:'clean',n:number,of:number,tall:number}|{k:'rails',n:number,of:number,tall:number}
 |{k:'quick'|'slow',place:string,clock:number}|{k:'big',clear:number,of:number}|{k:'bigRails',n:number,of:number}
 |{k:'stops',n:number,of:number}|{k:'home',of:number}
export function whyMoved(w:Why,l:Lang=tongue()):string{
 const de=l==='de',rounds=(n:number)=>de?n===1?'der letzten Runde':`den letzten ${count(n,l)} Runden`:n===1?'the last round':`the last ${count(n,l)} rounds`,In=de?'In ':'In '
 switch(w.k){
  case 'clean':return de?w.of===1?`Null über ${high(w.tall,l)}.`:`${up(w.n===1?'eine':count(w.n,l))} von ${w.of} Runden null, zuletzt über ${high(w.tall,l)}.`:w.of===1?`Clear over ${high(w.tall,l)}.`:`${up(count(w.n,l))} of ${w.of} rounds clear, the last over ${high(w.tall,l)}.`
  case 'rails':return de?`${up(w.n===1?'eine':count(w.n,l))} Stange${w.n===1?'':'n'} in ${rounds(w.of)}, zuletzt über ${high(w.tall,l)}.`:`${up(count(w.n,l))} rail${w.n===1?'':'s'} in ${rounds(w.of)}, the last over ${high(w.tall,l)}.`
  case 'quick':case 'slow':{const t=w.clock.toFixed(2).replace('.',de?',':'.');return w.k==='quick'?de?`${t} Sekunden in ${w.place}. So schnell warst du bisher im Schnitt nicht.`:`${t} seconds in ${w.place}. Your average had been slower.`:de?`${t} Sekunden in ${w.place}. Du warst im Schnitt schneller.`:`${t} seconds in ${w.place}. Your average had been faster.`}
  case 'big':return de?`In den großen Prüfungen ${w.clear===1?'eine':count(w.clear,l)} von ${w.of} Runden null, öfter als sonst.`:`${up(count(w.clear,l))} of ${w.of} rounds clear in the big classes, more than elsewhere.`
  case 'bigRails':return de?`In den großen Prüfungen ${w.n===1?'eine Stange':count(w.n,l)+' Stangen'} in ${w.of} Runden, mehr als sonst.`:`${up(count(w.n,l))} rail${w.n===1?'':'s'} in ${w.of} rounds of the big classes, more than elsewhere.`
  case 'stops':return de?`${In}${rounds(w.of)} ${w.n===1?'eine Verweigerung':count(w.n,l)+' Verweigerungen'}.`:`${up(count(w.n,l))} stop${w.n===1?'':'s'} in ${rounds(w.of)}.`
  case 'home':return de?`${up(w.of===1?'eine Runde':count(w.of,l)+' Runden')} mehr, ohne eine Verweigerung.`:`${up(count(w.of,l))} more round${w.of===1?'':'s'}, without a stop.`
 }
}
