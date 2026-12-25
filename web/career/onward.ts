// From one show to the next without a list to choose from. Whoever wants to choose
// finds every show in the calendar. Nothing here is drawn.
import {inWeek,places,type Show} from '../../content/season-plan'
import * as K from '../career'
import {classes} from '../contest'
import {stamp} from '../rivals'
import type {Memory} from './facts'
import {due,type Due,type Plan,type Stop} from './plan'

// The first show of a career: a small one that takes the horse as it is, as near as
// there is one within five weeks. A week of waiting counts as much as sixty euros
// of diesel, so nobody drives through Europe for a show that comes to the door later.
export function firstShow(c:K.Career,within=5):Show|undefined{
 const y=c.state!,h=y.horses[0],list=Array.from({length:within},(_,d)=>inWeek(c.season,y.week+d)).flat().filter(s=>!s.level&&!places[s.place].land&&classes(s).some(k=>K.fits(h,k)))
 const z=(s:Show)=>K.trip(c,s,1).cost+(s.week-y.week)*60
 return list.sort((a,b)=>z(a)-z(b)||a.week-b.week)[0]
}
// No career begins with a lame horse. If it hurt itself while the first weeks went by,
// that week never was: nobody has seen the horse yet, and nobody has to hear of it.
export function sound(c:K.Career,m:Memory):void{
 for(const h of c.state!.horses)delete h.hurt
 m.facts=m.facts.filter(f=>f.k!=='body')
}
// A show of the plan for which a horse is back in time.
export const inTime=(c:K.Career,s:Stop)=>c.state!.horses.some(h=>(!h.hurt||h.hurt.until<=stamp(c.season,s.week))&&!K.stays(c,h,s.week))
// Somebody waits for an answer, so the lorry waits too.
export const waiting=(c:K.Career)=>{const y=c.state!;return !!(y.review||y.offer||y.again||y.hurt||y.horses.some(h=>h.flaw?.out&&h.flaw.at===K.now(c)))}
// The show that can be driven to now without a question, and what the way costs.
export function ready(c:K.Career,p:Plan):(Due&{show:Show,cost:number})|undefined{
 const d=due(c,p);return d?.show&&d.h.length?{...d,show:d.show,cost:K.trip(c,d.show,d.h.length).cost}:undefined
}
