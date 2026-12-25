// What there is to reach: this round, this weekend, this season. The words. Each line
// holds the number that was counted in web/career/horizons.ts and what it opens.
import {high,nth,type Lang} from './season-weekend'
import {places,series,type Tour} from './season-plan'
import {cityName} from './season-wishes'

export const short=(name:string)=>(name.split(' ').slice(1).join(' ')||name).toUpperCase()
export const secs=(n:number,l:Lang)=>n.toFixed(2).replace('.',l==='de'?',':'.')
// A round is written like in the list beside it, 1:11.59. Only a gap is in seconds.
export const clock=(n:number,l:Lang)=>{const c=Math.round(n*100),m=Math.floor(c/6000);return m?`${m}:${secs(c%6000/100,l).padStart(5,'0')}`:secs(n,l)}
const euros=(n:number,l:Lang)=>l==='de'?n.toLocaleString('de-DE')+'\u00a0€':'€'+n.toLocaleString('en-GB').replace(/,/g,'\u00a0')
const faults=(n:number,l:Lang)=>l==='de'?`${n} Fehler`:`${n} fault${n===1?'':'s'}`
type T={
 beat:(o:{name:string,f:number,t:number,place:number},l:Lang)=>string
 clear:(o:{clear:number,gone:number},l:Lang)=>string
 first:(o:{limit:number,of:number},l:Lang)=>string
 team:(o:{ahead:string,mine:string,by:number,place:number},l:Lang)=>string
 behind:(o:{name:string,place:number,s?:number,f?:number},l:Lang)=>string
 out:(o:{f:number},l:Lang)=>string
 won:(o:{name:string,s?:number,f?:number},l:Lang)=>string
 seats:(o:{seats:number,of:number},l:Lang)=>string
 line:(o:{seats:number,you:number,name?:string},l:Lang)=>string
 back:(l:Lang)=>string
 paid:(o:{won:number,cost:number},l:Lang)=>string
 duel:(o:{name:string,you:number,they:number},l:Lang)=>string
 next:(o:{city:string,stars:number,weeks:number},l:Lang)=>string
 licence:(o:{have:number},l:Lang)=>string
 rank:(o:{gate:number,stars:number,you:number},l:Lang)=>string
 tour:(o:{seats:number,you:number,tour:string,final:number},l:Lang)=>string
 height:(o:{horse:string,have:number,need:number,tall:number},l:Lang)=>string
 clears:(o:{have:number,need:number},l:Lang)=>string
 top:(o:{have:number,need:number,level:number},l:Lang)=>string
}
const star=(n:number,l:Lang)=>n?n+'*':l==='de'?'national':'national'
export const words:T={
 beat:(o,l)=>l==='de'?`${o.name} ${o.f?faults(o.f,l)+', ':''}${clock(o.t,l)}. Schneller ist Platz ${o.place}`:`${o.name} ${o.f?faults(o.f,l)+', ':''}${clock(o.t,l)}. Beat it for ${nth(o.place,l)}`,
 clear:(o,l)=>l==='de'?`${o.clear} von ${o.gone} sind null. Null reitet das Stechen`:`${o.clear} of ${o.gone} are clear. Clear rides the jump-off`,
 first:(o,l)=>l==='de'?`${o.limit} s erlaubt, ${o.of-1} kommen nach dir`:`${o.limit} s allowed, ${o.of-1} go after you`,
 team:(o,l)=>l==='de'?`${o.ahead} ist ${o.by} Fehler vor ${o.mine}, Platz ${o.place}`:`${o.ahead} is ${faults(o.by,l)} ahead of ${o.mine}, for ${nth(o.place,l)}`,
 behind:(o,l)=>{const gap=o.s!==undefined?secs(o.s,l)+' s':faults(o.f!,l);return l==='de'?`${gap} bis ${o.name}, Platz ${o.place}`:`${gap} to ${o.name} in ${nth(o.place,l)}`},
 // The others rode a jump-off, and this is what kept you out of it.
 out:(o,l)=>l==='de'?`${faults(o.f,l)} bis zum Stechen`:o.f===4?'One rail from the jump-off':`${faults(o.f,l)} from the jump-off`,
 won:(o,l)=>{const gap=o.s!==undefined?secs(o.s,l)+' s':faults(o.f!,l);return l==='de'?`${gap} vor ${o.name}, Platz 2`:`${gap} ahead of ${o.name} in 2nd`},
 seats:(o,l)=>l==='de'?`${o.seats} von ${o.of} reiten am Sonntag`:`${o.seats} of ${o.of} ride on Sunday`,
 line:(o,l)=>l==='de'?`${o.seats} reiten am Sonntag. Du bist ${nth(o.you,l)}${o.name?`, ${o.name} hat den letzten Platz`:''}`:`${o.seats} ride on Sunday. You are ${nth(o.you,l)}${o.name?`, ${o.name} has the last place`:''}`,
 back:l=>l==='de'?'Trostspringen am Sonntag für alle, die nicht dabei sind':'Consolation class on Sunday for those who are not in',
 paid:(o,l)=>l==='de'?`${euros(o.won,l)} gewonnen, ${euros(o.cost,l)} hat das Turnier gekostet`:`${euros(o.won,l)} won, the show cost ${euros(o.cost,l)}`,
 duel:(o,l)=>l==='de'?`${o.you} zu ${o.they} gegen ${o.name} an diesem Wochenende`:`${o.you} to ${o.they} against ${o.name} this weekend`,
 next:(o,l)=>l==='de'?`${o.city}, ${star(o.stars,l)}, ${o.weeks?o.weeks===1?'nächste Woche':`in ${o.weeks} Wochen`:'diese Woche'}`:`${o.city}, ${star(o.stars,l)}, ${o.weeks?o.weeks===1?'next week':`in ${o.weeks} weeks`:'this week'}`,
 licence:(o,l)=>l==='de'?`${o.have} von 3 guten Runden über 1,30 m für die internationale Lizenz`:`${o.have} of 3 good rounds at 1.30 m for the international licence`,
 rank:(o,l)=>l==='de'?`Platz ${o.gate} der Weltrangliste öffnet ${o.stars}*. Du bist ${o.you?nth(o.you,l):'noch nicht drauf'}`:`World ranking ${o.gate} opens ${o.stars}*. You are ${o.you?nth(o.you,l):'not on it yet'}`,
 tour:(o,l)=>l==='de'?`${o.seats} reiten das Finale ${o.tour}, Woche ${o.final}. Du bist ${o.you?nth(o.you,l):'ohne Ergebnis'}`:`${o.seats} ride the ${o.tour} Final, week ${o.final}. You are ${o.you?nth(o.you,l):'without a result'}`,
 height:(o,l)=>l==='de'?`${o.horse}: ${o.have} von ${o.need} guten Runden bis ${high(o.tall,l)}`:`${o.horse}: ${o.have} of ${o.need} good rounds to ${high(o.tall,l)}`,
 clears:(o,l)=>l==='de'?`${o.have} von ${o.need} Nullrunden in diesem Jahr`:`${o.have} of ${o.need} clear first rounds this year`,
 top:(o,l)=>l==='de'?`${o.have} von ${o.need} Plätzen unter den ersten fünf, Großer Preis ${star(o.level,l)}`:`${o.have} of ${o.need} top fives in a ${star(o.level,l)} Grand Prix`}
// What one result would bring, said beforehand on the plan and before the start.
export type Gain={k:'rank',from:number,to:number,stars?:number}|{k:'invited',place:string,stars:number,week:number}|{k:'final',tour:Tour,week:number}|{k:'licence',have:number}|{k:'height',horse:string,tall:number,left:number}|{k:'owner',name:string,have:number,of:number}|{k:'goal',sum:number,have:number,of:number}
export function brings(g:Gain,l:Lang):string{
 const de=l==='de'
 switch(g.k){
  case 'rank':return (de?g.from?`Weltrangliste ${g.from} auf ${g.to}`:`Weltrangliste ${g.to}`:g.from?`World ranking ${g.from} to ${g.to}`:`World ranking ${g.to}`)+(g.stars?de?`, ${g.stars}* offen`:`, ${g.stars}* open`:'')
  case 'invited':{const city=cityName(places[g.place].city,l);return de?`Einladung ${city}, ${star(g.stars,l)}, Woche ${g.week}`:`Invited to ${city}, ${star(g.stars,l)}, week ${g.week}`}
  case 'final':{const name=series[g.tour].name;return de?`Startplatz im Finale ${name}, Woche ${g.week}`:`A place in the ${name} Final, week ${g.week}`}
  case 'licence':return g.have>2?de?'Internationale Lizenz':'International licence':de?`Lizenz ${g.have} von 3`:`Licence ${g.have} of 3`
  case 'owner':return de?`${g.name}: ${g.have} von ${g.of}`:`${g.name}: ${g.have} of ${g.of}`
  case 'goal':return g.have<g.of?de?`Ziel der Saison: ${g.have} von ${g.of}`:`Goal of the season: ${g.have} of ${g.of}`:de?`Ziel der Saison erreicht, ${euros(g.sum,l)}`:`Goal of the season reached, ${euros(g.sum,l)}`
  case 'height':return g.left>0?de?`${g.horse}: noch ${g.left} bis ${high(g.tall,l)}`:`${g.horse}: ${g.left} more to ${high(g.tall,l)}`:de?`${g.horse} bereit für ${high(g.tall,l)}`:`${g.horse} ready for ${high(g.tall,l)}`
 }
}
