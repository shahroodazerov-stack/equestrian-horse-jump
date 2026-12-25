// The weeks at home as the pages of the career use them: the strip on the page of the week,
// one button for whatever is next, and what is read after the ride. What the rules say
// stands in weeks.ts, who rides in the ring beside you in guest.ts.
import {tr} from '../../../content/text'
import {skillOf,type Skill} from '../../../content/exercises'
import {told} from '../../../content/home-line'
import {easier} from '../../../content/home-words'
import {dates,places,showOf} from '../../../content/season-plan'
import type {Course} from '../../../content/courses'
import type {Ride} from '../../vault'
import {classes} from '../../contest'
import type * as K from '../../career'
import type {Desk} from '../desk'
import type {Memory} from '../facts'
import type {Plan} from '../plan'
import type {Session} from '../training'
import type {Planned} from '../../yard/rides'
import {duelEnd,homeMet,rematchEnd,lineEnd,lineKnown,ridden,strip} from '../pages/home'
import {comes,goes,prepare,prepareRound,type Guest} from './guest'
import {jobOf,type Rematch,type Went} from './rematch'
import {atHomeWith,knownLine,type Duel,type Entry,type Outcome,type Try,type Waits} from './weeks'
import {feels,stays} from './feels'
import {greeting,parting} from './voice'
import './plate'
import './home.css'

export type Uses={life():K.Career,memory():Memory,plan():Plan,desk():Desk,drill():{q:Session,h:number}|undefined,flag(team:string):string,time(t:number):string
 ride(c:Course,look:number,fatigue:number):void}
type Now={k:'guest',d:Duel,g:Guest,out?:Outcome}|{k:'line',w:Waits,out?:Try[]}|{k:'rematch',r:Rematch,i:number,out?:Went}
export function atHome(u:Uses){
 let now:Now|undefined,next:Entry|undefined,busy=false
 // What a ride with the trainer makes easier at the next show.
 const eases=(q:Session)=>{const a=u.desk().ahead(u.plan());return a&&easier(skillOf(q.course) as Skill,q.course.entry!.horse,a.there,a.city)}
 const look=(r:Rematch)=>{const j=jobOf(u.life(),r);return j&&prepareRound(r.course,r.who,j)}
 const stop=()=>{const y=u.life().state!;return u.plan().stops.find(q=>q.week>=y.week)}
 return {
  // Nothing where there is nothing to ride. Then the page is as it was.
  strip():string{
   const p=u.plan(),q=u.drill(),w=u.desk().weeks(p,!!q);next=w?.next;busy=false;if(!w)return ''
   const duel=u.desk().duel(p),line=u.desk().line(p),s=stop(),place=s&&places[s.show.replace(/^\d+/,'')],show=s&&showOf(u.life().season,s.show),on=show?classes(show).map(k=>k.day+2):[]
   if(next?.k==='guest'&&duel&&typeof document!=='undefined')prepare(duel)
   return strip({list:w.list,next,city:line?places[line.show.place].city:duel?.city??place?.city??'',...(show?{days:dates(show.week,Math.min(...on),Math.max(...on))}:{}),...(q?{drill:q.q,k:skillOf(q.q.course) as Skill,eases:eases(q.q)??q.q.gives}:{}),...(duel?{duel,says:greeting(u.life(),u.memory(),duel)}:{}),...(line?{line}:{})})
  },
  get next(){return next},
  // The same rides for the week of a horse in the yard, so that both name one plan.
  week():Planned[]{
   const y=u.life().state;if(!y||y.visit)return []
   const p=u.plan(),q=u.drill(),w=u.desk().weeks(p,!!q);if(!w)return []
   const duel=u.desk().duel(p),line=u.desk().line(p)
   return w.list.flatMap(e=>{
    if(e.done||e.week!==y.week||e.k==='show')return []
    const horse=e.k==='drill'?q?.h:e.k==='guest'?duel?.h.id:line?.h.id
    return horse===undefined?[]:[{day:(e.day+6)%7,horse,text:ridden(e,{...(q?{k:skillOf(q.q.course) as Skill}:{}),...(duel?{guest:duel.who.n}:{}),...(line?{city:places[line.show.place].city}:{})})}]
   })
  },
  eases,
  // Begins the one that is next. The trainer's ride and the show belong to the pages.
  begin(again=false):boolean{
   if(busy)return true
   if(again||next?.k==='guest'){
    const d=u.desk().duel(u.plan(),again);if(!d)return false
    busy=true;comes(prepare(d),g=>{busy=false;now={k:'guest',d,g};u.ride(d.course,d.h.look%3,d.fatigue)});return true
   }
   const w=next?.k==='line'?u.desk().line(u.plan()):undefined;if(!w)return false
   now={k:'line',w};goes();u.ride(w.course,w.h.look%3,w.fatigue);return true
  },
  // The class that was just ridden, once more beside the one in front of you. The search
  // for their ride begins as soon as the button stands on a page.
  rematch(i:number):Rematch|undefined{const r=u.desk().rematch(i);if(r&&typeof document!=='undefined')look(r);return r},
  beside(i:number):boolean{
   if(busy)return true
   const r=u.desk().rematch(i),w=r&&look(r);if(!r||!w)return false
   busy=true;comes(w,()=>{busy=false;now={k:'rematch',r,i};u.ride(r.course,r.h.look%3,r.fatigue)});return true
  },
  finished(r:Ride):boolean{
   if(!now||now.out)return false
   if(now.k==='rematch')now.out=u.desk().rematched(now.r,r.result)
   else if(now.k==='guest'){
    // Somebody whom you know gets off afterwards, and says what stands on the page.
    const {d,g}=now,o=now.out=u.desk().dueled(d,{faults:g.faults,time:g.time},r.result),f=feels(u.memory(),d,o,parting(u.memory(),d,o));if(f)stays.now={f,who:g.who,taken:g.taken,o,d}
   }else now.out=u.desk().lined(now.w,r.events).list
   return true
  },
  // `onto` is the way back to the show, for the page after a rematch.
  after(onto=''){
   if(!now?.out)return
   if(now.k==='rematch'){const y=u.life().state!,next=this.rematch(now.i);return rematchEnd(now.r,now.out as Went,next,now.i,{name:y.name,team:y.team},u.flag,u.time,onto)}
   // The guest's second round is looked for while the first one is read.
   if(now.k==='guest'&&(now.out as Outcome).again){const d=u.desk().duel(u.plan(),true);if(d)prepare(d)}
   const y=u.life().state!;return now.k==='guest'?duelEnd(now.d,now.out as Outcome,{name:y.name,team:y.team},u.flag,u.time,parting(u.memory(),now.d,now.out as Outcome)):lineEnd(now.w,now.out as Try[])
  },
  // Whether the ride that ended last was a rematch.
  get again(){return now?.k==='rematch'},
  target:()=>!now||now.out?undefined:now.k==='guest'?now.g.time:now.k==='rematch'?now.r.who.time:undefined,
  // In the head to head of the rankings: how often each of you was ahead at home.
  met(id:number):string{const [a,b]=atHomeWith(u.memory(),id);return a+b?homeMet(a,b):''},
  leave(){now=undefined;goes()},
  // On the page before the start: this course has a line that you know.
  known(there:Course):string{const f=knownLine(u.life(),u.memory(),there);if(!f)return '';const t=told(there,{from:f.from!,to:f.to!});return lineKnown({...t,n:f.n!,of:f.of!})}
 }
}
