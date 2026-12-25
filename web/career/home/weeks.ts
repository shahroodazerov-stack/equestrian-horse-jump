// The weeks between two shows: what there is to ride at home, and on which day.
//
//   1  what went wrong on Sunday, with the trainer      (../training.ts)
//   2  somebody comes with a horse for one jump-off     not after each show
//   3  the hardest line of the next show, built here
//
//   weeksOf(c,m,p,drill)    the entries up to the next show, and which of them is next
//   asked(c,m,p)            who comes this time. It is written down once, so that the name
//                           on Monday is the one that stands there on Thursday
//   duelOf(c,m,p,again)     that jump-off: the course, what the guest rides, what it is for
//   lineOf(c,p)             the line of the next show
//   aheadOf(c,p)            its course
//   dueled(…), lined(…)     what came of it
//
// Nobody has to ride any of it. A ride costs a little freshness and brings nothing but
// itself: no better horse, no money beyond the entry that was at stake.
import {bell,dice} from '../../../content/people'
import {places,showOf,type Show} from '../../../content/season-plan'
import {duelRide,duels} from '../../../content/home-duel'
import {hardest,lineRide,lineTries,measuresOf,partsOf,tryOf,type Line} from '../../../content/home-line'
import {Ends,Happens} from '../../../content/ride-events'
import type {Course} from '../../../content/courses'
import {levelOf} from '../../../content/strength'
import {castOf,injured,newcomer,round,stamp,type Mount,type Rival as Rider} from '../../rivals'
import {classes,courseOf,stableOf,type Class} from '../../contest'
import type {RideEvent} from '../../sim'
import type * as Career from '../../career'
import * as K from '../../career'
import type {Fact,FactOf,Memory} from '../facts'
import {inTime} from '../onward'
import type {Plan,Stop} from '../plan'
import {strain} from '../riding'
import {chances} from '../rival'

type Ring=FactOf<'ring'>
const rings=(m:Memory)=>m.facts.filter((f):f is Ring=>f.k==='ring')
// How often somebody comes, when there is time for it. The first one always does, and in the
// first year so does somebody after this many weeks without a guest, with as many to come, or
// when there is no line of the next show to ride.
const often=.72,lonely=5
// Below this a horse has its rest and nobody asks.
const tired=50
// A horse that still has this much goes a second time, if one of you wants to.
const enough=40

// --- Which weeks ---------------------------------------------------------------------------
type Span={from:number,stop:Stop,show:Show}
export function span(c:K.Career,p:Plan):Span|undefined{
 const y=c.state!,stop=p.stops.find(q=>q.week>=y.week&&inTime(c,q)),show=stop&&showOf(c.season,stop.show);if(!stop||!show||y.visit||y.hurt)return
 const last=y.past?.season===c.season?showOf(c.season,y.past.show)?.week:undefined
 return {from:last===undefined?y.week:last+1,stop,show}
}
// The horse that goes to the show, as long as it is not tired. Otherwise the freshest. A week
// in the box is enough for a tired one, so whatever comes later than this week can stand on the
// page on the Monday after a show already. The same goes for one that is lame today and
// back by then.
function mountFor(c:K.Career,s:Span,week=c.state!.week):K.Horse|undefined{
 const y=c.state!,later=week>y.week,able=y.horses.filter(h=>(!h.hurt||later&&h.hurt.until<=stamp(c.season,week))&&!h.lent&&h.fresh>=(later?tired-20:tired));return able.find(h=>s.stop.h.includes(h.id))??able.sort((a,b)=>b.fresh-a.fresh)[0]
}
// The week in which whoever rang in week `rang` comes: the first one with a horse for you.
function guestIn(c:K.Career,s:Span,rang:number):number|undefined{
 for(let w=Math.max(c.state!.week,comes(s,rang));w<s.stop.week;w++)if(mountFor(c,s,w))return w
}
// 3 is the day in the week, and 0 is Sunday. content/season-plan.ts counts from Monday.
export type Entry={k:'drill'|'guest'|'line'|'show',week:number,day:number,done?:Ring|FactOf<'drill'>}
// `drill` says whether the trainer has something to ride this week.
export function weeksOf(c:K.Career,m:Memory,p:Plan,drill:boolean):{list:Entry[],next?:Entry}|undefined{
 const s=span(c,p),y=c.state!;if(!s)return
 const last=s.stop.week-1,now=y.week,here=(f:Fact)=>f.at>=stamp(c.season,s.from)&&f.at<=stamp(c.season,s.stop.week),list:Entry[]=[]
 const did=m.facts.filter((f):f is FactOf<'drill'>=>f.k==='drill'&&here(f)).at(-1),met=rings(m).filter(here),been=met.filter(f=>f.what==='guest'),line=met.filter(f=>f.what==='line').at(-1),ask=met.filter(f=>f.what==='asked').at(-1)
 const weekOf=(f:Fact)=>f.at-stamp(c.season,0)
 const own=!line&&last>=now&&!!lineOf(c,p),guestWeek=ask&&!been.some(f=>f.at>=ask.at)?guestIn(c,s,weekOf(ask)):undefined,visit=guestWeek!==undefined
 // The trainer speaks of last Sunday in the week after it. Whoever lets that week go by has
 // somebody else before them, and is asked again only if nobody comes.
 if(did)list.push({k:'drill',week:weekOf(did),day:tuesday,done:did});else if(drill&&now<=s.stop.week&&(now<=s.from||!visit&&!own))list.push({k:'drill',week:now,day:tuesday})
 // Two goes on one Thursday are one entry, the last one.
 for(const [i,f] of been.entries())if(been[i+1]?.at!==f.at)list.push({k:'guest',week:weekOf(f),day:thursday,done:f})
 if(visit)list.push({k:'guest',week:guestWeek!,day:thursday})
 if(line)list.push({k:'line',week:weekOf(line),day:friday,done:line})
 else if(own)list.push({k:'line',week:last,day:visit&&guestWeek===last||been.some(f=>weekOf(f)===last)?saturday:friday})
 if(!list.length)return
 // There is room for three beside the show. What was ridden first makes room for the rest.
 while(list.length>3&&list[0].done)list.shift()
 list.push({k:'show',week:s.stop.week,day:wednesday})
 return {list,next:list.find(e=>!e.done)}
}
const [tuesday,wednesday,thursday,friday,saturday]=[2,3,4,5,6]
// The week in the middle, or the first one if there are only two, and in a long time at home
// two weeks after somebody has rung.
const comes=(s:Span,rang:number)=>Math.max(s.from,rang)+Math.min(2,Math.floor((s.stop.week-Math.max(s.from,rang)-1)/2))

// --- Somebody comes ------------------------------------------------------------------------
// Luana from the yard down the road, Valentin when he is on his way, or a neighbour of your
// own nation. Who comes is about as good as you by the results of both, and not the one who
// came the last time. How they ride has nothing to do with it any more.
export function asked(c:K.Career,m:Memory,p:Plan):Ring|undefined{
 const y=c.state!,s=span(c,p);if(!s||s.stop.week-y.week<2)return
 // Once for each time at home. If it is a long one, somebody else rings three weeks later.
 const had=rings(m),at=K.now(c),since=stamp(c.season,s.from),here=had.filter(f=>f.at>=since&&f.what!=='line');if(here.some(f=>f.at>at-3)||here.length&&here.at(-1)!.what==='asked')return
 const been=had.filter(f=>f.what==='guest').at(-1),sure=!been||c.season<2&&(at-been.at>=lonely||s.stop.week-y.week>=lonely||!lineOf(c,p))
 const r=dice(y.seed,'who comes',c.season,here.length?y.week:s.from);if(r()>often&&!sure)return
 if(guestIn(c,s,y.week)===undefined)return
 const last=had.filter(f=>f.what!=='line').at(-1)?.who,cast=['luana','valentin'].map(w=>castOf(y.world,w as 'luana')),fit=(q:Rider|undefined):q is Rider=>!!q&&q.id!==last&&!newcomer(q,at)&&!injured(q,at)&&q.h.length>0
 const free=[...cast.filter(fit),...y.world.riders.filter(q=>!q.cast&&q.t===y.team&&q.n!==y.name&&fit(q))],known=chances(y,q=>free.includes(q));if(!known.size)return
 // Whoever was beaten here tells the next one to bring a better horse, and the other way
 // round: the last five at home say how good the next guest should be. It changes who
 // comes and never how they ride.
 const aim=.5-.13*had.filter(f=>f.what==='guest').slice(-5).reduce((n,f)=>n*.8+(f.won===1?1:f.won===0?-1:0),0)
 const far=(q:Rider)=>Math.abs((known.get(q.id)??0)-aim),q=free.map(q=>({q,z:far(q)-(q.cast?.11:0)+.1*r()})).sort((a,b)=>a.z-b.z||a.q.id-b.q.id)[0]?.q;if(!q||far(q)>.45&&!sure)return
 return {k:'ring',what:'asked',at,who:q.id,horse:q.h[0][0]}
}
export type Duel={course:Course,h:K.Horse,fatigue:number,who:Rider,mount:Mount,horse:string,stake:'entry'|'poles',sum:number,city:string,
 // Abroad one entry covers the whole show, at a small one it is the fee of the big class.
 // What the guest rides by the same rules as at a show, and the seed of that ride.
 want:{faults:number,time:number},seed:string,again:boolean}
export function duelOf(c:K.Career,m:Memory,p:Plan,again=false):Duel|undefined{
 const y=c.state!,s=span(c,p);if(!s)return
 const ask=rings(m).filter(f=>f.what==='asked'&&f.at>=stamp(c.season,s.from)).at(-1),who=ask&&y.world.riders.find(q=>q.id===ask.who),went=again&&ask?rings(m).filter(f=>f.what==='guest'&&f.at>=ask.at).at(-1):undefined
 // The second go is on the horse of the first, which is a little tired by then.
 const h=went?y.horses.find(q=>q.id===went.h&&!q.hurt):ask&&mountFor(c,s,guestIn(c,s,ask.at-stamp(c.season,0)));if(!ask||!who||!h)return
 const mount=who.h.find(q=>q[0]===ask.horse)??who.h[0],r=dice(y.seed,'at home',c.season,s.from,who.id),plan=Math.floor(r()*duels),turned=r()<.5,tall=tallAt(h.grade-25,90,135),base=duelRide(plan,turned,tall)
 const big=bigOf(c,s.show),fee=s.show.level?stableOf(s.show):big?K.feeOf(c,s.show,big):0,sum=c.cash>fee*12&&r()<.7?fee:0
 // Form comes and goes from week to week. What was arranged on Monday is ridden without it.
 const q={...who,f:0,s:Math.round(who.s)},go=dice(y.seed,'guest rides',c.season,s.from,who.id,Number(again)),build=0
 let sheet=round(q,mount,{course:base,tall,way:'jumpoff',big:false,grass:false,build,level:levelOf(y)},go)
 // Whoever does not get round begins again. It is a ride at home.
 for(let i=0;i<9&&sheet[2];i++)sheet=round(q,mount,{course:base,tall,way:'jumpoff',big:false,grass:false,build,level:levelOf(y)},go)
 return {course:{...base,entry:entryOf(y,h)},h,fatigue:tiredness(h),who,mount,horse:mount[0],stake:sum?'entry':'poles',sum,city:places[s.show.place].city,want:{faults:sheet[0],time:cents(small(base.len,plan,sheet[1])+.55*bell(go))},seed:[y.seed,c.season,s.from,who.id,base.id,Number(again)].join('/'),again}
}
// The rules of the career know the rings of the shows. Ours is smaller and all turns: the
// quickest are as quick there on riding 30, and whoever is slower loses more than at a show. Set against the scripted riders on these courses by tools/career/weeks.ts.
const small=(len:number,plan:number,t:number)=>{const quick=len/6.61;return (quick*1.003+1.25*(t-quick))*(plan===3?1.012:1)}
const tallAt=(n:number,low:number,high:number)=>Math.min(high,Math.max(low,Math.round(n/5)*5))
const tiredness=(h:K.Horse)=>strain(Math.max(0,Math.min(.85,(100-h.fresh)*.008)))
const entryOf=(y:Career.State,h:K.Horse)=>({mount:h.look,rider:y.rider,name:y.name,team:y.team,horse:h.name})
const cost=(c:Course,h:K.Horse)=>c.len/130*(1.32-.5*h.fit/100)
const worn=(h:K.Horse,c:Course)=>{h.fresh=Math.max(0,Math.round((h.fresh-cost(c,h))*10)/10)}

export type Outcome={won:0|1|2,by?:number,mine:[number,number],theirs:[number,number],sum:number,again:boolean,out:boolean}
const cents=(n:number)=>Math.round(n*100)/100
// `theirs` are the faults and the time of the ride that was seen in the ring.
export function dueled(c:K.Career,d:Duel,theirs:{faults:number,time:number},result:{status:number,score:number,time:number}):{out:Outcome,fact:Ring}{
 const y=c.state!,home=result.status===Ends.Complete,mine:[number,number]=[home?result.score:99,home?cents(result.time):0],his:[number,number]=[theirs.faults,cents(theirs.time)],by=cents(his[1]-mine[1])
 const won:0|1|2=!home||mine[0]>his[0]?0:mine[0]<his[0]?1:by>0?1:by<0?0:2,out:Outcome={won,mine,theirs:his,sum:d.sum,again:!d.again&&home,out:!home,...(home&&mine[0]===his[0]?{by}:{})}
 worn(d.h,d.course);out.again&&=d.h.fresh>=enough
 // A second go is for the same again: whoever lost can have it back, or lose twice.
 if(d.sum&&won!==2){const n=won?d.sum:-d.sum;c.cash=cents(c.cash+n);y.sums.fees=(y.sums.fees??0)+n}
 return {out,fact:{k:'ring',what:'guest',at:K.now(c),h:d.h.id,who:d.who.id,horse:d.horse,plan:d.course.id,mine,theirs:his,won,stake:d.stake,...(d.sum?{sum:d.sum}:{}),tries:d.again?2:1}}
}
// How often each of you was ahead at home, yours first.
export function atHomeWith(m:Memory,id:number):[number,number]{
 const all=rings(m).filter(f=>f.what==='guest'&&f.who===id);return [all.filter(f=>f.won===1).length,all.filter(f=>f.won===0).length]
}

// --- The line that waits there -------------------------------------------------------------
// The big class of the show that this horse can be entered for. Six bars, the country and
// the derby have no line that could be built at home.
const built=['speed','clock','phases','jumpoff','grandprix','final','nations','championship']
function bigOf(c:K.Career,s:Show,h?:K.Horse):Class|undefined{
 return [...classes(s)].filter(k=>built.includes(k.kind)&&!K.classOpen(c,s,k)&&(!h||K.fits(h,k))).sort((a,b)=>b.tall-a.tall||b.purse-a.purse)[0]
}
// The course of that class, for the trainer, whether it has a line that can be built or not.
export function aheadOf(c:K.Career,p:Plan):{city:string,there:Course}|undefined{
 const s=span(c,p),cls=s&&bigOf(c,s.show);return cls&&{city:places[s.show.place].city,there:courseOf(s.show,c.season,cls,0)}
}
export type Waits={show:Show,cls:Class,there:Course,line:Line,course:Course,h:K.Horse,fatigue:number,id:string}
export function lineOf(c:K.Career,p:Plan):Waits|undefined{
 const s=span(c,p),y=c.state!,site=s&&places[s.show.place].site;if(!s||site===undefined)return
 const h=mountFor(c,s,s.stop.week-1),cls=h&&bigOf(c,s.show,h);if(!h||!cls)return
 const there=courseOf(s.show,c.season,cls,0),line=hardest(there),course=line&&lineRide(site,there.id,line,tallAt(Math.min(h.grade,cls.tall)-10,90,150));if(!line||!course)return
 return {show:s.show,cls,there,line,course:{...course,entry:entryOf(y,h)},h,fatigue:tiredness(h),id:course.id}
}
// One try of the line: over all of it with nothing down and without a stop, and in how
// many strides from fence to fence.
export type Try={n:number,right:boolean,rail?:boolean,stop?:boolean,strides:number[]}
export function tries(c:Course,events:readonly Pick<RideEvent,'type'|'index'|'jump'>[]):Try[]{
 const parts=partsOf(c),out:Try[]=[]
 for(let n=1;n<=lineTries;n++){
  const own=events.filter(e=>e.index>0&&c.g[e.index]?.k&&tryOf(c,e.index)===n),end=own.findIndex(e=>e.type===Happens.Jumped&&e.index===n*parts);if(end<0)continue
  const mine=own.slice(0,end+1),stop=mine.some(e=>e.type===Happens.Refusal||e.type===Happens.RunOut),rail=mine.some(e=>e.type===Happens.Rail)
  // A horse counts the stride in which he leaves the ground, a rider does not.
  const strides=mine.filter(e=>e.type===Happens.Jumped&&c.g[e.index].part<2&&e.index>(n-1)*parts+1).map(e=>(e.jump?.strides??1)-1)
  out.push({n,right:!stop&&!rail,...(rail?{rail}:{}),...(stop?{stop}:{}),strides})
 }
 return out
}
export function lined(c:K.Career,w:Waits,events:readonly RideEvent[]):{list:Try[],fact:Ring}{
 const list=tries(w.course,events);worn(w.h,w.course)
 return {list,fact:{k:'ring',what:'line',at:K.now(c),h:w.h.id,place:w.show.place,course:w.there.id,from:w.line.from,to:w.line.to,n:list.filter(t=>t.right).length,of:lineTries}}
}
// At the show: the line of this course that you rode at home, if there is one.
export function knownLine(c:K.Career,m:Memory,there:Course):Ring|undefined{
 const at=K.now(c);return rings(m).filter(f=>f.what==='line'&&f.at<=at&&f.at>=at-8&&f.course===there.id).at(-1)
}
// For the test: the measures of the line here and there.
export const same=(w:Waits)=>[measuresOf(w.there,w.line.from,w.line.to),measuresOf(w.course,1,partsOf(w.course))] as const
