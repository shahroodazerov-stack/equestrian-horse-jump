// The pages of a great day in the order of the day, and what is different on
// each. Nobody says more than on other days. day() gives one thing that is seen
// and the list of what the page leaves out: the prize, the time to beat, the
// sentence at the rail. Whoever has a scene to say still says it.
//
// Nothing is stored. Which words come follows from how many of these days there
// have been, so a page that is drawn again says the same, and nothing is seen
// twice in a career. When the words are used up the page is only quieter.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {dayOf,type Great} from '../../content/story/day'
import {briefOf,wordsOf} from '../../content/story/language'
import {nationOf} from '../../content/story/nations'
import {hard} from '../../content/story/bigday'
import type {Lang} from '../../content/story/text'
import type {Memory,Result,Round} from './facts'
import {clear,done,firstStart,results,resultOf,rounds} from './memory'
import type {InClass,Moment} from './story'

export type DayPage='eve'|'walk'|'gate'|'after'|'drive'
// What the page of an ordinary day has and this one does not.
//   gives question race rank fee   before the round
//   rail prize points              after it
//   closing sums                   on the way home
export type Block='gives'|'question'|'race'|'rank'|'fee'|'rail'|'prize'|'points'|'closing'|'sums'
export type Shown={page:DayPage,head:string,see:string,without:Block[]}
export type Day={kind:Great,name:string,nth:number,pages:Shown[]}
// `nation` is the code of the team you ride for. `cls` is the class of the day.
export type Asked={at:number,seed:number,h:number,day?:number,show:{place:string,level:number},cls:InClass,nation?:string}
const without:Record<DayPage,Block[]>={eve:['gives','fee'],walk:['question','rank'],gate:['race','rank'],after:['rail','prize','points'],drive:['closing','sums']}

export const greatOf=(q:{cls:string,place:string,level:number}):Great|undefined=>
 q.cls==='final'||q.cls==='championship'||q.cls==='nations'?q.cls:q.cls==='grandprix'&&q.place==='aachen'&&q.level>2?'aachen':undefined
// The great days of a career, oldest first, one for each class.
export const greats=(m:Memory,to=Infinity):Result[]=>results(m).filter(r=>r.at<=to&&greatOf(r))
const lasting=(m:Memory,q:Result)=>rounds(m,{h:q.h,from:q.at,to:q.at}).filter(r=>r.cls===q.cls&&r.tall===q.tall)
const place=(q:Result)=>q.cls==='nations'?q.team??0:q.pos
// How it was, in one word. The round that is remembered is the last one.
function wentOf(m:Memory,q:Result):string{
 const l=lasting(m,q),r=l.at(-1),n=place(q);if(!r)return ''
 if(r.fell||r.end===Ends.Fell)return 'fell'
 if(r.end===Ends.Retired)return 'hand'
 if(!done(r))return 'out'
 if(n===1)return 'won'
 if(n>1&&n<4)return 'placed'
 if(r.stops?.length)return 'stop'
 const down=r.rails?.length??0;return down>1?'rails':down?'rail':clear(r)?'clear':''
}
const homeOf=(went:string,q?:Result)=>went==='won'?'won':['placed','clear'].includes(went)||went==='rail'&&q!.pos>0&&q!.pos<9?'good':'bad'
// The n-th of a list in an order that belongs to this career. Then nothing.
function nth(seed:number,key:string,n:number):number|undefined{
 const list=dayOf('en').see[key]??[],r=dice(seed,'day',key);return list.map((_,i)=>({i,z:r()})).sort((a,b)=>a.z-b.z)[n]?.i
}
// A page has words for its kind of day first, then for any day of these.
type Said=[key:string,take:number]|undefined
function pick(seed:number,page:'eve'|'walk'|'gate',before:readonly Result[],special:(q:Result)=>boolean,own:string,now:boolean,kind:Great):Said{
 const list=(k:string)=>dayOf('en').see[k]?.length??0,own_=before.filter(special),rest=before.filter(q=>!special(q)||own_.indexOf(q)>=list(own)),count=(k:Great)=>rest.filter(q=>greatOf(q)===k).length
 if(now){const i=nth(seed,own,own_.length);if(i!==undefined)return [own,i]}
 const key=page+'.'+kind,i=nth(seed,key,count(kind));if(i!==undefined)return [key,i]
 const spent=(['final','championship','nations','aachen'] as const).reduce((n,k)=>n+Math.max(0,count(k)-list(page+'.'+k)),0),j=nth(seed,page,spent);return j===undefined?undefined:[page,j]
}
export function day(m:Memory,o:Asked,lang:Lang='en'):Day|undefined{
 const kind=greatOf({cls:o.cls.cls,place:o.show.place,level:o.show.level});if(!kind)return
 const all=greats(m,o.at),same=(q:Result)=>q.at===o.at&&q.cls===o.cls.cls&&(o.day===undefined||q.day===undefined||q.day===o.day),mine=all.find(same),before=all.filter(q=>!same(q)&&(q.at<o.at||(q.day??0)<(o.day??9)))
 const here=(q:Result,to:number)=>all.filter(p=>p.at<to&&p.place===q.place&&p.cls===q.cls).at(-1),was=before.filter(q=>q.place===o.show.place&&q.cls===o.cls.cls&&q.at<o.at).at(-1),wasRound=was&&lasting(m,was).at(-1)
 const start=firstStart(m,o.h),debut=(h:number,at:number)=>!all.some(q=>q.h===h&&q.at<at),grown=(h:number,at:number,tall=0)=>{const f=firstStart(m,h);return !!f&&f.at<at&&debut(h,at)&&f.tall<tall}
 // What counts as special has to be asked in the same way for a day that is over,
 // or a page is counted under the wrong list and its words come a second time.
 const said:Record<DayPage,Said>={
  eve:pick(o.seed,'eve',before,q=>{const p=here(q,q.at);return !!p&&!!lasting(m,p).length},'eve.back',!!wasRound,kind),
  walk:pick(o.seed,'walk',before,()=>false,'',false,kind),
  gate:pick(o.seed,'gate',before,q=>grown(q.h,q.at,q.tall),'gate.first',grown(o.h,o.at,o.cls.tall),kind),after:undefined,drive:undefined}
 const went=mine&&wentOf(m,mine),round=mine&&lasting(m,mine).at(-1)
 if(mine&&went){
  const gone=before.map(q=>[wentOf(m,q),q] as const),i=nth(o.seed,'after.'+went,gone.filter(([w])=>w===went).length),home=homeOf(went,mine),j=nth(o.seed,'drive.'+home,gone.filter(([w,q])=>w&&homeOf(w,q)===home).length)
  if(i!==undefined)said.after=['after.'+went,i];if(j!==undefined)said.drive=['drive.'+home,j]
 }
 const moment={where:'walk',at:o.at,seed:o.seed,horses:[],h:o.h,show:o.show,cls:{...o.cls,stage:0}} as Moment,h=hard(moment),spot=round?.rails?.[0]??round?.stops?.at(-1)
 const slots=(l:Lang):Record<string,string>=>({
  ...wordsOf(l)(m,{facts:[],h:o.h,tall:o.cls.tall,...(was?{then:{at:was.at,place:was.place}}:{}),...(start?{places:{first:start.place},heights:{tall0:start.tall}}:{}),...(spot?{spot}:{}),num:{...(h?{n:h.n,count:h.count}:{}),...(round?.rails?{rails:round.rails.length}:{})}},moment),
  ...(round?.rails?{down:wordsOf(l)(m,{facts:[],num:{n:round.rails[0].n}},moment).n}:{}),...(wasRound?{brief:briefOf(l)(wasRound)}:{}),...nationOf(o.nation,l),...(h&&l==='de'?{count_:wordsOf(l)(m,{facts:[],num:{n:h.count}},moment).n}:{})})
 const fill=(s:string,by:Record<string,string>)=>s.replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=by[key]??by[small];return v===undefined?whole:by[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
 const both={en:slots('en'),de:slots('de')},t=dayOf(lang)
 // A line with a hole in it is worse than a page that only leaves things out.
 const see=(q:Said)=>q&&(['en','de'] as const).every(l=>!/[{}]|undefined|NaN/.test(fill(dayOf(l).see[q[0]][q[1]],both[l])))?fill(t.see[q[0]][q[1]],both[lang]):''
 return {kind,name:t.name[kind],nth:before.length+1,pages:(['eve','walk','gate',...(mine?['after','drive'] as const:[])] as const).map(page=>({page,head:t.head[page],see:see(said[page]),without:without[page]}))}
}
export type {Round}
