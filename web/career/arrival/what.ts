// What the arrival at a show is about, worked out from the facts of the career: which
// horse is shown the ring, what it does there, the one line under it, the shots and how
// long. Pure, nothing is stored and nothing is drawn.
//
//   arrivalOf(c,memory,show?,horse?)   undefined where there is nothing to show
//
// The horse is the information. What it does has a reason in its record (a stop, a fall,
// a win, never been indoors) or in its nature, and the line says which.
import {mountOf} from '../../../content/horse'
import type {Course} from '../../../content/courses'
import {dates,places,type Show} from '../../../content/season-plan'
import {cityName} from '../../../content/season-wishes'
import {tongue,type Lang} from '../../../content/season-weekend'
import * as K from '../../career'
import {classes,courseOf} from '../../contest'
import {stamp} from '../../rivals'
import type {FenceKind,Memory,Round,Spot} from '../facts'
import {horizons} from '../horizons'
import {clear,done,fear,fenceKinds,kindOf,results,rounds,seasonOf} from '../memory'
import type {Does} from './look'
import {wayTo} from './shots'
import type {Cut,Scene} from './stage'
import {has as hasBoard,lastYear,onBoard,slats} from '../walls'
import {yearOf} from '../../../content/season-walls'
import {famous} from '../road'
import {line,type Ago} from './words'
export type Arrival={
 // Which arrival it is, so that nobody sees the same one twice.
 key:string
 show:Show,horse:number
 // The ring as it stands for the first class, with the pair on the start list. The ride
 // finds the same one, see known() in play.ts.
 course:Course
 name:string,city:string,days:string
 says:string
 // The next goal with its number, where there is room for it.
 goal?:string
 // Who won here a year ago: the name, and whether they start again or if it was you.
 had?:{name:string,says:string}
 scene:Scene,seconds:number
}
// Words on the picture besides the name of the place and the days.
export const most=12
export const count=(...list:(string|undefined)[])=>list.filter(q=>q).join(' ').split(/\s+/).filter(Boolean).length
const long:readonly Cut[]=[{kind:'place',seconds:3.4},{kind:'ring',seconds:4.2},{kind:'head',seconds:3.8}]
// Where the board of winners stands beside the gate it is read while he comes in.
const read=(list:readonly Cut[]):readonly Cut[]=>list.map(q=>q.kind==='ring'?{...q,kind:'wall'}:q)
// Whoever has been here three times knows the hall.
const short:readonly Cut[]=[{kind:'ring',seconds:2.1},{kind:'head',seconds:2.9}]

const agoOf=(at:number,now:number):Ago=>({years:seasonOf(now)-seasonOf(at),weeks:Math.max(1,now-at)})
const same=(k:FenceKind,g:Course['g'][number])=>g.k&&!g.alt&&kindOf(g)===k
// The fence of today that is like the one of then: the same number if it is of the same
// kind, else the first of that kind that a horse can be ridden up to.
export function likeIt(c:Course,s:{kind:FenceKind,n?:number}):number|undefined{
 const list=c.g.map((g,i)=>({g,i})).filter(({g})=>same(s.kind,g)&&(g.part??1)===1).sort((a,b)=>Number(b.g.num===s.n)-Number(a.g.num===s.n)||a.i-b.i)
 return list.find(({i})=>wayTo(c,i))?.i
}
type Shown={does:Does,says:string,fence?:number}
function shownBy(c:K.Career,m:Memory,show:Show,course:Course,h:K.Horse,now:number,l:Lang):Shown{
 const y=c.state!,horse=h.name,at=places[show.place],all=rounds(m,{h:h.id,to:now-1}).filter(r=>r.cls!=='ride'||at.land),here=all.filter(r=>r.place===show.place)
 const {courage,temper,trust}={...mountOf(K.recordFor(y,h))},shows=new Set(all.map(r=>r.at)).size
 // How it takes what it does not know.
 const nerve=courage+.4*(trust-50)-.35*(temper-50)+4*Math.min(4,shows),bold=(less=0):Does=>nerve-less>=56?'looks':'blows'
 // --- It has been here ---
 const last=here.at(-1)
 if(last){
  // The last visit counts, with the worst of it first: the horse has not forgotten.
  const visit=here.filter(r=>r.at===last.at),ago=agoOf(last.at,now),fell=visit.find(r=>r.fell),stop=visit.find(r=>r.stops?.length),bad:Spot|undefined=fell?.fell??stop?.stops?.[0]
  if(bad){
   const fence=likeIt(course,bad),says=(fell?line.fell:line.stopped)({horse,n:bad.n,...ago},l)
   // Three clean rounds over such fences since then, and it goes there again.
   return fear(m,h.id,bad.kind).clean.length>2?{does:'looks',says}:fence===undefined?{does:'blows',says}:{does:'fence',fence,says}
  }
  const best=results(m,{h:h.id,place:show.place,from:last.at,to:last.at}).filter(r=>r.pos).sort((a,b)=>a.pos-b.pos)[0]
  if(best&&best.pos<=Math.max(3,best.of/4))return {does:'walks',says:line.placed({horse,pos:best.pos,...ago},l)}
  const round=visit.filter(done).sort((a,b)=>a.faults-b.faults)[0]
  if(round)return {does:clear(round)?'walks':'looks',says:line.ridden({horse,faults:round.faults,...ago},l)}
 }
 // --- It is new here ---
 if(!all.length)return {does:bold(8),says:line.show({horse},l)}
 // What it stopped at lately, if there is one of that kind in the ring.
 const fears=fenceKinds.map(k=>fear(m,h.id,k)).filter(f=>f.stops.length&&f.clean.length<2&&f.stops.at(-1)!.at<now&&now-f.stops.at(-1)!.at<30).sort((a,b)=>b.stops.at(-1)!.at-a.stops.at(-1)!.at)
 for(const f of fears){const r=f.stops.at(-1) as Round,fence=likeIt(course,{kind:f.kind});if(fence!==undefined&&places[r.place])return {does:'fence',fence,says:line.elsewhere({horse,kind:f.kind,city:cityName(places[r.place].city,l),...agoOf(r.at,now)},l)}}
 // What is under the feet and over the head, if it is the first time.
 const been=(so:(p:typeof at)=>boolean)=>all.some(r=>places[r.place]&&so(places[r.place]))
 if(at.land&&!been(p=>!!p.land))return {does:bold(8),says:line.country({horse},l)}
 if(at.indoor&&!been(p=>!!p.indoor))return {does:bold(8),says:line.indoors({horse},l)}
 if(!at.indoor&&!been(p=>!p.indoor))return {does:bold(4),says:line.outside({horse},l)}
 if(!at.land&&!been(p=>!p.land&&!!p.sand===!!at.sand))return {does:bold(),says:line[at.sand?'sand':'grass']({horse},l)}
 if(show.level>1&&all.every(r=>r.level<show.level))return {does:bold(),says:line.stars({horse,stars:show.level},l)}
 return {does:bold(),says:line.here({horse},l)}
}
// The class that is ridden first, and the horse that the page of the show would pick.
function firstOf(c:K.Career,show:Show,horse?:number){
 const y=c.state!,v=y.visit,cls=classes(show)[v?.next??0];if(!v||v.show!==show.id||v.live||!cls||K.classOpen(c,show,cls))return
 const able=K.eligible(y,cls),h=able.find(q=>q.id===horse)??[...able].sort((a,b)=>b.fresh-a.fresh)[0]
 return h&&{cls,h}
}
// Of the two of a small show the one who won what you ride: the Small Grand Prix if none of
// your horses is ready for more.
function lastOf(c:K.Career,show:Show){
 const y=c.state!,v=y.visit,mine=y.horses.filter(h=>v?.horses.includes(h.id)),list=classes(show).filter(k=>onBoard(k)&&mine.some(h=>K.fits(h,k))),k=list.find(k=>!k.upto)??list[0]??classes(show).find(k=>onBoard(k)&&!k.upto),w=k&&lastYear(c,show,k);if(!w)return
 const here=v?.line.riders.some(id=>K.nameOf(y,id)===w.n)
 return {name:w.n,says:line.won({year:yearOf(w.s),small:!!w.small,here:!!here,you:!!w.you})}
}
// The evening after the last class of a show whose board has your name on it since today.
// `ring` is the course that stands: at the same place nothing is built again.
export function namedOf(c:K.Career,ring:Course|undefined,l:Lang=tongue()):Arrival|undefined{
 const y=c.state,v=y?.visit,show=K.visiting(c);if(!y||!v||!show||v.live||!hasBoard(show)||places[show.place].land)return
 const list=classes(show),i=list.reduce((n,k,j)=>onBoard(k)&&v.done[j]?.place===1?j:n,-1),d=v.done[i],h=d&&y.horses.find(q=>q.id===d.horse);if(!d||!h)return
 const at=places[show.place],cls=list[i],course=ring&&ring.mode===0&&ring.circuit?.site===at.site?ring:K.rideOf(c,{show,cls,stage:0,course:courseOf(show,v.season,cls,0),horse:h,fatigue:0}),days_=list.map(k=>k.day+2)
 return {key:show.id+' '+c.season+' won',show,horse:h.id,course,name:at.name,city:cityName(at.city,l),days:dates(show.week,Math.min(...days_),Math.max(...days_)),says:h.name+': '+line.signed({city:cityName(at.city,l),year:yearOf(c.season),small:!!cls.upto}),
  had:{name:y.name,says:line.signed({city:cityName(at.city,l),year:yearOf(c.season),small:!!cls.upto})},
  scene:{does:'looks',side:1,turn:0,cuts:[{kind:'wall',seconds:6.5}],board:{rows:slats(c,show),yours:true}},seconds:6.5}
}
export function arrivalOf(c:K.Career,m:Memory,show=K.visiting(c),horse?:number,l:Lang=tongue()):Arrival|undefined{
 const y=c.state,first=y&&show&&firstOf(c,show,horse);if(!y||!first)return
 const {cls,h}=first,at=places[show.place],now=stamp(c.season,show.week),base=courseOf(show,y.visit!.season,cls,0)
 // A test of dressage is ridden on a court of its own, and nobody rides in there through a gate.
 if(base.mode===1)return
 const course=K.rideOf(c,{show,cls,stage:0,course:base,horse:h,fatigue:0}),{does,says,fence}=shownBy(c,m,show,course,h,now,l)
 const shows=new Set(rounds(m,{to:now-1}).map(r=>r.at)),visits=new Set(rounds(m,{place:show.place,to:now-1}).map(r=>r.at)).size,n=shows.size
 // The first time in a famous arena, and not at its small show: how long the way there was.
 const way=famous.has(show.place)&&show.level&&!visits&&n>2?line.way({shows:n,rounds:rounds(m,{to:now-1}).length},l):undefined
 const w=horizons(c,m,'show',l),goal=[way,w.weekend?.text,w.season?.text].find(t=>t&&count(says,t)<=most),walls=hasBoard(show)&&!at.land?slats(c,show):[],usual=visits>2?short:long,cuts=walls.length?read(usual):usual,had=walls.length?lastOf(c,show):undefined
 const list=classes(show).map(k=>k.day+2)
 return {key:show.id+' '+c.season,show,horse:h.id,course,name:at.name,city:cityName(at.city,l),days:dates(show.week,Math.min(...list),Math.max(...list)),says,...(goal?{goal}:{}),...(had?{had}:{}),
  // From one show to the next the lenses change sides and the hall is seen from elsewhere.
  scene:{does,...(fence===undefined?{}:{fence}),side:n%2?-1:1,turn:n,cuts,...(walls.length?{board:{rows:walls}}:{})},seconds:cuts.reduce((a,q)=>a+q.seconds,0)}
}
