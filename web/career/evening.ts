// The evening after the last class of a show, on one page: the best place, one line by
// somebody who was there, and what is next with a date. Everything is worked out from
// the career and its memory, nothing is written down and nothing is drawn.
//
//   homecoming(c,m)   from the last class until the next show, as often as you like
//   spoken(c,m)       once, when the page is left: the line does not come again soon
import {dice} from '../../content/people'
import {dates,places,showOf} from '../../content/season-plan'
import {tongue,type Lang} from '../../content/season-weekend'
import {classes,type Kind} from '../contest'
import {stamp} from '../rivals'
import * as K from '../career'
import type {Memory,Who} from './facts'
import {inTime} from './onward'
import {propose} from './plan'
import {closing} from './rail'
import {slots} from './slots'
import type {Moment} from './story'

// `gap` as in the memory: seconds, above zero if you were in front.
export type Next={kind:'class'|'rival'|'plan',week:number,dates:string,show:string,place:string,cls?:Kind,tall?:number,rival?:{name:string,team:string,horse:string,gap?:number}}
export type Homecoming={
 // The best place of the show, if it was one with a rosette.
 ribbon?:{place:number,of:number}
 who?:Who,says?:string
 // Nothing when the season has no show left. Then the winter is next.
 next?:Next}

const visitOf=(c:K.Career)=>{const y=c.state!,v=y.visit??y.past;return v&&v.season===c.season?v:undefined}
function said(c:K.Career,m:Memory,l:Lang,heard:string[]):{who:Who,says:string}|undefined{
 const y=c.state!,v=visitOf(c),s=v&&showOf(v.season,v.show),own=v?.done.filter(d=>d)??[];if(!v||!s||!own.length)return
 const mine=own.flatMap(d=>d!.rows.find(q=>!q.id)?.r??[]),clears=mine.filter(q=>!q[0]&&!q[2]).length,won=own.some(d=>d!.place===1)
 // Half of the evenings nobody says a word. After a win somebody does.
 if(!won&&dice(y.seed,'evening',v.season,s.week)()<.5)return
 const h=own.at(-1)!.horse,moment:Moment={where:'drive',at:stamp(v.season,s.week),seed:y.seed,horses:[],h,show:{place:s.place,level:s.level}},t=closing(m,moment,h,{clears,rides:mine.length,won},heard);if(!t.said)return
 const words=t.words(l).filter((x):x is string=>typeof x==='string');return words.length?{who:t.said.who,says:words.join(' ')}:undefined
}
export function homecoming(c:K.Career,m:Memory,l:Lang=tongue()):Homecoming{
 const y=c.state!,v=visitOf(c),done=(v?.done??[]).filter((d):d is K.Done=>!!d&&d.place>0),best=[...done].sort((a,b)=>a.place-b.place||b.rows.length-a.rows.length)[0],line=said(c,m,l,[...y.heard??[]])
 const next=nextOf(c,m,v?showOf(v.season,v.show)?.week??y.week-1:y.week-1)
 return {...(best&&(best.place<4||best.prize>0)?{ribbon:{place:best.place,of:best.rows.length}}:{}),...(line??{}),...(next?{next}:{})}
}
// The next show of the plan with the best class that is open to you there, and the
// rider who is nearest to you.
function nextOf(c:K.Career,m:Memory,after:number):Next|undefined{
 const y=c.state!,p=y.plan?.season===c.season?y.plan:propose(c,m),stop=p.stops.find(q=>q.week>after&&inTime(c,q)),s=stop&&showOf(c.season,stop.show);if(!s)return
 const big=classes(s).filter(k=>!K.classOpen(c,s,k)&&y.horses.some(h=>K.fits(h,k))).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0],foe=slots.rival(c),gap=foe?.last?.gap
 return {kind:foe?'rival':big?'class':'plan',week:s.week,dates:dates(s.week),show:s.id,place:s.place,...(big?{cls:big.kind,tall:big.tall}:{}),...(foe?{rival:{name:foe.name,team:foe.team,horse:foe.horse,...(gap!==undefined?{gap:foe.last!.won?Math.abs(gap):-Math.abs(gap)}:{})}}:{})}
}
export function spoken(c:K.Career,m:Memory):void{said(c,m,'en',c.state!.heard??=[])}
