// The one line of an arrival. Each holds a fact of the career: who, what, where and when.
import {nth,type Lang} from '../../../content/season-weekend'
import type {FenceKind} from '../facts'
// How long ago: weeks in the same season, years after that.
export type Ago={years:number,weeks:number}
const ago=({years,weeks}:Ago,l:Lang)=>l==='de'?years>1?`vor ${years} Jahren`:years?'letztes Jahr':weeks>1?`vor ${weeks} Wochen`:'letzte Woche':years>1?`${years} years ago`:years?'last year':weeks>1?`${weeks} weeks ago`:'last week'
const fences:Record<FenceKind,Record<Lang,string>>={
 upright:{en:'an upright',de:'am Steilsprung'},oxer:{en:'an oxer',de:'am Oxer'},water:{en:'the water',de:'am Wasser'},combination:{en:'a combination',de:'in der Kombination'},
 timber:{en:'the timber',de:'an den Balken'},brush:{en:'the brush',de:'am Buschhindernis'},bank:{en:'the bank',de:'am Wall'},ford:{en:'the ford',de:'an der Furt'}}
type H={horse:string}
export const line={
 way:(o:{shows:number,rounds:number},l:Lang)=>l==='de'?`${o.shows} Turniere und ${o.rounds} Ritte bis hierher`:`${o.shows} shows and ${o.rounds} rounds to get here`,
 // Under your own, on the evening of the win.
 signed:(o:{city:string,year:number,small:boolean})=>`won the ${o.small?'Small Grand Prix':'Grand Prix'} in ${o.city}, ${o.year}`,
 // Under the name of whoever won here a year ago.
 won:(o:{year:number,small:boolean,here:boolean,you:boolean})=>`won ${o.small?'the Small Grand Prix ':''}here in ${o.year}${o.here&&!o.you?', rides again':''}`,
 fell:(o:H&{n:number}&Ago,l:Lang)=>l==='de'?`${o.horse}: Sturz an Hindernis ${o.n} hier, ${ago(o,l)}`:`${o.horse}: fall at fence ${o.n} here ${ago(o,l)}`,
 stopped:(o:H&{n:number}&Ago,l:Lang)=>l==='de'?`${o.horse}: verweigert an Hindernis ${o.n} hier, ${ago(o,l)}`:`${o.horse}: stopped at fence ${o.n} here ${ago(o,l)}`,
 elsewhere:(o:H&{kind:FenceKind,city:string}&Ago,l:Lang)=>l==='de'?`${o.horse}: ${fences[o.kind].de} verweigert, ${o.city} ${ago(o,l)}`:`${o.horse}: stopped at ${fences[o.kind].en}, ${o.city} ${ago(o,l)}`,
 placed:(o:H&{pos:number}&Ago,l:Lang)=>l==='de'?`${o.horse}: ${o.pos===1?'Sieg':nth(o.pos,l)} hier, ${ago(o,l)}`:`${o.horse}: ${o.pos===1?'won':nth(o.pos,l)} here ${ago(o,l)}`,
 ridden:(o:H&{faults:number}&Ago,l:Lang)=>l==='de'?`${o.horse}: ${o.faults?`${o.faults} Fehler`:'null'} hier, ${ago(o,l)}`:`${o.horse}: ${o.faults?`${o.faults} fault${o.faults===1?'':'s'}`:'clear'} here ${ago(o,l)}`,
 show:(o:H,l:Lang)=>l==='de'?`${o.horse}: erstes Turnier`:`${o.horse}: first show`,
 indoors:(o:H,l:Lang)=>l==='de'?`${o.horse}: zum ersten Mal in der Halle`:`${o.horse}: first time indoors`,
 country:(o:H,l:Lang)=>l==='de'?`${o.horse}: zum ersten Mal im Gelände`:`${o.horse}: first time across country`,
 outside:(o:H,l:Lang)=>l==='de'?`${o.horse}: erstes Turnier im Freien`:`${o.horse}: first show outdoors`,
 grass:(o:H,l:Lang)=>l==='de'?`${o.horse}: erstes Turnier auf Gras`:`${o.horse}: first show on grass`,
 sand:(o:H,l:Lang)=>l==='de'?`${o.horse}: erstes Turnier auf Sand`:`${o.horse}: first show on sand`,
 stars:(o:H&{stars:number},l:Lang)=>l==='de'?`${o.horse}: erstes ${o.stars}*-Turnier`:`${o.horse}: first ${o.stars}* show`,
 here:(o:H,l:Lang)=>l==='de'?`${o.horse}: zum ersten Mal hier`:`${o.horse}: first time here`
}
