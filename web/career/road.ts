// The big arena ahead: which famous one the rider is on the way to, and what it honestly
// takes, in good rounds, places or wins. One door at a time, the next one that is shut.
// Everything is counted by the rules that open it (admission, invitation and close in
// ../career.ts), so whoever rides what stands here gets in, as long as the others stay
// where they are today. Nothing is stored.
//
//   road(c,m,p,next?)   `next` is the show the lorry goes to
import {counted,tr} from '../../content/text'
import {calendar,closing,monthOf,places,showOf,type Show} from '../../content/season-plan'
import * as K from '../career'
import {classes,pointsOf,type Class} from '../contest'
import type {Memory} from './facts'
import type {Plan} from './plan'
import {placed} from './prospect'
import {stamp} from '../rivals'

export type Way={k:'licence'|'invited'|'rank'|'horse'|'open',show:Show
 // The name of the arena and when, how far it is, and by which rule, in one sentence each.
 to:string,far:string,how:string}
// Arenas that somebody has heard of who has never been to a show.
export const famous=new Set(['aachen','paris','rome','versailles','newyork','hickstead','dublin','calgary','london','geneva','monaco','stockholm','rotterdam','athens'])
const ordinary=(s:Show)=>!s.legs.some(l=>l.endsWith('Final')||l==='championship'||l==='ride'||l==='combined'),plain=(s:Show)=>famous.has(s.place)&&ordinary(s)
const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
// Good rounds until a horse is ready for this height. Nothing if it never will be this year.
export function roundsTo(h:K.Horse,tall:number):number|undefined{
 if(h.grade>=tall)return 0
 if(tall>Math.min(h.scope,K.ripe(h.age)))return
 let n=-h.good;for(let g=h.grade;g<tall;g+=5)n+=K.roundsFor(g)
 return Math.max(1,n)
}
const grand=(s:Show):Class|undefined=>classes(s).find(k=>k.kind==='grandprix')
// Once the last show of a year is over: the best one that would take you in the first weeks
// of the next, with a horse that is ready for it. In January that is this year.
export function opens(c:K.Career):{opens?:{at:number,place:string,level:number}}{
 const y=c.state!,season=c.season+ +(y.week>43);if(y.week>5&&y.week<44)return {}
 const top=Math.max(0,...y.horses.filter(h=>!h.lent).map(h=>h.grade)),s=calendar(season).filter(s=>s.week<13&&(season>c.season||s.week>=y.week)&&ordinary(s)&&K.admission(c,s).open&&classes(s).some(k=>k.need<=top)).sort((a,b)=>b.level-a.level||+famous.has(b.place)-+famous.has(a.place)||a.week-b.week)[0]
 return s?{opens:{at:stamp(season,s.week),place:s.place,level:s.level}}:{}
}
export function road(c:K.Career,m:Memory|undefined,p:Plan|undefined,next?:Show):Way|undefined{
 const y=c.state!,sound=y.horses.filter(h=>!h.lent),best=[...sound].sort((a,b)=>b.grade-a.grade||b.scope-a.scope)[0];if(!best||y.hurt)return
 // A place where they have been or go anyway, if only for its small show, is nothing to look
 // forward to.
 const been=new Set([...y.log.map(r=>r.p),...next?[next.place]:[],...p?.stops.flatMap(q=>{const s=showOf(c.season,q.show);return s&&!s.level?[s.place]:[]})??[]]),here=next?.week??y.week,dream=m?.dream==='aachen'||m?.dream==='win'
 // The next one of these stars after a week, this year or the year after. For whoever said
 // so on the first day it is Aachen as soon as that is the next door.
 const coming=(level:number,after:number)=>{
  const of=(season:number,from:number)=>calendar(season).filter(s=>s.level===level&&s.week>from&&plain(s)&&(dream&&s.place==='aachen'||!been.has(s.place))),pick=(l:Show[])=>dream&&l.find(s=>s.place==='aachen')||l[0],now=pick(of(c.season,after))
  if(now&&(!dream||level<5||now.place==='aachen'))return {show:now,year:0}
  const then=pick(of(c.season+1,0));return then&&{show:then,year:1}
 }
 const named=(q:{show:Show,year:number})=>{const at=places[q.show.place].city,when=q.year?tr`next year`:monthOf(q.show.week);return dream&&q.show.place!=='aachen'?tr`On the way to Aachen: ${at}, ${when}`:tr`On the way to ${at}, ${when}`}
 const way=(k:Way['k'],q:{show:Show,year:number}|undefined,far:string,how:string):Way|undefined=>q&&{k,show:q.show,to:named(q),far,how}
 // Every show of the plan has room for about two good rounds of the best horse.
 const after=(rounds:number)=>p?.stops.filter(s=>s.week>=y.week)[Math.ceil(rounds/2)-1]?.week??closing
 if(!K.licensed(y)){
  const up=roundsTo(best,130),left=3-y.licence;if(up===undefined)return
  return way('licence',coming(1,Math.max(here,after(up+left))),counted(up+left,'good round'),left>1?tr`A good round has one rail down at most, and ${left===3?tr`three`:tr`two`} at 1.30 m are the licence for the international shows.`:tr`One more round at 1.30 m with one rail down at most is the licence for the international shows.`)
 }
 const rank=K.rankOf(c),level=[2,3,4,5].find(l=>!rank||rank>K.gates[l]),open=level?level-1:5
 // The ranking lets them in and the horse can't follow: the lowest class there is too high.
 const low=(l:number)=>{const s=calendar(c.season).find(s=>s.level===l&&ordinary(s))!;return Math.min(...classes(s).map(k=>k.need))},need=open>1?low(open):0
 if(need&&sound.every(h=>h.grade<need)){
  const n=roundsTo(best,need),q=coming(open,Math.max(here,n?after(n):here));return n?way('horse',q,counted(n,'good round'),tr`The lowest class there is ${K.metres(need)}, and ${best.name} is ready for ${K.metres(best.grade)}.`):way('horse',q,tr`A horse for ${K.metres(need)}`,tr`The ranking lets you in, and ${best.name} will not jump that high this year.`)
 }
 const k=next&&K.admission(c,next).open?grand(next):undefined,rides=k&&!K.classOpen(c,next!,k)&&sound.some(h=>K.fits(h,k))?k:undefined
 if(!level){
  const q=coming(5,here);if(!q)return
  const n=q.year?0:p?.stops.filter(s=>s.week>=y.week&&s.week<q.show.week).length??0
  return n?way('open',q,counted(n,'show'),tr`You are in the first ${K.gates[5]} of the world, and every arena is open to you.`):undefined
 }
 const gate=K.gates[level],rule=rank?tr`The first ${gate} of the world are let in there, and you are ${nth(rank)}.`:tr`The first ${gate} of the world are let in there, and you are not on the list yet.`
 // A win or a second place in a Grand Prix brings an invitation one star up.
 const asked=rides&&K.invitation(c,next!,rides)
 if(asked&&plain(asked))return way('invited',{show:asked,year:0},tr`1st or 2nd in ${places[next!.place].city}`,tr`The first two of that Grand Prix are invited.`)
 const q=coming(level,here)
 // The lowest place in the next Grand Prix that is enough by today's ranking, or how many wins.
 const lets=(points:number)=>{const at=placed(c,points);return at>0&&at<=gate}
 for(let n=16;rides&&n;n--)if(pointsOf(rides,n)&&lets(pointsOf(rides,n)))return way('rank',q,n>1?tr`${nth(n)} or better in ${places[next!.place].city}`:tr`A win in ${places[next!.place].city}`,rule)
 const usual=calendar(c.season).find(s=>s.level===Math.max(1,open)&&ordinary(s)),win=usual?pointsOf(grand(usual)!,1):0
 for(let n=2;win&&n<13;n++)if(lets(win*n))return way('rank',q,counted(n,'Grand Prix win'),rule)
 return way('rank',q,rank?nth(rank):tr`No points yet`,rule)
}
