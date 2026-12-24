// After something went wrong: what happened, in one line each, and what is left to
// do. There is always something. A page shows it after a round, after a week, or
// whenever somebody asks.
//
//   setback(c)        what is wrong now, and every way on from here
//   treat(c,h)        the vet does something about it. desk.treat writes it down
//
// The ways with a `way` are done by desk.take, `treat` by desk.treat, `sell` by
// desk.sell. The others are for reading: nothing has to be pressed to wait.
import {calendar,places,showOf,type Show} from '../../content/season-plan'
import {dice} from '../../content/people'
import * as T from '../../content/season-setback'
import * as M from '../../content/money'
import {outText} from '../../content/season-market'
import {tongue,type Lang} from '../../content/season-weekend'
import {classes} from '../contest'
import {stamp} from '../rivals'
import * as K from '../career'
import {back,curable,cures} from './harm'
import type {Plan} from './plan'

export type Step={k:T.StepKind,h?:number,i?:number,n?:number,week?:number,show?:string,way?:K.Way,name:string,say:string}
export type Setback={what:string[],steps:Step[]}
// The first show from a week on that one of these horses could start at. A show of
// the plan goes before the others.
export function next(c:K.Career,week:number,ids:number[],p?:Plan):Show|undefined{
 const y=c.state!,at=(s:Show)=>K.admission(c,s).open&&classes(s).some(k=>y.horses.some(h=>ids.includes(h.id)&&K.fits(h,k)))&&!places[s.place].land,plan=p?.stops.filter(q=>q.week>=week).map(q=>showOf(c.season,q.show)!).find(at)
 return plan&&plan.week<week+5?plan:calendar(c.season).filter(s=>s.week>=week&&s.week<week+9&&at(s)).sort((a,b)=>a.week-b.week||K.trip(c,a,1).km-K.trip(c,b,1).km)[0]
}
export function setback(c:K.Career,p?:Plan,l:Lang=tongue()):Setback|undefined{
 const y=c.state!,now=stamp(c.season,y.week),what:string[]=[],steps:Step[]=[],add=(k:T.StepKind,w:T.Words,more:Partial<Step>={})=>{if(!steps.some(s=>s.k===k&&s.h===more.h))steps.push({k,...more,name:T.stepName[k][l],say:T.stepText(k,w,l)})}
 const city=(s?:Show)=>s?places[s.place].city:undefined,sameYear=(until:number)=>until<stamp(c.season,50)
 // You.
 if(y.hurt){
  what.push(T.happened.off(y.hurt.k,Math.max(1,y.hurt.until-now),l));const w=back(y.hurt.until),s=sameYear(y.hurt.until)?next(c,w,y.horses.map(h=>h.id),p):undefined
  add('ground',{week:w,city:city(s)},{week:w,...(s?{show:s.id}:{})})
 }else if(y.visit?.fell!==undefined){const h=y.horses.find(h=>h.shaken);if(h)what.push(T.happened.fell(h.name,l))}
 // Horses that are out, and who goes instead.
 const out=y.horses.filter(h=>h.hurt),well=y.horses.filter(h=>!h.hurt)
 for(const h of out){
  const w=back(h.hurt!.until),s=sameYear(h.hurt!.until)?next(c,w,[h.id],p):undefined;what.push(T.happened.hurt(h.name,h.hurt!.k,Math.max(1,h.hurt!.until-now),l))
  add('wait',{horse:h.name,week:w,city:city(s)},{h:h.id,week:w,...(s?{show:s.id}:{})})
 }
 if(out.length&&!y.hurt)for(const h of well.filter(h=>h.fresh>=62))add('other',{horse:h.name,tall:h.grade},{h:h.id})
 // The ones that look twice.
 for(const h of y.horses)if(h.shaken&&!h.hurt){
  if(y.visit?.fell===undefined)what.push(T.happened.shaken(h.name,l))
  const tall=Math.max(105,Math.min(h.grade,(y.log.at(-1)?.h??h.grade))-10);add('smaller',{horse:h.name,tall},{h:h.id})
 }
 // What came out about a horse, and what can be done.
 for(const h of y.horses)if(h.flaw?.out&&!h.lent){
  const f=h.flaw,left=1-(f.ease??0);if(left<.4)continue
  what.push(outText(f.k,h.name,l));const cure=curable(h)
  if(cure)add('treat',{horse:h.name,n:cures[cure].sum,flaw:cure},{h:h.id,n:cures[cure].sum})
  if(f.k==='hot'||f.k==='shy')add('work',{horse:h.name,flaw:f.k},{h:h.id});else if(f.k!=='wind')add('live',{horse:h.name,flaw:f.k,tall:h.scope},{h:h.id})
  if(!h.owner&&y.horses.length>1)add('sell',{n:K.worthTo(y,h)},{h:h.id,n:K.worthTo(y,h)})
 }
 // One that has stopped for good this week, and nobody to ride.
 const mine=y.horses.filter(h=>!h.lent),last=y.gone.at(-1)
 for(const w of K.ways(c))if(w.k==='loan')add('loan',{},{way:w})
 for(const h of y.horses)if(h.lent)add('loan',{horse:h.name},{h:h.id})
 if(!mine.length){
  if(last)what.push(T.happened.over([...y.gone].reverse().find(g=>g.why!=='Returned')?.name??last.name,l))
  if(y.school)add('school',{horse:[...y.gone].reverse().find(g=>g.why!=='Returned')?.name,n:M.school.sum},{n:M.school.sum})
  const dear=y.market.map((h,i)=>({h,i})).filter(q=>!y.talks?.[q.h.id]?.out).sort((a,b)=>a.h.paid-b.h.paid)[0];if(dear)add('market',{n:dear.h.paid},{i:dear.i,n:dear.h.paid})
 }
 return what.length?{what,steps}:undefined
}
// What the vet can do for legs and wind, once. '' if there is nothing to do or
// nothing to pay it with.
export function treat(c:K.Career,id:number,l:Lang=tongue()):string{
 const y=c.state!,h=y.horses.find(q=>q.id===id),k=h&&curable(h);if(!h||!k||y.visit)return ''
 const q=cures[k];if(c.cash<q.sum)return ''
 const helps=dice(y.seed,'treat',c.season,y.week,id)()<q.luck,until=stamp(c.season,y.week)+q.weeks
 c.cash-=q.sum;y.sums.vet=(y.sums.vet??0)-q.sum;h.flaw!.done=1;if(helps)h.flaw!.ease=q.ease
 if(!h.hurt||h.hurt.until<until)h.hurt={k:'rest',until}
 return T.treated(k,helps,h.name,l)
}
