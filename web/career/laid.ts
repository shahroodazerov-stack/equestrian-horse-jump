// When a venue gets courses of its own, a career that has already been there keeps the old
// ones for everything that was ridden before: the class that is under way, the times of the
// others and the fences in the album. For each venue this says from where on the new ones
// count: the week of a show, and the first class of it.
import {drawnAt} from '../../content/drawn'
import {places,showOf} from '../../content/season-plan'
import type {Career} from '../career'
export type Laid=Record<number,[at:number,first:number]>
const venues=[...new Set(Object.values(places).flatMap(p=>p.site===undefined||p.land?[]:[p.site]))]
const drawn=()=>venues.filter(site=>drawnAt(site))
// A new career finds them there from the first day.
export const laidNew=():Laid=>Object.fromEntries(drawn().map(site=>[site,[0,0]]))
// What the save says, and for a venue it does not know yet the day on which it is opened.
export function laidFor(c:Career):Laid{
 const y=c.state!,was=y.laid,now=c.season*52+y.week
 return Object.fromEntries(drawn().map((site):[number,[number,number]]=>{
  const had=was?.[site];if(Array.isArray(had)&&had.length===2&&had.every(n=>Number.isInteger(n)&&n>=0))return [site,[had[0],had[1]]]
  const here=[y.visit,y.past].map(v=>v&&{v,s:showOf(v.season,v.show)}).filter(q=>q?.s&&places[q.s.place].site===site)
  const on=here.find(q=>q!.v===y.visit);if(on)return [site,[on.v.season*52+on.s!.week,on.v.live?on.v.live.i+1:on.v.next]]
  const over=here[0],week=over?over.v.season*52+over.s!.week:0;return [site,week>=now?[week+1,0]:[now,0]]
 }))
}
