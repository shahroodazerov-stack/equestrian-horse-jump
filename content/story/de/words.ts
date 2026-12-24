// German words for what the facts hold as numbers. The horse needs its cases:
// {er} {ihn} {ihm} {sein}, with endings written behind the slot ("{sein}en"),
// and {die} {den} {dem} for Stute, Wallach and Hengst.
import {dateOf,places} from '../../season-plan'
import {seasonOf,weekOf} from '../../../web/career/memory'
import {Ends} from '../../ride-events'
import type {Memory,Round,Spot} from '../../../web/career/facts'
import type {Found,Moment} from '../../../web/career/story'
import {callOf,nick} from '../names'

const small='null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split(' '),tens='  zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split(' ')
const stem=(n:number)=>n===1?'ein':number(n)
export function number(n:number,inside=false):string{
 if(n<0||!Number.isInteger(n))return String(n).replace('.',',')
 if(n<20)return small[n]
 if(n<100)return (n%10?stem(n%10)+'und':'')+tens[Math.floor(n/10)]
 // Nobody says "einhundert", except in the middle of a longer number.
 if(n<1000)return (n<200&&!inside?'':stem(Math.floor(n/100)))+'hundert'+(n%100?number(n%100):'')
 if(n>=1e6)return (n<2e6?'eine Million':number(Math.floor(n/1e6))+' Millionen')+(n%1e6?' '+number(n%1e6):'')
 return number(Math.floor(n/1000)).replace(/eins$/,'ein')+'tausend'+(n%1000?number(n%1000,true):'')
}
const months=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
export const month=(at:number)=>months[dateOf(weekOf(at),3).month]
const names:Record<string,string>={athens:'Athen',rome:'Rom',geneva:'Genf',mexico:'Mexiko-Stadt',sydney:'Sydney',tokyo:'Tokio',miami:'Miami'}
export const place=(id:string)=>names[id]??places[id]?.city??id
export const weeks=(n:number)=>n===1?'eine Woche':number(n)+' Wochen'
export const times=(n:number)=>n===0?'kein einziges Mal':stem(n)+'mal'
export function ago(at:number,now:number){
 const n=now-at,years=seasonOf(now)-seasonOf(at)
 if(n<=0)return 'diese Woche'
 if(n===1)return 'letzte Woche'
 if(n<=6)return 'vor '+number(n)+' Wochen'
 return years===0?'im '+month(at):years===1?'letztes Jahr im '+month(at):'vor '+number(years)+' Jahren im '+month(at)
}
export function seconds(s:number){
 if(Math.abs(s)>=3)return 'mehr als '+number(Math.floor(Math.abs(s)))+' Sekunden'
 const c=Math.round(Math.abs(s)*100),t=c%100,part=(n:number)=>n%10?(n===1?'eine':number(n))+' Hundertstel':(n===10?'eine':number(n/10))+' Zehntel'
 return c<100?part(c):(c<200?'eine Sekunde':number(Math.floor(c/100))+' Sekunden')+(t?' und '+part(t):'')
}
// Nominative, accusative, and dative with "an".
export function fence(s:Spot):[string,string,string]{
 if(s.last)return ['der letzte Sprung','den letzten Sprung','am letzten Sprung']
 if(s.kind==='water')return ['der Wassergraben','den Wassergraben','am Wassergraben']
 // "Die Fünf" is a noun, "Sprung fünf" is not.
 const n=number(s.n),N=noun(s.n)
 if(s.part)return s.part===1?['der Einsprung bei der '+N,'den Einsprung bei der '+N,'am Einsprung bei der '+N]:['Sprung '+n+' '+' abc'[s.part],'Sprung '+n+' '+' abc'[s.part],'an Sprung '+n+' '+' abc'[s.part]]
 return s.kind==='oxer'?['der Oxer an der '+N,'den Oxer an der '+N,'am Oxer an der '+N]:s.kind==='upright'?['der Steilsprung an der '+N,'den Steilsprung an der '+N,'am Steilsprung an der '+N]:['Sprung '+n,'Sprung '+n,'an Sprung '+n]
}
export const noun=(n:number)=>number(n).replace(/^./,c=>c.toUpperCase())
const nth=(n:number):string=>({1:'erste',3:'dritte',7:'siebte',8:'achte'} as Record<number,string>)[n]??(n>99&&n%100?number(n-n%100)+nth(n%100):number(n)+(n<20?'te':'ste'))
const er=[['sie','sie','ihr','ihr','Stute','die','die','der'],['er','ihn','ihm','sein','Wallach','der','den','dem'],['er','ihn','ihm','sein','Hengst','der','den','dem']]
export function wordsDe(m:Memory,f:Found,o:Moment):Record<string,string>{
 const out:Record<string,string>={now:month(o.at)},horse=(h:number|undefined,p:string)=>{
  const k=h===undefined?undefined:m.horses[h];if(!k)return
  'er ihn ihm sein stute die den dem'.split(' ').forEach((w,i)=>{out[p+w]=(er[k.sex]??er[1])[i]})
  out[p?'other':'horse']=k.name;out[p?'othercall':'call']=callOf(m,h!,o.seed)
 }
 horse(f.h,'');horse(f.other,'o')
 if(f.h!==undefined&&m.horses[f.h]){const [n,,meaning]=nick(m,f.h,o.seed);out.nick=n;out.meaning=meaning}
 if(f.then){out.month=month(f.then.at);out.when=ago(f.then.at,o.at);out.weeks=weeks(o.at-f.then.at);if(f.then.place)out.place=place(f.then.place)}
 if(f.place)out.place=place(f.place)
 if(o.show)out.here=place(o.show.place)
 for(const [k,v] of Object.entries(f.places??{}))out[k]=place(v)
 if(f.spot)[out.fence,out.denfence,out.amfence]=fence(f.spot)
 if(f.kind)out.kind=({water:'Wasser',combination:'Kombination',oxer:'Oxer',upright:'Steilsprung'} as Record<string,string>)[f.kind]??f.kind
 if(f.tall)out.tall=(f.tall/100).toFixed(2).replace('.',',')
 if(f.since)out.since=month(f.since)
 for(const [k,v] of Object.entries(f.heights??{}))out[k]=(v/100).toFixed(2).replace('.',',')
 if(f.gap?.s!==undefined)out.gap=seconds(f.gap.s)
 if(f.times!==undefined)out.times=times(f.times)
 if(f.money)out.money=number(f.money)
 if(f.less)out.less=number(f.less)
 if(f.until)out.until=month(f.until)
 if(f.score){const w=Math.max(...f.score)>12?String:number;out.you=w(f.score[0]);out.they=w(f.score[1])}
 for(const [k,v] of Object.entries(f.num??{}))out[k]=k==='off'?weeks(v):k==='togo'?v===1?'einer Woche':weeks(v):k==='nth'?nth(v):['shows','wins','met','ahead','front','behind'].includes(k)?times(v):['a','b','n'].includes(k)?noun(v):number(v)
 for(const k of ['n','prev','most'])if(f.num?.[k]!==undefined)out[k+'_']=noun(f.num[k])
 Object.assign(out,f.name)
 return out
}
// --- Für das Heft ----------------------------------------------------------------------
type Noted={at:number,f:Found,old?:Round,now?:Round}
export const digits=(s:number)=>(Math.round(Math.abs(s)*100)/100).toFixed(2).replace('.',',')
// Nominativ, Akkusativ, mit "an", Dativ.
function short(s:Spot):[string,string,string,string]{
 if(s.last)return ['der letzte','den letzten','am letzten','dem letzten']
 if(s.kind==='water')return ['der Graben','den Graben','am Graben','dem Graben']
 const N=noun(s.n)+(s.part?' '+' ABC'[s.part]:'')
 if(s.part)return ['die '+N,'die '+N,'an der '+N,'der '+N]
 const w=({oxer:'Oxer',upright:'Steilsprung'} as Record<string,string>)[s.kind]
 return w?['der '+w+' an der '+N,'den '+w+' an der '+N,'am '+w+' an der '+N,'dem '+w+' an der '+N]:['die '+N,'die '+N,'an der '+N,'der '+N]
}
export function brief(r:Round){
 if(r.fell)return 'ein Sturz'
 if(r.end===Ends.Retired)return 'eine halbe Runde'
 if(r.end!==Ends.Complete)return 'nicht bis zum Ende'
 if(r.stops?.length)return r.stops.length>1?'zwei Verweigerungen':'eine Verweigerung'
 return r.rails?.length?poles(r.rails.length):r.faults?'zu langsam':'Null'
}
const poles=(n:number)=>n===1?'ein Abwurf':number(n)+' Abwürfe'
export function noteDe(m:Memory,e:Noted,was?:{at:number,place?:string}):Record<string,string>{
 const {f}=e,out:Record<string,string>={},mare=f.h!==undefined&&m.horses[f.h]?.sex===0
 out.erster=mare?'Erste':'Erster';out.zweiter=mare?'Zweite':'Zweiter'
 if(f.gap?.s!==undefined)out.gap=digits(f.gap.s)
 if(f.spot)[out.fence,out.denfence,out.amfence,out.demfence]=short(f.spot)
 if(out.demfence)out.zumfence=out.demfence.replace(/^dem /,'zum ').replace(/^der /,'zur ')
 if(was){out.wasmonth=month(was.at);out.then=month(was.at);if(was.place)out.wasplace=place(was.place)}
 if(e.old)out.old=brief(e.old);if(e.now)out.new=brief(e.now)
 if(f.num?.rails)out.down=poles(f.num.rails)
 if(f.num?.gap)out.weeks=weeks(f.num.gap)
 if(f.num?.stars)out.stars=number(f.num.stars)+' Sterne'
 if(f.num?.starts!==undefined)out.out=times(f.num.starts)
 if(f.num?.wins_!==undefined)out.wins=f.num.wins_?number(f.num.wins_):'keinen'
 if(f.heights?.peak)out.peak=(f.heights.peak/100).toFixed(2).replace('.',',')
 if(f.num?.starts!==undefined)out.starts=f.num.starts===1?'ein':number(f.num.starts)
 if(f.num?.clear!==undefined)out.clear=f.num.clear===1?'ein':number(f.num.clear)
 return out
}
// --- Für das Jahr --------------------------------------------------------------------------
type Beaten={at:number,f:Found,round?:Round,show?:boolean,span?:{years?:number,weeks?:number,from?:number,to?:number}}
const where=(s:Spot)=>s.last?'am letzten Sprung':s.kind==='water'?'am Wasser':s.part?'in der Kombination':'an Nummer '+number(s.n)
// Wie eine Runde war, einmal mit dem Subjekt vorn und einmal mit dem Verb.
export function wentDe(r:Round,er:string):[string,string]{
 const n=r.stops?.length??0
 if(r.fell)return ['du bist '+where(r.fell)+' heruntergefallen','bist du '+where(r.fell)+' heruntergefallen']
 if(r.end===Ends.Retired)return n?[er+' blieb '+where(r.stops![0])+' stehen, und du hast die Hand gehoben','blieb '+er+' '+where(r.stops![0])+' stehen, und du hast die Hand gehoben']:['du hast vor dem Ende die Hand gehoben','hast du vor dem Ende die Hand gehoben']
 if(n&&r.end!==Ends.Complete)return [er+' blieb '+where(r.stops!.at(-1)!)+' stehen, und ihr wart draußen','blieb '+er+' '+where(r.stops!.at(-1)!)+' stehen, und ihr wart draußen']
 if(r.end===Ends.WrongFence)return ['du bist den falschen Sprung gesprungen','bist du den falschen Sprung gesprungen']
 if(r.end===Ends.TimeLimit)return ['die Zeit lief ab','lief die Zeit ab']
 if(r.end!==Ends.Complete)return ['du kamst nicht ins Ziel','kamst du nicht ins Ziel']
 if(n){const k=n>1?'zweimal stehen':'einmal stehen, '+where(r.stops![0]);return [er+' blieb '+k,'blieb '+er+' '+k]}
 if(r.rails?.length)return r.rails.length===1?['eine Stange fiel','fiel eine Stange']:[number(r.rails.length)+' Stangen fielen','fielen '+number(r.rails.length)+' Stangen']
 return r.faults?['es fiel nichts, und du warst zu langsam','fiel nichts, und du warst zu langsam']:['es fiel nichts','fiel nichts']
}
export function yearDe(m:Memory,b:Beaten,prev:number|undefined,from:number):Record<string,string>{
 const {f}=b,out:Record<string,string>={},h=f.h===undefined?undefined:m.horses[f.h],n=prev===undefined||prev<from?undefined:b.at-prev
 out.when=n===undefined||n>8||n<0?'im '+month(b.at):n===0?b.show?'am selben Wochenende':'in derselben Woche':n===1?'eine Woche später':number(n)+' Wochen später'
 out.month=month(f.then?.at??b.at)
 if(b.round){const [w,v]=wentDe(b.round,h?(er[h.sex]??er[1])[0]:'das Pferd');out.went=w;out.went_=w;out.war=v;out.tall=(b.round.tall/100).toFixed(2).replace('.',',')}
 if(b.span?.years){out.years=b.span.years===1?'ein Jahr':number(b.span.years)+' Jahre';out.years_=b.span.years===1?'einem Jahr':number(b.span.years)+' Jahren'}
 if(b.span?.weeks)out.weeks=weeks(b.span.weeks)
 if(b.span?.from!==undefined){out.from=month(b.span.from);out.to=month(b.span.to!)}
 if(f.num?.clear!==undefined)out.clear=times(f.num.clear)
 if(f.num?.n!==undefined){out.n=number(f.num.n);out.n_=noun(f.num.n)}
 if(f.num?.next!==undefined)out.next_=noun(f.num.next)
 if(f.score){out.you_=times(f.score[0]);out.they_=times(f.score[1])}
 if(f.gap?.s!==undefined&&Math.abs(f.gap.s)>=1)out.gap='mehr als '+(Math.abs(f.gap.s)<2?'einer Sekunde':number(Math.floor(Math.abs(f.gap.s)))+' Sekunden')
 if(f.num?.won)out.wins=times(f.num.won)
 out.erster=h?.sex===0?'die Erste':'der Erste'
 return out
}
