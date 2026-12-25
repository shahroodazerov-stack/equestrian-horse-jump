// What a class can bring, before it is ridden, by the rules that settle it afterwards:
// the world ranking, an invitation, the licence, the next height of a horse, a place in
// a final, what an owner or the federation waits for. Nothing is promised here that web/career.ts does not do.
//
//   prospect(c,show,class,horse?)   lines for a win and for a clear round, or nothing
//   placed(c,points)                where so many points more would put you today
import {places,series,type Show} from '../../content/season-plan'
import {tongue,type Lang} from '../../content/season-weekend'
import {brings,type Gain} from '../../content/season-horizons'
import * as K from '../career'
import {pointsOf,tourPoints,type Class} from '../contest'
import {ranking,worth} from '../rivals'
import {ownerName,reached} from './owners'

export type Prospect={win:string[],clear:string[]}
// Where these points would put you in the world today.
export function placed(c:K.Career,points:number):number{
 const y=c.state!,now=K.now(c);if(!points)return K.rankOf(c)
 const p=[...y.p,now*10000+Math.round(points*10)];return worth(p,now)?ranking(y.world,now,p).find(q=>!q.id)!.place:0
}
export function gains(c:K.Career,s:Show,k:Class,horse?:K.Horse):{win:Gain[],clear:Gain[]}{
 const y=c.state!,win:Gain[]=[],clear:Gain[]=[],land=!!places[s.place].land
 const was=K.rankOf(c),then=placed(c,pointsOf(k,1));if(then&&then!==was)win.push({k:'rank',from:was,to:then,...(K.gates.findIndex((g,i)=>i>1&&g>=then&&(!was||was>g))>0?{stars:K.gates.reduce((n,g,i)=>i>1&&g>=then&&(!was||was>g)?i:n,0)}:{})})
 const to=K.invitation(c,s,k);if(to)win.push({k:'invited',place:to.place,stars:to.level,week:to.week})
 if(k.tour&&s.week<series[k.tour].final){
  const seats=series[k.tour].places,table=K.tourToday(y,k.tour),at=(l:typeof table)=>l.find(q=>!q.id)?.place??0,now=at(table),list=[...y.tours[k.tour][0]??[],tourPoints(1)],next=at(K.tourToday({...y,tours:{...y.tours,[k.tour]:{...y.tours[k.tour],0:list}}},k.tour))
  if(next&&next<=seats&&(!now||now>seats))win.push({k:'final',tour:k.tour,week:series[k.tour].final})
 }
 // What the owner of the horse waits for, and what the federation pays for this season.
 const grand=k.kind==='grandprix'||k.kind==='final',b=horse?.call
 if(horse&&b&&!b.kept&&b.k==='top'&&grand&&s.level>=b.l!)win.push({k:'owner',name:ownerName(horse)!,have:reached(y,horse)+1,of:b.n})
 for(const g of y.goals)if(!g.done){
  const have=K.progress(c,g).at+1,goal={k:'goal' as const,sum:K.reward(y),have,of:g.n}
  if((g.k==='win'||g.k==='top')&&grand&&s.level>=(g.l??0))win.push(goal);else if(g.k==='clear'&&!land)clear.push(goal)
 }
 if(!land&&k.tall>=130&&y.licence<3)clear.push({k:'licence',have:y.licence+1})
 if(horse&&!land&&k.tall>=horse.grade-10&&horse.grade<Math.min(horse.scope,K.ripe(horse.age))){const left=K.roundsFor(horse.grade)-horse.good-1;clear.push({k:'height',horse:horse.name,tall:horse.grade+5,left})}
 return {win,clear}
}
export function prospect(c:K.Career,s:Show,k:Class,horse?:K.Horse,l:Lang=tongue()):Prospect{const g=gains(c,s,k,horse);return {win:g.win.map(q=>brings(q,l)),clear:g.clear.map(q=>brings(q,l))}}
