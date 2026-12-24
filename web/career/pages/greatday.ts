// A great day on the pages of a show: ../day.ts says which parts of an ordinary page
// stay away, and every page asks in the same way. `less('prize')` is true if the page
// is to do without it.
import {tongue} from '../../../content/season-weekend'
import * as K from '../../career'
import type {Class} from '../../contest'
import {stamp} from '../../rivals'
import {day,type Block,type DayPage} from '../day'
import type {Memory} from '../facts'

export type Quiet={less(b:Block):boolean}
const usual:Quiet={less:()=>false}
export function greatDay(c:K.Career,m:Memory,page:DayPage,k:Class|undefined,h:number):Quiet{
 const y=c.state!,s=K.visiting(c);if(!s||!k||!h)return usual
 const p=day(m,{at:stamp(c.season,y.week),seed:y.seed,h,day:k.day,show:{place:s.place,level:s.level},cls:{cls:k.kind,tall:k.tall,stage:0},nation:y.team},tongue())?.pages.find(q=>q.page===page)
 return p?{less:b=>p.without.includes(b)}:usual
}
