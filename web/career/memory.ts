// Questions to the facts. Everything here is worked out when it is asked and
// nothing is stored, so a feeling can always be explained by what happened.
import {calendar,places,type Show} from '../../content/season-plan'
import {Ends} from '../../content/ride-events'
import type {Course,Gate} from '../../content/courses'
import {answers} from '../../content/story/answers'
import {classes,courseOf,kinds,type Class} from '../contest'
import {pages} from './notebook'
import {year} from './year'
import {blank,cast,dreams,riders,type Fact,type FactOf,type FenceKind,type Known,type Memory,type Result,type Rider,type Round,type Said,type Spot,type Theirs,type Trade,type Vow,type Who} from './facts'

// --- Time --------------------------------------------------------------------
export const seasonOf=(at:number)=>Math.floor(at/52),weekOf=(at:number)=>at%52
export const weeksSince=(at:number,now:number)=>now-at
// Newest first is what people think of, so most lists here come that way.
// The same list is asked a thousand times between two facts, so it is sorted
// once by kind and by horse. A new fact, or a list cut short, sorts it again.
type Shelf={n:number,a?:Fact,z?:Fact,by:Map<string,Fact[]>}
const shelves=new WeakMap<Fact[],Shelf>(),none:Fact[]=[]
function shelf(m:Memory,key:string):Fact[]{
 const l=m.facts;let s=shelves.get(l)
 if(!s||s.n!==l.length||s.a!==l[0]||s.z!==l.at(-1)){
  s={n:l.length,a:l[0],z:l.at(-1),by:new Map()};const put=(k:string,f:Fact)=>{const q=s!.by.get(k);if(q)q.push(f);else s!.by.set(k,[f])}
  for(const f of l){put(f.k,f);if(f.k==='round'||f.k==='result')put(f.k+f.h,f)}
  shelves.set(l,s)
 }
 return s.by.get(key)??none
}
export const all=<K extends Fact['k']>(m:Memory,...k:K[]):readonly FactOf<K>[]=>(k.length===1?shelf(m,k[0]):m.facts.filter(f=>(k as string[]).includes(f.k))) as FactOf<K>[]
export const latest=<X extends Fact>(list:readonly X[],ok:(f:X)=>unknown=()=>true):X|undefined=>list.filter(f=>ok(f)).at(-1)
const same=(a:{at:number,place:string,cls:string,tall:number},b:{at:number,place:string,cls:string,tall:number})=>a.at===b.at&&a.place===b.place&&a.cls===b.cls&&a.tall===b.tall

// --- Rounds ------------------------------------------------------------------
export type Asked={h?:number,from?:number,to?:number,place?:string,stage?:number}
export const rounds=(m:Memory,q:Asked={})=>(shelf(m,'round'+(q.h??'')) as Round[]).filter(f=>(q.from===undefined||f.at>=q.from)&&(q.to===undefined||f.at<=q.to)&&(!q.place||f.place===q.place)&&(q.stage===undefined||f.stage===q.stage))
export const results=(m:Memory,q:Asked={})=>(shelf(m,'result'+(q.h??'')) as Result[]).filter(f=>(q.from===undefined||f.at>=q.from)&&(q.to===undefined||f.at<=q.to)&&(!q.place||f.place===q.place))
export const done=(r:Round)=>r.end===Ends.Complete,clear=(r:Round)=>done(r)&&!r.faults
export const resultOf=(m:Memory,r:Round)=>results(m,{h:r.h,from:r.at,to:r.at}).find(f=>same(f,r))
export const roundsOf=(m:Memory,q:Result)=>rounds(m,{h:q.h,from:q.at,to:q.at}).filter(f=>same(f,q))
// The show and the class a fact speaks of. The calendar never changes for a
// season that has begun, so the course can be built again years later.
export const showOf=(f:{at:number,place:string}):Show|undefined=>calendar(Math.max(1,seasonOf(f.at))).find(s=>s.week===weekOf(f.at)&&s.place===f.place)
export const classOf=(s:Show,cls:string,tall:number):Class|undefined=>{const list=classes(s).filter(c=>c.kind===cls);return list.find(c=>c.tall===tall)??list[0]}
export function courseFor(f:{at:number,place:string,cls:string,tall:number,stage?:number}):Course|undefined{
 try{const s=showOf(f),c=s&&classOf(s,f.cls,f.tall);return s&&c?courseOf(s,seasonOf(f.at),c,f.stage??0):undefined}catch{return}
}
// A round tells what went wrong, not what else stood there. That comes from the course.
export const kindOf=(g:Gate):FenceKind=>g.k===2||g.k===6?'water':g.part?'combination':g.l?'oxer':'upright'
export function spots(c:Course):Spot[]{
 const list=c.g.filter(g=>g.k&&!g.alt)
 return list.map((g,i)=>({n:g.num,kind:kindOf(g),...(g.part?{part:g.part}:{}),...(i?{}:{first:1 as const}),...(i===list.length-1?{last:1 as const}:{})}))
}
// Asked again and again about the same rounds, so what stood there is remembered.
const stood=new Map<string,Spot[]>()
export function has(f:{at:number,place:string,cls:string,tall:number,stage?:number},kind:FenceKind){
 const key=[f.at,f.place,f.cls,f.tall,f.stage??0].join();let list=stood.get(key)
 if(!list){const c=f.cls==='ride'?undefined:courseFor(f);list=c&&c.mode!==2?spots(c):[];if(stood.size>4000)stood.clear();stood.set(key,list)}
 return list.filter(s=>s.kind===kind)
}
const hit=(list:Spot[]|undefined,s:Spot)=>!!list?.some(q=>q.n===s.n&&(q.part??0)===(s.part??0))
// How far a round got. Who retires without a stop has ridden to an unknown fence.
const reached=(r:Round,s:Spot)=>done(r)||(r.stops?.length?s.n<=Math.max(...r.stops.map(q=>q.n)):false)
export type Passage='clean'|'touched'|'stopped'|'not reached'|'none'
// What became of all fences of one kind in one round.
export function passage(r:Round,kind:FenceKind):Passage{
 if(r.stops?.some(s=>s.kind===kind))return 'stopped'
 if(r.rails?.some(s=>s.kind===kind))return 'touched'
 const there=has(r,kind);if(!there.length)return 'none'
 return there.every(s=>reached(r,s)&&!hit(r.rails,s)&&!hit(r.stops,s))?'clean':'not reached'
}

// --- What a horse minds --------------------------------------------------------
// `stops` are the rounds in which it stopped, oldest first. `clean` are the
// rounds since the last of them that went over every fence of the kind.
export type Fear={kind:FenceKind,h:number,stops:Round[],times:number,clean:Round[],healed?:Round}
export function fear(m:Memory,h:number,kind:FenceKind):Fear{
 const list=rounds(m,{h}),stops=list.filter(r=>r.stops?.some(s=>s.kind===kind)),last=stops.at(-1)
 const clean=last?list.slice(list.indexOf(last)+1).filter(r=>passage(r,kind)==='clean'):[]
 return {kind,h,stops,times:stops.reduce((n,r)=>n+r.stops!.filter(s=>s.kind===kind).length,0),clean,...(stops.length>1&&clean.length?{healed:clean[0]}:{})}
}
export const fenceKinds=['water','combination','oxer','upright','timber','brush','bank','ford'] as const satisfies readonly FenceKind[]
export const fears=(m:Memory,h:number)=>fenceKinds.map(k=>fear(m,h,k)).filter(f=>f.stops.length).sort((a,b)=>b.stops.length-a.stops.length)

// --- Runs and first times --------------------------------------------------------
const run=<X>(list:X[],ok:(x:X)=>boolean)=>{let n=0;while(n<list.length&&ok(list[list.length-1-n]))n++;return n}
export const clears=(m:Memory,h?:number)=>run(rounds(m,{h,stage:0}),clear)
export const stopping=(m:Memory,h?:number)=>run(rounds(m,{h,stage:0}),r=>!!r.stops?.length||r.end===Ends.Disobedience)
export const firstStart=(m:Memory,h?:number)=>rounds(m,{h})[0]
export const firstWin=(m:Memory,h?:number)=>results(m,{h}).find(f=>f.pos===1)
export const firstClear=(m:Memory,tall:number,h?:number)=>rounds(m,{h,stage:0}).find(r=>r.tall>=tall&&clear(r))
export const firstAt=(m:Memory,level:number)=>rounds(m).find(r=>r.level===level)
export const firstHere=(m:Memory,place:string)=>rounds(m,{place})[0]

// --- Jump-offs ------------------------------------------------------------------
export const against=(f:{cls:string,stage?:number})=>(f.cls==='grandprix'||f.cls==='jumpoff')
// One rail in the last round, and it was the difference. `last` asks for the last fence.
export function railed(m:Memory,q:Asked&{last?:boolean}={}):{round:Round,result:Result,spot:Spot}[]{
 return rounds(m,q).filter(r=>against(r)&&r.stage>0&&done(r)&&r.rails?.length===1).flatMap(round=>{
  const result=resultOf(m,round),spot=round.rails![0]
  return result&&result.pos>1&&(!q.last||spot.last)?[{round,result,spot}]:[]
 })
}

// --- The three ------------------------------------------------------------------
// `ahead` is 1 when you were in front of them. `s` and `f` as in the facts:
// above 0 is yours.
export type Meeting={fact:Result,who:Rider,you:number,they:number,ahead:number,s?:number,f?:number}
export const meetings=(m:Memory,who?:Rider,from=0,to=Infinity):Meeting[]=>results(m,{from,to}).flatMap(fact=>(fact.cast??[]).filter(c=>!who||c.who===who).map(c=>({fact,who:c.who,you:fact.pos,they:c.pos,ahead:fact.pos===c.pos?0:!c.pos?1:!fact.pos?-1:fact.pos<c.pos?1:-1,...(c.s!==undefined?{s:c.s}:{}),...(c.f!==undefined?{f:c.f}:{})})))
export const score=(list:Meeting[])=>({you:list.filter(q=>q.ahead>0).length,they:list.filter(q=>q.ahead<0).length})
export const closest=(list:Meeting[])=>list.filter(q=>q.s!==undefined&&q.ahead&&!q.f).sort((a,b)=>Math.abs(a.s!)-Math.abs(b.s!))[0]
export const theirs=(m:Memory,who:Rider,from=0)=>all(m,'theirs').filter((f:Theirs)=>f.who===who&&f.at>=from)

// --- Horses ----------------------------------------------------------------------
export const horse=(m:Memory,h?:number):Known|undefined=>h===undefined?undefined:m.horses[h]
export const trades=(m:Memory,h?:number)=>all(m,'trade').filter(f=>h===undefined||f.h===h)
export const left=(m:Memory,h:number)=>latest(trades(m,h),f=>['sold','gone','retired'].includes(f.what))
// Tomek counts the horses in his care: nine before you, and yours in the order they came.
export const notebook=(m:Memory,h:number)=>9+Object.keys(m.horses).map(Number).filter(k=>k<=h&&!trades(m,k).some(f=>f.what==='gone')).length

// At national and one-star shows Halvard rides a young horse, and rides for the
// round and not for the clock. To have been in front of him there counts for nothing.
export const earnest=(m:Memory,from=0,to=1e9)=>meetings(m,'halvard',from,to).filter(q=>q.fact.level>1)

// --- Promises ---------------------------------------------------------------------
export const settled=(m:Memory,v:Vow)=>all(m,'kept','broke').find(f=>f.vow===v.id)
export const vows=(m:Memory,to?:Who,what?:string)=>all(m,'vow').filter(v=>(!to||v.to===to)&&(!what||v.what===what))
// A date that was moved in time is not broken. The new one stands in its place.
export const moved=(m:Memory,v:Vow)=>v.h!==undefined&&v.to==='philippa'&&vows(m,v.to,v.what).some(w=>w.h===v.h&&w.id>v.id)
export const open=(m:Memory,to?:Who,what?:string)=>vows(m,to,what).filter(v=>!settled(m,v)&&!moved(m,v))
export const overdue=(m:Memory,now:number,to?:Who)=>open(m,to).filter(v=>v.until<now)

// --- What was said -----------------------------------------------------------------
export const said=(m:Memory,scene?:string,answer?:number)=>all(m,'said').filter((f:Said)=>(!scene||f.scene===scene)&&(answer===undefined||f.answer===answer))

// --- Warmth ------------------------------------------------------------------------
// From −10 to 10. Each reason fades with its own speed: `half` is the number of
// weeks after which half of it is left. Luana is over a defeat in three weeks.
// Tomek counts a sale for a year and a half.
export type Reason={n:number,why:string,fact:Fact}
const half:Record<Who,number>={hanneke:36,tomek:30,philippa:40,halvard:14,luana:5,valentin:52}
type Rule={who:Who,why:string,n:number,half?:number,find:(m:Memory,now:number)=>Fact[]}
const tired=62
const bad=(r:Round)=>!!r.stops?.length||r.faults>8
// A horse that goes back to its owner was not sold by you.
const parted=(m:Memory,f:Trade)=>f.what==='sold'&&!m.horses[f.h]?.owner
const liked=(m:Memory,f:Trade)=>parted(m,f)&&rounds(m,{h:f.h}).filter(r=>r.stage===0&&r.faults<=4&&done(r)).length>3
const words=(m:Memory,to:Who,how:'kept'|'broke')=>all(m,'kept','broke').filter(k=>k.k===how&&all(m,'vow').some(v=>v.id===k.vow&&v.to===to&&['under','few','last'].includes(v.what)))
const athome=(m:Memory,who:Rider,won:0|1)=>all(m,'ring').filter(f=>f.what==='guest'&&f.won===won&&f.who===m.ids[who])
const rules:Rule[]=[
 {who:'hanneke',why:'rested',n:1.4,find:m=>all(m,'home').filter(f=>f.rested?.length&&f.open)},
 {who:'hanneke',why:'retired',n:1.6,find:m=>rounds(m).filter(r=>r.end===Ends.Retired&&(bad(r)||r.faults>3))},
 {who:'hanneke',why:'healed',n:1.5,find:m=>Object.keys(m.horses).flatMap(h=>fears(m,+h).flatMap(f=>f.healed?[f.healed]:[]))},
 {who:'hanneke',why:'tired',n:-2,find:m=>rounds(m,{stage:0}).filter(r=>r.fresh<tired)},
 {who:'hanneke',why:'sold',n:-2.6,half:52,find:m=>trades(m).filter(f=>liked(m,f))},
 // What you said about a horse of your own, and stood by. They hold it against you for less long than an owner.
 {who:'hanneke',why:'kept',n:1.6,find:m=>words(m,'hanneke','kept')},
 {who:'hanneke',why:'broke',n:-2,find:m=>words(m,'hanneke','broke')},
 {who:'tomek',why:'kept',n:3,find:m=>words(m,'tomek','kept')},
 {who:'tomek',why:'broke',n:-1.6,find:m=>words(m,'tomek','broke')},
 {who:'tomek',why:'rested',n:.8,find:m=>all(m,'home').filter(f=>f.rested?.length)},
 {who:'tomek',why:'sold',n:-3,half:78,find:m=>trades(m).filter(f=>parted(m,f))},
 {who:'tomek',why:'old',n:4,half:300,find:m=>trades(m).filter(f=>f.what==='retired')},
 {who:'tomek',why:'soon',n:-1,find:m=>rounds(m,{stage:0}).filter(r=>r.fresh<70&&rounds(m,{h:r.h,from:r.at-1,to:r.at-1}).length>0)},
 {who:'philippa',why:'kept',n:4,find:m=>all(m,'kept','broke').filter(k=>k.k==='kept'&&all(m,'vow').some(v=>v.id===k.vow&&v.to==='philippa'))},
 {who:'philippa',why:'broke',n:-4,find:m=>all(m,'kept','broke').filter(k=>k.k==='broke'&&all(m,'vow').some(v=>v.id===k.vow&&v.to==='philippa'))},
 {who:'philippa',why:'late',n:-3,find:(m,now)=>overdue(m,now,'philippa')},
 {who:'philippa',why:'won',n:1,find:m=>results(m).filter(f=>f.pos===1&&m.horses[f.h]?.owner==='philippa')},
 {who:'philippa',why:'got',n:3,find:m=>all(m,'wish').filter(f=>f.who==='owner'&&f.ok)},
 {who:'philippa',why:'waited',n:-3,find:m=>all(m,'wish').filter(f=>f.who==='owner'&&!f.ok)},
 {who:'halvard',why:'healed',n:1.2,half:30,find:m=>Object.keys(m.horses).flatMap(h=>fears(m,+h).flatMap(f=>f.healed?[f.healed]:[]))},
 {who:'halvard',why:'hurt',n:-3,find:m=>all(m,'body').filter(b=>b.what==='hurt'&&rounds(m,{h:b.h,from:b.at-1,to:b.at}).some(r=>r.fresh<tired))},
 {who:'luana',why:'beaten',n:-.8,half:3,find:m=>meetings(m,'luana').filter(q=>q.ahead>0&&q.you===1).map(q=>q.fact)},
 {who:'luana',why:'ahead',n:.5,half:3,find:m=>meetings(m,'luana').filter(q=>q.ahead<0).map(q=>q.fact)},
 {who:'luana',why:'taken',n:-6,half:60,find:m=>trades(m).filter(f=>f.what==='bought'&&f.from==='luana')},
 {who:'valentin',why:'beaten',n:.8,find:m=>meetings(m,'valentin').filter(q=>q.ahead>0).map(q=>q.fact)},
 // A jump-off in your own ring counts for a bit less than one at a show.
 {who:'luana',why:'home',n:-.6,half:3,find:m=>athome(m,'luana',1)},
 {who:'luana',why:'homewon',n:.8,half:3,find:m=>athome(m,'luana',0)},
 {who:'valentin',why:'home',n:.6,find:m=>athome(m,'valentin',1)},
 {who:'valentin',why:'refused',n:1.6,find:m=>trades(m).filter(f=>f.what==='refused'&&f.to==='valentin')},
 {who:'valentin',why:'hidden',n:-4,find:m=>trades(m).filter(f=>f.what==='sold'&&f.to==='valentin'&&fears(m,f.h).some(q=>q.stops.length>1&&!q.healed)&&!said(m,'question',0).some(q=>q.h===f.h))}
]
export function warmth(m:Memory,who:Who,now:number):{n:number,why:Reason[]}{
 const why:Reason[]=[],add=(n:number,why0:string,fact:Fact,h:number)=>{
  if(fact.at>now)return
  const v=n*.5**((now-fact.at)/h);if(Math.abs(v)>=.1)why.push({n:Math.round(v*10)/10,why:why0,fact})
 }
 // The tenth reason of one kind counts for less than the first.
 for(const r of rules)if(r.who===who){const list=r.find(m,now);list.slice(-6).forEach((f,i,few)=>add(r.n*.75**(few.length-1-i),r.why,f,r.half??half[who]))}
 for(const s of all(m,'said')){
  const a=s.answer===undefined?undefined:answers[s.scene]?.[s.answer],n=a?.warm?.[who]
  if(n)add(n,s.scene+'.'+s.answer,s,a?.half??half[who])
 }
 why.sort((a,b)=>Math.abs(b.n)-Math.abs(a.n)||b.fact.at-a.fact.at)
 return {n:Math.round(Math.min(10,Math.max(-10,why.reduce((n,q)=>n+q.n,0)))*10)/10,why}
}

// --- Forgetting ----------------------------------------------------------------------
// Enough for thirteen years with every round of your own horses in it, about
// 400 KB of a save. After that the plain days of the oldest years go.
export const most=2400
// Would somebody still talk about it in five years? 0 is no.
function lasting(m:Memory){
 const keep=new Map<Fact,number>(),mark=(f:Fact|undefined,n:number)=>{if(f)keep.set(f,Math.max(n,keep.get(f)??0))}
 const settledVows=new Set(all(m,'kept','broke').map(k=>k.vow))
 for(const f of m.facts)switch(f.k){
  case 'door':case 'year':case 'kept':case 'broke':mark(f,9);break
  case 'vow':mark(f,10);break
  // What you answered, and what a person says once in a life.
  case 'said':mark(f,f.answer!==undefined?8:0);break
  case 'trade':mark(f,f.what==='offer'?0:8);break
  case 'body':mark(f,f.what==='hurt'?6:0);break
  case 'raised':case 'habit':mark(f,3);break
  // Who won at home is counted as long as the two of you know each other.
  case 'ring':mark(f,f.what==='guest'?3:0);break
  case 'wish':mark(f,f.who==='owner'?6:2);break
  case 'result':if(f.pos===1)mark(f,2+f.level);if(f.pos&&f.pos<4&&['championship','final','nations'].includes(f.cls))mark(f,9);if(f.led)mark(f,3);break
  case 'round':if(f.fell)mark(f,6);break
 }
 // Tomek's notebook goes back to the first page. Every round of your own horses
 // stays, and what the book says about them stays longest.
 for(const f of m.facts)if((f.k==='round'||f.k==='result'||f.k==='raised'||f.k==='body'||f.k==='home')&&!keep.has(f))mark(f,1)
 for(const h of Object.keys(m.horses).map(Number))if(h>0)for(const p of pages(m,h))for(const f of p.facts)mark(f,4)
 // And what the page of a winter has told stays as long as anything.
 {const a=m.facts[0],z=m.facts.at(-1);if(a&&z)for(let s=seasonOf(a.at);s<=seasonOf(z.at);s++)for(const l of year(m,s)?.lines??[])for(const f of l.facts)mark(f,8)}
 // The last time each thing was said, so that nobody tells it for the first time twice.
 for(const s of new Map(all(m,'said').map(s=>[s.scene+' '+s.h,s])).values())mark(s,8)
 for(const v of all(m,'vow'))if(!settledVows.has(v.id))mark(v,10)
 for(const h of [undefined,...Object.keys(m.horses).map(Number)]){
  mark(firstStart(m,h),5);mark(firstWin(m,h),7);mark(results(m,{h}).at(-1),4)
  if(h!==undefined)for(const q of fears(m,h)){mark(q.stops[0],5);mark(q.stops.at(-1),5);mark(q.healed,8)}
 }
 mark(firstStart(m),9)
 for(let t=120;t<=160;t+=10)mark(firstClear(m,t),6)
 for(let l=1;l<6;l++)mark(firstAt(m,l),6)
 for(const w of riders)mark(closest(meetings(m,w))?.fact,6)
 for(const q of railed(m,{last:true}))mark(q.round,4),mark(q.result,4)
 // A sentence somebody has said about a horse needs what it was about.
 for(const s of all(m,'said'))if(s.h!==undefined&&keep.get(s))for(const f of m.facts)if('h' in f&&f.h===s.h&&f.at===s.at&&f.k!=='said')mark(f,s.answer!==undefined?8:5)
 for(const f of m.facts)if(f.k==='round'&&keep.has(f)){const r=resultOf(m,f);if(r)mark(r,keep.get(f)!-1||1)}
 // Every round of your own stays.
 for(const f of m.facts)if((f.k==='round'||f.k==='result'||f.k==='raised'||f.k==='body'||f.k==='home')&&!keep.has(f))mark(f,1)
 return keep
}
// The current season and the last stay whole. Older facts stay for a reason.
export function keep(m:Memory,now:number):Memory{
 const from=(seasonOf(now)-1)*52,worth=lasting(m),fresh=(f:Fact)=>f.at>=from
 let facts=m.facts.filter(f=>fresh(f)||(worth.get(f)??0)>0)
 if(facts.length>most){
  // The least of the oldest go first. What a promise or an answer points at is never among them.
  const spare=facts.filter(f=>!fresh(f)&&worth.get(f)!<8).sort((a,b)=>worth.get(a)!-worth.get(b)!||a.at-b.at),gone=new Set(spare.slice(0,facts.length-most))
  facts=facts.filter(f=>!gone.has(f))
 }
 // Horses you only looked at go with the last fact that speaks of them.
 const named=new Set(facts.map(f=>'h' in f?f.h:undefined)),horses=Object.fromEntries(Object.entries(m.horses).filter(([h])=>+h>0||named.has(+h)))
 return {...m,horses,facts}
}

// --- From a save ------------------------------------------------------------------------
const int=(n:unknown,a=0,b=1e9)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b,num=(n:unknown,a=-1e9,b=1e9)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
const text=(s:unknown,max=60)=>typeof s==='string'&&s.length<=max&&!/[<>&"\0]/.test(s),maybe=(v:unknown,ok:(v:unknown)=>boolean)=>v===undefined||ok(v)
const person=(w:unknown)=>(cast as readonly unknown[]).includes(w),one=(...list:string[])=>(v:unknown)=>list.includes(v as string)
const pairs=(v:unknown)=>Array.isArray(v)&&v.length===2&&v.every(n=>num(n,0,9999))
const spot=(s:unknown)=>{const q=s as Spot;return !!q&&typeof q==='object'&&int(q.n,0,99)&&fenceKinds.includes(q.kind)&&maybe(q.part,v=>int(v,1,6))}
const row=(v:unknown)=>Array.isArray(v)&&v.length<40&&v.every(spot)
const inClass=(f:Round)=>text(f.place)&&!!places[f.place]&&int(f.level,0,5)&&f.cls in kinds&&num(f.tall,50,260)
const gap=(q:{s?:number,f?:number})=>maybe(q.s,v=>num(v,-1e4,1e4))&&maybe(q.f,v=>num(v,-1e4,1e4))
const fine:Record<Fact['k'],(f:any)=>boolean>={
 round:(f:Round)=>inClass(f)&&int(f.stage,0,9)&&int(f.h,-1e9)&&num(f.fresh,0,100)&&int(f.end,0,40)&&num(f.faults,0,1e4)&&num(f.time,0,1e5)&&num(f.limit,0,1e5)&&[f.rails,f.stops,f.fright,f.saved].every(v=>maybe(v,row))&&[f.fell,f.lost,f.best].every(v=>maybe(v,spot))&&maybe(f.late,v=>num(v,0,1e4)),
 result:(f:Result)=>inClass(f as unknown as Round)&&int(f.h,-1e9)&&int(f.pos,0,200)&&int(f.of,0,200)&&num(f.prize)&&num(f.points)&&maybe(f.with,v=>!!v&&int((v as {id:number}).id)&&gap(v as {}))&&maybe(f.cast,v=>Array.isArray(v)&&v.length<4&&v.every(c=>!!c&&(riders as readonly unknown[]).includes(c.who)&&int(c.pos,0,200)&&gap(c)))&&maybe(f.team,v=>int(v,0,40)),
 theirs:(f:Theirs)=>inClass(f as unknown as Round)&&(riders as readonly unknown[]).includes(f.who)&&int(f.pos,0,200)&&int(f.of,0,200)&&text(f.horse),
 home:f=>maybe(f.rested,v=>Array.isArray(v)&&v.every(n=>int(n)))&&maybe(f.open,v=>text(v)),
 trade:f=>one('bought','sold','gone','offer','refused','retired','returned')(f.what)&&int(f.h,-1e9)&&maybe(f.price,v=>num(v,0))&&maybe(f.to,person)&&maybe(f.from,person)&&maybe(f.place,v=>text(v)&&!!places[v as string])&&maybe(f.hand,v=>num(v,-3,3)),
 habit:f=>int(f.h)&&one('pace','leg','hand','turn')(f.what)&&int(f.end,0,1)&&one('came','went')(f.did),
 raised:f=>int(f.h)&&num(f.tall,50,260),door:f=>one('licence','stars','final','team','rank')(f.what)&&num(f.n),money:f=>one('owing','even','lift','big')(f.what)&&num(f.n),
 body:f=>int(f.h)&&one('hurt','sound','shoe','sour')(f.what)&&maybe(f.weeks,v=>num(v,0,500)),care:f=>int(f.h)&&text(f.what)&&maybe(f.n,v=>num(v)),
 vow:f=>int(f.id)&&person(f.to)&&text(f.what)&&int(f.until)&&maybe(f.h,v=>int(v))&&maybe(f.place,v=>text(v)&&!!places[v as string])&&maybe(f.n,v=>num(v)),
 kept:f=>int(f.vow),broke:f=>int(f.vow),said:f=>text(f.scene)&&person(f.who)&&maybe(f.take,v=>int(v,0,99))&&maybe(f.answer,v=>int(v,0,9))&&maybe(f.h,v=>int(v,-1e9)),
 year:f=>int(f.season,0,999)&&num(f.rank,0)&&num(f.starts,0)&&num(f.wins,0),
 warm:f=>text(f.place)&&!!places[f.place]&&int(f.h)&&int(f.of,0,9)&&int(f.n,0,f.of),found:f=>int(f.h)&&text(f.what),off:f=>text(f.what)&&int(f.weeks,0,99),
 wish:f=>one('federation','owner','sponsor')(f.who)&&text(f.what)&&int(f.ok,0,1)&&maybe(f.h,v=>int(v)),
 ring:f=>one('asked','guest','line','rematch')(f.what)&&maybe(f.h,h=>int(h))&&maybe(f.who,w=>int(w,1))&&maybe(f.horse,h=>text(h,40))&&maybe(f.plan,text)&&maybe(f.mine,pairs)&&maybe(f.theirs,pairs)&&maybe(f.won,w=>int(w,0,2))&&maybe(f.stake,text)&&maybe(f.sum,n=>num(n))&&maybe(f.tries,n=>int(n,1,9))&&maybe(f.place,p=>text(p)&&!!places[p as string])&&maybe(f.course,text)&&['from','to','n','of'].every(k=>maybe(f[k as 'n'],n=>int(n,0,99)))&&(f.what!=='guest'||!!f.mine&&!!f.theirs&&f.won!==undefined)&&(f.what!=='line'||!!f.course&&!!f.place&&f.from!==undefined&&f.to!==undefined&&f.n!==undefined&&!!f.of)&&(f.what==='line'||!!f.who),
 drill:f=>int(f.h)&&text(f.what)&&int(f.n,0,99)&&int(f.need,1,99)&&int(f.ok,0,1),
 call:f=>text(f.who)&&one('took','let','kept','lost','sold','bought')(f.did)&&maybe(f.h,v=>int(v)),
 odd:f=>text(f.place)&&!!places[f.place]&&text(f.what)&&int(f.did,0,9)&&maybe(f.who,v=>int(v,1))&&maybe(f.h,v=>int(v))
}
// What is broken is left out. A bad line in a diary does not cost the diary.
export function checkedMemory(x:unknown):Memory{
 const m=blank(),q=x as Memory
 try{
  if(!q||typeof q!=='object')return m
  if(q.ids&&typeof q.ids==='object')for(const w of riders)if(int(q.ids[w],1))m.ids[w]=q.ids[w]
  if(q.horses&&typeof q.horses==='object')for(const [k,v] of Object.entries(q.horses))if(int(+k,-1e9)&&v&&typeof v==='object'&&text(v.name,40)&&int(v.sex,0,2)&&int(v.look,0,5)&&num(v.born,-1e4,1e4)&&maybe(v.call,c=>text(c,40))&&maybe(v.owner,person)&&maybe(v.from,f=>person(f)||f==='market'||f==='home'))m.horses[+k]={...v}
  if(Array.isArray(q.facts))for(const f of q.facts){let ok=false;try{ok=!!f&&typeof f==='object'&&Object.hasOwn(fine,f.k)&&int(f.at,0,1e6)&&maybe(f.day,d=>int(d,0,6))&&fine[f.k](f)&&!('h' in f&&f.h!==undefined&&!m.horses[f.h])}catch{ok=false}if(ok)m.facts.push({...f})}
  // The order is the order in which it happened.
  m.facts=m.facts.map((f,i)=>({f,i})).sort((a,b)=>a.f.at-b.f.at||a.i-b.i).map(q=>q.f)
  const ids=new Set(all(m,'vow').map(v=>v.id));m.facts=m.facts.filter(f=>f.k!=='kept'&&f.k!=='broke'||ids.has(f.vow))
  if(one(...dreams)(q.dream))m.dream=q.dream
  m.next=Math.max(int(q.next,1)?q.next:1,1+Math.max(0,...ids))
 }catch{}
 return m
}
