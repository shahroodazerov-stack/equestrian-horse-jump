// Facts out of what happened: a ride, a class, a week. Plain values in, facts
// out, nothing is changed and nothing is guessed. What the simulation did not
// report is left out, so an old ride gives a thinner fact and never a wrong one.
import {Ends,Happens,type Jump} from '../../content/ride-events'
import {fordsOf,type Course,type Gate} from '../../content/courses'
import {calendar,inWeek,series,type Show} from '../../content/season-plan'
import {real} from '../../content/strength'
import {big} from '../../content/money'
import {classes,settle,sheets,standings,through,type Class,type Row,type Standing,toTheTime} from '../contest'
import {lineups,ranking,stamp} from '../rivals'
import {suits} from './hand/habit'
import * as K from '../career'
import {apart} from './rival'
import {starts} from './cut'
import type {Asked} from './wishes'
import type {Calls} from './owners'
import {riders,type Door,type Fact,type FenceKind,type Known,type Memory,type Result,type Rider,type Round,type Spot,type Theirs,type Trade,type Who} from './facts'

// --- A fence ---------------------------------------------------------------
// A fence inside a combination is a combination first. Tables and walls of the
// open country stand as firmly as logs and count as timber, a ditch as water.
export function kindOf(c:Course,at:number|Gate):FenceKind{
 const g=typeof at==='number'?c.g[at]:at
 if(c.mode===2&&(c.land?c.fords??[]:fordsOf(c)).includes(g.num))return 'ford'
 if(g.k===2||g.k===6)return 'water'
 if(g.part)return 'combination'
 if(g.k===1)return g.l?'oxer':'upright'
 return g.k===5?'brush':g.k===4&&!c.land?'bank':'timber'
}
const isFence=(c:Course,i:number)=>i>=0&&!!c.g[i]?.k
export function spotOf(c:Course,i:number):Spot{
 const g=c.g[i],end=c.g.filter(q=>q.k).at(-1)!.num
 return {n:g.num,kind:kindOf(c,g),...(g.part?{part:g.part}:{}),...(g.num===1?{first:1 as const}:{}),...(g.num===end?{last:1 as const}:{})}
}

// --- A round ----------------------------------------------------------------
// The part of an event that is read here. A RideEvent fits.
export type Seen={type:number,index:number,tick?:number,value?:number,side?:number,jump?:Partial<Jump>}
export type Where={at:number,place:string,level:number,cls:Class,stage:number,h:number,fresh:number}
export function whereOf(c:K.Career,t:K.Ticket):Where{
 return {at:stamp(c.season,t.show.week),place:t.show.place,level:t.show.level,cls:t.cls,stage:t.stage,h:t.horse.id,fresh:Math.round(t.horse.fresh)}
}
const classIn=(w:{place:string,level:number,cls:Class})=>({place:w.place,level:w.level,cls:w.cls.kind,tall:w.cls.tall,day:w.cls.day})
// The report after each jump says how good it was, and a hard question counts a
// little more. Below 72 of a hundred no jump of the round is worth a word.
const praise=72,extra:Partial<Record<FenceKind,number>>={water:6,combination:4,oxer:3,ford:6,bank:4}
export function roundFact(w:Where,c:Course,events:readonly Seen[],q:{status:number,score:number,time:number}):Round{
 const flat=c.mode===1,out:Round={k:'round',at:w.at,...classIn(w),stage:w.stage,h:w.h,fresh:w.fresh,end:q.status,
  faults:flat?Math.round((100-q.score)*15)/10:q.score,time:Math.round(q.time*100)/100,limit:c.limit}
 if(flat)return out
 const rails:number[]=[],stops:number[]=[],bad:number[]=[],looked:number[]=[],cleared=new Set<number>()
 let late=0,fell=-1,lost=-1,near=-1,best=-1,top=praise
 // An event that is not tied to a fence belongs to the next one on the track.
 const next=(from:number)=>{for(let j=from;j<events.length;j++){const e=events[j];if([Happens.TakeOff,Happens.Cleared,Happens.Refusal].includes(e.type as 3)&&isFence(c,e.index))return e.index}return near}
 events.forEach((e,j)=>{
  const i=isFence(c,e.index)?e.index:-1;if(i>=0)near=i
  switch(e.type){
   case Happens.Rail:case Happens.Water:if(i>=0)rails.push(i);break
   // Ducking out is only the beginning. The refusal follows if he gets past.
   case Happens.Refusal:if(i>=0)stops.push(i);break
   case Happens.Cleared:if(i>=0)cleared.add(i);break
   case Happens.TimeFaults:late+=e.value??0;break
   case Happens.Look:case Happens.Spook:case Happens.RunOut:looked.push(i>=0?i:next(j));break
   case Happens.Chip:case Happens.LongSpot:bad.push(i>=0?i:next(j));break
   case Happens.StirrupLost:lost=i>=0?i:near;break
   case Happens.RiderFall:fell=i>=0?i:near;break
   case Happens.Jumped:if(i>=0&&e.jump){
    const r=e.jump,good=(e.value??0)*100+(extra[kindOf(c,i)]??0)
    if(r.saved)bad.push(i)
    if(good>top){top=good;best=i}
   }
  }
 })
 const spots=(list:number[])=>list.map(i=>spotOf(c,i)),once=(list:number[])=>[...new Set(list)].filter(i=>i>=0)
 const kept=once(bad).filter(i=>cleared.has(i)&&!rails.includes(i)&&!stops.includes(i))
 const shy=once(looked).filter(i=>cleared.has(i)&&!stops.includes(i))
 if(rails.length)out.rails=spots(rails)
 if(stops.length)out.stops=spots(stops)
 if(fell>=0||q.status===Ends.Fell)out.fell=fell>=0?spotOf(c,fell):near>=0?spotOf(c,near):undefined
 if(!out.fell)delete out.fell
 if(late)out.late=Math.round(late*10)/10
 if(shy.length)out.fright=spots(shy)
 if(kept.length)out.saved=spots(kept)
 if(lost>=0&&q.status===Ends.Complete)out.lost=spotOf(c,lost)
 if(best>=0&&!rails.includes(best))out.best=spotOf(c,best)
 return out
}

// --- A class ------------------------------------------------------------------
const cents=(n:number)=>Math.round(n*100)/100||0
// What decided between two of a class, from the side of the first: seconds or
// faults, above zero if the first was better. Nothing where one of them did not
// finish, because then no number tells the story.
export function between(k:Class,me:Standing,you:Standing):{s?:number,f?:number}{
 if(!me.place||!you.place)return {}
 const n=me.key.findIndex((v,i)=>Math.abs(v-(you.key[i]??0))>1e-9),d=cents((you.key[n]??0)-me.key[n]),a=me.row.r[0],b=you.row.r[0]
 if(n<0)return {s:0}
 // Nearer to the time is not faster, and everybody who tells of seconds means faster.
 if(n>1&&(k.kind==='ride'||k.kind==='combined')&&[me,you].some(q=>toTheTime(q.row)))return {}
 switch(k.kind){
  case 'speed':case 'clock':case 'phases':case 'derby':case 'ride':return n===1?{f:d}:{s:d}
  case 'combined':return n===1?{f:d}:{s:d}
  // One in the jump-off and one not: the faults of the first round decided.
  case 'grandprix':case 'jumpoff':return n<3?{f:cents(b[0]-a[0])}:n===3?{}:n===4?{f:d}:{s:d}
  case 'final':return n===3?(me.row.r[1]?{f:d}:{s:d}):n===4?{s:d}:n===2?{f:cents(b[0]-a[0])}:{}
  case 'nations':case 'championship':return n===2?{f:d}:n===3?{s:d}:{}
  default:return n===2?{f:d}:{}
 }
}
// In front when the last fence was behind you, and not in front at the end.
// At least three had to have gone before, otherwise it was no lead.
export function lostLead(k:Class,rows:readonly Row[]):boolean{
 const me=rows.find(q=>!q.id);if(!me?.r.length||me.r.at(-1)![2])return false
 const stage=me.r.length-1
 if(stage<k.stages-1&&k.stages>1&&k.kind!=='bars')return false
 const on=stage?rows.filter(q=>q.r.length>stage||through(k,rows,stage-1,q.id)):[...rows]
 const line=stage&&!['grandprix','jumpoff','bars'].includes(k.kind)?standings(k,on.map(q=>({...q,r:q.r.slice(0,stage)})),stage-1).map(q=>on.find(p=>p.id===q.row.id)!).reverse():on
 const gone=new Set(line.slice(0,line.findIndex(q=>!q.id)+1).map(q=>q.id));if(gone.size<(stage?2:4))return false
 const then=standings(k,rows.map(q=>gone.has(q.id)?q:{...q,r:q.r.slice(0,stage)}).filter(q=>q.r.length)),end=standings(k,rows)
 return then.find(q=>!q.row.id)!.place===1&&end.find(q=>!q.row.id)!.place>1
}
export type Closed={rows:Row[],horse:number,place:number,prize:number,points:number,team?:number}
export function resultFact(w:{at:number,place:string,level:number,cls:Class},v:Closed,ids:Memory['ids']):Result{
 const k=w.cls,board=standings(k,v.rows),mine=board.find(q=>!q.row.id)!,r=mine.row.r
 const other=v.place===1?board.find(q=>q.row.id&&q.place):board.find(q=>q.row.id&&q.place===1)
 const cast=riders.flatMap(who=>{const b=ids[who]?board.find(q=>q.row.id===ids[who]):undefined;return b?[{who,pos:b.place,...between(k,mine,b)}]:[]})
 const further=k.kind==='championship'?r.length>2:k.kind==='nations'||k.kind==='combined'?false:k.stages>1&&r.length>1
 return {k:'result',at:w.at,...classIn(w),h:v.horse,pos:v.place,of:v.rows.length,prize:v.prize,points:v.points,
  ...(further?{off:1 as const}:{}),...(k.kind!=='combined'&&r[0]&&!r[0][0]&&!r[0][2]?{clear:1 as const}:{}),
  ...(other?{with:{id:other.row.id,...between(k,mine,other)}}:{}),...(cast.length?{cast}:{}),...(lostLead(k,v.rows)?{led:1 as const}:{}),...(v.team?{team:v.team}:{})}
}

// --- The three, where you were not ----------------------------------------------
// The week as it will be ridden, before K.endWeek is called. The numbers are
// the same that endWeek works out, because everything comes from the seed. At
// most one for each of them: a win, then a place in a big class, then the rest.
const heavy=(k:Class)=>['grandprix','final','championship','nations','derby'].includes(k.kind)
export function elsewhere(c:K.Career,ids:Memory['ids']):Theirs[]{
 const y=c.state!,v=y.visit,at=stamp(c.season,y.week),who=riders.filter(r=>ids[r]);if(!who.length)return []
 const lines=apart(lineups(y.world,y.seed,c.season,y.week,ranking(y.world,at,y.p),v?.called?y.team:undefined),v),best=new Map<Rider,{z:number,f:Theirs}>()
 for(const s of inWeek(c.season,y.week)){
  const here=v?.show===s.id,line=here?v!.line:lines[s.id]
  if(!who.some(r=>line.riders.includes(ids[r]!)))continue
  const list=classes(s),boards:Row[][]=[]
  list.forEach((k,i)=>{
   if(here&&v!.off===i)return
   const done=here?v!.done[i]:undefined;if(done)boards[i]=done.rows
   if(done?.rows.some(q=>!q.id)||k.back)return
   const quota=k.final?K.tourTable(y,k.final).slice(0,series[k.final].places).map(q=>q.id).filter(id=>id):starts(list,i,line.riders,j=>boards[j])
   if(quota&&!quota.length)return
   const rows=boards[i]=done?.rows??settle(k,sheets(y.world,s,c.season,k,i,line,y.seed,0,real,quota).rows)
   if(!who.some(r=>rows.some(q=>q.id===ids[r])))return
   const board=standings(k,rows)
   for(const r of who){
    const b=board.find(q=>q.row.id===ids[r]);if(!b)continue
    const z=(b.place===1?300:b.place&&b.place<4?60-10*b.place:0)+(heavy(k)?100:0)+s.level*3+(b.place?0:5)-b.place*.1
    if(!heavy(k)&&b.place!==1&&!here)continue
    if(z>(best.get(r)?.z??-1))best.set(r,{z,f:{k:'theirs',at,place:s.place,level:s.level,cls:k.kind,tall:k.tall,day:k.day,who:r,pos:b.place,of:rows.length,horse:b.row.h}})
   }
  })
 }
 return riders.flatMap(r=>best.has(r)?[best.get(r)!.f]:[])
}

// --- Everything else ----------------------------------------------------------------
// What a career looks like at one moment, small enough to take before anything
// is pressed. The difference between two of them is what happened.
type Beast={hand?:number,id:number,name:string,sex:number,look:number,age:number,grade:number,fresh:number,plan:number,paid:number,out?:string,knew?:1,hurt?:number,lent?:1,owner?:Who,call?:1}
export type Still={asks?:Asked[],calls?:Calls['news'],off?:{k:string,until:number},at:number,season:number,cash:number,rank:number,licence:number,stars:number,final:number,team:number,horses:Beast[],gone:number,why?:string,byes?:Record<string,string>,starts:number,wins:number,year?:{season:number,rank:number,starts:number,wins:number}}
export function still(c:K.Career):Still{
 const y=c.state!,last=y.books.at(-1),here=y.visit?calendar(y.visit.season).find(s=>s.id===y.visit!.show):undefined,log=y.log,ridden=here&&(y.visit!.live||y.visit!.done.some(d=>d))
 const inFinal=log.filter(q=>q.k==='final').map(q=>q.l===1?1:q.l===3?2:3)
 const asked=[...y.asks?.old??[],...y.asks?.list??[]].filter(q=>q.end)
 return {...(asked.length?{asks:asked}:{}),at:stamp(c.season,y.week),season:c.season,cash:c.cash,rank:K.rankOf(c),licence:y.licence,
  stars:Math.max(0,ridden?here.level:0,...log.map(q=>q.l)),final:Math.max(0,...inFinal),team:Number(log.some(q=>q.k==='nations'||q.k==='championship')),
  horses:y.horses.filter(h=>!h.guest).map(h=>({id:h.id,name:h.name,sex:h.sex,look:h.look,age:h.age,grade:h.grade,fresh:Math.round(h.fresh),plan:h.plan,paid:h.paid,...(h.flaw?.out?{out:h.flaw.k,...(h.flaw.known?{knew:1 as const}:{})}:{}),...(h.hurt?{hurt:h.hurt.until}:{}),...(suits(h.hand)?{hand:suits(h.hand)}:{}),...(h.lent?{lent:1 as const}:{}),...(h.call?{call:1 as const}:h.owner?{owner:h.owner}:{})})),...(y.calls?.news?{calls:[...y.calls.news]}:{}),...(y.hurt?{off:y.hurt}:{}),gone:y.gone.length,why:y.gone.at(-1)?.why,byes:Object.fromEntries(y.gone.slice(-4).flatMap(g=>g.p?[[g.name,g.p]]:[])),
  starts:log.filter(q=>q.s===c.season).length,wins:log.filter(q=>q.s===c.season&&q.n===1).length,...(last?{year:{season:last.s,rank:last.rank,starts:last.starts,wins:last.wins}}:{})}
}
// Marks of the world ranking that people talk about: the doors of 2* to 5*
// shows, then the first ten and the top.
export const marks=[190,120,70,35,10,1]
export type With={to?:Trade['to'],from?:Trade['from'],lift?:{km:number}}
// Bought, sold, raised, licensed, in the red and out of it, the first show of a
// level, a year gone by. Call it after every action with a picture from before.
export function changes(a:Still,b:Still,o:With={}):Fact[]{
 const out:Fact[]=[],at=a.at,own=(id:number)=>a.horses.find(h=>h.id===id)
 for(const h of b.horses){
  const was=own(h.id)
  // One that an owner sent has a fact of its own, below.
  if(!was&&h.call)continue
  if(!was||was.call&&!h.call)out.push({k:'trade',at,what:'bought',h:h.id,...(h.paid?{price:h.paid}:{}),...(o.from??h.owner?{from:o.from??h.owner}:{})})
  else if(h.grade>was.grade)out.push({k:'raised',at,h:h.id,tall:h.grade})
  if(was&&h.out&&!was.out)out.push({k:'found',at,h:h.id,what:h.out,...(h.knew?{knew:1 as const}:{})})
  if(h.hurt&&h.hurt!==was?.hurt)out.push({k:'body',at,h:h.id,what:'hurt',weeks:Math.max(1,h.hurt-at-1)})
  if(was?.hurt&&!h.hurt)out.push({k:'body',at,h:h.id,what:'sound'})
 }
 if(b.off&&b.off.until!==a.off?.until)out.push({k:'off',at,what:b.off.k,weeks:Math.max(1,b.off.until-at-1)})
 for(const h of a.horses)if(!b.horses.some(q=>q.id===h.id)){
  if(h.call&&b.why!=='Retired to the field'){out.push({k:'trade',at,what:'returned',h:h.id});continue}
  const back=!h.lent&&b.why==='Returned',sold=!h.lent&&b.why==='Sold',spent=b.horses.reduce((n,q)=>n+(own(q.id)?0:q.paid),0)   // one horse given for another and the difference
  out.push({k:'trade',at,what:h.lent?'returned':sold||back?'sold':'retired',h:h.id,...(back?{price:0,...(h.owner?{to:h.owner}:{})}:{}),...(sold&&a.season===b.season?{price:b.cash-a.cash+spent}:{}),...(o.to?{to:o.to}:{}),...(sold&&h.hand?{hand:h.hand}:{}),...(b.byes?.[h.name]?{place:b.byes[h.name]}:{})})
 }
 for(const q of b.asks??[])if(q.at===at&&q.end!=='void'&&!a.asks?.some(p=>p.id===q.id))out.push({k:'wish',at,who:q.who,what:q.k,ok:q.end==='done'?1:0,...(q.h?{h:q.h}:{})})
 for(const q of b.calls??[])if(q.at>=at-1&&!a.calls?.some(p=>p.h===q.h&&p.end===q.end))out.push({k:'call',at,who:q.who,did:q.end,...(b.horses.some(h=>h.id===q.h)||a.horses.some(h=>h.id===q.h)?{h:q.h}:{})})
 const door=(what:Door['what'],n:number)=>out.push({k:'door',at,what,n})
 if(b.licence>2&&a.licence<3)door('licence',1)
 for(let n=a.stars+1;n<=b.stars;n++)if(n===b.stars)door('stars',n)
 if(b.final>a.final)door('final',b.final)
 if(b.team>a.team)door('team',1)
 for(const n of marks)if(b.rank&&b.rank<=n&&(!a.rank||a.rank>n)&&!marks.some(q=>q<n&&b.rank<=q))door('rank',n)
 if(o.lift)out.push({k:'money',at,what:'lift',n:o.lift.km})
 if(b.cash<0&&a.cash>=0)out.push({k:'money',at,what:'owing',n:Math.round(b.cash)})
 if(b.cash>=0&&a.cash<0)out.push({k:'money',at,what:'even',n:Math.round(b.cash)})
 if(b.season>a.season&&b.year)out.push({k:'year',at,...b.year})
 return out
}
// A tired horse is one that the trainer would leave at home.
export const tired=62
// The best show that would have taken you this week, for a rider who stays at
// home. Seen before the week ends.
export function refused(c:K.Career):string|undefined{
 const y=c.state!
 return inWeek(c.season,y.week).filter(s=>K.admission(c,s).open&&classes(s).some(k=>!K.classOpen(c,s,k))).sort((p,q)=>q.level-p.level||far(c,p)-far(c,q))[0]?.place
}
const far=(c:K.Career,s:Show)=>K.trip(c,s,1).km
export type Eve={still:Still,visit?:string,open?:string,theirs:Theirs[]}
// Call it just before K.endWeek and give the answer to weekFacts just after.
export function eve(c:K.Career,ids:Memory['ids']):Eve{
 const y=c.state!,open=y.visit?undefined:refused(c)
 return {still:still(c),...(y.visit?{visit:y.visit.show}:{}),...(open?{open}:{}),theirs:elsewhere(c,ids)}
}
export function weekFacts(e:Eve,after:Still,o:With={}):Fact[]{
 const out:Fact[]=[...e.theirs],at=e.still.at
 if(!e.visit){
  const rested=e.still.horses.filter(h=>h.fresh<tired&&h.plan===0&&after.horses.some(q=>q.id===h.id&&q.fresh>h.fresh)).map(h=>h.id)
  out.push({k:'home',at,...(rested.length?{rested,...(e.open?{open:e.open}:{})}:{})})
 }
 return [...out,...changes(e.still,after,o)]
}
// A prize that is the biggest so far and worth telling at home: it pays for a
// whole show with the way there.
export function prizeFact(facts:readonly Fact[],r:Result,least=big):Fact[]{
 return r.prize>=least&&!facts.some(f=>f.k==='result'&&f!==r&&f.prize>=r.prize)?[{k:'money',at:r.at,...(r.day===undefined?{}:{day:r.day}),what:'big',n:r.prize}]:[]
}
// A horse that was looked at and is gone. Horses of the market have no number
// of their own, so they get one below zero that never comes twice.
export const stallOf=(at:number,i:number)=>-(at*10+i+1)
export const goneFact=(at:number,i:number,price:number,to?:Trade['to']):Trade=>({k:'trade',at,what:'gone',h:stallOf(at,i),price,...(to?{to}:{})})
export const knownOf=(h:{name:string,sex:number,look:number,age:number},season:number,more:Partial<Known>={}):Known=>({name:h.name,sex:h.sex,look:h.look,born:season-h.age,...more})

// Doors open once. Whatever is known already is left out.
export function fresh(facts:readonly Fact[],more:readonly Fact[]):Fact[]{
 return more.filter(f=>f.k!=='door'||!facts.some(q=>q.k==='door'&&q.what===f.what&&(f.what==='rank'?q.n<=f.n:q.n===f.n)))
}
// Writes them down, with the names of horses that have come in the meantime.
export function remember(m:Memory,c:K.Career,more:readonly Fact[]):Fact[]{
 const add=fresh(m.facts,more)
 m.facts.push(...add)
 for(const h of c.state!.horses)if(!m.horses[h.id])m.horses[h.id]=knownOf(h,c.season,h.call?{}:h.owner?{from:h.owner,owner:h.owner}:{from:h.paid?'market':'home'})
 return add
}
