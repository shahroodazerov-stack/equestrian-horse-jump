// The weekend of a show, from the first warm-up to the last class, and what each
// part gives to the next. Plain values in, plain values out: web/career.ts asks
// this file who is chosen and who starts when, web/career/desk.ts puts it
// together for the pages. The words are in content/season-weekend.ts.
//
//   warm-up      the horse goes in with a little more trust, a hot one quieter
//   opening      the horse knows the ring, and you know which fence falls
//   qualifier    you start late in the big class and know what has to be beaten
//
// Nothing here takes anything away from those who leave it out.
import {sundayOf} from '../../content/sunday'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {cut,shortened} from '../../content/jumpoff'
import {places,type Show} from '../../content/season-plan'
import {Ends,Happens,type Jump} from '../../content/ride-events'
import {dice} from '../../content/people'
import type {Course} from '../../content/courses'
import type {Mount} from '../../content/horse'
import type {Asks,Goal,GoalKind,Lesson,Much,Reason,Role,Sort} from '../../content/season-weekend'
import {turned,standings,type Class,type Kind,type Row} from '../contest'
import {judgeJump} from '../show'
import type {Round} from './facts'
import {asks,loads,reasonOf,type Ask} from './ring'

export {muches,type Much} from '../../content/season-weekend'

// --- What is ridden -----------------------------------------------------------
const great:Kind[]=['grandprix','final','championship','ride','combined'],open:Kind[]=['speed','clock','phases','jumpoff']
// The class the weekend is for: the last great one a horse of yours may start in,
// or the small Grand Prix, or failing that the highest there is.
export function bigOf(list:readonly Class[],can:(i:number)=>boolean=()=>true):number{
 const may=list.map((_,i)=>i).filter(can),pick=(ok:(k:Class)=>boolean)=>may.filter(i=>ok(list[i])).at(-1)
 return pick(k=>great.includes(k.kind))??pick(k=>!!k.back)??pick(k=>!!k.upto)??[...may].sort((a,b)=>list[b].tall-list[a].tall||b-a)[0]??-1
}
// The class on an earlier day that decides the order of start.
export function qualifierOf(list:readonly Class[],i:number):number{
 const k=list[i];if(!k||!(k.kind==='grandprix'||k.kind==='final'||k.upto||k.back))return -1
 for(let j=i-1;j>=0;j--)if(list[j].day<k.day&&open.includes(list[j].kind)&&!list[j].upto&&!list[j].back)return j
 return -1
}
export function roleOf(list:readonly Class[],i:number,big:number):Role{
 const k=list[i];return i===big||great.includes(k.kind)?'big':k.kind==='nations'?'team':i===qualifierOf(list,big)?'qualifier':i===0?'opening':'more'
}
export function chosen(list:readonly Class[],i:number,much:Much|undefined,can:(i:number)=>boolean=()=>true):boolean{
 if(!much||much==='all')return true
 // Where the Grand Prix has a line, the class before it belongs to it.
 const big=bigOf(list,can);return i===big||!!list[big]?.seats&&i===qualifierOf(list,big)||much==='main'&&(i===qualifierOf(list,big)||['nations','derby','final','grandprix'].includes(list[i].kind))
}

// --- The order of start -------------------------------------------------------
// Those who did not ride the qualifier go first, in the order they were drawn.
// Then the others from the last to the first of it. `mine` is your place in it:
// 0 without one, below 0 for a round that was not finished.
export function lineUp(rows:readonly Row[],before:readonly Row[],q:Class,lot:number):{rows:Row[],at:number,place:number}{
 const board=standings(q,before),rank=new Map(board.map((b,n)=>[b.row.id,n])),me=board.find(b=>!b.row.id)
 const out=[...rows].map((r,n)=>({r,n,z:rank.get(r.id)})).sort((a,b)=>(b.z??1e6)-(a.z??1e6)||a.n-b.n),fresh=out.filter(o=>o.z===undefined).length
 return {rows:out.map(o=>o.r),at:me?fresh+out.slice(fresh).filter(o=>o.z!>rank.get(0)!).length:Math.floor(lot*(fresh+1)),place:me?.place??0}
}
// What those before you have done: how many went, how many were clear, and the
// time to beat where one decides.
export function target(line:readonly Row[],stage:number,timed:boolean):{gone:number,clear:number,time?:number}{
 const ran=line.slice(0,Math.max(0,line.findIndex(q=>!q.id))).map(q=>q.r[stage]).filter(Boolean),clear=ran.filter(r=>!r[0]&&!r[2]),best=Math.min(...clear.map(r=>r[1]))
 return {gone:ran.length,clear:clear.length,...(timed&&clear.length?{time:best}:{})}
}

// --- What the ring shows --------------------------------------------------------
// The fence that most had down in a class, what it asks, and which fence of the
// big class asks the same.
export function lesson(course:Course,falls:Record<number,number>|undefined,of:number,big?:{course:Course,day:number}):Lesson|undefined{
 const list=asks(course),top=list.filter(q=>falls?.[q.i]).sort((a,b)=>falls![b.i]-falls![a.i]||a.i-b.i)[0];if(!top||falls![top.i]<2)return
 const why=reasonOf(top)
 let then:Lesson['then']
 if(big){
  // The same ground plan, whatever its height, has the same fence again.
  const base=(id:string)=>id.replace(/h\d+/,''),far=asks(big.course),same=base(big.course.id)===base(course.id),heavy=loads(big.course)
  const f=same?far.find(q=>q.num===top.num&&q.part===top.part):why==='plain'?undefined:far.filter(q=>reasonOf(q)===why).sort((a,b)=>heavy.get(b.i)!-heavy.get(a.i)!||a.i-b.i)[0]
  if(f)then={fence:f.num,...(f.part?{part:f.part}:{}),day:big.day,...(same?{same:1 as const}:{})}
 }
 return {fence:top.num,...(top.part?{part:top.part}:{}),down:falls![top.i],of,asks:why,...(why==='line'?{strides:strides(top)}:{}),...(then?{then}:{})}
}
// Metres between two fences in strides: half a jump at each end, 3.65 m a stride.
const strides=(q:Ask)=>Math.max(1,Math.round((q.since-3.6)/3.65))

// --- The warm-up ------------------------------------------------------------------
// A few fences of the venue, lower than the class and not on a line that is
// ridden that day: the short track cut from one of its courses, mirrored if need be.
export function ringOf(show:Show,season:number,k:Class):Course|undefined{
 const at=places[show.place];if(at.land||at.site===undefined||k.kind==='ride'||k.kind==='combined')return
 const [grand,,classic]=coursesAt(at.site),x=turned(show,season),tall=Math.max(100,Math.min(135,Math.round((Math.min(k.tall,155)-20)/5)*5)),small=k.kind==='grandprix'&&show.level>1?classic:grand
 const base=[small,classic,grand].find(shortened);return base&&raised(cut(base),tall,!((k.upto||k.back)&&!sundayOf(coursesAt(at.site))?!x:x))
}
type Sorts=Record<Sort|'fences'|'doubles'|'lines',number>
const sortOf=(c:Course,i:number):Sort|undefined=>{const g=c.g[i];return !g?.k||g.alt?undefined:g.k===2||g.k===6?'water':g.k!==1?undefined:g.l?'oxer':'upright'}
export function sorts(c:Course):Sorts{
 const out:Sorts={upright:0,oxer:0,water:0,fences:0,doubles:0,lines:0}
 for(const q of asks(c)){out.fences++;const s=sortOf(c,q.i);if(s)out[s]++;if(q.part===1)out.doubles++;else if(!q.part&&q.since<=22)out.lines++}
 return out
}
// What Hanneke asks for: what this horse got wrong lately, then what kind of
// horse it is, then what the class is made of. Three goals, two on a short ring.
export type Before={ring:Course,course:Course,tall:number,mount:Pick<Mount,'temper'|'courage'|'care'>,rounds:readonly Round[],city:(place:string)=>string,seed:number}
export function goalsOf(o:Before):Goal[]{
 const has=sorts(o.ring),next=sorts(o.course),m=o.mount,last=o.rounds.slice(-8),list:{g:Goal,z:number}[]=[],r=dice(o.seed,'warm'),add=(z:number,k:GoalKind,n:number,why:Reason,of?:Sort)=>{list.push({z:z+r()*.4,g:{k,...(of?{of}:{}),n,why}})}
 const rails=last.flatMap(q=>q.rails??[]).slice(-6),fell=(k:string)=>rails.filter(q=>q.kind===k).length,all=rails.length
 const wet=[...last].reverse().find(q=>[...q.stops??[],...q.fright??[]].some(s=>s.kind==='water'))
 const three=(n:number)=>Math.max(1,Math.min(3,n-(n>3?1:0)))
 if(has.water)wet?add(6,'calm',1,{k:wet.stops?.some(s=>s.kind==='water')?'stopped':'looked',place:o.city(wet.place)},'water'):add(next.water?3:.5,'calm',1,next.water?{k:'waterAhead'}:{k:'height',tall:o.tall},'water')
 else if(m.courage<42)add(2+(42-m.courage)*.08,'calm',Math.max(2,Math.round(has.fences*.7)),{k:'shy'})
 if(has.upright){const n=fell('upright');add(n?2.2+3*n/all:1.6,'spot',three(has.upright),n?{k:'rails',of:'upright',n,all}:{k:'height',tall:o.tall},'upright')}
 else add(1.6,'spot',3,{k:'height',tall:o.tall})
 if(has.oxer){const n=fell('oxer'),hot=m.temper>60;add(n?2.1+3*n/all:hot?2+(m.temper-60)*.06:next.oxer?1.4+next.oxer*.08:.6,'quiet',1,n&&!hot?{k:'rails',of:'oxer',n,all}:hot?{k:'hot'}:{k:'ahead',what:'oxer',n:next.oxer},'oxer')}
 else if(m.temper>60&&has.upright)add(2+(m.temper-60)*.06,'quiet',1,{k:'hot'},'upright')
 if(has.doubles){const n=fell('combination');add(n?2.2+3*n/all:next.doubles?1.3+next.doubles*.2:.4,'double',1,n?{k:'rails',of:'combination',n,all}:{k:'ahead',what:'double',n:next.doubles})}
 if(has.fences>5){const loose=m.care<45;add(loose?2+(45-m.care)*.08:next.lines?1+next.lines*.1:.3,'clean',has.fences>7?5:4,loose?{k:'careless'}:{k:'ahead',what:'line',n:next.lines})}
 return list.filter(q=>q.g.why.k!=='ahead'||q.g.why.n>0).sort((a,b)=>b.z-a.z).slice(0,has.fences>5?3:2).map(q=>q.g)
}
// The part of an event that is read here. A RideEvent of any revision fits.
export type Seen={type:number,index:number,value?:number,approach?:number[],jump?:Partial<Jump>}
export type Met={n:number,of:number,met:boolean}
// Metres a second at take-off that still count as a quiet canter: half the jumps
// of a good rider over such a ring are below it, and a rider who only holds one
// pace is not. A good distance is one within twenty centimetres of the best spot.
export const quiet=5.7
// How far each goal has come, from the events so far: the page can ask it after
// every fence. A jump is judged by its report, and by the approach in a ride from
// before there were reports.
export function count(goals:readonly Goal[],c:Course,events:readonly Seen[]):Met[]{
 const over=new Map<number,{good:boolean,slow:boolean,loud:boolean,shy:boolean,done:boolean}>(),at=(i:number)=>{let q=over.get(i);if(!q)over.set(i,q={good:false,slow:false,loud:false,shy:false,done:false});return q}
 let row=0,best=0,near=-1
 const order=asks(c),fence=(i:number)=>!!c.g[i]?.k&&!c.g[i].alt,lost=(i:number)=>{if(i>=0)at(i).loud=true;row=0}
 for(const e of events){
  const i=fence(e.index)?e.index:near;if(fence(e.index))near=e.index
  switch(e.type){
   case Happens.TakeOff:{const q=at(i),v=e.jump?.forward??e.approach?.[0];if(v!==undefined)q.slow=v<=quiet;if(e.approach&&!e.jump)q.good=judgeJump(e.approach,c.g[i]?.w??4).grade>=2;break}
   case Happens.Jumped:if(e.jump?.call)at(i).good=e.jump.call==='right'&&Math.abs(e.jump.off??0)<=.2;break
   case Happens.Rattle:case Happens.Rail:case Happens.Water:lost(i);break
   case Happens.Refusal:at(i).shy=true;at(i).done=false;row=0;break
   case Happens.Look:case Happens.Spook:case Happens.RunOut:at(i).shy=true;break
   case Happens.Cleared:{const q=at(i);q.done=true;if(!q.loud)best=Math.max(best,++row);break}
  }
 }
 const done=(ok:(q:NonNullable<ReturnType<typeof over.get>>,i:number)=>boolean,of?:Sort)=>order.filter(q=>{const o=over.get(q.i);return o?.done&&(!of||sortOf(c,q.i)===of)&&ok(o,q.i)}).length
 return goals.map((g):Met=>{
  let n=0
  switch(g.k){
   case 'spot':n=done(q=>q.good,g.of);break
   case 'quiet':n=done(q=>q.slow&&!q.loud,g.of);break
   case 'calm':n=done(q=>!q.shy,g.of);break
   case 'clean':n=best;break
   case 'double':{const parts=order.filter(q=>q.part);n=[...new Set(parts.map(q=>q.num))].filter(m=>parts.every(q=>{const o=over.get(q.i);return q.num!==m||!!o?.done&&!o.loud})).length;break}
  }
  return {n:Math.min(n,g.n),of:g.n,met:n>=g.n}
 })
}
export const finished=(status:number)=>status===Ends.Complete

// --- What it means for the ride -----------------------------------------------------
// Points out of a hundred, for the rest of the day. `n` goals were met.
export const warmth=(n:number,temper:number)=>({trust:Math.min(6,2*n),temper:-Math.min(Math.max(0,Math.round(temper)-50),3*Math.min(3,n))||0})
// A horse that has been round this ring at this show knows what stands there.
export const knows=5
export function today(m:Mount,o:{met?:number,been?:boolean}):Mount{
 const g=warmth(o.met??0,m.temper),within=(n:number)=>Math.max(0,Math.min(100,n))
 return {...m,trust:within(m.trust+g.trust),temper:within(m.temper+g.temper),courage:within(m.courage+(o.been?knows:0))}
}
export type {Asks,Goal,Lesson,Role}
