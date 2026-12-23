// The end of a round and the end of a week, for every horse of a career. This
// is all that happens by itself in the yard. web/yard/feature.ts hangs it into
// the game, and a script that plays seasons hangs it into the career.
import {closing,opening,places,showOf} from '../../content/season-plan'
import {classes} from '../contest'
import {ticket,type Career,type Horse,type State} from '../career'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
import type {Ride} from '../vault'
import {moment,write,type Life,type Moment} from './life'
import {keep,lifeOf,settle} from './record'
import {pass,ridden,type Ridden} from './week'
import {freshest} from './training'
import {mountFor,reportOf} from './rounds'
import {barred,passShelf,settleUp} from './shelf'
import {ill} from './health'

// The week after this one. Between two seasons lie five weeks without a page.
export const nextWeek=(season:number,week:number):Moment=>week>=closing?moment(season+1,opening):moment(season,week+1)

// --- A round is over ---------------------------------------------------------------
// Ask before the career has booked it: the ticket is still the one it was ridden on.
export function afterRide(c:Career|undefined,ride:Pick<Ride,'c'|'events'|'result'>):Horse|undefined{
 const t=c?.state?.visit?.live?ticket(c):undefined;if(!c||!t||!ride.c.entry||ride.c.entry.horse!==t.horse.name)return
 return tookPart(c,reportOf(ride))
}
// The same for whoever plays by script and has no ride to show.
export function tookPart(c:Career,q:Ridden):Horse|undefined{
 const t=ticket(c);if(!t)return
 const y=c.state!,at=moment(c.season,y.week),h=t.horse
 return keep(y,h,ridden(lifeOf(y,h,at),{where:places[t.show.place].city,tall:t.cls.tall,...q},at),at) as Horse
}
// What a horse of the career brings to a course, for the riding that reads it.
export function mountOn(c:Career,h:Horse,course?:Course):Mount{const y=c.state!,at=moment(c.season,y.week),l=lifeOf(y,h,at);return mountFor(h.record??keep(y,h,l,at).record!,l,at,course)}

// --- A week is over ---------------------------------------------------------------------
// What each horse did at the show: rounds, and the highest class for its grade.
export type Showed={rounds:number,tall:number,won:[city:string,tall:number][]}
export function showed(y:Pick<State,'visit'>,h:{id:number,grade:number}):Showed|undefined{
 const v=y.visit;if(!v?.horses.includes(h.id))return
 const s=showOf(v.season,v.show),out:Showed={rounds:0,tall:0,won:[]};if(!s)return {rounds:1,tall:1,won:[]}
 for(const [i,k] of classes(s).entries()){
  const d=v.done[i];if(d?.horse!==h.id)continue
  out.rounds+=Math.max(1,d.rows.find(r=>!r.id)?.r.length??1);out.tall=Math.max(out.tall,k.kind==='combined'?1:k.tall/h.grade);if(d.place===1)out.won.push([places[s.place].city,k.tall])
 }
 return out
}
// Gives back what it wrote about each horse, for the page after the week.
export function afterWeek(y:State,season:number,away:readonly number[]):void{
 settle(y,season);const at=moment(season,y.week),next=nextWeek(season,y.week)
 for(const h of y.horses){
  const was=lifeOf(y,h,at),s=showed(y,h),gone=away.includes(h.id),l0:Life=s?.won.length?structuredClone(was):was
  for(const [city,tall] of s?.won??[])write(l0,at,'won',city,tall)
  // A horse that went along and never came out of the lorry has had a walk.
  const l=pass(l0,{away:gone,rounds:gone?s?.rounds??3:0,tall:s?.tall||1,plan:h.plan,vet:y.works.care??0},at)
  keep(y,h,l,next);h.fresh=Math.min(h.fresh,freshest(l))
 }
 passShelf(y,season)
}
// Why a horse may not go to a show, or nothing: too young, in foal, a foal at
// foot, or ill.
export function kept(y:State,h:Horse,season:number):''|'infoal'|'foal'|'ill'|'young'{
 const at=moment(season,y.week);return h.age<5?'young':ill(lifeOf(y,h,at),at)?'ill':barred(y,h.id,at)
}
export {settleUp}
