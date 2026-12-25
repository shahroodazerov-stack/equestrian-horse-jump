// What you ride at home yourself this week, by day, for the board of the stable: the same
// entries that stand on the page of the week. `day` counts from Monday, like that board.
import {names} from '../../../content/home-words'
import {skillOf,type Skill} from '../../../content/exercises'
import {told} from '../../../content/home-line'
import {tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import type * as K from '../../career'
import {session} from '../training'
import {duelOf,lineOf,weeksOf} from './weeks'

export type Own={day:number,name:string}
export function daysAtHome(c:K.Career,h:K.Horse):Own[]{
 const y=c.state!,m=y.memory,p=y.plan;if(!m||p?.season!==c.season||y.visit)return []
 // The trainer has one exercise a week, for the horse that goes to the next show first.
 const go=p.stops.find(q=>q.week>=y.week)?.h??[],drill=[...go,...y.horses.map(q=>q.id)].map(id=>({id,q:session(c,m,id)})).find(q=>q.q)
 return (weeksOf(c,m,p,!!drill)?.list??[]).flatMap((e):Own[]=>{
  if(e.week!==y.week||e.k==='show')return []
  const day=(e.day+6)%7,done=e.done&&'h' in e.done?e.done:undefined
  if(done&&done.h!==h.id)return []
  if(e.k==='drill'){const k=done?(done as {what:string}).what:drill?.id===h.id?skillOf(drill.q!.course):'';return k?[{day,name:names[k as Skill]}]:[]}
  if(e.k==='guest'){const f=done as {who?:number}|undefined,d=f?undefined:duelOf(c,m,p),who=f?y.world.riders.find(q=>q.id===f.who)?.n:d?.h.id===h.id?d.who.n:'';return who?[{day,name:who}]:[]}
  const w=done?undefined:lineOf(c,p);return done?[{day,name:tr`The line for ${places[(done as {place?:string}).place!]?.city??''}`}]:w?.h.id===h.id?[{day,name:tr`${places[w.show.place].city}, fences ${told(w.there,w.line).name}`}]:[]
 })
}
