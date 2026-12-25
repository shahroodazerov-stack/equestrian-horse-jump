// A week at home is one of the trainer's exercises, chosen by what went wrong at the last
// show: one skill, five tries, a minute and a quarter (content/exercises.ts). Reached, the horse brings something to the next show and has it until
// that show is over. Not reached, it was a ride: a little freshness and nothing else.
//
//   session(c,m,h)                      the ride, or nothing if there is no reason for one
//   trained(c,m,h,id,events,result)     what came of it, and it is written down
//
// Nobody has to. A week without it is an ordinary week, and nothing is lost by leaving
// it out.
import {answers,homeRide,needs,skills,tries,type Skill,type Told} from '../../content/exercises'
import * as T from '../../content/season-training'
import {cityName} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import {places} from '../../content/season-plan'
import {Ends} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
import {stamp} from '../rivals'
import type * as K from '../career'
import type {Memory,Result,Round} from './facts'
import {ownBody} from '../ride/core'
import {measured,strain} from './riding'
import {sum} from '../training/words'
import {eases,mend} from './hand/habit'
import {eased} from './recall/rules'

// On the horse: what it was ridden for, in which week, and whether it was reached.
export type Drilled={k:Drill,at:number,ok?:1}
export type Drill=Skill
export const drills=skills
// What it is good for, in points of the character, and only at the next show. The riding
// has no trait that makes a horse quicker, so a ride against the clock gives what lets
// you ride faster: rails that stay up. Measured by tools/career/drills.ts, see
// docs/career.md.
export const gift:Record<Drill,Partial<Record<keyof Mount,number>>>={oxer:{power:8},double:{care:8},late:{stamina:16},water:{courage:14,trust:6},turn:{care:8},calm:{trust:14,courage:6},line:{care:8},distance:{care:8}}
export const drilled=(m:Mount,d?:Drilled):Mount=>{if(!d?.ok)return m;const out={...m};for(const [k,n] of Object.entries(gift[d.k]))out[k as keyof Mount]=Math.min(100,out[k as keyof Mount]+n!);return out}
// Weeks after which nobody speaks of that show any more.
const fades=5

// --- Why ------------------------------------------------------------------------------------
type Reason={k:Drill,z:number,of:T.Cause,o:Omit<T.Why,'city'>}
// The last show of this horse. The worst thing first: not home, a stop, then whatever
// had the most rails, then a jump-off that was lost by time.
// Out twice on one weekend: the last one counts, and one with a known fence before that,
// as in what Hanneke says on Monday (content/story/scenes.ts).
const placeOf=(q:Round)=>q.fell??(q.end===Ends.WrongFence||q.end===Ends.TimeLimit?undefined:q.stops?.at(-1))
export function reason(rounds:readonly Round[],results:readonly Result[]):Reason|undefined{
 const list:Reason[]=[],rails=rounds.flatMap(q=>q.rails??[]),stops=rounds.flatMap(q=>q.stops??[]),add=(k:Drill,of:T.Cause,n:number,z:number)=>{if(n)list.push({k,z,of,o:{n}})}
 const outs=rounds.filter(q=>q.end!==Ends.Complete&&q.end!==Ends.Withdrawn),out=outs.filter(placeOf).at(-1)??outs.at(-1),wet=stops.filter(q=>q.kind==='water').length
 add('water','water',wet,9+wet)
 // A wrong fence and the time limit have no fence of their own: 0, and the words leave it out.
 if(out&&!wet)list.push({k:'calm',z:8,of:'out',o:{n:placeOf(out)?.n??0}})
 else if(!wet&&stops.length)add('line','stop',stops.at(-1)!.n,6)
 // The way home is what lies behind the ninth fence, and the last one of all.
 const late=rails.filter(q=>q.last||q.n>9).length,early=rails.filter(q=>!q.last&&q.n<=9),of=(kind:string)=>early.filter(q=>q.kind===kind).length
 // What falls there falls to a horse that has got long and flat.
 add('calm','home',late,2*late+.3);add('oxer','oxer',of('oxer'),2*of('oxer')+.2);add('double','double',of('combination'),2*of('combination')+.1);add('distance','upright',of('upright'),2*of('upright'))
 const slow=results.filter(q=>q.pos>1&&(q.off||['speed','clock','phases'].includes(q.cls))&&q.clear&&(q.with?.s??0)<0).sort((a,b)=>b.with!.s!-a.with!.s!)[0]
 // In a jump-off time is lost in the turns, in any other class between the fences.
 if(slow)list.push({k:slow.off?'turn':'late',z:1.5,of:'slow',o:{n:slow.pos,time:-slow.with!.s!}})
 return list.sort((a,b)=>b.z-a.z)[0]
}
export type Session={id:string,course:Course,fatigue:number,why:string,goal:string,need:number,gives:string}
const tallOf=(h:K.Horse)=>Math.min(150,Math.max(100,Math.round(h.grade/5)*5))
// `soon` asks on the evening of the show already.
export function session(c:K.Career,m:Memory,h:number,l:Lang=tongue(),soon=false):Session|undefined{
 const y=c.state!,horse=y.horses.find(q=>q.id===h),now=stamp(c.season,y.week);if(!horse||y.visit&&!soon||horse.hurt||y.hurt||horse.drill?.ok&&!soon||y.horses.some(q=>q.drill?.at===now)||horse.fresh<35)return
 const rounds=m.facts.filter((f):f is Round=>f.k==='round'&&f.h===h&&f.at>=now-fades),last=rounds.at(-1);if(!last)return
 // One try for one show. The next show brings its own reason, or none.
 if((horse.drill?.at??-1)>=last.at)return
 const why=reason(rounds.filter(q=>q.at===last.at),m.facts.filter((f):f is Result=>f.k==='result'&&f.h===h&&f.at===last.at));if(!why)return
 const {k}=why,base=homeRide(k,tallOf(horse),measured>=ownBody),course:Course={...base,entry:{mount:horse.look,rider:y.rider,name:y.name,team:y.team,horse:horse.name}}
 return {id:`${k}-${now}-${h}`,course,fatigue:strain(Math.max(0,Math.min(.85,(100-horse.fresh)*.008))),why:T.why(why.of,{...why.o,city:cityName(places[last.place].city,l)},l),goal:T.goal(course.name,needs[k],tries,l),need:needs[k],gives:T.gives(k,horse.name,l)}
}

// --- What came of it --------------------------------------------------------------------------
// What counts as right is Riding's, and so is the sentence about what went wrong most.
// `say` is the one thing that went wrong most often.
export type Trained={n:number,need:number,done:boolean,gives?:string,say?:string}
export function trained(c:K.Career,m:Memory,h:number,id:string,events:readonly Told[],_result?:unknown,l:Lang=tongue()):Trained|undefined{
 const y=c.state!,horse=y.horses.find(q=>q.id===h),now=stamp(c.season,y.week),k=drills.find(q=>id===`${q}-${now}-${h}`);if(!horse||!k||horse.drill?.at===now||y.visit)return
 const course=homeRide(k,tallOf(horse),measured>=ownBody),list=answers(course,events),n=list.filter(a=>a.right).length,done=n>=needs[k],{text}=sum(course,list,measured>=ownBody)
 horse.drill={k,at:now,...(done?{ok:1 as const}:{})};if(done&&eases[k]&&horse.hand)horse.hand=mend(horse.hand,eases[k]!)
 if(done&&horse.recall&&(k==='double'||k==='oxer')){const r=eased(horse.recall,k==='double'?'double':'spread');if(r)horse.recall=r;else delete horse.recall}
 horse.fresh=Math.max(0,Math.round((horse.fresh-cost(course,horse))*10)/10)
 return {n,need:needs[k],done,...(done?{gives:T.gives(k,horse.name,l)}:{}),...(text&&list.some(a=>!a.right)?{say:text}:{})}
}
// Five sides at an easy canter: about a third of a round at a show.
const cost=(c:Course,h:K.Horse)=>c.len/130*(1.32-.5*h.fit/100)
// The show is over, and so is what it was good for.
export const spent=(h:K.Horse)=>{if(h.drill?.ok)h.drill={k:h.drill.k,at:h.drill.at}}
export const checkedDrill=(d:unknown):boolean=>{const q=d as Drilled|undefined;return !!q&&drills.includes(q.k)&&Number.isInteger(q.at)&&(q.ok===undefined||q.ok===1)}
