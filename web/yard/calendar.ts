// The end of a round and the end of a week, for every horse of a career. This
// is all that happens by itself in the yard. web/yard/feature.ts hangs it into
// the game, and a script that plays seasons hangs it into the career.
import {closing,opening,places,showOf} from '../../content/season-plan'
import {classes} from '../contest'
import {ripe,ticket,type Career,type Horse,type State} from '../career'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
import type {Ride} from '../vault'
import {moment,write,type Life,type Moment} from './life'
import {keep,lifeOf,settle} from './record'
import {pass,ridden,type Ridden} from './week'
import {freshest} from './training'
import {heightOf,jumpOf,levelOf,within} from './growth'
import {mountFor,reportOf} from './rounds'
import {barred,passShelf,settleUp} from './shelf'
import {ill} from './health'
import {aheadOf,cared,eveOf,evenings,findOf,sensible} from './evening'
import {energyOf} from './effect'
import {thisWeek,without} from './happens'
import {noted} from './monday'
import {weekAtHome} from './habits-kept'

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

// --- An evening at the show -------------------------------------------------------------
// The groom has done what is sensible, whether you come to the stable or not. The
// career asks for it as soon as a day is over. If you do come, yours counts.
export function nightFalls(y:State){
 for(const e of evenings(y)){
  const l=lifeOf(y,e.h,e.at);if(eveOf(l,e))continue
  const [find,leg]=findOf(l,e.at,e.day,{rounds:e.rounds,down:e.down,energy:energyOf(l,e.at)},aheadOf(e));keep(y,e.h,cared(l,e.at,e.day,find,leg,sensible(find,aheadOf(e)),false,false,aheadOf(e)),e.at)
 }
}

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
// A horse that has learned its height at home is ready for it, up to what the
// arena at home allows, and at five every horse may start at 1.10 m.
function readied(y:State,h:Horse,l:Life){
 if(h.age<5)return
 const home=[125,140,150][y.works.school??0]??125,to=Math.min(h.scope,ripe(h.age),Math.max(110,Math.min(heightOf(l.skill),home)));if(to>h.grade){h.grade=to;h.good=0}
}
// The career moves a horse up by its rounds, five centimetres at a time, and the
// yard counts what is in its muscles and in its head. Whoever jumps a height
// learns it: what is missing comes within weeks, as far as age and birth allow.
export function caughtUp(l:Life,grade:number,at:Moment):Life{
 const gap=levelOf(grade)-jumpOf(l.skill);if(gap<=1)return l
 const top=within(l,at),by=Math.min(1.1,gap*.14);return {...l,skill:l.skill.map((v,i)=>i===0||i===2||i===4?Math.round(Math.max(v,Math.min(top[i],v+by))*100)/100:v) as Life['skill']}
}
// `lived` is false for weeks that were skipped on the way to the very first class: what they
// had in them has not been and is still to come.
export function afterWeek(y:State,season:number,away:readonly number[],lived=true):void{
 settle(y,season);const at=moment(season,y.week),next=nextWeek(season,y.week)
 const happens=away.length||!lived?undefined:thisWeek({season,state:y} as unknown as Career)
 for(const h of y.horses){
  const was=lifeOf(y,h,at),s=showed(y,h),gone=away.includes(h.id),l0:Life=s?.won.length?structuredClone(was):was
  for(const [city,tall] of s?.won??[])write(l0,at,'won',city,tall)
  // A horse that went along and never came out of the lorry has had a walk.
  const l=pass(caughtUp(l0,h.grade,at),{away:gone,rounds:gone?s?.rounds??3:0,tall:s?.tall||1,plan:h.plan,vet:y.works.care??0,quiet:({infoal:1,foal:2,'':0} as const)[barred(y,h.id,at)]},at);if(happens&&!happens.done&&happens.id===h.id)without(l,happens.kind,at)
  if(!gone)weekAtHome(h,l,at)
  keep(y,h,l,next);readied(y,h,l);h.fresh=Math.min(h.fresh,freshest(l))
  // What Monday will offer is noted as soon as the show is over.
  if(s?.rounds&&y.visit&&y.week<closing){const then={season,state:{...y,past:y.visit,week:y.week+1}} as unknown as Career;delete then.state!.visit;noted(then,h)}
 }
 passShelf(y,season)
}
// Why a horse may not go to a show, or nothing: too young, in foal, a foal at
// foot, or ill.
export function kept(y:State,h:Horse,season:number):''|'infoal'|'foal'|'ill'|'young'{
 const at=moment(season,y.week);return h.age<5?'young':ill(lifeOf(y,h,at),at)?'ill':barred(y,h.id,at)
}
export {settleUp}
