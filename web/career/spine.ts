// The long thread of a season: a horse with a fear, a young one that nobody
// rushes, an old champion looking for its last show, and Halvard, who looks for
// Nattergal's. One runs at a time. It begins on a day that happened, turns when
// you do something in the ring or in the yard, and ends in the same season or
// the next.
//
// Nothing of it is stored. runs() reads every thread out of the facts, chain()
// says which of them is the one that is told, and so an old career has had its
// threads all along. The words are in content/story/*/spine.ts.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {briefOf,wordsOf} from '../../content/story/language'
import {extraOf,spineOf} from '../../content/story/spine'
import type {Lang} from '../../content/story/text'
import type {Fact,FenceKind,Memory,Round,Trade,Vow} from './facts'
import {all,clear,done,earnest,fenceKinds,has,horse,latest,left,passage,resultOf,results,rounds,said,seasonOf,settled,theirs,trades,vows,weekOf} from './memory'
import type {Found} from './story'

export type SpineKind='fear'|'young'|'old'|'natter'
// One turn. `z` decides when two fall into one week, `n` are the numbers it is told with.
export type Step={at:number,key:string,z:number,facts:Fact[],f:Omit<Found,'facts'>,round?:Round}
// `end` is the last of the steps, once there is one. `about` picks the words for water or oxer.
export type Run={kind:SpineKind,h:number,about:string,from:number,steps:Step[],end?:Step}
export type Thread={title:string,stands:string,line:string,kind:SpineKind,h:number,key:string,take:number,at:number,from:number,ended:boolean,facts:Fact[]}

// A spine is told until six weeks after its end. Then there is room for the next.
const linger=6
const lastWeek=47,close=(season:number)=>season*52+lastWeek
const shows=(l:readonly Round[])=>[...new Set(l.map(r=>r.at))]
const nowOf=(m:Memory)=>m.facts.at(-1)?.at??0
const age=(m:Memory,h:number,at:number)=>seasonOf(at)-m.horses[h].born
const top=(l:readonly Round[])=>Math.max(0,...l.filter(r=>!r.stage&&clear(r)).map(r=>r.tall))

// Puts the steps of a week in order: the one that matters most is told, and
// nothing is told after the end.
function woven(kind:SpineKind,h:number,about:string,from:number,steps:Step[]):Run{
 const weeks=new Map<number,Step>()
 for(const s of steps)if(!weeks.has(s.at)||weeks.get(s.at)!.z<s.z)weeks.set(s.at,s)
 const list=[...weeks.values()].sort((a,b)=>a.at-b.at),i=list.findIndex(s=>s.key.startsWith('end.'))
 return {kind,h,about,from,steps:i<0?list:list.slice(0,i+1),...(i<0?{}:{end:list[i]})}
}
type Put=(at:number,key:string,z:number,facts:Fact[],f?:Omit<Found,'facts'>,round?:Round)=>void
const putting=(steps:Step[],h:number):Put=>(at,key,z,facts,f={},round)=>{steps.push({at,key,z,facts,f:h>0?{h,...f}:f,...(round?{round}:{})})}
// The weeks without a start that somebody decided on. A gap is told in its fifth week.
function gaps(m:Memory,rs:readonly Round[],from:number,to:number,tell:(at:number,since:Round)=>void){
 const ats=shows(rs),homes=all(m,'home').filter(f=>f.at>=from&&f.at<=to)
 ats.forEach((at,i)=>{const next=ats[i+1]??Infinity,f=homes.find(f=>f.at>=at+5&&f.at<next);if(f&&seasonOf(f.at)===seasonOf(at))tell(f.at,rs.find(r=>r.at===at)!)})
}

// The first show after a gap, for whoever has nothing bigger to tell that day.
function returns(rs:readonly Round[],from:number,tell:(at:number,since:Round,r:Round)=>void){
 const ats=shows(rs);ats.forEach((at,i)=>{if(i&&at>from&&at-ats[i-1]>5)tell(at,rs.find(r=>r.at===ats[i-1])!,rs.find(r=>r.at===at)!)})
}
// What you said you would do with this horse, and what became of it.
const words_=(m:Memory,h:number,what:string[],from:number,until:number)=>all(m,'vow').filter(v=>v.h===h&&what.includes(v.what)&&v.at>=from&&v.at<=until).map(v=>({v,k:settled(m,v)}))
export const limitOf=(v:Vow)=>v.what==='under'?{heights:{limit:v.n??0}}:{num:{count:v.n??0}}

// --- A horse with a fear --------------------------------------------------------------
// It begins with the second no at the same kind of fence, at another show. Three
// shows over it in a row are an answer, and not before six weeks after the last no.
const stopsAt=(r:Round,k:FenceKind)=>!!r.stops?.some(s=>s.kind===k)
export const enough=3
function fearful(m:Memory,h:number,kind:FenceKind):Run|undefined{
 const rs=rounds(m,{h}),no=shows(rs.filter(r=>stopsAt(r,kind))),i=no.findIndex((at,i)=>i>0&&at-no[i-1]<52);if(i<0)return
 const from=no[i],until=close(seasonOf(from)+1),now=nowOf(m),steps:Step[]=[],put=putting(steps,h),of=(at:number)=>rs.filter(r=>r.at===at),stop=(at:number)=>of(at).find(r=>stopsAt(r,kind))!
 const a=stop(no[i-1]),b=stop(from),spotOf=(r:Round)=>r.stops!.find(s=>s.kind===kind)!
 put(from,a.place===b.place?'begin.same':'begin',9,[a,b],{spot:spotOf(b),then:b,places:{first:a.place,second:b.place},num:{stops:i+1,n:spotOf(b).n}},b)
 let stops=i+1,clean:Round[]=[],last=b,without=0,ever=0,won=false
 for(const at of shows(rs).filter(at=>at>from&&at<=until)){
  const l=of(at),bad=l.find(r=>stopsAt(r,kind)),over=l.find(r=>passage(r,kind)==='clean'),touched=l.find(r=>passage(r,kind)==='touched'),then={at,place:l[0].place},num=()=>({stops,count:without})
  if(bad){
   stops++;const was=clean.at(-1);without=0
   put(at,bad.end===Ends.Retired?'hand':was?'back':'again',7,[...(was?[was]:[last]),bad],{then,spot:spotOf(bad),places:was?{clean:was.place}:{},num:{...num(),n:spotOf(bad).n}},bad)
   clean=[];last=bad;won=false
  }else if(touched){without=0;put(at,'touched',5,[last,touched],{then,num:num()},touched)}
  else if(over){
   without=0;clean.push(over);ever++;won||=results(m,{h,from:at,to:at}).some(q=>q.pos===1&&has(q,kind).length>0)
   const prior=clean.at(-2),names=new Set(clean.slice(-3).map(r=>r.place)).size===Math.min(3,clean.length)
   const f={then,spot:has(over,kind)[0],since:last.at,places:{...(names?{clean:clean[0].place,second:prior?.place??over.place}:{})},num:{...num(),nth:clean.length,n:has(over,kind)[0]?.n??0,gap:at-last.at}}
   if(clean.length>=enough&&at-last.at>5)put(at,won?'end.won':'end.over',9,[last,...clean.slice(-3)],f,over)
   else if(clean.length===1)put(at,ever>1?'onceagain':'once',6,[last,over],f,over)
   else if(clean.length===2)put(at,'twice',6,clean,f,over)
  }else if(kind==='water'){without++;if(without===3)put(at,'around',3,[last,l[0]],{then:last,num:num()},l[0])}
 }
 gaps(m,rs,from,until,(at,since)=>put(at,'home',2,[since],{then:since,num:{gap:at-since.at}}))
 // What you answered when Hanneke asked, and what became of the promise.
 for(const s of said(m,kind==='water'?'water':kind==='combination'?'double':'-'))if(s.h===h&&s.at>=from&&s.at<=until&&(s.answer??-1)>=0)put(s.at,['promise','lesson','straight'][s.answer!],4,[s],{then:last,until:s.at+8})
 for(const v of vows(m,'hanneke','low'))if(kind==='water'&&v.h===h){const k=settled(m,v),r=k?.k==='broke'?rs.find(r=>r.at===k.at&&has(r,'water').length):undefined;if(k&&r)put(r.at,'broke',stopsAt(r,'water')?8:7,[v,r],{then:r,until:v.until},r)}
 const end=ending(m,h,from,until),sum={stops,count:without}
 if(end?.what==='sold'){const q=latest(said(m,'question'),q=>q.h===h&&(q.answer??-1)>=0);put(end.at,q&&end.to==='valentin'?q.answer?'end.hid':'end.told':'end.sold',9,[last,end],{then:last,num:sum})}
 else if(end)put(end.at,'end.field',9,[last,end],{then:last,num:sum})
 else if(now>=until)put(until,without>4?'end.round':clean.length?'end.half':'end.still',9,[last],{then:last,num:sum})
 return woven('fear',h,kind,from,steps)
}
const ending=(m:Memory,h:number,from:number,until:number):Trade|undefined=>{const t=left(m,h);return t&&t.at>=from&&t.at<=until&&t.what!=='gone'?t:undefined}

// --- The young horse that nobody rushes -----------------------------------------------------
// Seven or younger on the day you get it, or when it goes to its first show. What it
// is asked for is counted: starts in tired weeks, and four shows in six weeks.
function young(m:Memory,h:number):Run|undefined{
 const rs=rounds(m,{h}),got=trades(m,h).find(t=>t.what==='bought'),begin:Fact|undefined=got??rs[0];if(!begin||age(m,h,begin.at)>7)return
 const from=begin.at,until=close(seasonOf(from)+1),now=nowOf(m),steps:Step[]=[],put=putting(steps,h),mine=rs.filter(r=>r.at<=until),ats=shows(mine),num=(at:number)=>({age:age(m,h,at),starts:mine.filter(r=>!r.stage&&r.at<=at).length})
 put(from,got?'begin':'begin.first',9,[begin],{then:{at:from},num:num(from)},got?undefined:rs[0])
 let tired=0,crowd=0,high=110,stopped=false
 for(const [i,at] of ats.entries()){
  const l=mine.filter(r=>r.at===at),r=l[0],then={at,place:r.place},f={then,num:num(at)}
  if(!i&&got)put(at,!l.every(done)?'first.bad':l.some(r=>r.rails)?'first.rails':'first',8,[r],{...f,tall:r.tall,num:{...num(at),rails:l.find(r=>r.rails)?.rails?.length??0}},r)
  const near=ats.filter(b=>b<=at&&b>at-6)
  if(near.length>3){if(!crowd)put(at,'soon',5,[mine.find(r=>r.at===near[0])!,r],{...f,num:{...num(at),towns:near.length,gap:at-near[0]+1}},r);crowd++}
  const flat=l.find(r=>r.fresh<62&&!r.stage);if(flat){tired++;put(at,'tired',tired>1?4:6,[flat],f,flat)}
  const no=l.find(r=>r.stops);if(no&&!stopped){stopped=true;put(at,'no',6,[no],{...f,spot:no.stops![0]},no)}
  const hand=l.find(r=>r.end===Ends.Retired);if(hand)put(at,'hand',6,[hand],f,hand)
  const up=l.filter(r=>!r.stage&&clear(r)&&r.tall>high).sort((a,b)=>b.tall-a.tall)[0];if(up&&up.tall>=120){put(at,'height',high>110?5:6,[up],{...f,tall:up.tall},up);high=Math.floor(up.tall/10)*10+9}
  const win=results(m,{h,from:at,to:at}).find(q=>q.pos===1);if(win)put(at,'won',7,[win],f)
 }
 gaps(m,mine,from,until,(at,since)=>put(at,'grass',3,[since],{then:since,num:{...num(at),gap:at-since.at}}))
 returns(mine,from,(at,since,r)=>put(at,'return',4,[since,r],{then:r,places:{since:since.place},num:{...num(at),gap:at-since.at}},r))
 for(const {v,k} of words_(m,h,['under','few'],from,until)){
  put(v.at,'said.'+v.what,7,[v],{until:v.until,...limitOf(v),num:{...num(v.at),...limitOf(v).num}})
  const r=k&&(mine.find(r=>r.at===k.at)??mine.at(-1));if(k&&r)put(k.at,(k.k==='kept'?'kept.':'broke.')+v.what,8.5,[v,k],{then:r,tall:r.tall,...limitOf(v),num:{...num(k.at),...limitOf(v).num}})
 }
 for(const t of trades(m,h))if(t.what==='refused'&&t.at>=from&&t.at<=until&&t.price)put(t.at,'refused',7,[t],{money:t.price,num:num(t.at)})
 for(const b of all(m,'body'))if(b.h===h&&b.what==='hurt'&&(b.weeks??0)>1&&b.at>=from&&b.at<=until)put(b.at,'hurt',7,[b],{num:{...num(b.at),gap:b.weeks!}})
 const end=ending(m,h,from,until),at=end?.at??until,long=all(m,'body').filter(b=>b.h===h&&b.what==='hurt'&&(b.weeks??0)>7&&b.at>=from&&b.at<=until).at(-1),n=num(at),high_=top(mine),f={tall:high_,then:{at,...(mine.at(-1)?{place:mine.at(-1)!.place}:{})},num:{...n,tired,towns:ats.length}},facts=[begin,...(end?[end]:[]),...mine.slice(-1)]
 if(end)put(at,end.what==='sold'?'end.sold':'end.field',9,facts,f)
 else if(now>=until)put(until,n.starts<4?'end.unknown':long&&crowd+tired>1?'end.broken':tired>1||crowd>3?'end.early':high_>=120?'end.ready':'end.slow',9,facts,long&&crowd+tired>1?{...f,num:{...f.num,gap:long.weeks!}}:f)
 return woven('young',h,'young',from,steps)
}

// --- The last season of an old champion ---------------------------------------------------------
// Fifteen, at least a year with you, and something won with you. It begins with the
// first start of that year. Nobody can say when it ends, and that is what it is about.
const old_=15
function old(m:Memory,h:number):Run|undefined{
 const rs=rounds(m,{h}),b=rs.find(r=>age(m,h,r.at)>=old_);if(!b)return
 const before=rs.filter(r=>r.at<b.at),wins=results(m,{h}).filter(q=>q.pos===1),mine=wins.filter(q=>q.at<b.at);if(!mine.length||seasonOf(before[0].at)>=seasonOf(b.at))return
 const from=b.at,until=close(seasonOf(from)+1),now=nowOf(m),steps:Step[]=[],put=putting(steps,h),peak=top(before),run=rs.filter(r=>r.at>=from&&r.at<=until),num=(at:number)=>({age:age(m,h,at),starts:rs.filter(r=>!r.stage&&r.at<=at).length,won:wins.filter(q=>q.at<=at).length})
 put(from,'begin',9,[mine[0],b],{then:b,num:num(from)},b)
 let lower=false,higher=false
 for(const at of shows(run).filter(at=>at>from)){
  const l=run.filter(r=>r.at===at),r=l[0],then={at,place:r.place},f={then,num:num(at)},first=l.filter(r=>!r.stage),tall=Math.max(...first.map(r=>r.tall)),big=first.find(r=>r.tall===tall)
  const win=results(m,{h,from:at,to:at}).find(q=>q.pos===1);if(win)put(at,'won',7,[mine[0],win],{...f,num:{...f.num,years:seasonOf(at)-seasonOf(mine[0].at)}})
  if(big&&tall<=peak-15&&!lower&&clear(big)){lower=true;put(at,'smaller',6,[big],{...f,tall,heights:{peak}},big)}
  if(big&&tall>=peak&&peak>=125&&!higher&&done(big)&&!big.stops&&(clear(big)||big.rails)){higher=true;put(at,clear(big)?'high':'high.rails',6,[big],{...f,tall,num:{...f.num,rails:big.rails?.length??0}},big)}
  const flat=first.find(r=>r.fresh<62);if(flat)put(at,'tired',5,[flat],f,flat)
  if(r.place===mine[0].place&&seasonOf(at)>seasonOf(mine[0].at))put(at,'place',6,[mine[0],r],{...f,num:{...f.num,years:seasonOf(at)-seasonOf(mine[0].at)}},big??r)
 }
 gaps(m,run,from,until,(at,since)=>put(at,'grass',4,[since],{then:since,num:{...num(at),gap:at-since.at}}))
 returns(run,from,(at,since,r)=>put(at,'return',4,[since,r],{then:r,places:{since:since.place},num:{...num(at),gap:at-since.at}},r))
 for(const b of all(m,'body'))if(b.h===h&&b.what==='hurt'&&(b.weeks??0)>1&&b.at>=from&&b.at<=until)put(b.at,'hurt',7,[b],{num:{...num(b.at),gap:b.weeks!}})
 // The day has a name as soon as you say it. After that it is kept, or it is not.
 for(const {v,k} of words_(m,h,['last'],from,until)){
  const z=run.filter(r=>r.at<=v.until).at(-1);put(v.at,v.place?'named':'named.autumn',8,[v],{until:v.until,...(v.place?{places:{second:v.place}}:{}),num:num(v.at)})
  if(k?.k==='broke'){const r=run.find(r=>r.at===k.at);if(r)put(k.at,v.place?'more':'more.autumn',8,[v,k],{then:r,...(v.place?{places:{second:v.place}}:{}),num:num(k.at)},r)}
  else if(k&&z)put(k.at,!v.place?'end.autumn':z.at===v.until?'end.named':'end.before',10,[v,k,z],{then:z,tall:z.tall,...(v.place?{places:{second:v.place}}:{}),num:num(k.at)},z)
 }
 const end=ending(m,h,from,until),z=run.at(-1)!,win=results(m,{h,from:z.at,to:z.at}).find(q=>q.pos===1),at=end?.at??0,f=(at:number)=>({then:z,tall:z.tall,num:{...num(at),count:run.filter(r=>!r.stage).length}})
 if(end)put(at,end.what==='sold'?'end.sold':win?'end.first':clear(z)?'end.clear':'end.field',9,[z,end,...(win?[win]:[])],f(at),z)
 // Half a year without a start, and the horse is still there: then that was it.
 const still=all(m,'home').find(q=>q.at>=z.at+22&&q.at<=until);if(!end&&still)put(still.at,'end.silent',9,[z,still],f(still.at),z)
 else if(!end&&now>=until)put(until,'end.goes',9,[z],f(until),z)
 return woven('old',h,'old',from,steps)
}

// --- Halvard's day ---------------------------------------------------------------------------
// He asked what you saw. What you said, and what became of Nattergal.
const born=-16   // seventeen in the first year
function natter(m:Memory):Run|undefined{
 const s=said(m,'askme').find(s=>(s.answer??-1)>=0&&s.take!==2);if(!s)return
 const from=s.at,until=close(seasonOf(from)+1),now=nowOf(m),steps:Step[]=[],put=putting(steps,0),at=(t:number)=>({age:seasonOf(t)-born}),list=theirs(m,'halvard').filter(f=>f.horse==='Nattergal'&&f.at<=until),z=list.at(-1)
 put(from,s.answer?'begin.kind':'begin.true',9,[s],{num:at(from)})
 for(const f of list)if(f.at>from&&f.pos===1)put(f.at,'won',6,[f],{then:f,num:at(f.at)})
 for(const q of earnest(m,from+1,until))if(q.ahead)put(q.fact.at,q.ahead>0?'ahead':'behind',5,[q.fact],{h:q.fact.h,then:q.fact,num:at(q.fact.at)})
 // He never says it. One day another horse is on the list.
 if(z&&z.at>from&&now>=z.at+26&&z.at+26<=until)put(z.at+26,z.pos&&z.pos<4?'end.right':s.answer?'end.kind':'end.true',9,[s,z],{then:z,num:{...at(z.at),pos:z.pos||z.of}})
 else if(now>=until)put(until,'end.goes',9,[s,...(z?[z]:[])],{num:at(until)})
 return woven('natter',0,'natter',from,steps)
}

// --- Which one is told ----------------------------------------------------------------------------
const kept=new WeakMap<Fact[],{n:number,last?:Fact,runs?:Run[],now?:Standing|null,by:Map<string,Thread|null>}>()
function shelf(m:Memory){let b=kept.get(m.facts);if(!b||b.n!==m.facts.length||b.last!==m.facts.at(-1))kept.set(m.facts,b={n:m.facts.length,last:m.facts.at(-1),by:new Map()});return b}
export function runs(m:Memory):Run[]{
 const b=shelf(m);if(b.runs)return b.runs
 const out:(Run|undefined)[]=[natter(m)]
 for(const h of Object.keys(m.horses).map(Number))if(h>0&&horse(m,h))out.push(old(m,h),young(m,h),...fenceKinds.map(k=>fearful(m,h,k)))
 return b.runs=out.filter((r):r is Run=>!!r).sort((a,b)=>a.from-b.from||a.h-b.h)
}
// One after the other. When there is a choice, another kind of story than the last
// one, and of those the one that began last. It is told from where it stands.
export function chain(m:Memory):{run:Run,from:number}[]{
 const out:{run:Run,from:number}[]=[],list=runs(m),now=nowOf(m);let free=0,kind:SpineKind|undefined
 for(;;){
  // The end of the last one is still being told. What comes after it is chosen when it is over.
  if(free>now)return out
  const left=list.filter(r=>!out.some(q=>q.run===r)&&(!r.end||r.end.at>free));if(!left.length)return out
  const open=left.filter(r=>r.from<free),other=open.filter(r=>r.kind!==kind)
  const at=open.length?free:left[0].from,here=open.length?other.length?other:open:left.filter(r=>r.from===at),run=here.reduce((a,b)=>b.from>a.from?b:a)
  out.push({run,from:at});if(!run.end)return out
  free=run.end.at+linger+1;kind=run.kind
 }
}

// --- The words --------------------------------------------------------------------------------------
const fill=(slots:Record<string,string>)=>(s:string)=>s.replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=slots[key]??slots[small];return v===undefined?whole:slots[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
const whole=(s:string)=>!/[{}]|undefined|NaN/.test(s)
function slotsOf(m:Memory,run:Run,s:Step,now:number,l:Lang):Record<string,string>{
 const o={where:'morning' as const,at:Math.max(now,s.at),seed:0,horses:[]},since=s.facts[0]
 // A gap goes on growing while nobody ends it.
 if((s.key==='home'||s.key==='grass')&&since&&!run.end)s={...s,f:{...s.f,num:{...s.f.num,gap:Math.max(s.f.num?.gap??0,o.at-since.at)}}}
 return {...wordsOf(l)(m,{facts:s.facts,...s.f},o),...extraOf(l)(run.about,s.f.num??{}),...(s.round?{brief:briefOf(l)(s.round)}:{})}
}
// "Five weeks at home" is only true at home.
const passing=/\.(home|grass|hurt)$/
const over=(m:Memory,run:Run,s:Step,now:number)=>passing.test('.'+s.key)&&(rounds(m,{h:run.h,from:s.at+1,to:now}).length>0||s.key==='hurt'&&now>s.at+(s.f.num?.gap??0))
const keyOf=(run:Run,s:Step)=>[run.kind+'.'+run.about+'.'+s.key,run.kind+'.'+s.key].filter(k=>spineOf('en')[k])
// Whether a turn has everything its words ask for. It is asked at every page of
// a career and the answer never changes, so it stays with the fact it is about.
const fitting=new WeakMap<Fact,Map<string,boolean>>()
function fits(m:Memory,run:Run,s:Step,key:string,take:number){
 const f=s.facts.at(-1)!,id=run.h+key+take+'/'+s.at;let by=fitting.get(f);if(!by)fitting.set(f,by=new Map());let ok=by.get(id)
 if(ok===undefined)by.set(id,ok=(['en','de'] as const).every(l=>{const f=fill(slotsOf(m,run,s,s.at,l));return spineOf(l)[key][take].every(t=>whole(f(t)))}))
 return ok
}
// Two turns of one horse never have the same words. What has none left is not told,
// unless it is an end.
function told(m:Memory):{run:Run,step:Step,key:string,take:number}[]{
 const used=new Set<string>(),out:{run:Run,step:Step,key:string,take:number}[]=[],who=Object.values(m.ids).join()
 for(const {run,from} of chain(m))for(const step of run.steps){
  const next=run.steps[run.steps.indexOf(step)+1];if(step.at<from&&next&&next.at<=from)continue
  for(const key of keyOf(run,step)){
   const r=dice(who,'spine',run.h,key),free=spineOf('en')[key].map((_,i)=>({i,z:r()})).sort((a,b)=>a.z-b.z).find(q=>!used.has(run.h+key+q.i)&&fits(m,run,step,key,q.i))
   if(!free)continue
   used.add(run.h+key+free.i);out.push({run,step,key,take:free.i});break
  }
 }
 return out
}
// The one that is told today. A scene that asks about it asks here.
export type Standing=ReturnType<typeof told>[number]
export function standing(m:Memory):Standing|undefined{
 const b=shelf(m);if(b.now!==undefined)return b.now??undefined
 const list=told(m),now=nowOf(m),z=list.at(-1),t=z&&!(z.run.end===z.step&&z.step.at+linger<now)?[...list].reverse().find(q=>q.run===z.run&&!over(m,q.run,q.step,now)):undefined
 b.now=t??null;return t
}
// What ran through this season, as it stands today, or as it stood on its last day.
export function thread(m:Memory,season:number,lang:Lang='en'):Thread|null{
 const now=nowOf(m),end=season*52+51;if(now>end)return thread(upTo(m,end),season,lang)
 const b=shelf(m),id=lang+season;if(b.by.has(id))return b.by.get(id)!
 const t=standing(m);let out:Thread|null=null
 // A horse that has stood at home for most of a year has no story that goes on.
 const last=t&&!t.run.end?rounds(m,{h:t.run.h,to:now}).at(-1):undefined,forgotten=!!last&&now-last.at>40
 if(t&&!forgotten&&seasonOf(now)===season&&!(t.run.end===t.step&&seasonOf(t.step.at)<season)){
  const {run,step,key,take}=t,f=fill(slotsOf(m,run,step,now,lang)),names=spineOf(lang)['title.'+run.kind+'.'+run.about]??spineOf(lang)['title.'+run.kind],[stands,line='']=spineOf(lang)[key][take]
  out={title:f(names[run.h%names.length][0]),stands:f(stands),line:f(line),kind:run.kind,h:run.h,key,take,at:step.at,from:run.from,ended:run.end===step,facts:step.facts}
 }
 b.by.set(id,out);return out
}
const cuts=new WeakMap<Fact[],Map<number,Memory>>()
function upTo(m:Memory,end:number):Memory{
 let by=cuts.get(m.facts);if(!by)cuts.set(m.facts,by=new Map());const id=end*1e5+m.facts.length;let c=by.get(id)
 if(!c)by.set(id,c={...m,facts:m.facts.filter(f=>f.at<=end)});return c
}
export {weekOf}
