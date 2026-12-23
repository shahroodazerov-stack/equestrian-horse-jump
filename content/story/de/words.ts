// German words for what the facts hold as numbers. The horse needs its cases:
// {er} {ihn} {ihm} {sein}, with endings written behind the slot ("{sein}en"),
// and {die} {den} {dem} for Stute, Wallach and Hengst.
import {dateOf,places} from '../../season-plan'
import {seasonOf,weekOf} from '../../../web/career/memory'
import type {Memory,Spot} from '../../../web/career/facts'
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
 const c=Math.round(Math.abs(s)*100),t=c%100,part=(n:number)=>n%10?(n===1?'eine':number(n))+' Hundertstel':(n===10?'eine':number(n/10))+' Zehntel'
 return c<100?part(c):(c<200?'eine Sekunde':number(Math.floor(c/100))+' Sekunden')+(t?' und '+part(t):'')
}
// Nominative, accusative, and dative with "an".
export function fence(s:Spot):[string,string,string]{
 if(s.last)return ['der letzte Sprung','den letzten Sprung','am letzten Sprung']
 if(s.kind==='water')return ['der Wassergraben','den Wassergraben','am Wassergraben']
 // "Die Fünf" is a noun, "Sprung fünf" is not.
 const n=number(s.n),N=noun(s.n)
 if(s.part)return s.part===1?['der Einsprung bei der '+N,'den Einsprung bei der '+N,'am Einsprung bei der '+N]:['Sprung '+n+' '+' abc'[s.part+1],'Sprung '+n+' '+' abc'[s.part+1],'an Sprung '+n+' '+' abc'[s.part+1]]
 return s.kind==='oxer'?['der Oxer an der '+N,'den Oxer an der '+N,'am Oxer an der '+N]:s.kind==='upright'?['der Steilsprung an der '+N,'den Steilsprung an der '+N,'am Steilsprung an der '+N]:['Sprung '+n,'Sprung '+n,'an Sprung '+n]
}
export const noun=(n:number)=>number(n).replace(/^./,c=>c.toUpperCase())
const nth=(n:number)=>({1:'erste',3:'dritte',7:'siebte',8:'achte'} as Record<number,string>)[n]??number(n)+(n<20?'te':'ste')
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
 if(f.score){out.you=number(f.score[0]);out.they=number(f.score[1])}
 for(const [k,v] of Object.entries(f.num??{}))out[k]=k==='nth'?nth(v):k==='shows'||k==='wins'||k==='met'||k==='ahead'?times(v):['a','b','n'].includes(k)?noun(v):number(v)
 Object.assign(out,f.name)
 return out
}
