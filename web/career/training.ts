// A week at home is one ride of three quarters of a minute, made from what went wrong at
// the last show. Reached, the horse brings something to the next show and has it until
// that show is over. Not reached, it was a ride: a little freshness and nothing else.
//
//   session(c,m,h)                      the ride, or nothing if there is no reason for one
//   trained(c,m,h,id,events,result)     what came of it, and it is written down
//
// Nobody has to. A week without it is an ordinary week, and nothing is lost by leaving
// it out.
import {drills,homeRide,type Drill} from '../../content/home-rides'
import * as T from '../../content/season-training'
import {cityName} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import {places} from '../../content/season-plan'
import {Ends,Happens} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
import {stamp} from '../rivals'
import type * as K from '../career'
import type {Memory,Result,Round} from './facts'
import {strain} from './riding'
import type {Seen} from './weekend'

// On the horse: what it was ridden for, in which week, and whether it was reached.
export type Drilled={k:Drill,at:number,ok?:1}
// What has to be reached. Seconds to the last fence of `turn` as metres a second.
const need:Record<Drill,number>={oxer:3,double:2,late:3,water:4,turn:5,calm:5,line:5}
export const brisk=6.1
// The riding has no trait that makes a horse quicker, so a ride against the clock gives
// what lets you ride faster: rails that stay up. What it is good for, in points of the character, and only at the next show. Measured
// by tools/career/drills.ts, see docs/career.md.
export const gift:Record<Drill,Partial<Record<keyof Mount,number>>>={oxer:{power:8},double:{care:6},late:{stamina:16},water:{courage:14,trust:6},turn:{care:6},calm:{trust:14,courage:6},line:{care:6}}
export const drilled=(m:Mount,d?:Drilled):Mount=>{if(!d?.ok)return m;const out={...m};for(const [k,n] of Object.entries(gift[d.k]))out[k as keyof Mount]=Math.min(100,out[k as keyof Mount]+n!);return out}
// Weeks after which nobody speaks of that show any more.
const fades=5

// --- Why ------------------------------------------------------------------------------------
type Reason={k:Drill,z:number,o:Omit<T.Why,'city'>}
// The last show of this horse. The worst thing first: not home, a stop, then whatever
// had the most rails, then a jump-off that was lost by time.
function reason(rounds:readonly Round[],results:readonly Result[]):Reason|undefined{
 const list:Reason[]=[],rails=rounds.flatMap(q=>q.rails??[]),stops=rounds.flatMap(q=>q.stops??[]),add=(k:Drill,n:number,z:number)=>{if(n)list.push({k,z,o:{n}})}
 const out=rounds.find(q=>q.end!==Ends.Complete&&q.end!==Ends.Withdrawn),wet=stops.filter(q=>q.kind==='water').length
 add('water',wet,9+wet)
 if(out&&!wet)add('calm',(out.fell??out.stops?.at(-1)??out.rails?.at(-1))?.n??1,8)
 else if(!wet&&stops.length)add('calm',stops.at(-1)!.n,6)
 // The way home is what lies behind the ninth fence, and the last one of all.
 const late=rails.filter(q=>q.last||q.n>9).length,early=rails.filter(q=>!q.last&&q.n<=9),of=(kind:string)=>early.filter(q=>q.kind===kind).length
 add('late',late,2*late+.3);add('oxer',of('oxer'),2*of('oxer')+.2);add('double',of('combination'),2*of('combination')+.1);add('line',of('upright'),2*of('upright'))
 const slow=results.filter(q=>q.pos>1&&(q.off||['speed','clock','phases'].includes(q.cls))&&q.clear&&(q.with?.s??0)<0).sort((a,b)=>b.with!.s!-a.with!.s!)[0]
 if(slow)list.push({k:'turn',z:1.5,o:{n:slow.pos,time:-slow.with!.s!}})
 return list.sort((a,b)=>b.z-a.z)[0]
}
export type Session={id:string,course:Course,fatigue:number,why:string,goal:string,need:number,gives:string}
const seconds=(c:Course)=>Math.round(c.len*.9/brisk*2)/2
const tallOf=(h:K.Horse,k:Drill)=>Math.min(150,Math.max(100,Math.round((h.grade-(k==='calm'?10:0))/5)*5))
export function session(c:K.Career,m:Memory,h:number,l:Lang=tongue()):Session|undefined{
 const y=c.state!,horse=y.horses.find(q=>q.id===h),now=stamp(c.season,y.week);if(!horse||y.visit||horse.hurt||y.hurt||horse.drill?.ok||y.horses.some(q=>q.drill?.at===now)||horse.fresh<35)return
 const rounds=m.facts.filter((f):f is Round=>f.k==='round'&&f.h===h&&f.at>=now-fades),last=rounds.at(-1);if(!last)return
 // One try for one show. The next show brings its own reason, or none.
 if((horse.drill?.at??-1)>=last.at)return
 const why=reason(rounds.filter(q=>q.at===last.at),m.facts.filter((f):f is Result=>f.k==='result'&&f.h===h&&f.at===last.at));if(!why)return
 const {k}=why,base=homeRide(k,tallOf(horse,k)),course:Course={...base,entry:{mount:horse.look,rider:y.rider,name:y.name,team:y.team,horse:horse.name}}
 return {id:`${k}-${now}-${h}`,course,fatigue:strain(Math.max(0,Math.min(.85,(100-horse.fresh)*.008))),why:T.why(k,{...why.o,city:cityName(places[last.place].city,l)},l),goal:T.goal(k,need[k],seconds(course),l),need:need[k],gives:T.gives(k,horse.name,l)}
}

// --- What came of it --------------------------------------------------------------------------
// Counted from the events of the ride. The page can ask it after every fence.
export function counted(k:Drill,c:Course,events:readonly Seen[]):number{
 const over=new Map<number,{touch:boolean,rail:boolean,shy:boolean,good:boolean,done:number}>(),at=(i:number)=>{let q=over.get(i);if(!q)over.set(i,q={touch:false,rail:false,shy:false,good:false,done:0});return q},fence=(i:number)=>!!c.g[i]?.k
 let near=-1,began=0
 for(const e of events){
  const i=fence(e.index)?e.index:near;if(fence(e.index))near=e.index
  const tick=(e as {tick?:number}).tick??0
  if(e.type===Happens.Start)began=tick
  if(i<0)continue
  if(e.type===Happens.Rattle)at(i).touch=true
  else if(e.type===Happens.Rail||e.type===Happens.Water){at(i).touch=at(i).rail=true}
  else if(e.type===Happens.Jumped){if(e.jump?.call==='right'&&Math.abs(e.jump.off??0)<=.25)at(i).good=true}
  else if(([Happens.RunOut,Happens.Refusal] as number[]).includes(e.type))at(i).shy=true
  else if(e.type===Happens.Cleared)at(i).done=(tick-began)/120||.01
 }
 const list=c.g.map((g,i)=>({g,q:over.get(i)})).filter(o=>o.g.k),n=(ok:(o:typeof list[number])=>boolean)=>list.filter(o=>o.q?.done&&ok(o)).length
 switch(k){
  case 'oxer':return n(o=>o.g.l>0&&o.g.k===1&&!o.q!.touch)
  case 'double':return [...new Set(list.filter(o=>o.g.part).map(o=>o.g.num))].filter(num=>list.every(o=>o.g.num!==num||!!o.q?.done&&!o.q.touch)).length
  case 'late':return list.slice(-3).filter(o=>o.q?.done&&!o.q.touch).length
  case 'turn':return n(o=>o.q!.done<=seconds(c)&&!o.q!.rail)
  case 'water':case 'calm':return list.reduce((o,p)=>{const row=p.q?.done&&!p.q.shy&&!p.q.touch?o.row+1:0;return {row,best:Math.max(o.best,row)}},{row:0,best:0}).best
  case 'line':return n(o=>o.q!.good)
 }
}
export type Trained={n:number,need:number,done:boolean,gives?:string}
export function trained(c:K.Career,m:Memory,h:number,id:string,events:readonly Seen[],_result?:unknown,l:Lang=tongue()):Trained|undefined{
 const y=c.state!,horse=y.horses.find(q=>q.id===h),now=stamp(c.season,y.week),k=drills.find(q=>id===`${q}-${now}-${h}`);if(!horse||!k||horse.drill?.at===now||y.visit)return
 const course=homeRide(k,tallOf(horse,k)),n=Math.min(need[k],counted(k,course,events)),done=n>=need[k]
 horse.drill={k,at:now,...(done?{ok:1 as const}:{})};horse.fresh=Math.max(0,Math.round((horse.fresh-cost(course,horse))*10)/10)
 return {n,need:need[k],done,...(done?{gives:T.gives(k,horse.name,l)}:{})}
}
// About as much as half a round at a show.
const cost=(c:Course,h:K.Horse)=>(c.len/90+c.g.filter(g=>g.k).length*.42)*.7*(1.32-.5*h.fit/100)
// The show is over, and so is what it was good for.
export const spent=(h:K.Horse)=>{if(h.drill?.ok)h.drill={k:h.drill.k,at:h.drill.at}}
export const checkedDrill=(d:unknown):boolean=>{const q=d as Drilled|undefined;return !!q&&drills.includes(q.k)&&Number.isInteger(q.at)&&(q.ok===undefined||q.ok===1)}
export {need as needs}
