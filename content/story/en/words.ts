// English words for what the facts hold as numbers.
import {dateOf,places} from '../../season-plan'
import {seasonOf,weekOf} from '../../../web/career/memory'
import {Ends} from '../../ride-events'
import type {Memory,Round,Spot} from '../../../web/career/facts'
import type {Found,Moment} from '../../../web/career/story'
import {callOf,nick} from '../names'

// A word up to twelve, digits from there on, thousands apart like on every page. Times are always digits, with two
// places, as they stand on the board.
const small='none one two three four five six seven eight nine ten eleven twelve'.split(' ')
export const number=(n:number):string=>Number.isInteger(n)&&n>=0&&n<13?small[n]:String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')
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
export const ordinal=(n:number):string=>n<13?['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'][n]:n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
// The number on a fence, a score and strides are read, not spelled out.
const board=['n','a','b','prev','more','rank']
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
 if(f.score){out.you=String(f.score[0]);out.they=String(f.score[1])}
 for(const [k,v] of Object.entries(f.num??{}))out[k]=board.includes(k)?String(v):k==='off'||k==='togo'?weeks(v):k==='pos'||k==='nth'?ordinal(v):k==='shows'||k==='wins'||k==='met'||k==='ahead'?times(v):number(v)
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
export const classes:Record<string,string>={grandprix:'the Grand Prix',final:'the final',championship:'the championship',nations:'the Nations Trophy',derby:'the Derby',bars:'the six bars',speed:'the speed class',clock:'the class against the clock',phases:'the two phases',jumpoff:'the class with a jump-off',ride:'the cross-country',combined:'the combined class'}
const where=(s:Spot)=>'at '+fence(s)
// How a round was, as it stands in a list.
export function went(r:Round):string{
 const n=r.stops?.length??0
 if(r.fell)return 'fell off '+where(r.fell)
 if(r.end===Ends.Retired)return n?'retired after a stop '+where(r.stops![0]):'retired'
 if(n&&r.end!==Ends.Complete)return 'eliminated '+where(r.stops!.at(-1)!)
 if(r.end===Ends.WrongFence)return 'eliminated, wrong fence'
 if(r.end===Ends.TimeLimit)return 'eliminated, over the time limit'
 if(r.end!==Ends.Complete)return 'eliminated'
 return r.faults?r.faults+(r.faults===1?' fault':' faults'):'clear'
}
