// The pages of a great day in the order of the day, and what each of them leaves
// out: the prize, the time to beat, the sentence at the rail. Whoever has a scene
// to say still says it. Nothing is stored.
import {dayOf,type Great} from '../../content/story/day'
import type {Lang} from '../../content/story/text'
import type {Memory,Result} from './facts'
import {results} from './memory'
import type {InClass} from './story'

export type DayPage='eve'|'walk'|'gate'|'after'|'drive'
// What the page of an ordinary day has and this one does not.
//   gives question race rank fee   before the round
//   rail prize points              after it
//   closing sums                   on the way home
export type Block='gives'|'question'|'race'|'rank'|'fee'|'rail'|'prize'|'points'|'closing'|'sums'
export type Shown={page:DayPage,head:string,without:Block[]}
export type Day={kind:Great,name:string,nth:number,pages:Shown[]}
// `cls` is the class of the day.
export type Asked={at:number,h:number,day?:number,show:{place:string,level:number},cls:InClass}
const without:Record<DayPage,Block[]>={eve:['gives','fee'],walk:['question','rank'],gate:['race','rank'],after:['rail','prize','points'],drive:['closing','sums']}

export const greatOf=(q:{cls:string,place:string,level:number}):Great|undefined=>
 q.cls==='final'||q.cls==='championship'||q.cls==='nations'?q.cls:q.cls==='grandprix'&&q.place==='aachen'&&q.level>2?'aachen':undefined
// The great days of a career, oldest first, one for each class.
export const greats=(m:Memory,to=Infinity):Result[]=>results(m).filter(r=>r.at<=to&&greatOf(r))
export function day(m:Memory,o:Asked,lang:Lang='en'):Day|undefined{
 const kind=greatOf({cls:o.cls.cls,place:o.show.place,level:o.show.level});if(!kind)return
 const all=greats(m,o.at),same=(q:Result)=>q.at===o.at&&q.cls===o.cls.cls&&(o.day===undefined||q.day===undefined||q.day===o.day),before=all.filter(q=>!same(q)&&(q.at<o.at||(q.day??0)<(o.day??9)))
 // What comes after the round is only there once it is ridden.
 const pages:DayPage[]=['eve','walk','gate',...(all.some(same)?['after','drive'] as const:[])],t=dayOf(lang)
 return {kind,name:t.name[kind],nth:before.length+1,pages:pages.map(page=>({page,head:t.head[page],without:without[page]}))}
}
