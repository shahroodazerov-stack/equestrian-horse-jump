// A career without a screen, ridden by a model of a rider with a few human
// habits: a horse that is afraid of something, a last fence that goes wrong, a
// tired horse that starts all the same. Everything it does goes through the
// real rules of web/career.ts and through the real notices, so the facts are
// those that the game would write down.
//
//   npx tsx tools/career/play.ts [weak|fair|strong] [seed] [seasons] [facts]
//
// From a script:
//   import {play} from './play'
//   const {career,memory}=play({seed:4,level:'fair',seasons:2,on:{round(f,at){…}}})
// `at.memory` is the live memory: what you push into it stays there. The same
// options always play the same career.
import {pathToFileURL} from 'node:url'
import {bell,dice,nations} from '../../content/people'
import {dates,inWeek,levels,places,type Show} from '../../content/season-plan'
import {Ends,Happens} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import * as K from '../../web/career'
import {classes,type Class} from '../../web/contest'
import {overTime,reduceSheet} from '../../web/judging'
import {plant,stamp,takes,wants} from '../../web/rivals'
import type {RideEvent} from '../../web/sim'
import {blank,type Fact,type FenceKind,type Memory,type Result,type Round} from '../../web/career/facts'
import * as N from '../../web/career/notice'
import * as P from '../../web/career/plan'
import type {Due,Plan} from '../../web/career/plan'
import {chapterAt} from '../../content/season-shape'
import {bank,type Bank} from './purse'
import {big} from '../../content/money'

export type Level='weak'|'fair'|'strong'
// Chance of a rail at 1.20 m, pace above a quiet canter, chance of a stop and
// of a bad distance at one fence, and what the reports after a jump average.
type Skill={rail:number,gain:number,stop:number,miss:number,fall:number,eye:number}
export const skills:Record<Level,Skill>={
 weak:{rail:.07,gain:-.01,stop:.011,miss:.07,fall:.0022,eye:54},
 fair:{rail:.03,gain:.015,stop:.005,miss:.04,fall:.0010,eye:66},
 strong:{rail:.013,gain:.05,stop:.002,miss:.025,fall:.0005,eye:76}}
export type At={career:K.Career,memory:Memory,show?:Show,bank?:Bank}
export type On={
 plan?(plan:Plan,at:At):void          // a new plan, at the start of each chapter
 arrive?(at:At,show:Show,horses:number[]):void
 missed?(at:At,due:Due):void          // a show of the plan that could not be ridden, and why
 round?(f:Round,at:At):void
 result?(f:Result,at:At):void
 leave?(at:At,show:Show):void         // the show is over, the week is not
 week?(facts:Fact[],at:At):void       // everything that the end of the week brought
 season?(at:At,season:number):void    // called in the winter, with the year already booked
}
export type Options={seed:number,level:Level,seasons:number,team?:string,name?:string,horse?:string,look?:number,hard?:number,busy?:boolean,money?:'old'|'new',extra?:number,on?:On}

// What each horse is like, always the same for one career. Fear is the chance
// of a stop at that kind of fence. It fades with every clean jump.
export type Habit={kind?:FenceKind,fear:number,eyes:number,clean:number}
function habitOf(seed:number,id:number):Habit{
 const r=dice(seed,'habit',id),kinds:FenceKind[]=['water','combination','oxer','upright']
 const shy=id===1||r()<.45,first=seed%2?'water' as const:'combination' as const
 return {kind:shy?(id===1?first:kinds[Math.floor(r()*4)]):undefined,fear:shy?.2+.25*r():0,eyes:.004+.014*r(),clean:1-.05*Math.floor(r()*7)}
}

// One round: the events that the simulation would send, then the score by the
// real rules of web/judging.ts.
function rideOne(c:Course,k:Class,stage:number,h:K.Horse,habit:Habit,m:Skill,tiredness:number,r:()=>number){
 const events:RideEvent[]=[],add=(type:number,index:number,tick:number,more:Partial<RideEvent>={})=>events.push({type,index,tick:Math.max(Math.round(tick),(events.at(-1)?.tick??-1)+1),value:0,limb:-1,plane:-1,u:0,v:0,...more})
 const fences=c.g.map((g,i)=>({g,i})).filter(q=>q.g.k&&!q.g.alt),last=fences.at(-1)!.g.num,field=c.mode===2,race=stage>0&&k.kind!=='nations'
 const pace=[6.02,6.43,5.67][K.buildOf(h)]*(1+m.gain+(race?.03:0)+bell(r)*.012),whole=field?c.limit*(1.05-m.gain*1.6+bell(r)*.03):c.len/pace
 const hard=(1+Math.max(0,k.tall-120)*.018)*(1+tiredness*1.4)*(race?1.25:1)*habit.clean
 let t=3,wait=0,stops=0,faults=0,over=0
 add(Happens.Start,0,t*120,{value:t*120})
 const tick=(share:number)=>(t+share*whole+wait)*120,end=(status:number,share:number)=>{
  const elapsed=Math.round((share*whole+wait)*100)/100,then=Math.max(tick(share),events.at(-1)!.tick)+1,late=overTime(elapsed,c.limit,c.mode)
  if(status===Ends.Complete&&late)add(Happens.TimeFaults,-1,then,{value:late})
  add(status===Ends.Complete?Happens.Finish:status===Ends.Retired?Happens.Retired:Happens.Eliminated,-1,then+1,{status,elapsed,value:faults})
 }
 for(const [n,{g,i}] of fences.entries()){
  const kind=N.kindOf(c,i),share=(n+1)/(fences.length+1.4),end_=g.num===last,feared=habit.kind===kind
  let gone=false
  for(let tries=0;!gone;tries++){
   const fear=(feared?habit.fear:0)*(tries?.35:1)
   if(r()<habit.eyes+fear*.6)add(Happens.Look,i,tick(share)-50)
   if(r()<m.stop*(1+tiredness)*(field?.8:1)+fear){
    stops++;wait+=9+3*r();const cost=field?(stops===1?20:40):4;faults+=cost;add(Happens.Refusal,i,tick(share)-6,{value:cost});if(feared)habit.fear=Math.min(.6,habit.fear*1.06)
    if(stops>(field?2:1)){end(Ends.Disobedience,share);return finish()}
    if(!race&&stops===1&&faults>8&&r()<.3){end(Ends.Retired,share);return finish()}
    continue
   }
   gone=true
   const miss=r()<m.miss*(end_?1.9:1);if(miss)add(r()<.55?Happens.Chip:Happens.LongSpot,i,tick(share)-12)
   add(Happens.TakeOff,i,tick(share))
   if(r()<m.fall*(miss?6:1)*(field?1.8:1)){add(Happens.RiderFall,i,tick(share)+50);end(Ends.Fell,share);return finish()}
   const down=!field&&r()<m.rail*hard*(end_?2.1:1)*(miss?3:1)*(g.l&&g.k===1?1.14:1)*(kind==='water'?.8:1)
   add(Happens.Cleared,i,tick(share)+70);over++
   if(down){faults+=4;add(kind==='water'?Happens.Water:Happens.Rail,i,tick(share)+72,{value:4})}
   add(Happens.Landing,i,tick(share)+74)
   if(r()<.0012)add(Happens.StirrupLost,i,tick(share)+76)
   const mark=()=>Math.round(Math.min(98,Math.max(8,m.eye+bell(r)*13))),rub=!down&&r()<.12
   add(Happens.Jumped,i,tick(share)+100,{jump:{pace:mark(),line:mark(),balance:mark(),distance:miss?Math.round(12+r()*16):mark(),scope:Math.round(50+r()*40),...(rub?{rub}:{})}})
   if(feared&&!down)habit.fear=habit.fear<.02?0:habit.fear*.82
  }
  if(!field&&!race&&faults>=16&&r()<.5){end(Ends.Retired,share);return finish()}
 }
 end(Ends.Complete,1)
 return finish()
 function finish(){return {events,over,...reduceSheet(events,[])}}
}

const cap=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n))
export function play(o:Options){
 const c=K.found({name:o.name??'Robin Sample',team:o.team??'BEL',rider:0,look:o.look??0,horse:o.horse??'Paperboat',hard:o.hard??1,seed:o.seed},o.extra),m:Memory=blank(),r=dice('human',o.seed,o.level),on=o.on??{},habits=new Map<number,Habit>()
 const habit=(id:number)=>{let h=habits.get(id);if(!h)habits.set(id,h=habitOf(o.seed,id));return h}
 const at=(show?:Show):At=>({career:c,memory:m,bank:b,...(show?{show}:{})}),note=(more:Fact[])=>N.remember(m,c,more)
 // An action of the career, with everything that it changed written down.
 const act=<X>(does:()=>X,more:N.With={}):X=>{const a=N.still(c),x=does();note(N.changes(a,N.still(c),more));return x}
 // The account by today's rules, or by the table of content/money.ts.
 const b=bank(o.money??'old',o.seed);P.use(b.till)
 const rides:{season:number,seconds:number,metres:number,stage:number}[]=[],cash:number[]=[],done:{season:number,shows:number,classes:number,rounds:number}[]=[]
 // Halvard, Luana and Valentin. The game does the same when a career is opened.
 m.ids=plant(c.state!.world,o.seed,c.season,c.state!.week,nations[c.state!.team].home);note([])
 let plan:Plan|undefined
 let last=-9,looked:{i:number,h:K.Horse}[]=[],since=stamp(c.season,c.state!.week)
 while(c.season<=o.seasons){
  const y=c.state!,season=c.season,sum=done.find(q=>q.season===season)??(done.push({season,shows:0,classes:0,rounds:0}),done.at(-1)!)
  y.review=undefined
  // --- At home: build, buy, sell -------------------------------------------
  for(const w of K.works)if(c.cash>(w.cost[K.step(y,w.id)]??1e12)*2.6)act(()=>b.deal(c,'works',()=>K.build(c,w.id)))
  const top=Math.max(...y.horses.map(q=>q.scope)),wish=y.market.map((h,i)=>({h,i})).filter(q=>q.h.scope>top||q.h.scope===top&&q.h.grade>Math.max(...y.horses.map(p=>p.grade))).sort((a,b)=>b.h.scope-a.h.scope||b.h.grade-a.h.grade)
  const yes=wish.find(q=>q.h.paid<c.cash*.6)
  if(yes){
   if(y.horses.length>=K.boxes(y)){const out=[...y.horses].sort((a,b)=>a.scope-b.scope||a.grade-b.grade)[0];act(()=>b.deal(c,'horses',()=>K.sell(c,out.id)))}
   if(y.horses.length<K.boxes(y))act(()=>b.deal(c,'horses',()=>K.buy(c,yes.i)),{from:undefined})
  }else{
   // One it cannot pay and goes to see all the same.
   const dear=wish.find(q=>q.h.paid<160000);if(dear&&!looked.length&&r()<.2)looked.push(dear)
  }
  // In the red with more than one horse: the one that brings most goes.
  if(c.cash<-6000&&y.horses.length>1){const out=[...y.horses].sort((a,b)=>K.valueOf(b)-K.valueOf(a))[0];act(()=>b.deal(c,'horses',()=>K.sell(c,out.id)))}
  act(()=>b.poor(c))
  if(y.offer)K.answer(c,true)
  // --- Which show -----------------------------------------------------------
  // The plan of the trainer is asked for again at the start of each chapter.
  // Now and then this rider goes to one more show with a horse that is not rested.
  if(!o.busy&&(!plan||plan.season!==season||chapterAt(y.week).from===y.week)){plan=P.propose(c,m,{keep:plan?.season===season?plan.stops:[]});on.plan?.(plan,at())}
  const set=plan&&P.due(c,plan),rash=r()<(o.busy?.12:.06),ready=y.horses.filter(h=>h.fresh>(rash?45:74)),due=o.busy?y.week-last>=2+Math.floor(r()*3)||rash:rash
  if(set?.why)on.missed?.(at(),set)
  const open=set?.show??(ready.length&&due&&!set?inWeek(season,y.week).filter(s=>K.admission(c,s).open&&(!places[s.place].land||y.week>8&&!y.log.some(q=>q.s===season&&places[q.p].land)&&r()<.3)&&classes(s).some(k=>!K.classOpen(c,s,k)&&ready.some(h=>h.grade>=k.need)))
   .map(s=>({s,z:s.level*3+(places[s.place].land?6:0)-b.till.trip(c,s,1).cost/900+r()})).filter(q=>b.till.trip(c,q.s,1).cost<Math.max(900,c.cash*.35+400)).sort((a,b)=>b.z-a.z)[0]?.s:undefined)
  if(open){
   const go=set?.show?y.horses.filter(h=>set.h.includes(h.id)):[...ready].sort((a,b)=>b.grade-a.grade).slice(0,3),t=b.till.trip(c,open,go.length)
   if(act(()=>b.arrive(c,open.id,go.map(h=>h.id)),t.lift?{lift:{km:t.km}}:{})===''){
    last=y.week;sum.shows++;on.arrive?.(at(open),open,go.map(h=>h.id))
    for(const k of classes(open)){
     const h=K.classOpen(c,open,k)?undefined:K.eligible(y,k).filter(h=>h.fresh>(rash?38:52)).sort((a,b)=>k.kind==='grandprix'?b.grade-a.grade||b.fresh-a.fresh:b.fresh-a.fresh)[0]
     if(!h||b.enter(c,h.id)){K.skip(c);continue}
     sum.classes++
     for(;;){
      const t=K.ticket(c)!,where=N.whereOf(c,t),flat=t.course.mode===1
      const ride=flat?{events:[],result:{status:1,score:cap(Math.round((56+skills[o.level].eye*.12+bell(r)*3)*10)/10,45,82),time:106}}:rideOne(t.course,k,t.stage,h,habit(h.id),skills[o.level],t.fatigue,r)
      const f=N.roundFact(where,t.course,ride.events,ride.result),before=N.still(c)
      rides.push({season,seconds:f.time,metres:Math.round(t.course.len),stage:t.stage});sum.rounds++
      const v=b.ridden(c,{...ride.result,tired:cap(t.fatigue+.1,0,.85),...(k.kind==='phases'?{part:Math.round(ride.result.time*48)/100}:{})})!
      note([f]);on.round?.(f,at(open))
      if(!v.again){
       const res=N.resultFact({at:where.at,place:open.place,level:open.level,cls:k},{...v,horse:h.id},m.ids)
       note([res,...N.prizeFact(m.facts,res,b.table==='new'?big:undefined)]);note(N.changes(before,N.still(c)));on.result?.(res,at(open));break
      }
      note(N.changes(before,N.still(c)))
     }
    }
    on.leave?.(at(open),open)
   }
  }
  for(const h of y.horses)h.plan=h.fresh<72?0:h.fit<80?1:2
  // --- The week ends ----------------------------------------------------------
  const evening=N.eve(c,m.ids),market=y.market;b.endWeek(c)
  const facts=N.weekFacts(evening,N.still(c))
  if(y.market!==market){
   for(const q of looked)if(market.includes(q.h)){
    // Valentin buys what he can use, and it stands in his yard from now on.
    const his=wants(q.h)&&r()<.6;if(his)takes(y.world,'valentin',q.h)
    facts.push({...N.goneFact(since,q.i,q.h.paid,his?'valentin':undefined),at:evening.still.at});m.horses[N.stallOf(since,q.i)]=N.knownOf(q.h,season)}
   looked=[];since=stamp(c.season,c.state!.week)
  }
  const kept=note(facts);on.week?.(kept,at())
  if(c.season>season){cash.push(c.cash);last=-9;on.season?.(at(),season)}
 }
 P.use()
 return {career:c,memory:m,rides,cash,done,bank:b}
}

// --- From the command line --------------------------------------------------------
const spot=(s:{n:number,kind:string,part?:number})=>s.kind+' '+s.n+['','A','B','C'][s.part??0]
export function tell(f:Fact,m:Memory):string{
 const h='h' in f&&f.h!==undefined?m.horses[f.h]?.name??'?':''
 switch(f.k){
  case 'round':return `${h} ${f.tall} ${f.cls}${f.stage?' round '+(f.stage+1):''}: ${f.end===1?f.faults+' in '+f.time:['','','eliminated','eliminated','out of time','unsafe','retired','withdrawn','fell'][f.end]}`+([['down',f.rails],['stop',f.stops],['looked',f.fright],['saved',f.saved]] as const).map(([w,l])=>l?` · ${w} ${l.map(spot).join(', ')}`:'').join('')+(f.fell?' · off at '+spot(f.fell):'')+(f.best?' · best '+spot(f.best):'')
  case 'result':return `${h} ${f.cls} ${f.pos||'–'}/${f.of}${f.prize?' €'+f.prize:''}${f.with?.s!==undefined?' by '+f.with.s+' s':f.with?.f!==undefined?' by '+f.with.f+' faults':''}${f.led?' lost the lead':''}`
  case 'theirs':return `${f.who} ${places[f.place].city} ${levels[f.level]} ${f.cls} ${f.pos||'–'}/${f.of} ${f.horse}`
  case 'home':return 'home'+(f.rested?', rested '+f.rested.map(i=>m.horses[i]?.name).join(' '):'')+(f.open?', let go '+places[f.open].city:'')
  case 'trade':return `${f.what} ${h}${f.price?' €'+f.price:''}${f.to?' to '+f.to:''}`
  case 'raised':return `${h} ready for ${f.tall}`
  case 'door':return `door ${f.what} ${f.n}`
  case 'money':return `money ${f.what} ${f.n}`
  case 'year':return `year ${f.season}: rank ${f.rank}, ${f.starts} starts, ${f.wins} wins`
  default:return f.k
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [level='fair',seed='7',seasons='1',all]=process.argv.slice(2) as [Level,string,string,string?],began=performance.now()
 let line:string[]=[]
 const {career:c,memory:m,done,cash}=play({level,seed:+seed,seasons:+seasons,on:{
  arrive(at,s){line=[`S${at.career.season} ${dates(s.week).padEnd(16)} ${places[s.place].city} ${levels[s.level]}`]},
  result(f,at){line.push(`${at.memory.horses[f.h].name} ${f.tall} ${f.cls} ${f.pos||'–'}/${f.of}`)},
  leave(at){console.log(line.join(' · ')+` · €${Math.round(at.career.cash)} · fresh ${at.career.state!.horses.map(h=>Math.round(h.fresh)).join('/')}`)},
  season(at,s){const b=at.career.state!.books.at(-1)!;console.log(`--- Season ${s}: rank ${b.rank||'none'}, ${b.starts} starts, ${b.wins} wins, €${at.career.cash}, horses ${at.career.state!.horses.map(h=>h.name+' '+h.grade).join(', ')}`)}}})
 if(all)for(const f of m.facts)console.log(String(Math.floor(f.at/52)).padStart(2)+'/'+String(f.at%52).padStart(2,'0')+' '+tell(f,m))
 console.log(`${m.facts.length} facts, ${JSON.stringify(m).length} bytes. Shows, classes, rounds: ${done.map(d=>[d.shows,d.classes,d.rounds].join('/')).join(' ')}. Account: ${cash.join(' ')}. ${Math.round(performance.now()-began)} ms`)
}
