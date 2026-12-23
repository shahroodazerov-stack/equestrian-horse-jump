// Tomek's notebook. The year of the rider is in year.ts.
//
// `pages(memory,horse,lang)` is what he has written about one horse: a line
// for a day that mattered, at most one a week and about eighteen a year. He
// decides on Sunday, from what he knows on that Sunday, so a page that is
// written never changes afterwards. That is also why keep() in memory.ts holds
// on to every round of your own horses.
//
// The words are in content/story/*/notebook.ts. Some of them can only stand
// after another one in the same book, and go first when they can.
import {dice} from '../../content/people'
import {places} from '../../content/season-plan'
import {Ends} from '../../content/ride-events'
import {notesOf,wordsOf,noteSlots} from '../../content/story/language'
import {nick} from '../../content/story/names'
import type {Lang,Line,Note} from '../../content/story/text'
import {all,clear,done,has,horse,left,passage,results,resultOf,roundsOf,rounds,said,seasonOf,settled,trades,weekOf} from './memory'
import type {Fact,FenceKind,Memory,Result,Round,Spot,Trade} from './facts'
import type {Found,Moment} from './story'

// `star` comes back to an older line. `z` is how much it mattered.
export type Page={at:number,key:string,take:number,line:Line,facts:Fact[],z:number,star:boolean}
// What happened in one week, before there are words for it. `z` says how much
// it matters: 90 is always written down, 50 only when little else happens.
export type Entry={at:number,key:string,z:number,f:Found,was?:{at:number,place?:string},old?:Round,now?:Round}

const most=18,
 // How often in a year one kind of day is worth a line.
 few:Record<string,number>={'place.years':1,'place.better':2,'place.worse':1,'place.same':1,'stop.2':2,'double.stop.3':1,'water.stop.3':2,'double.again':1,'water.again':1,'win.place':2,stirrup:1,smaller:2,busy:2,best:4,saved:4,clear:4},
 far=new Set(['USA','CAN','MEX','BRA','JPN','CHN','AUS','KSA','QAT'])
const worst=(l:Round[])=>[...l].sort((a,b)=>Number(done(a))-Number(done(b))||b.faults-a.faults)[0]
const stopsAt=(r:Round,k:FenceKind)=>!!r.stops?.some(s=>s.kind===k)
const plain=['upright','oxer','timber','brush','bank','ford'] as const satisfies readonly FenceKind[]
const heavy=(q:{cls:string})=>['grandprix','final','championship','nations'].includes(q.cls)
const green=(p:string)=>{const q=places[p];return !!q&&!q.sand&&!q.indoor}

// Everything that could stand in the book of this horse, week by week.
export function entries(m:Memory,h:number):Entry[]{
 const out:Entry[]=[],me=horse(m,h),rs=rounds(m,{h});if(!me||h<1)return out
 const add=(at:number,key:string,z:number,facts:Fact[],f:Omit<Found,'facts'>={},more:Partial<Entry>={})=>out.push({at,key,z,f:{facts,h,...f},...more})
 const bought=trades(m,h).find(t=>t.what==='bought'),gone=left(m,h),from=bought?.at??m.facts[0]?.at??0,age=(at:number)=>seasonOf(at)-me.born
 if(bought||rs.length||m.facts.length)add(from,me.owner==='philippa'?'came.philippa':me.from==='home'?'came.home':'came.market',100,bought?[bought]:m.facts.slice(0,1),{num:{age:age(from)}})
 const ats=[...new Set(rs.map(r=>r.at))],before=(at:number)=>rs.filter(r=>r.at<at)
 const stopWeeks=(k:readonly FenceKind[],to:number)=>[...new Set(rs.filter(r=>r.at<to&&k.some(q=>stopsAt(r,q))).map(r=>r.at))].map(at=>rs.find(r=>r.at===at&&k.some(q=>stopsAt(r,q)))!)
 let run=0
 for(const [i,at] of ats.entries()){
  const list=rs.filter(r=>r.at===at),res=results(m,{h,from:at,to:at}),prior=before(at),last=list.at(-1)!,place=last.place,first=!prior.length,then={at,place}
  const ends=list.filter(r=>!r.stage||!done(r))
  if(first){const r=list[0];add(at,done(r)&&!r.stops?r.faults?'start.rails':'start.clear':'start.bad',88,[r],{then,num:{rails:r.rails?.length??1}});if(done(r)&&r.faults&&!r.rails)out.pop()}
  // Falls, and what it said no to.
  const fell=list.find(r=>r.fell),old=prior.filter(r=>r.fell).at(-1)
  if(fell)add(at,old?'fell.2':'fell',old?84:90,[fell],{then,spot:fell.fell},old?{was:old}:{})
  for(const [k,name] of [['water','water'],['combination','double']] as const){
   const no=list.find(r=>stopsAt(r,k)),ago=stopWeeks([k],at)
   if(no){const n=ago.length+1;add(at,`${name}.stop.${Math.min(3,n)}`,n>3&&at-ago.at(-1)!.at<20?48:[74,84,72][Math.min(2,n-1)],[...ago.slice(-1),no],{then,spot:no.stops!.find(s=>s.kind===k),num:{nth:n}},ago.length?{was:ago.at(-1)}:{})}
   else{
    const over=list.find(r=>passage(r,k)==='clean'),touched=list.some(r=>passage(r,k)==='touched');if(!over||touched)continue
    if(ago.length){
     const since=ats.filter(a=>a<at&&a>ago.at(-1)!.at&&rs.some(r=>r.at===a&&passage(r,k)==='clean')).length,looked=!!over.fright?.some(s=>s.kind===k)
     // The first time it is over is the line of the year. After that it has only been back for a visit.
     const healed=ats.filter(a=>a<at).some((a,i,l)=>i&&rs.some(r=>r.at===a&&passage(r,k)==='clean')&&ago.some(r=>r.at<a))
     if(since===0)add(at,healed?name+'.again':k==='water'?looked?'water.over.looked':'water.over':'double.over',healed?56:ago.length>1?90:73,[ago.at(-1)!,over],{then,num:{n:has(over,k)[0]?.n??0}},{was:ago.at(-1)})
     else if((since===2||since===7)&&!looked)add(at,k==='water'?'water.quiet':'double.quiet',healed&&ago.length>3?50:68,[over],{then,num:{n:has(over,k)[0]?.n??0}},{was:ago.at(-1)})
    }else if(k==='water'&&!prior.some(r=>has(r,'water').length&&done(r))){const looked=!!over.fright?.some(s=>s.kind==='water');add(at,looked?'water.first.looked':'water.first',looked?76:62,[over],{then})}
   }
  }
  {const no=list.find(r=>r.stops?.some(s=>(plain as readonly string[]).includes(s.kind))),k=no?.stops!.find(s=>(plain as readonly string[]).includes(s.kind))
   const ago=k?stopWeeks([k.kind],at):[],any=stopWeeks(plain,at).at(-1)
   if(no&&no.end===Ends.Disobedience)add(at,'out',78,[no],{then,spot:no.stops!.at(-1)})
   else if(no&&k&&done(no))add(at,ago.length?'stop.2':'stop.1',ago.length?66:58,[...ago.slice(-1),no],{then,spot:k},ago.length?{was:ago.at(-1)}:{})
   else if(!no&&any&&any.end===Ends.Disobedience&&any.at===ats[i-1]&&list.every(r=>done(r)&&!r.stops))add(at,'stop.over',62,[any,...list.slice(0,1)],{then},{was:any})}
  // Over the finish, how high and how fast.
  if(!first)for(const tall of [120,130,140,150,160]){
   const r=list.find(r=>!r.stage&&r.tall>=tall&&clear(r));if(!r||prior.some(p=>p.tall>=tall&&!p.stage&&clear(p))||r.tall>=tall+10&&tall<160)continue
   const low=prior.filter(p=>!p.stage&&clear(p)&&p.tall<tall).sort((a,b)=>b.tall-a.tall||a.at-b.at)[0]
   if(low)add(at,tall>=150?'height.big':'height',64+(tall-120)*.7,[r],{then,tall:r.tall,heights:{low:low.tall,first:rs[0].tall}},{was:low})
  }
  const wins=res.filter(q=>q.pos===1),q=wins.sort((a,b)=>b.tall-a.tall)[0],old_=results(m,{h,to:at-1}).filter(p=>p.pos===1)
  if(q){
   const gap=q.with?.s!==undefined&&!q.with.f?{gap:{s:q.with.s}}:{},not=trades(m,h).filter(t=>t.what==='refused'&&t.at<at&&at-t.at<40).at(-1)
   if(!old_.length)add(at,'win.first',94,[q],{then,...gap})
   else if(not&&!old_.some(p=>p.at>not.at))add(at,'win.refused',86,[not,q],{then,...gap},{was:not})
   else if(q.cls==='grandprix'&&(q.level>1||!old_.some(p=>p.cls==='grandprix')))add(at,'win.big',84+q.level,[q],{then,...gap})
   else if(old_.some(p=>p.place===q.place))add(at,'win.place',80,[old_.filter(p=>p.place===q.place).at(-1)!,q],{then,...gap})
   else if(q.with?.s!==undefined&&!q.with.f&&q.with.s<.3&&q.with.s>0)add(at,'win.close',82,[q],{then,...gap})
   else add(at,'win',72,[q],{then,...gap})
  }
  const near=res.find(p=>p.pos===2&&p.with?.s!==undefined&&!p.with.f&&p.with.s<0&&p.with.s>-.6),led=res.find(p=>p.led&&p.pos>1)
  if(near)add(at,'near',66,[near],{then,gap:{s:near.with!.s}});else if(led)add(at,'led',64,[led],{then})
  const lost=list.find(r=>r.stage>0&&done(r)&&r.rails?.length===1&&r.rails[0].last&&(r.cls==='grandprix'||r.cls==='jumpoff'));if(lost)add(at,'last',68,[lost],{then,spot:lost.rails![0]})
  const beat=res.flatMap(p=>(p.cast??[]).filter(c=>c.s!==undefined&&!c.f&&c.s>0&&c.s<.3&&c.pos).map(c=>({p,c})))[0]
  if(beat)add(at,beat.c.who==='luana'?'rival':'rival.his',56,[beat.p],{then,gap:{s:beat.c.s},name:{who:{luana:'Luana',halvard:'Halvard',valentin:'Valentin'}[beat.c.who]}})
  // A place that knows you.
  const was=prior.some(r=>r.place===place&&seasonOf(r.at)===seasonOf(at))?[]:prior.filter(r=>r.place===place&&seasonOf(r.at)===seasonOf(at)-1),same=ends.flatMap(r=>was.filter(p=>p.cls===r.cls&&p.tall===r.tall&&p.stage===r.stage).map(p=>({r,p}))).sort((a,b)=>Math.abs(b.r.faults-b.p.faults)-Math.abs(a.r.faults-a.p.faults))[0],bad=was.filter(r=>!done(r)).at(-1)
  if(bad&&list.every(done)&&bad.end!==Ends.Retired)add(at,bad.fell?'place.fell':'place.out',85,[bad,list[0]],{then},{was:bad})
  else if(same&&!same.p.stops&&!same.r.stops&&done(same.p)&&done(same.r)&&!same.r.late&&!same.p.late){const d=same.r.faults-same.p.faults;add(at,d<0?'place.better':d>0?'place.worse':'place.same',d<0?64:d>0?48:same.r.faults?60:50,[same.p,same.r],{then},{was:same.p,old:same.p,now:same.r})}
  // The first page about a place, after years. And an old horse over smaller fences.
  const once=prior.find(r=>r.place===place&&!r.stage),years=once?seasonOf(at)-seasonOf(once.at):0
  if(once&&years>2&&!prior.some(r=>r.place===place&&seasonOf(r.at)-seasonOf(once.at)===years))add(at,'place.years',years===3||years===5||years===8?76:54,[once,list[0]],{then,num:{years,nth:1+new Set(prior.filter(r=>r.place===place).map(r=>seasonOf(r.at))).size,age:age(at),agethen:age(once.at)}},{was:once,old:once,now:list.find(r=>!r.stage)??list[0]})
  const n0=new Set(prior.map(r=>r.at+r.cls+r.tall)).size,n1=n0+new Set(list.map(r=>r.cls+r.tall)).size,round_=[50,100,200,300,400].find(n=>n0<n&&n1>=n);if(round_)add(at,'hundred',80,[last],{then,num:{starts:round_}})
  const peak_=Math.max(0,...prior.filter(r=>clear(r)&&!r.stage).map(r=>r.tall)),today=Math.max(...list.map(r=>r.tall)),small=list.find(r=>!r.stage&&clear(r)&&r.tall===today);if(small&&age(at)>13&&today<=peak_-15)add(at,'smaller',57,[small],{then,tall:small.tall,heights:{peak:peak_}})
  // Clear, and clear again, and once not.
  let peak=0;const run0=run;let broke:Round|undefined;for(const r of list)if(!r.stage){if(clear(r)){run++;continue}if(run>=4&&!broke&&r.rails?.length===1&&!r.stops&&done(r)){broke=r;peak=run}run=0}
  if(broke)add(at,'streak.end',66,[broke],{then,num:{run:peak}})
  else if(run>=4&&run0<Math.floor(run/3)*3)add(at,'streak',60+run,[...rs.filter(r=>r.at<=at&&!r.stage).slice(-run)].slice(-6),{then,num:{run}})
  // A long day.
  const sunday=ends.at(-1)??last;if(!fell&&(sunday.faults>11||!done(sunday))&&sunday.end!==Ends.Retired)add(at,'bucket',60,[sunday],{then,num:{faults:Math.round(sunday.faults)}})
  else if(done(sunday)&&clear(sunday)&&sunday.tall>=120)add(at,'bucket.empty',30,[sunday],{then})
  const up=list.find(r=>r.end===Ends.Retired);if(up)add(at,'retired',66,[up],{then})
  const four=[...new Set(prior.filter(r=>r.at>at-7).map(r=>r.at))],tired=list.find(r=>r.fresh<60&&!r.stage)
  if(tired)add(at,'tired',70,[tired],{then});else if(four.length>3)add(at,'busy',58,[rs.find(r=>r.at===four[0])!,last],{then,num:{towns:four.length+1,span:at-four[0]+1}})
  // Where it was.
  const abroad=far.has(places[place]?.flag),flew=prior.some(r=>far.has(places[r.place]?.flag)),home=prior.length?prior.filter(r=>!far.has(places[r.place]?.flag)).length>prior.length*.6:false
  if(abroad&&home&&prior.at(-1)&&!far.has(places[prior.at(-1)!.place]?.flag))add(at,flew?'overseas.again':'overseas',flew?54:78,[last],{then})
  if(last.level>1&&!prior.some(r=>r.level>=last.level))add(at,'stars',60+last.level*3,[last],{then,num:{stars:last.level}})
  if(place==='aachen'&&!prior.some(r=>r.place==='aachen'&&(r.level>2)===(last.level>2)))add(at,last.level>2?'aachen':'aachen.small',last.level>2?89:70,[last],{then})
  if(res.some(p=>p.cls==='nations'||p.cls==='championship'))add(at,'team',prior.some(r=>r.cls==='nations'||r.cls==='championship')?74:88,[res.find(p=>p.cls==='nations'||p.cls==='championship')!],{then})
  if(res.some(p=>p.cls==='final'))add(at,'final',84,[res.find(p=>p.cls==='final')!],{then})
  if(green(place)&&weekOf(at)>8&&weekOf(at)<31&&prior.some(r=>seasonOf(r.at)===seasonOf(at))&&!prior.some(r=>r.at>at-14&&green(r.place))){const g=prior.filter(r=>green(r.place)).at(-1);if(g)add(at,'grass',50,[g,last],{then},{was:g})}
  // Small things that somebody has to see.
  const kept=list.find(r=>r.saved?.length&&!r.rails?.some(s=>s.n===r.saved![0].n)),best=list.filter(r=>r.best).at(-1),slip=list.find(r=>r.lost);if(slip)add(at,'stirrup',62,[slip],{then,spot:slip.lost})
  if(kept)add(at,'saved',46,[kept],{then,spot:kept.saved![0]});if(best)add(at,'best',38,[best],{then,spot:best.best})
  if(list.filter(r=>!r.stage).every(clear)&&list.some(r=>r.tall>=120))add(at,'clear',44,[last],{then})
  const apple=said(m,'apple').find(s=>s.h===h&&s.at===at),ate=said(m,'apple').find(s=>s.h===h&&s.at<at),fed=apple&&list.find(r=>r.saved?.length);if(apple&&fed)add(at,'apple',64,[apple,fed],{then,spot:fed.saved![0]});if(ate&&at-ate.at>4&&res.some(p=>p.cast?.some(c=>c.who==='halvard')))add(at,'apple.2',61,[ate,last],{then})
  // Grass that was promised and did not come.
  for(const v of all(m,'vow'))if(v.h===h&&v.what==='week'){const s=settled(m,v);if(s?.k==='broke'&&s.at===at)add(at,'promise.broke',86,[v,s],{then})}
 }
 // What was promised to Philippa, on the day it came.
 for(const v of all(m,'vow'))if(v.h===h&&v.what==='clear'){const s=settled(m,v),r=s?.k==='kept'?rs.find(r=>r.at===s.at&&r.place===v.place&&!r.stage&&clear(r)):undefined;if(s&&r)add(r.at,'dublin',97,[v,r],{then:{at:r.at,place:r.place}},{was:v})}
 // --- Weeks without a show --------------------------------------------------------
 const until=gone?.at??Infinity,held=(at:number)=>at>=from&&at<=until,seen=(at:number)=>rs.filter(r=>r.at<at).at(-1),next=(at:number)=>rs.find(r=>r.at>at)
 for(const f of all(m,'home')){
  if(!held(f.at)||f.at<from)continue
  const r=seen(f.at),since=r&&f.at-r.at
  if(f.rested?.includes(h)&&r){
   const v=all(m,'vow').find(v=>v.h===h&&v.what==='week'&&v.until===f.at)
   if(v)add(f.at,'promise.kept',86,[v,f]);else add(f.at,r.fresh<62&&since!<3?'rest.tired':'rest',r.fresh<62?66:54,[r,f],{},{was:r})
  }else if(r&&(since===5||since===9))add(f.at,'home',42,[r,f],{since:r.at,num:{gap:since}},{was:r})
 }
 for(const v of all(m,'vow'))if(v.h===h&&v.what==='week'){const r=next(v.at)??undefined,p=said(m,'week',1).find(s=>s.h===h&&s.at===v.at);if(p&&r&&r.at===v.until-1)add(v.at,'promise',82,[v,p],{places:{next:r.place}})}
 for(const s of said(m)){
  if(s.h!==h||!held(s.at))continue
  if(s.scene==='week'&&s.answer===0)add(s.at,'grass.word',86,[s])
  // He tells you on Sunday, and writes it down when it has happened a second time.
  if(s.scene==='puddle'||s.scene==='twodoors'){const k=s.scene==='puddle'?'water' as const:'combination' as const,quiet=quietWeek(s.at),over=rs.filter(r=>r.at>s.at&&passage(r,k)==='clean')[0],no=rs.find(r=>r.at>s.at&&stopsAt(r,k)&&(!over||r.at<over.at));if(quiet)add(quiet,s.scene,77,[s]);const after=over&&!no&&quietWeek(over.at);if(after&&after!==quiet)add(after,s.scene+'.2',87,[s,over])}
 }
 function quietWeek(at:number){const f=all(m,'home').find(f=>f.at>at&&f.at<at+7);return f&&f.at<until?f.at:0}
 for(const f of all(m,'raised'))if(f.h===h&&f.tall>=125&&held(f.at)&&!rs.some(r=>r.at===f.at))add(f.at,'raised',f.tall>=140?52:40,[f],{tall:f.tall})
 {const no=trades(m,h).filter(t=>t.what==='refused');no.forEach((t,i)=>add(t.at,i?'refused.2':'refused',i?70:82,[t],{money:t.price}))}
 for(const f of all(m,'body'))if(f.h===h&&f.what==='hurt'&&!f.weeks)add(f.at,'warm',91,[f])
 for(const f of all(m,'body'))if(f.h===h&&(f.what!=='hurt'||f.weeks))if(f.what!=='sour')add(f.at,f.what,{hurt:96,sound:88,shoe:56}[f.what],[f],{num:{gap:f.weeks??0}})
 for(const t of trades(m)){
  if(t.h===h||!held(t.at)||t.h<1||!m.horses[t.h])continue
  if((t.what==='sold'||t.what==='retired')&&t.at<until)add(t.at,'mate',66,[t],{other:t.h})
  if(t.what==='bought'&&t.at>from)add(t.at,'neighbour',52,[t],{other:t.h})
 }
 for(const y of all(m,'year')){
  const at=y.season*52+50,list=rs.filter(r=>seasonOf(r.at)===y.season);if(at>until||at<from||!list.length)continue
  const res=results(m,{h,from:y.season*52,to:at}),clean=list.filter(r=>!r.stage&&clear(r)),top=[...rs].filter(r=>r.at<at&&!r.stage&&clear(r)).sort((a,b)=>b.tall-a.tall)[0]
  add(at,res.length<9?'winter.quiet':'winter',90,[y,list[0]],{num:{starts:res.length,wins_:res.filter(q=>q.pos===1).length,clear:clean.length,age:age(at)},heights:{first:rs[0].tall,...(top?{top:top.tall}:{})}})
  if(age(at)>=14){const calm=all(m,'home').find(f=>seasonOf(f.at)===y.season&&weekOf(f.at)>20&&held(f.at)&&!f.rested?.includes(h));if(calm)add(calm.at,age(at)>14?'old.2':'old',76,[calm],{num:{age:age(calm.at)}})}
 }
 // --- The last page ----------------------------------------------------------------
 if(gone){
  const n=results(m,{h}).length,clean=rs.filter(r=>!r.stage&&clear(r)).length
  add(gone.at,gone.what==='retired'?'retired.home':me.owner?'left':'sold',100,[gone],{num:{starts:n,clear:clean}})
  // A book that is shut is opened again for a letter.
  for(const s of said(m))if(s.h===h&&s.at>gone.at){
   if(s.scene==='sixoclock')add(s.at,s.take?'letter.eats':'letter.six',95,[s,gone]);if(s.scene==='ditch'&&(s.take??0)>1)add(s.at,'letter.ditch',95,[s,gone]);if(s.scene==='hishand'&&!s.take)add(s.at,'letter.pages',95,[s,gone]);if(s.scene==='inthepost'&&!s.take)add(s.at,'letter.barrow',95,[s,gone]);if(s.scene==='notforsale')add(s.at,'letter.box',95,[s,gone]);if(s.scene==='seen'){const p=all(m,'round').find(r=>r.at===s.at)?.place;if(p)add(s.at,'seen',95,[s,gone],{then:{at:s.at,place:p}})}
  }
 }
 return out.sort((a,b)=>a.at-b.at||b.z-a.z)
}

const whole=(l:Line)=>!/[{}]|undefined|NaN/.test(typeof l==='string'?l:l.see)
const books=new WeakMap<Fact[],{n:number,last?:Fact,by:Map<string,Page[]>}>()
export function pages(m:Memory,h:number,lang:Lang='en'):Page[]{
 let b=books.get(m.facts);if(!b||b.n!==m.facts.length||b.last!==m.facts.at(-1))books.set(m.facts,b={n:m.facts.length,last:m.facts.at(-1),by:new Map()})
 const id=lang+h,known=b.by.get(id);if(known)return known
 // Which line it is does not depend on the language: he decides once.
 const out=lang==='en'?write(m,h):translated(m,h,lang);b.by.set(id,out);return out
}
const bare=(l:Line)=>typeof l==='string'?l:l.see
type Chosen=Page&{e:Entry,old?:Page,quote?:Page}
function write(m:Memory,h:number):Chosen[]{
 const lang='en' as const,list=entries(m,h),out:Chosen[]=[],notes=notesOf(lang),me=horse(m,h);if(!me)return out
 // Two horses of one career take their words in another order.
 const turn=Object.keys(m.horses).map(Number).filter(k=>k>0&&k<h).length,who=Object.values(m.horses)[0]?.name??'',ids=Object.values(m.ids).join()
 const written=(key:string)=>out.find(p=>p.key+'#'+p.take===key),weeks=[...new Set(list.map(e=>e.at))]
 for(const at of weeks){
  const year=out.filter(p=>seasonOf(p.at)===seasonOf(at)),pace=most*(weekOf(at)+4)/54,late=out.at(-1)
  const today=list.filter(e=>e.at===at).flatMap(e=>{
   const all_=notes[e.key];if(!all_||year.filter(p=>p.key===e.key).length>=(few[e.key]??3))return []
   const used=out.filter(p=>p.key===e.key),order=dice(who,ids,'note',e.key),z=all_.map((_,i)=>({i,z:order()})).sort((a,b)=>a.z-b.z).map(q=>q.i),rank=(i:number)=>(z.indexOf(i)-turn*2%z.length+z.length)%z.length
   // An old line, word for word: the first one about this place, or the best of this year.
   const page=e.key==='winter'?year.filter(p=>p.at<at-3&&(p.star||p.z>80)).sort((a,b)=>Number(b.star)-Number(a.star)||b.z-a.z)[0]:e.key==='place.years'&&e.was?out.find(p=>p.at===e.was!.at):undefined,quote=page&&typeof page.line==='string'&&page.line.length<74&&!page.line.includes('“')?page.line:undefined
   const can=all_.flatMap((n:Note,i)=>{
    const after=typeof n==='object'&&'after' in n?n.after:'';if(after&&(!written(after)||used.some(p=>p.take===i)))return []
    const old=after?written(after)!:undefined,l=typeof n==='object'&&'after' in n?n.line:n,filled=fill(m,e,lang,l,old,quote);return whole(filled)?[{i,after,same:out.some(p=>bare(p.line)===bare(filled)),old,page,cites:/\{quote\}/.test(typeof l==='string'?l:l.see),line:filled,n:used.filter(p=>p.take===i).length,last:used.map(p=>p.take).lastIndexOf(i)}]:[]
   }).sort((a,b)=>Number(a.same)-Number(b.same)||Number(!!b.after)-Number(!!a.after)||a.n-b.n||Number(!!b.cites)-Number(!!a.cites)||a.last-b.last||rank(a.i)-rank(b.i))
   // Word for word the same as an old line: only for a day that has to stand there.
   const best=can[0];if(!best||best.same&&e.z<90)return []
   const again=late?.key===e.key?14:year.slice(-3).some(p=>p.key===e.key)?7:0,stale=best.after?0:best.n*9,bonus=best.after?16:best.cites?10:0
   return [{e,best,z:e.z-(e.z>=90?0:again+stale)+bonus}]
  }).sort((a,b)=>b.z-a.z)[0]
  if(!today)continue
  const ahead=year.length-pace,need=52+Math.max(-14,ahead*7)
  if(today.e.z<90&&(today.z<need||year.length>=most)||year.length>=most+4&&today.e.z<100)continue
  out.push({at,key:today.e.key,take:today.best.i,line:today.best.line,facts:today.e.f.facts,z:today.e.z,star:!!today.best.after,e:today.e,old:today.best.old,...(today.best.cites?{quote:today.best.page}:{})})
 }
 return out
}
function translated(m:Memory,h:number,lang:Lang):Page[]{
 const list=pages(m,h,'en') as Chosen[],notes=notesOf(lang),out:Page[]=[]
 for(const p of list){
  const n=notes[p.key][p.take],l=typeof n==='object'&&'after' in n?n.line:n,q=p.quote&&out[list.indexOf(p.quote as Chosen)]?.line
  out.push({at:p.at,key:p.key,take:p.take,facts:p.facts,z:p.z,star:p.star,line:fill(m,p.e,lang,l,p.old,typeof q==='string'?q:undefined)})
 }
 return out
}
const moment=(at:number):Moment=>({where:'evening',at,seed:0,horses:[]})
function fill(m:Memory,e:Entry,lang:Lang,l:Line,old?:Page,quote?:string):Line{
 // Two days at one place are not a comparison of two places.
 const from=old?{at:old.at,place:placeOf(old)}:e.was
 const slots:Record<string,string>={...(quote?{quote}:{}),...wordsOf(lang)(m,e.f,moment(e.at)),...noteSlots(lang)(m,e,from&&from.place===e.f.then?.place?{at:from.at}:from)}
 const f=(s:string)=>s.replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=slots[key]??slots[small];return v===undefined?whole:slots[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
 return typeof l==='string'?f(l):{see:f(l.see)}
}
const placeOf=(p:Page)=>{const f=[...p.facts].reverse().find(f=>'place' in f&&f.place);return f&&'place' in f?f.place:undefined}
// What stands on the cover: the name that is on no start list, once he has told it.
export function cover(m:Memory,h:number,seed:number,lang:Lang='en'):{name:string,means?:string,horse:string}{
 const k=m.horses[h],[name,en,de]=nick(m,h,seed),told=said(m,'notebook').some(s=>s.h===h);return {name:told?name:k.name,...(told?{means:lang==='de'?de:en}:{}),horse:k.name}
}
export type {Result,Spot,Trade}
export {year,type YearPage} from './year'
export {roundsOf,resultOf}
