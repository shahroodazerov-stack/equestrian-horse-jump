// Who is out in the field, as the field wants to know them: how each looks, how
// far it has grown, and whose foal it is.
import {recordOf} from '../../../content/horse'
import type {Career,Horse} from '../../career'
import {bodyAt,partOf} from '../growth'
import {lociOf} from '../genes'
import {ageOf,seasonOf,type Life,type Moment} from '../life'
import {keyOf} from '../pedigree'
import {now,shelfOf} from '../shelf'
import type {Grazer} from '../barn/out'
import {grown,type Build} from '../loose'
import {bodyIn,dressed,lifeIn,moodOf,stalls,type Stall} from './stalls'

// From the measured curves to the parts of the scene. Under four a horse is not
// a small one but an unfinished one, high behind and short in the neck.
export function buildAt(l:Life,at:Moment):Build|undefined{
 const w=at-l.born;if(w>=208)return
 const b=bodyAt(l,at),ear=.68+.32*Math.min(1,w/30);return {trunk:[b.trunk,b.depth,b.depth*.94+.06*partOf('weight',w)],neck:b.neck,head:b.head,ear,leg:b.leg,bone:b.joint}
}
// A mare in the last months is as wide as she is deep.
const wide=(left:number):Build|undefined=>left>16?undefined:{...grown,trunk:[1,1+.045*(1-left/16),1+.15*(1-left/16)]}
export const most=8
// Those that only live in the field have no page in the book of the stable. For
// the picture they get one, with the genes they were born with.
export const plainly=(seed:number,at:Moment,id:number,name:string,l:Life):Stall=>{
 const h:Horse={id,name,look:l.frame%6,sex:l.sex,age:Math.max(1,seasonOf(at)-seasonOf(l.born)),grade:120,scope:130,rides:0,clear:0,fit:60} as Horse
 return {seed,horse:{...h,record:{...recordOf(h,seed),genes:lociOf(l.genes),life:l}}} as unknown as Stall
}
// What is for sale stands in a field too, and is counted from minus one down.
export function forSale(c:Career,list:readonly {name:string,life:Life}[]):Grazer[]{
 const at=now(c),seed=c.state!.seed
 return list.map((o,i)=>{const q=plainly(seed,at,-1-i,o.name,o.life),m=moodOf(o.life,at),b=buildAt(o.life,at);return {id:-1-i,look:dressed(q.horse,at),who:{seed:m.seed,lively:m.lively},body:bodyIn(q,true),trust:o.life.trust/100,...(b?{build:b}:{})}})
}
// The one you look at first, then foals with their dams, then the rest. More
// than eight at once are a herd that nobody can tell apart.
export function herdOf(c:Career,chosen?:number):Grazer[]{
 const y=c.state!,at=now(c),s=shelfOf(y),all=stalls(c),out:Grazer[]=[]
 const add=(q:Stall,l:Life,more:Partial<Grazer>={})=>{if(out.some(g=>g.id===q.horse.id))return;const m=moodOf(l,at);out.push({id:q.horse.id,look:dressed(q.horse,at),who:{seed:m.seed,lively:m.lively},body:bodyIn(q,true),trust:l.trust/100,...more})}
 const due=(id:number)=>{const d=s.due.find(d=>d.mare===id&&!d.lent&&d.seen);return d?wide(Math.max(0,48-(at-d.c.at))):undefined}
 for(const q of s.old){const b=due(q.id);add(plainly(y.seed,at,q.id,q.name,q.life),q.life,{old:ageOf(q.life,at)>15,...(b?{build:b}:{})})}
 for(const q of all.list){if(q.away)continue;const l=lifeIn(q,at),b=due(q.horse.id),foot=s.young.some(f=>!f.lent&&f.life.dam===keyOf(q.horse.id)&&at-f.life.born<28);if(l.field>0||b||foot||q.horse.id===chosen)add(q,l,b?{build:b}:{})}
 for(const f of s.young){const l=f.life,b=buildAt(l,at),dam=at-l.born<28&&!f.lent?out.find(g=>keyOf(g.id)===l.dam)?.id:undefined;add(plainly(y.seed,at,f.id,f.name,l),l,{...(b?{build:b}:{}),...(dam!==undefined?{dam}:{})})}
 const family=(g:Grazer)=>g.id===chosen||g.dam===chosen||out.find(q=>q.id===chosen)?.dam===g.id
 return [...out].sort((a,b)=>Number(family(b))-Number(family(a))||Number(b.dam!==undefined||out.some(q=>q.dam===b.id))-Number(a.dam!==undefined||out.some(q=>q.dam===a.id))).slice(0,most)
}
