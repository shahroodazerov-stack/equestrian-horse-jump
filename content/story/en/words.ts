// English words for what the facts hold as numbers.
import {dateOf,places} from '../../season-plan'
import {seasonOf,weekOf} from '../../../web/career/memory'
import {Ends} from '../../ride-events'
import type {Memory,Round,Spot} from '../../../web/career/facts'
import type {Found,Moment} from '../../../web/career/story'
import {callOf,nick} from '../names'

const small='nil one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '),tens='  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
export function number(n:number):string{
 if(n<0||!Number.isInteger(n))return String(n)
 if(n<20)return small[n]
 if(n<100)return tens[Math.floor(n/10)]+(n%10?'-'+small[n%10]:'')
 if(n<1000)return small[Math.floor(n/100)]+' hundred'+(n%100?' and '+number(n%100):'')
 return number(Math.floor(n/1000))+' thousand'+(n%1000?(n%1000<100?' and ':' ')+number(n%1000):'')
}
const months=['January','February','March','April','May','June','July','August','September','October','November','December']
export const month=(at:number)=>months[dateOf(weekOf(at),3).month]
export const place=(id:string)=>places[id]?.city??id
export const inside=(id:string)=>(id==='hickstead'?'at ':'in ')+place(id)
export const weeks=(n:number)=>n===1?'one week':number(n)+' weeks'
export const times=(n:number)=>n===0?'not once':n===1?'once':n===2?'twice':number(n)+' times'
export function ago(at:number,now:number){
 const n=now-at,years=seasonOf(now)-seasonOf(at)
 if(n<=0)return 'this week'
 if(n===1)return 'last week'
 if(n<=6)return number(n)+' weeks ago'
 return years===0?'in '+month(at):years===1?'last '+month(at):'in '+month(at)+', '+number(years)+' years ago'
}
export function seconds(s:number){
 const c=Math.round(Math.abs(s)*100),t=c%100,part=(n:number)=>n%10?number(n)+(n===1?' hundredth':' hundredths'):number(n/10)+(n===10?' tenth':' tenths')
 return c<100?part(c):number(Math.floor(c/100))+(c<200?' second':' seconds')+(t?' and '+part(t):'')
}
export function fence(s:Spot){
 if(s.last)return 'the last'
 if(s.kind==='water')return 'the water'
 if(s.part)return s.part===1?'the way in to number '+number(s.n):'the '+['','','second','third'][s.part]+' part of number '+number(s.n)
 return 'number '+number(s.n)+', '+({upright:'the upright',oxer:'the oxer',timber:'the timber',brush:'the brush',bank:'the bank',ford:'the ford'} as Record<string,string>)[s.kind]
}
const ordinal=(n:number):string=>n<20?['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth'][n]:n%10?tens[Math.floor(n/10)]+'-'+ordinal(n%10):tens[Math.floor(n/10)].replace(/y$/,'ieth')
const he=[['she','her','her','mare'],['he','him','his','gelding'],['he','him','his','stallion']]
export function wordsEn(m:Memory,f:Found,o:Moment):Record<string,string>{
 const out:Record<string,string>={now:month(o.at)},horse=(h:number|undefined,p:string)=>{
  const k=h===undefined?undefined:m.horses[h];if(!k)return
  const [a,b,c,d]=he[k.sex]??he[1];out[p+'he']=a;out[p+'him']=b;out[p+'his']=c;out[p+'himself']=b+'self';out[p+'mare']=d
  out[p?'other':'horse']=k.name;out[p?'othercall':'call']=callOf(m,h!,o.seed)
 }
 horse(f.h,'');horse(f.other,'o')
 if(f.h!==undefined&&m.horses[f.h]){const [n,meaning]=nick(m,f.h,o.seed);out.nick=n;out.meaning=meaning}
 if(f.then){out.month=month(f.then.at);out.when=ago(f.then.at,o.at);out.weeks=weeks(o.at-f.then.at);if(f.then.place){out.place=place(f.then.place);out.inplace=inside(f.then.place)}}
 if(f.place){out.place=place(f.place);out.inplace=inside(f.place)}
 if(o.show){out.here=place(o.show.place);out.inhere=inside(o.show.place)}
 for(const [k,v] of Object.entries(f.places??{})){out[k]=place(v);out['in'+k]=inside(v)}
 if(f.spot)out.fence=fence(f.spot)
 if(f.kind)out.kind=f.kind==='combination'?'combination':f.kind
 if(f.tall)out.tall=(f.tall/100).toFixed(2)
 if(f.since)out.since=month(f.since)
 for(const [k,v] of Object.entries(f.heights??{}))out[k]=(v/100).toFixed(2)
 if(f.gap?.s!==undefined)out.gap=seconds(f.gap.s)
 if(f.times!==undefined)out.times=times(f.times)
 if(f.money)out.money=number(f.money)
 if(f.less)out.less=number(f.less)
 if(f.until)out.until=month(f.until)
 if(f.score){out.you=number(f.score[0]);out.they=number(f.score[1])}
 for(const [k,v] of Object.entries(f.num??{}))out[k]=k==='pos'||k==='nth'?ordinal(v):k==='shows'||k==='wins'||k==='met'||k==='ahead'?times(v):k==='rank'?number(v).replace(/^one hundred/,'hundred'):number(v)
 Object.assign(out,f.name)
 return out
}
// --- For the notebook ---------------------------------------------------------------
// He writes numbers as they come over the loudspeaker, and fences by their number.
type Noted={at:number,f:Found,old?:Round,now?:Round}
export const digits=(s:number)=>(Math.round(Math.abs(s)*100)/100).toFixed(2)
const short=(s:Spot)=>s.last?'the last':s.kind==='water'?'the water':s.part?number(s.n)+' '+' ABC'[s.part]:({upright:'the upright',oxer:'the oxer',timber:'the timber',brush:'the brush',bank:'the bank',ford:'the ford'} as Record<string,string>)[s.kind]+' at '+number(s.n)
// How a round was, in two words.
export function brief(r:Round){
 if(r.fell)return 'a fall'
 if(r.end===Ends.Retired)return 'half a round'
 if(r.end!==Ends.Complete)return 'not to the end'
 if(r.stops?.length)return r.stops.length>1?'two stops':'one stop'
 return r.rails?.length?number(r.rails.length)+' down':r.faults?'too slow':'nothing down'
}
export function noteEn(m:Memory,e:Noted,was?:{at:number,place?:string}):Record<string,string>{
 const {f}=e,out:Record<string,string>={}
 if(f.gap?.s!==undefined)out.gap=digits(f.gap.s)
 if(f.spot)out.fence=short(f.spot)
 if(was){out.wasmonth=month(was.at);out.then=month(was.at);if(was.place){out.wasplace=place(was.place);out.inwas=inside(was.place)}}
 if(e.old)out.old=brief(e.old);if(e.now)out.new=brief(e.now)
 if(f.num?.gap)out.weeks=weeks(f.num.gap)
 if(f.num?.stars)out.stars=number(f.num.stars)+' stars'
 if(f.num?.starts!==undefined)out.out=times(f.num.starts)
 if(f.num?.wins_!==undefined)out.wins=f.num.wins_?number(f.num.wins_):'none'
 return out
}
