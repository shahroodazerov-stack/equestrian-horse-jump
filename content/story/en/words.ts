// English words for what the facts hold as numbers.
import {dateOf,places} from '../../season-plan'
import {seasonOf,weekOf} from '../../../web/career/memory'
import {Ends} from '../../ride-events'
import type {Memory,Round,Spot} from '../../../web/career/facts'
import type {Found,Moment} from '../../../web/career/story'
import {callOf,nick} from '../names'

// A word up to twelve, digits from there on. Times are always digits, with two
// places, as they stand on the board.
const small='none one two three four five six seven eight nine ten eleven twelve'.split(' ')
export const number=(n:number):string=>Number.isInteger(n)&&n>=0&&n<13?small[n]:String(n).replace(/\B(?=(\d{3})+$)/g,',')
const months=['January','February','March','April','May','June','July','August','September','October','November','December']
export const month=(at:number)=>months[dateOf(weekOf(at),3).month]
export const place=(id:string)=>places[id]?.city??id
export const inside=(id:string)=>(id==='hickstead'?'at ':'in ')+place(id)
export const weeks=(n:number)=>n===1?'one week':number(n)+' weeks'
export const times=(n:number)=>n===0?'never':n===1?'once':n===2?'twice':number(n)+' times'
export function ago(at:number,now:number){
 const n=now-at,years=seasonOf(now)-seasonOf(at)
 if(n<=0)return 'this week'
 if(n===1)return 'last week'
 if(n<=6)return number(n)+' weeks ago'
 return years===0?'in '+month(at):years===1?'last '+month(at):'in '+month(at)+', '+number(years)+' years ago'
}
export const seconds=(s:number)=>Math.abs(s).toFixed(2)
// As riders say it: the oxer at 5, 8B, the last.
export function fence(s:Spot){
 if(s.last)return 'the last'
 if(s.kind==='water')return 'the water'
 return s.part?s.n+' ABC'[s.part]:'the '+({upright:'upright',oxer:'oxer',timber:'timber',brush:'brush',bank:'bank',ford:'water'} as Record<string,string>)[s.kind]+' at '+s.n
}
const ordinal=(n:number):string=>n<13?['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'][n]:n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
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
 if(f.score){const w=Math.max(...f.score)>12?String:number;out.you=w(f.score[0]);out.they=w(f.score[1])}
 for(const [k,v] of Object.entries(f.num??{}))out[k]=k==='off'||k==='togo'?weeks(v):k==='pos'||k==='nth'?ordinal(v):k==='shows'||k==='wins'||k==='met'||k==='ahead'?times(v):k==='rank'?String(v):number(v)
 Object.assign(out,f.name)
 return out
}
// --- For the notebook ---------------------------------------------------------------
// He writes numbers as they come over the loudspeaker, and fences by their number.
type Noted={at:number,f:Found,old?:Round,now?:Round}
export const digits=seconds
// How a round was, in a word or two.
export function brief(r:Round){
 if(r.fell)return 'a fall'
 if(r.end===Ends.Retired)return 'retired'
 if(r.end!==Ends.Complete)return 'eliminated'
 if(r.stops?.length)return r.stops.length>1?'two stops':'a stop'
 return r.rails?.length?number(r.rails.length)+' down':r.faults?'time faults':'clear'
}
export function noteEn(m:Memory,e:Noted,was?:{at:number,place?:string}):Record<string,string>{
 const {f}=e,out:Record<string,string>={}
 if(f.gap?.s!==undefined)out.gap=digits(f.gap.s)
 if(f.spot)out.fence=fence(f.spot)
 if(was){out.wasmonth=month(was.at);out.then=month(was.at);if(was.place){out.wasplace=place(was.place);out.inwas=inside(was.place)}}
 if(e.old)out.old=brief(e.old);if(e.now)out.new=brief(e.now)
 if(f.num?.gap)out.weeks=weeks(f.num.gap)
 if(f.num?.stars)out.stars=number(f.num.stars)+' stars'
 if(f.num?.starts!==undefined)out.out=times(f.num.starts)
 if(f.num?.wins_!==undefined)out.wins=number(f.num.wins_)
 return out
}
// --- For the year -------------------------------------------------------------------------
// Everything a sentence of the winter page can ask for beyond the usual words.
// `prev` is the week of the sentence before it, `from` the first week of the year.
export type Beaten={at:number,f:Found,round?:Round,show?:boolean,span?:{years?:number,weeks?:number,from?:number,to?:number}}
const where=(s:Spot)=>'at '+fence(s)
export function wentEn(r:Round,_:string){
 const n=r.stops?.length??0
 if(r.fell)return 'fell off '+where(r.fell)
 if(r.end===Ends.Retired)return n?'retired after a stop '+where(r.stops![0]):'retired'
 if(n&&r.end!==Ends.Complete)return 'eliminated '+where(r.stops!.at(-1)!)
 if(r.end===Ends.WrongFence)return 'eliminated, wrong fence'
 if(r.end===Ends.TimeLimit)return 'eliminated, over the time limit'
 if(r.end!==Ends.Complete)return 'eliminated'
 return r.faults?r.faults+(r.faults===1?' fault':' faults'):'clear'
}
export function yearEn(m:Memory,b:Beaten,prev:number|undefined,from:number):Record<string,string>{
 const {f}=b,out:Record<string,string>={},h=f.h===undefined?undefined:m.horses[f.h],n=prev===undefined||prev<from?undefined:b.at-prev
 out.when=n===undefined||n>8||n<0?'in '+month(b.at):n===0?b.show?'the same weekend':'the same week':n===1?'a week later':number(n)+' weeks later'
 out.month=month(f.then?.at??b.at)
 if(b.round){const w=wentEn(b.round,h?(he[h.sex]??he[1])[0]:'the horse');out.went=w;out.went_=w;out.tall=(b.round.tall/100).toFixed(2)}
 if(b.span?.years)out.years=b.span.years===1?'one year':number(b.span.years)+' years'
 if(b.span?.weeks)out.weeks=weeks(b.span.weeks)
 if(b.span?.from!==undefined){out.from=month(b.span.from);out.to=month(b.span.to!)}
 // A long score is read off a board, a short one is said.
 if(f.score){out.you_=number(f.score[0]);out.they_=number(f.score[1])}
 if(f.name?.who)out.whose=f.name.who+'’s'
 if(f.num?.clear!==undefined)out.clear=times(f.num.clear)
 return out
}
