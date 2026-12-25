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
import {bell,dice} from '../../content/people'
import {dates,inWeek,levels,places,type Show} from '../../content/season-plan'
import {Ends,Happens} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import type {Mount as Body} from '../../content/horse'
import * as K from '../../web/career'
import * as M from '../../web/career/market'
import {classes,type Class} from '../../web/contest'
import {overTime,reduceSheet} from '../../web/judging'
import type {RideEvent} from '../../web/sim'
import {blank,type Fact,type FenceKind,type Memory,type Result,type Round} from '../../web/career/facts'
import * as N from '../../web/career/notice'
import {desk,join} from '../../web/career/desk'
import * as P from '../../web/career/plan'
import * as End from '../../web/career/last/when'
import {drilled,type Drill,type Session,type Trained} from '../../web/career/training'
import {askedOf,skillOf,tries} from '../../content/exercises'
import type {Due,Plan} from '../../web/career/plan'
import type {Sudden,When} from '../../web/career/sudden'
import {chapterAt} from '../../content/season-shape'
import {strain} from '../../web/career/riding'
import type {Much} from '../../web/career/weekend'
import {bank,type Bank} from './purse'

export type Level='weak'|'fair'|'strong'
// Chance of a rail at 1.20 m and how fast it grows with every centimetre above, pace
// against the clock beside an ordinary one, chance of a stop and of a bad distance at one
// fence, and what the reports after a jump average. Set beside the riders of balance.ts on
// the riding of today: a weak one is the beginner with every help, who gets round up to 1.40 m
// and seldom clear above it, a fair one is about as often clear as the good and the practised
// script, a strong one as the nearly perfect one, who is half a metre a second quicker against
// the clock and no more careful. On 30 height costs whoever gives his own leg much less than it did.
type Skill={rail:number,steep:number,gain:number,stop:number,miss:number,fall:number,eye:number}
export const skills:Record<Level,Skill>={
 weak:{rail:.027,steep:.08,gain:-.04,stop:.004,miss:.07,fall:.0022,eye:54},
 fair:{rail:.015,steep:.016,gain:-.01,stop:.005,miss:.04,fall:.0010,eye:66},
 strong:{rail:.013,steep:.016,gain:.06,stop:.002,miss:.025,fall:.0005,eye:76}}
export type At={career:K.Career,memory:Memory,show?:Show,bank?:Bank}
export type On={
 plan?(plan:Plan,at:At):void          // a new plan, at the start of each chapter
 arrive?(at:At,show:Show,horses:number[]):void
 enter?(at:At,k:Class,h:K.Horse):boolean|void   // before a class. false leaves it out
 gate?(at:At,t:K.Ticket):void                   // before each round
 home?(h:K.Horse):boolean                       // true for a horse that stays at home this week
 theirs?(h:K.Horse):boolean                     // true for a horse that is not yours to sell
 farewell?(at:At,h:K.Horse,sum:number):void     // led out of the ring for the last time
 missed?(at:At,due:Due):void          // a show of the plan that could not be ridden, and why
 round?(f:Round,at:At):void
 result?(f:Result,at:At):void
 leave?(at:At,show:Show):void         // the show is over, the week is not
 trained?(at:At,s:Session,out:Trained):void   // a ride at home
 sudden?(at:At,q:Sudden,i:number,text:string|undefined,facts:Fact[]):void   // what nobody saw coming, and the answer
 week?(facts:Fact[],at:At):void       // everything that the end of the week brought
 season?(at:At,season:number):void    // called in the winter, with the year already booked
}
export type Options={seed:number,level:Level,seasons:number,team?:string,name?:string,horse?:string,look?:number,hard?:number,field?:number,busy?:boolean,rash?:number,extra?:number,lets?:boolean,
 // false: buys what is written in the advert, whoever it is.
 careful?:boolean,
 // false: never rides at home for a reason.
 trains?:boolean,
 // false: nobody's horse but your own, whoever rings.
 owners?:boolean,
 // From this age on a horse gets its last show, the one offered first, and is led out there.
 stops?:number,
 // How much of every show is ridden. All of it if you say nothing.
 much?:Much,on?:On}

// What each horse is like, always the same for one career. Fear is the chance
// of a stop at that kind of fence. It fades with every clean jump.
export type Habit={kind?:FenceKind,fear:number,eyes:number}
function habitOf(seed:number,id:number):Habit{
 const r=dice(seed,'habit',id),kinds:FenceKind[]=['water','combination','oxer','upright']
 const shy=id===1||r()<.45,first=seed%2?'water' as const:'combination' as const
 return {kind:shy?(id===1?first:kinds[Math.floor(r()*4)]):undefined,fear:shy?.2+.25*r():0,eyes:.004+.014*r()}
}
// What the character of a horse does to a round, measured with the new riding over
// 1.40 m, twenty points up or down and everything else alike: care 31 and 71 % clear,
// power 20 and 64, stamina 32 and 59, courage 36 and 52, temper 50 and 42.
export function carried(b:Body,scope:number){
 const power=b.power-(50+(scope-100)*1.45)/2,e=(n:number)=>Math.exp(n)
 return {rail:e(-.03*(b.care-50)-.022*power+.005*(b.temper-50)),late:e(-.016*(b.stamina-50)),tired:Math.max(.2,1-(b.stamina-50)/60),stop:e(-.03*(b.courage-50)),pace:1+(b.temper-50)*.0006+(b.stride-50)*.0006}
}

// One round: the events that the simulation would send, then the score by the
// real rules of web/judging.ts.
// In the ring a fault for every second begun, which is the rule of version 30 of the riding.
function rideOne(c:Course,k:Class,stage:number,h:K.Horse,body:Body,habit:Habit,m:Skill,fatigue:number,r:()=>number){
 const b=carried(body,h.scope),tiredness=fatigue*b.tired
 const events:RideEvent[]=[],add=(type:number,index:number,tick:number,more:Partial<RideEvent>={})=>events.push({type,index,tick:Math.max(Math.round(tick),(events.at(-1)?.tick??-1)+1),value:0,limb:-1,plane:-1,u:0,v:0,...more})
 const fences=c.g.map((g,i)=>({g,i})).filter(q=>q.g.k&&!q.g.alt),last=fences.at(-1)!.g.num,field=c.mode===2,race=stage>0&&k.kind!=='nations'
 const clock=race||['speed','clock','phases'].includes(k.kind),pace=5.9*b.pace*(1+(clock?m.gain+.068-.02*Math.min(1.2,Math.max(0,(k.tall-120)/40)):m.gain*.2)+bell(r)*.012),whole=field?c.limit*(1.05-m.gain*1.6+bell(r)*.03):c.len/pace
 const hard=Math.exp(Math.max(0,k.tall-120)*m.steep)*(1+strain(tiredness)*4)*(clock?1.3:1)*b.rail
 let t=3,wait=0,stops=0,faults=0,over=0
 add(Happens.Start,0,t*120,{value:t*120})
 const tick=(share:number)=>(t+share*whole+wait)*120,end=(status:number,share:number)=>{
  const elapsed=Math.round((share*whole+wait)*100)/100,then=Math.max(tick(share),events.at(-1)!.tick)+1,late=overTime(elapsed,c.limit,c.mode||3)
  if(status===Ends.Complete&&late)add(Happens.TimeFaults,-1,then,{value:late})
  add(status===Ends.Complete?Happens.Finish:status===Ends.Retired?Happens.Retired:Happens.Eliminated,-1,then+1,{status,elapsed,value:faults})
 }
 for(const [n,{g,i}] of fences.entries()){
  const kind=N.kindOf(c,i),share=(n+1)/(fences.length+1.4),end_=g.num===last,feared=habit.kind===kind
  let gone=false
  for(let tries=0;!gone;tries++){
   const fear=(feared?habit.fear*Math.min(1.8,b.stop):0)*(tries?.35:1)
   if(r()<habit.eyes*b.stop+fear*.6)add(Happens.Look,i,tick(share)-50)
   if(r()<m.stop*b.stop*(1+tiredness)*(field?.8:1)+fear){
    stops++;wait+=9+3*r();const cost=field?(stops===1?20:40):4;faults+=cost;add(Happens.Refusal,i,tick(share)-6,{value:cost});if(feared)habit.fear=Math.min(.6,habit.fear*1.06)
    if(stops>(field?2:1)){end(Ends.Disobedience,share);return finish()}
    if(!race&&stops===1&&faults>8&&r()<.3){end(Ends.Retired,share);return finish()}
    continue
   }
   gone=true
   const miss=r()<m.miss*(end_?1.9:1);if(miss)add(r()<.55?Happens.Chip:Happens.LongSpot,i,tick(share)-12)
   add(Happens.TakeOff,i,tick(share))
   if(r()<m.fall*(miss?6:1)*(field?1.8:1)){add(Happens.RiderFall,i,tick(share)+50);end(Ends.Fell,share);return finish()}
   const down=!field&&r()<m.rail*hard*(end_?2.1:1)*(miss?3:1)*(g.l&&g.k===1?1.14:1)*(kind==='water'?.8:1)*(share>.6?b.late:1)
   add(Happens.Cleared,i,tick(share)+70);over++
   if(down){faults+=4;add(kind==='water'?Happens.Water:Happens.Rail,i,tick(share)+72,{value:4})}
   add(Happens.Landing,i,tick(share)+74)
   if(r()<.0012)add(Happens.StirrupLost,i,tick(share)+76)
   const good=Math.min(98,Math.max(8,m.eye+bell(r)*13-(miss?30:0)))/100
   add(Happens.Jumped,i,tick(share)+100,{value:Math.round(good*100)/100,jump:{call:miss?'deep':'right',saved:miss&&!down}})
   if(feared&&!down)habit.fear=habit.fear<.02?0:habit.fear*.82
  }
  if(!field&&!race&&faults>=16&&r()<.5){end(Ends.Retired,share);return finish()}
 }
 end(Ends.Complete,1)
 return finish()
 function finish(){return {over,...reduceSheet(events,[])}}
}

const cap=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n))
// The exercises at home want the hand and the leg, which a round of dice has not got. So
// each of the five tries is right as often as for the scripted riders of the simulation:
// npx tsx tools/riding/exercises.ts n=10 who=beginner,good,near tall=130. The weak one lies between
// the beginner, who disturbs the horse, and the good one.
const nicely:Record<Level,Record<Drill,number>>={
 weak:{oxer:.7,double:.69,late:.29,water:.7,turn:.54,calm:.36,line:.5,distance:.33},
 fair:{oxer:.98,double:.96,late:.36,water:.9,turn:.88,calm:.66,line:.98,distance:.46},
 strong:{oxer:.98,double:.9,late:.66,water:1,turn:1,calm:.82,line:1,distance:.92}}
export function atHome(c:Course,right:(k:Drill)=>boolean):RideEvent[]{
 const k=skillOf(c)!,out:RideEvent[]=[];let tick=120
 for(let side=1;side<=tries;side++){
  const good=right(k),want=askedOf(c,side)
  for(const [index,g] of c.g.entries()){
   if(!g.k||g.num!==side)continue
   tick+=240;out.push({type:Happens.TakeOff,index,tick,approach:[8,1,1,good?0:.9,0,0]} as unknown as RideEvent)
   if(!good&&(k==='oxer'||k==='water'))out.push({type:k==='water'?Happens.Water:Happens.Rail,index,tick:tick+40,value:4} as unknown as RideEvent)
   out.push({type:Happens.Jumped,index,tick:tick+80,value:1,jump:{call:'right',saved:false,fold:good?0:.9,mouth:0,...(want?{strides:want+(good?1:2)}:{})}} as unknown as RideEvent)
  }
 }
 return out
}
export function play(o:Options){
 const c=K.found({name:o.name??'Robin Sample',team:o.team??'BEL',rider:0,look:o.look??0,horse:o.horse??'Paperboat',hard:o.hard??1,...(o.field===undefined?{}:{level:o.field}),seed:o.seed},o.extra),m:Memory=blank(),r=dice('human',o.seed,o.level),on=o.on??{},habits=new Map<number,Habit>()
 const habit=(id:number)=>{let h=habits.get(id);if(!h)habits.set(id,h=habitOf(o.seed,id));return h}
 const at=(show?:Show):At=>({career:c,memory:m,bank:b,...(show?{show}:{})})
 const b=bank(o.lets)
 const rides:{season:number,seconds:number,metres:number,stage:number}[]=[],cash:number[]=[],done:{season:number,shows:number,classes:number,rounds:number}[]=[]
 // Halvard, Luana and Valentin. The game does the same when a career is opened.
 join(c,m)
 // Every action goes through the desk that the pages use, and is written down.
 const d=desk(c,m,{buys:()=>r()<.6})
 // Somebody who can't ride well buys what is written there and pays what it says.
 // The others ask, read the papers, call the vet and offer a tenth less.
 const deal=(i:number)=>{
  if(o.level!=='weak'&&o.careful!==false){
   const h=c.state!.market[i];if(M.ask(c,i)?.found||M.papers(c,i)?.found||h.paid>6000&&M.vet(c,i,h.paid>25000?'large':'small')?.found)return
   for(let b=M.offer(c,i,h.paid*.9);b?.reply==='counter';)b=M.offer(c,i,(h.paid*.9+b.price)/2)
  }
  d.buy(i)
 }
 let plan:Plan|undefined
 // The ride at home has dice of its own.
 const own=dice('home',o.seed,o.level),yard={kind:'clock',tall:110} as Class
 // A rail that rattles and stays is not in rideOne, because no class counts it. About two
 // for one that falls, as with the riders of tools/career/drills.ts.
 // So have the answers to what nobody saw coming.
 const lot=dice('sudden',o.seed,o.level),say=(when:When,s:Show)=>{const q=d.sudden(when);if(!q)return;const i=Math.floor(lot()*q.choices.length),{text,facts}=d.decide(q.id,i);on.sudden?.(at(s),q,i,text,facts)}
 let last=-9
 while(c.season<=o.seasons){
  const y=c.state!,season=c.season,sum=done.find(q=>q.season===season)??(done.push({season,shows:0,classes:0,rounds:0}),done.at(-1)!)
  y.review=undefined
  // --- At home: build, buy, sell -------------------------------------------
  // A second groom is a wage and not a building: only with a year of it in the bank.
  for(const w of K.works)if(c.cash>(w.cost[K.step(y,w.id)]??1e12)*2.6&&(w.id!=='groom'||c.cash>60000))d.build(w.id)
  const bought=y.horses.filter(h=>!h.call),top=Math.max(0,...bought.map(q=>q.scope)),wish=y.market.map((h,i)=>({h,i})).filter(q=>q.h.scope>top||q.h.scope===top&&q.h.grade>Math.max(...bought.map(p=>p.grade))).sort((a,b)=>b.h.scope-a.h.scope||b.h.grade-a.h.grade)
  const yes=wish.find(q=>q.h.paid<c.cash*.6&&!y.talks?.[q.h.id]?.out&&!y.talks?.[q.h.id]?.found)
  // With one horse and an empty box, a second one that costs less than half of
  // what is there. The better character of those that go high enough. Not in the
  // first spring: Philippa asks for that box then.
  const second=yes||season<2&&y.week<27||K.housed(y)>1||K.boxes(y)<2?undefined:y.market.map((h,i)=>({h,i})).filter(q=>q.h.scope>=130&&q.h.age<13&&q.h.paid<c.cash*.45&&!y.talks?.[q.h.id]?.out&&!y.talks?.[q.h.id]?.found).sort((a,b)=>b.h.scope-a.h.scope||K.characterOf(b.h)-K.characterOf(a.h))[0]
  // One that can't be paid alone, and half of it can.
  const half=yes||K.housed(y)>=K.boxes(y)?undefined:wish.find(q=>{const n=K.halfOf(c,q.i);return n>0&&n<c.cash*.7&&!y.talks?.[q.h.id]?.out})
  if(half)d.share(half.i)
  else if(second)deal(second.i)
  else if(yes){
   if(K.housed(y)>=K.boxes(y)){const out=y.horses.filter(h=>!on.theirs?.(h)&&!h.call).sort((a,b)=>a.scope-b.scope||a.grade-b.grade)[0];if(out)d.sell(out.id)}
   if(K.housed(y)<K.boxes(y))deal(yes.i)
  }else{
   // One it cannot pay and goes to see all the same.
   const dear=wish.find(q=>q.h.paid<160000);if(dear&&!d.looked.length&&r()<.2)d.look(dear.i)
  }
  for(const h of y.horses)if(on.theirs?.(h))m.horses[h.id].owner??='philippa'
  b.poor(c,d)
  if(y.offer)d.answer(true)
  // Takes every horse that is sent, and buys one that it can pay from what is left over. One that has just been
  // sold to somebody else is gone, and the call ends by itself.
  if(y.call){d.call(o.owners!==false&&(!('sale' in y.call)||(y.horses.find(h=>h.id===(y.call as {sale:number}).sale)?.call?.price??Infinity)<c.cash*.7&&K.housed(y)<K.boxes(y)));if(plan?.season===season)plan=P.crew(c,plan)}
  // --- Which show -----------------------------------------------------------
  // The plan of the trainer is asked for again at the start of each chapter.
  // Now and then this rider goes to one more show with a horse that is not rested.
  if(!o.busy&&(!plan||plan.season!==season||chapterAt(y.week).from===y.week)){plan=P.propose(c,m,{keep:plan?.season===season?plan.stops:[]});on.plan?.(plan,at())}
  if(o.stops&&plan)for(const h of y.horses)if(h.age>=o.stops&&!End.chosen(y,h.id)&&End.mayStop(c,h,m)){const s=End.stages(c,plan,h)[0];if(s)plan=End.choose(c,plan,h.id,s.show,s.season)}
  if(plan&&y.last)plan=End.kept(c,plan)
  const set=plan&&P.due(c,plan),rash=r()<(o.rash??(o.busy?.12:.06)),ready=y.horses.filter(h=>!h.hurt&&h.fresh>(rash?45:74)&&!on.home?.(h)&&!P.spared(c,h)),due=o.busy?y.week-last>=2+Math.floor(r()*3)||rash:rash
  if(set?.why)on.missed?.(at(),set)
  const open=set?.show??(ready.length&&due&&!set?inWeek(season,y.week).filter(s=>K.admission(c,s).open&&(!places[s.place].land||y.week>8&&!y.log.some(q=>q.s===season&&places[q.p].land)&&r()<.3)&&classes(s).some(k=>!K.classOpen(c,s,k)&&ready.some(h=>h.grade>=k.need)))
   .map(s=>({s,z:s.level*3+(places[s.place].land?6:0)-K.trip(c,s,1).cost/900+r()})).filter(q=>K.trip(c,q.s,1).cost<Math.max(900,c.cash*.35+400)).sort((a,b)=>b.z-a.z)[0]?.s:undefined)
  if(open){
   const go=set?.show?y.horses.filter(h=>!h.hurt&&set.h.includes(h.id)&&!on.home?.(h)):[...ready].sort((a,b)=>b.grade-a.grade).slice(0,3),t=K.trip(c,open,go.length)
   if(go.length&&!d.arrive(open.id,go.map(h=>h.id),t.lift?{km:t.km}:undefined,o.much).why){delete c.state!.dealer
    last=y.week;sum.shows++;on.arrive?.(at(open),open,go.map(h=>h.id))
    say('arrive',open)
    // A horse that somebody wants to see at shows starts at least once at each.
    const due=(h:K.Horse)=>Number(h.call?.k==='shows'&&!y.log.some(q=>q.s===season&&q.w===y.week&&q.o===h.name))
    for(const k of classes(open)){
     const h=K.classOpen(c,open,k)||o.much&&!K.mayRide(c,open)(y.visit!.next)?undefined:K.eligible(y,k).filter(h=>h.fresh>(rash?38:52)).sort((a,b)=>(k.kind==='grandprix'?b.grade-a.grade:due(b)-due(a))||b.fresh-a.fresh)[0]
     if(!h||on.enter?.(at(open),k,h)===false||d.enter(h.id)){K.skip(c);continue}
     say('before',open);if(!y.visit!.live)continue
     sum.classes++
     for(;;){
      const t=K.ticket(c)!,flat=t.course.mode===1;on.gate?.(at(open),t)
      const ride=flat?{events:[],result:{status:1,score:cap(Math.round((56+skills[o.level].eye*.12+bell(r)*3)*10)/10,45,82),time:106}}:rideOne(t.course,k,t.stage,h,drilled(K.bodyOf(y,h),h.drill),habit(h.id),skills[o.level],t.fatigue,r)
      const v=d.ridden(t.course,ride.events,ride.result,{tired:cap(t.fatigue+.1,0,.85),...(k.kind==='phases'?{part:Math.round(ride.result.time*48)/100}:{})},f=>{
       rides.push({season,seconds:f.time,metres:Math.round(t.course.len),stage:t.stage});sum.rounds++;on.round?.(f,at(open))})!
      if(v.result){on.result?.(v.result,at(open));break}
     }
    }
   const led=End.hopes(c);if(led)on.farewell?.(at(open),led,d.farewell().sum!)
   say('after',open);on.leave?.(at(open),open)
   }
  }
  // A week at home is one ride, for the first horse that has a reason for it.
  if(!y.visit&&o.trains!==false)for(const h of y.horses){
   const s=d.session(h.id);if(!s)continue
   const out=d.trained(h.id,s.id,atHome(s.course,q=>own()<nicely[o.level][q]))!;on.trained?.(at(),s,out);break
  }
  for(const h of y.horses)h.plan=h.fresh<72?0:h.fit<80?1:2
  // --- The week ends ----------------------------------------------------------
  const {facts}=d.endWeek();b.book(c);on.week?.(facts,at())
  if(c.season>season){cash.push(c.cash);last=-9;on.season?.(at(),season)}
 }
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
