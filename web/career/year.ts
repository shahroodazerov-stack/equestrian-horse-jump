// The year of the rider, for the page of the winter: six to ten sentences that
// belong together. Every year has many threads and this finds the one that
// ran through it: a fear, a duel, a promise, a horse that grew or went, a day
// that was won, a year that went wrong. It begins with it and ends with it,
// and everything else that happened is left out.
//
// `year(memory,season,lang)` looks only at what was known that winter, and
// never tells two years running the same way. The words are in
// content/story/*/year.ts.
import {dice} from '../../content/people'
import {Ends} from '../../content/ride-events'
import {wordsOf,yearOf,yearSlots} from '../../content/story/language'
import type {Lang} from '../../content/story/text'
import {pages} from './notebook'
import {all,clear,closest,done,earnest,has,horse,meetings,passage,railed,results,resultOf,rounds,said,score,seasonOf,settled,theirs,trades,vows,weekOf} from './memory'
import type {Fact,FenceKind,Memory,Result,Rider,Round,Said} from './facts'
import type {Found,Moment} from './story'

export type ThreadKind='fear'|'duel'|'promise'|'sold'|'grew'|'win'|'team'|'aachen'|'final'|'wrong'|'last'|'back'|'old'|'natter'|'plain'
// One sentence, or two that cannot be parted. `at` is the week it speaks of.
export type YearLine={at:number,key:string,take:number,line:string,facts:Fact[]}
// `about` is what the page can draw: the horse, the rider, the place, the fence.
export type YearPage={season:number,thread:ThreadKind,head:string,about:{h?:number,who?:Rider,place?:string,kind?:FenceKind},lines:YearLine[]}
type Beat={at:number,key:string,z:number,f:Found,round?:Round,show?:boolean,span?:{years?:number,weeks?:number,from?:number,to?:number}}
type Thread={kind:ThreadKind,subject:string,z:number,head:Beat,beats:Beat[],about:YearPage['about']}

const names:Record<Rider,string>={luana:'Luana',halvard:'Halvard',valentin:'Valentin'}
const by=<X>(l:readonly X[],n:(x:X)=>number)=>[...l].sort((a,b)=>n(a)-n(b))
const weeksOf=(l:readonly Round[])=>{const seen=new Set<number>();return l.filter(r=>!seen.has(r.at)&&seen.add(r.at))}
const lost=(r:Round)=>!!r.fell||!done(r)
const sum=(l:readonly Round[],k:FenceKind)=>l.reduce((n,r)=>n+(r.stops?.filter(s=>s.kind===k).length??0),0)

function threads(m:Memory,season:number):Thread[]{
 const from=season*52,to=from+51,out:Thread[]=[],R=rounds(m,{from,to}),Q=results(m,{from,to}),S=said(m).filter(s=>s.at>=from&&s.at<=to),first=rounds(m)[0];if(!R.length)return out
 const own=[...new Set(R.map(r=>r.h))].filter(h=>h>0&&horse(m,h)),age=(h:number)=>season-m.horses[h].born
 const opening=R.find(r=>!r.stage)??R[0]
 // Beats are put down in any order and told in the order of the weeks. `end` closes.
 const weave=(kind:ThreadKind,subject:string,z:number,about:YearPage['about'],head:Omit<Found,'facts'>,tell:(add:Add,say:Say)=>void,span?:Beat['span'],at=to)=>{
  const beats:Beat[]=[]
  const add:Add=(at,key,z,facts,f={},more={})=>{beats.push({at,key,z,f:{facts,...(about.h!==undefined?{h:about.h}:{}),...f},...more})}
  const say:Say=(s,z,f={},key)=>{if(s)add(s.at,key??`said.${s.scene}.${s.take??0}`,z,[s,...('facts' in f?f.facts as Fact[]:[])],f,{show:R.some(r=>r.at===s.at)})}
  tell(add,say)
  // The first beat of a year opens it and the last closes it, whatever their weeks are.
  const ends=beats.filter(b=>b.key.includes('.end')),mid=beats.filter(b=>!b.key.includes('.end')),order=mid.map((b,i)=>({b,i})).sort((a,b)=>a.b.at-b.b.at||a.i-b.i).map(q=>q.b)
  out.push({kind,subject,z,about,head:{at,key:'head.'+(kind==='fear'?'fear.'+about.kind:kind),z:99,f:{facts:[],...(about.h!==undefined?{h:about.h}:{}),...head},...(span?{span}:{})},beats:[...order,...ends]})
 }
 type Add=(at:number,key:string,z:number,facts:Fact[],f?:Omit<Found,'facts'>&{facts?:Fact[]},more?:Partial<Beat>)=>void
 type Say=(s:Said|undefined,z:number,f?:Omit<Found,'facts'>&{facts?:Fact[]},key?:string)=>void
 const heard=(scene:string,ok:(s:Said)=>unknown=()=>true)=>S.find(s=>s.scene===scene&&ok(s)),of=(h:number)=>(s:Said)=>s.h===h
 const answered=(s:Said)=>s.answer===undefined?undefined:`said.${s.scene}.${s.take??0}.${s.answer}`
 const spot=(r:{at:number,place:string})=>({then:{at:r.at,place:r.place}}),show={show:true}
 const roundAt=(at:number,h?:number)=>rounds(m,{h,from:at,to:at}).filter(r=>!r.stage).at(-1)??rounds(m,{h,from:at,to:at})[0]

 // --- A fear ------------------------------------------------------------------
 for(const h of own)for(const kind of ['water','combination'] as const){
  const mine=rounds(m,{h,to}),no=mine.filter(r=>r.stops?.some(s=>s.kind===kind)),now=weeksOf(no.filter(r=>r.at>=from)),before=no.filter(r=>r.at<from);if(!now.length)continue
  const last=now.at(-1)!,over=mine.filter(r=>r.at>=from&&passage(r,kind)==='clean'),done_=over.filter(r=>r.at>last.at),ever=before.length+now.length;if(ever<2)continue
  const healed=done_[0],visit=now.length>2?over.find(r=>r.at>now[0].at&&r.at<last.at&&now.some(n=>n.at<r.at)):undefined
  if(!healed&&now.length<2)continue
  const n=(r:Round)=>({num:{n:r.stops!.find(s=>s.kind===kind)!.n}}),water=kind==='water',talk=heard(water?'water':'double',of(h))
  weave('fear',kind+h,healed?(now.length>1?88:76)+Math.min(8,ever*2):52+now.length*5+(talk?6:0),{h,kind,place:(healed??last).place},spot(healed??last),(add,say)=>{
   const [a,b]=now,k='fear.'+kind+'.'
   add(a.at,k+(before.length?'openold':'open'),99,[...(before.length?[before.at(-1)!]:[]),a],{...spot(a),...n(a)},{round:a})
   if(a.stops!.length===1&&!a.rails?.length&&done(a))add(a.at,k+'only',38,[a],{},show)
   if(b){
    const calm=mine.filter(r=>r.at>a.at&&r.at<b.at&&!r.stage),fine=calm.filter(clear);if(fine.length>1&&fine.every(r=>!has(r,kind).length))add(b.at-.5,k+'between',44,fine,{num:{n:fine.length}})
    add(b.at,k+(b.place===a.place?'again.same':'again'),90,[b],{...spot(b),...n(b)},{round:b,show:true})
   }
   if(now.length>2&&!before.length){const c=now[now.length>4?3:2],t=sum(now.filter(r=>r.at<=c.at),kind);add(c.at,k+'more',74,now.slice(0,now.indexOf(c)+1),{...spot(c),times:t,num:{n:t}},{round:c,show:true})}
   const dry=mine.filter(r=>r.at>=from&&!has(r,kind).length);if(dry.length>4&&dry.every(r=>!r.stops?.length))add(to-1.4,k+'else',40,dry,{num:{n:dry.length}})
   if(visit&&healed!==visit){const v=now.find(r=>r.at>visit.at)!;add(visit.at,k+(visit.fright?.some(s=>s.kind===kind)?'looked':'over'),70,[visit],{...spot(visit),num:{n:has(visit,kind)[0].n,next:has(visit,kind)[0].n+1}},{round:visit,show:true});if(v!==b&&!(now.length>2&&v===now[2]&&!before.length))add(v.at,k+'back',78,[v],spot(v),show)}
   if(talk)say(talk,86,{},answered(talk))
   for(const v of vows(m,'hanneke','low'))if(v.h===h&&v.at>=from){const s=settled(m,v),r=s?.k==='broke'?roundAt(s.at,h):undefined;if(s&&s.at<=to&&(s.k==='kept'||r))add(s.at,'vow.low.'+s.k,58,[v,s],r?spot(r):{})}
   const pud=heard(water?'puddle':'twodoors',of(h));say(pud,64);const far=water?heard('farside',s=>s.h===h&&s.take===1):undefined;say(far,48)
   if(healed){
    const g=has(healed,kind)[0]
    add(healed.at,k+(healed.fright?.some(s=>s.kind===kind)?'looked':'over'),99,[healed],{...spot(healed),num:{n:g.n,next:g.n+1}},{round:healed,show:true})
    say(heard('healed',s=>s.h===h&&s.at===healed.at),82)
    const more=done_.filter(r=>r.at>healed.at),best=heard('best',s=>s.take===1&&s.h===h);if(more.length>1)add(more.at(-1)!.at,k+'since',56,more,{times:more.length,num:{n:more.length}})
    if(best&&weekOf(best.at)>47&&best.h===h&&bestIs(healed))say(best,62,{num:{starts:new Set(R.map(r=>r.at+r.cls+r.tall+r.h)).size}})
    // The puddle he walked round in spring is the one he walks through in winter.
    const p=pages(m,h).some(p=>p.key===(water?'puddle.2':'twodoors.2')&&p.at>=from&&p.at<=to);if(healed.at-last.at>8&&healed.place!==last.place)add(healed.at,k+'gap',46,[last,healed],{places:{first:last.place,second:healed.place}},{span:{weeks:healed.at-last.at}});add(to,k+(p?'end.puddle':'end.healed'),99,[a,healed,...(p?pages(m,h).filter(p=>p.key===(water?'puddle.2':'twodoors.2')).flatMap(p=>p.facts):[])],{...spot(healed),places:{first:a.place}})
   }else add(to,k+'end.open',99,[last],spot(last))
  })
 }
 function bestIs(r:Round){const s=heard('best');return !!s&&s.h===r.h}
 // --- A duel --------------------------------------------------------------------
 for(const who of ['luana','valentin','halvard'] as const){
  const list=(who==='halvard'?earnest(m,from,to):meetings(m,who,from,to)).filter(q=>q.ahead);if(list.length<5)continue
  const ever=(who==='halvard'?earnest(m,0,to):meetings(m,who,0,to)).filter(q=>q.ahead),old=ever.length>list.length,s=score(list),all_=score(ever),near=closest(list.filter(q=>q.s!==undefined&&Math.abs(q.s)<.6&&q.they)),a=list[0],z=list.at(-1)!,name={name:{who:names[who]}}
  const hello=who==='luana'?heard('onenil'):undefined,half=list.filter(q=>weekOf(q.fact.at)<26),tally=(l:typeof list,q=score(l)):{score:[number,number],k:string}=>({score:[q.you,q.they],k:q.you===q.they?'even':q.you>q.they?'you':'they'})
  const talk=S.filter(q=>(who==='luana'?['favour','rein','quits','timers','suitcase','score','gloves']:who==='halvard'?['lookedup']:[]).includes(q.scene)),diff=Math.abs(s.you-s.they)
  weave('duel',who,54+Math.min(16,list.length)+(near?Math.abs(near.s!)<.1?12:Math.abs(near.s!)<.3?7:2:0)+(diff<2?9:diff<4?4:0)+Math.min(8,talk.length*2)+(old?0:3),{who,place:(near??z).fact.place},{...name,score:[s.you,s.they]},(add,say)=>{
   if(hello){const q=score(ever.filter(q=>q.fact.at<=hello.at));add(hello.at,'duel.open.luana',99,[hello,...(roundAt(hello.at)?[roundAt(hello.at)!]:[])],{...name,score:[q.you,q.they],...(roundAt(hello.at)?spot(roundAt(hello.at)!):{})})}
   else add(a.fact.at,'duel.open.'+(a.ahead>0?'you':'they'),99,[a.fact],{...name,...spot(a.fact)})
   const h=tally(half);if(half.length>2&&half.length<list.length)add(from+25.5,'duel.half.'+h.k,66,half.map(q=>q.fact),{...name,score:h.score})
   if(near){
    add(near.fact.at,'duel.close.'+(near.ahead>0?'you':'they'),96,[near.fact],{...name,...spot(near.fact),gap:{s:near.s}},show)
    say(S.find(q=>q.scene===(who==='luana'?'hundredths':'centimetres')&&q.at===near.fact.at&&who!=='halvard'),80)
    if(list.length>4)add(near.fact.at+.1,'duel.other',34,list.filter(q=>q!==near).map(q=>q.fact),{num:{n:list.length-1}})
   }
   // The day on which it tipped, if it did.
   let lead=0,tip:typeof a|undefined;for(const [i] of list.entries()){const q=score(list.slice(0,i+1)),d=Math.sign(q.you-q.they);if(d&&d!==lead){if(lead)tip=list[i];lead=d}}
   if(tip&&tip!==near&&tip!==z&&(!old||all_.you-all_.they===s.you-s.they))add(tip.fact.at,'duel.turn.'+(lead>0?'you':'they'),76,[tip.fact],{...name,...spot(tip.fact)},show)
   for(const q of talk){
    const r=roundAt(q.at);if(q.scene==='score'&&![0,1,4].includes(q.take??0)||q.scene==='gloves'&&q.take!==0||q.scene==='lookedup'&&![0,3].includes(q.take??0)||q.scene==='timers'&&!r)continue
    // What she keeps in her glove is no news twice, and "Paris does not count" needs its Paris.
    if(q.scene==='score'&&q.take===1)continue
    say(q,q.scene==='score'?60:q.scene==='quits'||q.scene==='rein'?74:68,{...name,...(r?spot(r):{}),...(r?{facts:[r]}:{})},q.scene==='favour'||q.scene==='rein'?answered(q):undefined)
   }
   if(z!==a)add(z.fact.at+.2,'duel.last.'+(z.ahead>0?'you':'they'),84,[z.fact],{...name,...spot(z.fact)},show)
   if(old)add(to-1,'duel.sum',72,list.map(q=>q.fact),{score:[s.you,s.they]})
   const e=tally(ever);add(to,`duel.end.${who}.${e.k}`,99,ever.slice(-12).map(q=>q.fact),{...name,score:e.score})
  },undefined,(near??z).fact.at)
 }
 // --- A promise to Philippa -----------------------------------------------------------
 for(const v of [...vows(m,'philippa','clear'),...vows(m,'philippa','dublin')]){
  const h=v.h;if(h===undefined||!own.includes(h)||v.at>to)continue
  const s=settled(m,v),now=s&&s.at>=from&&s.at<=to?s:undefined,later=vows(m,'philippa',v.what).find(w=>w.h===h&&w.id>v.id);if(s&&!now||later&&later.at<from)continue
  const mine=R.filter(r=>r.h===h&&!r.stage),dublin=mine.filter(r=>r.place===v.place),note=heard('note',q=>q.at===v.at),cond=heard('condition',q=>q.at===v.at),kept=now?.k==='kept'?dublin.find(r=>r.at===now.at&&clear(r)):undefined
  if(!note&&!cond&&!dublin.length&&!now)continue
  weave('promise','p'+v.id,kept?95:now?85:56+(note?8:0),{h,place:v.place},{place:v.place},(add,say)=>{
   if(note){say(note,98);add(note.at,'promise.note',97,[note]);add(note.at,note.answer===1?'promise.later':'promise.yes',94,[v])}else if(cond){say(cond,98,{tall:v.n});add(cond.at,'second.yes',94,[v])}else add(from,v.n?'second.old':'promise.old',99,[v])
   if(note&&mine[0])add(mine[0].at,'promise.first',58,[mine[0]],spot(mine[0]),{round:mine[0],show:true})
   const tried=kept?dublin.slice(0,dublin.indexOf(kept)):dublin;tried.slice(0,2).forEach((r,i)=>add(r.at,i?'promise.tryagain':'promise.try',88,[r],spot(r),{round:r,show:true}))
   const phone=heard('phone',q=>q.h===h&&q.answer!==undefined&&!(kept&&q.at>=kept.at)),r=phone&&roundAt(phone.at,h);if(phone&&r)say(phone,76,{...spot(r),facts:[r]},answered(phone));if(phone&&phone.answer)say(heard('heard',q=>q.h===h&&q.at>phone.at),70)
   const leg=heard('legs',of(h));if(leg)say(leg,93,{},'said.legs.a'+(leg.answer??2));say(heard('bill',of(h)),92);say(heard('trot',of(h)),58)
   const aug=heard('august',q=>q.h===h);if(aug&&!(now&&aug.at>now.at))say(aug,66)
   if(kept){const way=mine.filter(r=>r.at>=v.at&&r.at<kept.at);if(way.length>1)add(kept.at-.5,'promise.way',60,way,{num:{n:way.length,k:way.filter(clear).length}});add(kept.at,'promise.kept',99,[v,kept],spot(kept),{round:kept,show:true});say(heard('slowly',q=>q.at===kept.at),90);const res=resultOf(m,kept);if(res?.pos&&res.pos<9)add(kept.at,'promise.pos',56,[res],{num:{pos:res.pos,of:res.of}})}
   else if(now){add(now.at,'promise.broke',98,[v,now]);say(heard('september',q=>q.at>=now.at),88)}
   const lorry=heard('thelorry',of(h));if(lorry)say(lorry,95,{},'said.thelorry.a'+(lorry.answer===1?1:0));if(later)say(heard('waits',of(h)),84);if(kept)say(heard('thecost',q=>q.h===h&&q.take===0),70)
   const lame=kept&&all(m,'body').some(b=>b.h===h&&b.at===kept.at&&b.weeks)
   add(to,lame?'second.end.cost':lorry?'second.end.'+(lorry.answer===1?'gone':'pages'):later?'second.end.later':kept&&v.n?'second.end.kept':'promise.end.'+(kept?'kept':now?'broke':'open'),99,[v,...(now?[now]:[]),...(lorry?[lorry]:later?[later]:[])],{num:{age:age(h)}})
  })
 }
 // --- A horse that went -------------------------------------------------------------------
 for(const t of trades(m).filter(t=>t.what==='sold'&&t.at>=from&&t.at<=to&&t.h>0&&t.price)){
  const h=t.h,mine=rounds(m,{h,to}).filter(r=>r.at<=t.at),a=mine[0],z=mine.at(-1);if(mine.length<4||!a||!z)continue
  const came=trades(m,h).find(q=>q.what==='bought')?.at,start=came??first.at,wins=results(m,{h,to:t.at}).filter(q=>q.pos===1),best=by(wins.filter(q=>q.at>=from),q=>-q.tall)[0],own1=h===Math.min(...Object.keys(m.horses).map(Number).filter(k=>k>0)),years=season-seasonOf(start)
  const asked=heard('price',q=>q.h===h&&q.at<=t.at&&q.answer===0&&t.at-q.at<2)??heard('question',q=>q.h===h&&q.at<=t.at&&(q.answer??2)<2&&t.at-q.at<2)
  weave('sold','s'+h,80+Math.min(10,mine.length/5),{h},{then:{at:t.at}},(add,say)=>{
   if(own1&&came===undefined)add(Math.min(a.at,from),'sold.first',98,[a],{num:{age:seasonOf(a.at)-m.horses[h].born}});else add(Math.min(start,from),years?'sold.openold':'sold.open',98,[a],{then:{at:start}},{span:{years}})
   add(Math.min(a.at,from+.1),'sold.start',68,[a],spot(a),{round:a})
   if(best)add(best.at,'sold.win',72,[best],spot(best),show);else if(wins.length>1)add(from+.2,'sold.wins',52,wins,{num:{wins:wins.length}})
   if(asked){say(asked,92,{money:t.price});if(asked.scene==='price')say(asked,91,{money:t.price},'said.price.yes');else if(asked.take===0){say(asked,90,{},'said.question.a'+asked.answer);add(t.at,'sold.plain',89,[t],{money:t.price})}else add(t.at,'sold.plain',89,[t],{money:t.price})}
   else add(t.at,'sold.plain',99,[t],{money:t.price})
   say(heard('monday',of(h)),82);say(heard('congratulate',of(h)),66)
   const next=trades(m).find(q=>q.what==='bought'&&q.at>t.at&&q.at<=to&&m.horses[q.h]);if(next)add(next.at,'sold.box',46,[next],{other:next.h})
   for(const k of ['sixoclock','ditch'])say(S.find(q=>q.scene===k&&q.h===h&&q.at>t.at),84)
   add(to,'sold.end',99,[a,z],{...spot(z),num:{n:mine.length}},{round:z})
  },undefined,t.at)
 }
 // --- A horse that grew ---------------------------------------------------------------------
 for(const h of own){
  const mine=R.filter(r=>r.h===h&&!r.stage),a=mine[0];if(mine.length<6||trades(m,h).some(t=>t.at<=to&&t.what!=='bought'&&t.what!=='offer'&&t.what!=='refused'))continue
  const peak0=Math.max(0,...rounds(m,{h,to:from-1,stage:0}).filter(clear).map(r=>r.tall)),fine=mine.filter(clear),top=by(fine,r=>-r.tall*100+r.at/1e5)[0];if(!top||top.tall-a.tall<15||peak0>a.tall+5)continue
  const firsts=fine.filter((r,i)=>r.tall>Math.max(a.tall,peak0,...fine.slice(0,i).map(q=>q.tall))),steps=firsts.filter(r=>r!==top),pick=steps.length>2?[steps[0],steps[Math.floor(steps.length/2)]]:steps,peak=firsts.at(-1);if(peak!==top)continue
  const gaps=mine.slice(1).map((r,i)=>({a:mine[i],b:r,n:r.at-mine[i].at})),rest=by(gaps.filter(g=>g.b.at<=top.at),g=>-g.n)[0],bad=by(mine.filter(r=>r.at<top.at&&r!==a&&!clear(r)),r=>-(lost(r)?50:0)-r.faults)[0],res=resultOf(m,top)
  weave('grew','g'+h,66+(top.tall-a.tall)*.6+(top.tall>=150?6:0),{h,place:top.place},{heights:{low:a.tall,top:top.tall},num:{cm:top.tall-a.tall}},(add,say)=>{
   add(a.at,'grew.open',99,[a],spot(a),{round:a})
   for(const r of pick)add(r.at,'grew.step',74,[r],spot(r),{round:r,show:true})
   if(rest&&rest.n>5)add(rest.b.at-.5,'grew.pause',64,[rest.a,rest.b],{},{span:{weeks:rest.n-1,...(weekOf(rest.b.at)-weekOf(rest.a.at)>5?{from:rest.a.at+1,to:rest.b.at-1}:{})}})
   if(bad)add(bad.at,'grew.rail',56,[bad],spot(bad),{round:bad,show:true})
   add(top.at,'grew.top',99,[top],spot(top),{round:top,show:true})
   for(const q of S.filter(q=>q.scene==='onefinger'&&q.h===h&&[...pick,top].some(r=>r.at===q.at)))say(q,68)
   if(res&&res.pos&&res.pos<11)add(top.at,'grew.pos',54,[res],{num:{pos:res.pos,of:res.of}},show)
   say(S.find(q=>q.scene==='dreamyear'&&q.h===h&&((q.take??0)===3||(q.take??0)===4&&!!rest&&rest.n>5)),72)
   add(to,'grew.end',99,[a,top],{heights:{low:a.tall,top:top.tall},num:{cm:top.tall-a.tall,age:age(h)}})
  },undefined,top.at)
 }
 // --- A day that was won ------------------------------------------------------------------------
 {
  const wins=Q.filter(q=>q.pos===1&&q.h>0),before=results(m,{to:from-1}).filter(q=>q.pos===1),gp=by(wins.filter(q=>q.cls==='grandprix'&&q.level>1),q=>-q.level*1000-q.tall)[0],q=gp??wins[0]
  if(q&&(gp?!before.some(b=>b.cls==='grandprix'&&b.level>=gp.level):!before.length)){
   const h=q.h,mine=results(m,{h,to:q.at}).filter(r=>r!==q&&r.at<q.at),best=by(mine.filter(r=>r.pos>1),r=>r.pos)[0],after=results(m,{h,from:q.at+1,to}),gone=trades(m,h).find(t=>t.at>=from&&t.at<=to&&['sold','gone','retired'].includes(t.what)),no=trades(m,h).find(t=>t.what==='refused'&&t.at>=q.at&&t.at<=to)
   const gap=q.with?.s!==undefined&&!q.with.f&&q.with.s>0?{gap:{s:q.with.s}}:{},led=by(mine.filter(r=>r.at>=from&&r.led),r=>-r.at)[0],near=by(mine.filter(r=>r.at>=from&&r.pos===2&&r.with?.s!==undefined&&!r.with.f&&r.with.s<0&&r.with.s>-1),r=>-r.with!.s!)[0],rail=railed(m,{h,from,to:q.at-1,last:true}).at(-1),bad=by(R.filter(r=>r.h===h&&r.at<q.at&&!r.stage&&(lost(r)||r.faults>7)),r=>-r.at)[0]
   weave('win','w'+q.at,gp?80+gp.level*3:76,{h,place:q.place},spot(q),(add,say)=>{
    if(bad)add(bad.at,'win.bad',52,[bad],spot(bad),{round:bad,show:true})
    if(led)add(led.at,'win.led',74,[led],spot(led),show);else if(near)add(near.at,'win.near',74,[near],{...spot(near),gap:{s:near.with!.s}},show);else if(rail)add(rail.round.at,'win.last',74,[rail.round],spot(rail.round),show)
    const small=mine.filter(r=>r.pos===1),tries=results(m,{to:q.at}).filter(r=>r.h>0&&r.cls==='grandprix'&&r!==q);if(gp&&small.length)add(q.at-.5,small.some(r=>r.cls==='grandprix')?'win.lesser':small.length>1?'win.smaller':'win.smaller1',66,small,{num:{n:small.length}});else if(best)add(q.at-.5,'win.before',best.pos<13?70:40,[best],{num:{pos:best.pos}})
    if(gp&&tries.length>2)add(q.at-.4,'win.tries',58,tries.slice(-8),{num:{nth:tries.length+1}})
    add(q.at,`win.${gp?'day':'class'}${'gap' in gap?'.gap':''}`,99,[q],{...spot(q),num:{of:q.of},...gap},show)
    say(heard('anthem',s=>s.at===q.at),84);const ro=heard('rosette',s=>s.at===q.at&&s.h===h);say(ro,80)
    if(no){add(no.at,'win.offer',78,[no],{money:no.price});add(no.at,'win.no',77,[no])}
    const more=after.filter(r=>r.pos===1).length;if(after.length>1)add(after.at(-1)!.at,more?'win.after':'win.after0',50,after,{times:after.length,num:{n:after.length,won:more},name:{}})
    add(to,ro?.take===0?'win.end.half':gone?'win.end.gone':'win.end.here',99,[q,...(ro?[ro]:[])])
   },undefined,q.at)
  }
 }
 // --- For three others -----------------------------------------------------------------------------
 {
  const q=Q.find(q=>(q.cls==='nations'||q.cls==='championship')&&q.h>0),door=all(m,'door').find(d=>d.what==='team'&&d.at>=from&&d.at<=to),once=q&&!results(m,{to:q.at-1}).some(p=>p.cls==='nations'||p.cls==='championship')
  if(q){
   const list=rounds(m,{h:q.h,from:q.at,to:q.at}).filter(r=>r.cls===q.cls);if(list.length)weave('team','t'+q.at,once?91:62,{h:q.h,place:q.place},spot(q),(add,say)=>{
    add(door&&door.at<=q.at?door.at:q.at-.3,'team.open',98,door?[door]:[q]);say(heard('jacket'),82)
    add(q.at,'team.round',99,[list[0]],spot(q),{round:list[0]});if(list[1])add(q.at,'team.round2',90,[list[1]],{},{round:list[1]});if(q.team)add(q.at,q.team===1?'team.won':'team.place',92,[q],{num:{pos:q.team}})
    const way=by(Q.filter(p=>p.at<q.at&&p.pos&&p.pos<9),p=>p.pos)[0];if(way&&!door)add(way.at,way.pos===1?'final.won':'final.way',50,[way],{...spot(way),num:{pos:way.pos}})
    add(to,'team.end',99,[q])
   },undefined,q.at)
  }
  const a=Q.find(q=>q.place==='aachen'&&q.level>2&&q.h>0),dream=said(m,'dream')[0]
  if(a&&dream&&m.dream==='aachen'&&dream.at<a.at&&!results(m,{place:'aachen',to:a.at-1}).some(q=>q.level===a.level)){
   const r=by(rounds(m,{h:a.h,from:a.at,to:a.at}).filter(r=>r.cls===a.cls&&r.tall===a.tall),r=>r.stage)[0],y=season-seasonOf(dream.at);if(r)weave('aachen','a',97,{h:a.h,place:'aachen'},{},(add,say)=>{
    add(dream.at,'aachen.open',99,[dream]);if(y)add(dream.at,'aachen.years',72,[dream],{},{span:{years:y}})
    const way=by(Q.filter(p=>p.at<a.at&&p.pos&&p.pos<9),p=>p.pos)[0];if(way)add(way.at,way.pos===1?'final.won':'final.way',50,[way],{...spot(way),num:{pos:way.pos}})
    const s=heard('aachen');if(s&&(s.take??0)<2)say(s,84)
    add(a.at,'aachen.day',98,[r],{...spot(r)},{round:r,show:true});add(a.at,a.pos?'aachen.pos':'aachen.pos0',86,[a],{num:{pos:a.pos,of:a.of}})
    add(to,'aachen.end',99,[a])
   })
  }
  const f=Q.find(q=>q.cls==='final'&&q.h>0),fr=f&&rounds(m,{h:f.h,from:f.at,to:f.at}).find(r=>r.cls==='final')
  if(f&&fr)weave('final','f'+f.at,f.pos===1?96:76,{h:f.h,place:f.place},spot(f),(add,say)=>{
   const starts=Q.filter(p=>p.at<f.at).length;add(from,'final.open',99,[f],{...spot(f),num:{starts}});const way=by(by(Q.filter(p=>p.at<f.at&&p.pos&&p.pos<9),p=>p.pos).filter((p,i,l)=>l.findIndex(q=>q.place===p.place)===i).filter((p,i)=>i<2||p.pos>1).slice(0,3),p=>p.at);way.forEach((w,i)=>add(w.at,w.pos===1?i&&way[i-1].pos===1?'final.also':'final.won':'final.way',70-i,[w],{...spot(w),num:{pos:w.pos}}))
   say(heard('anthem',s=>way.some(w=>w.pos===1&&w.at===s.at)),60);add(f.at,'final.day',99,[fr],spot(f),{round:fr});add(f.at,f.pos===1?'back.won':f.pos?'final.pos':'final.pos0',86,[f],{num:{pos:f.pos,of:f.of}});add(to,f.pos===1?'final.end.won':'final.end',99,[f])
  },undefined,f.at)
 }
 // --- A year that went wrong ------------------------------------------------------------------------------
 {
  const open=R.filter(r=>!r.stage),bad=open.filter(lost),shows=weeksOf(bad),z=open.at(-1)!,owe=all(m,'money').filter(f=>f.what==='owing'&&f.at>=from&&f.at<=to)
  if(shows.length>3&&bad.length>open.length*.12)weave('wrong','y',52+Math.min(36,shows.length*3.6+(owe.length?6:0)+bad.filter(r=>r.fell).length*3),{h:bad[0].h,place:shows[0].place},{...spot(shows[0]),times:bad.length,places:{second:shows[1].place,third:shows[2].place}},(add,say)=>{
   add(shows[0].at,'wrong.open',99,[shows[0]],{...spot(shows[0]),h:shows[0].h},{round:shows[0]})
   const more=shows.slice(1),pick=more.length>3?[more[0],more[Math.floor(more.length/2)],more.at(-1)!]:more;for(const r of pick)if(r!==z)add(r.at,'wrong.next',84,[r],{...spot(r),h:r.h},{round:r,show:true})
   say(S.find(s=>s.scene==='alone'&&[shows[0],...pick].some(r=>r.at===s.at)),80);say(S.find(s=>s.scene==='handup'&&[shows[0],...pick].some(r=>r.at===s.at)),74)
   if(owe[0]){add(owe[0].at,'wrong.owing',62,[owe[0]],{then:{at:owe[0].at}});const g=heard('figure',s=>s.answer!==undefined);if(g)say(g,64,{},'said.figure.a'+g.answer)}
   const good=by(Q.filter(q=>q.pos&&q.pos<9),q=>q.pos)[0];if(good)add(good.at,'wrong.good',76,[good],{...spot(good),num:{pos:good.pos}})
   add(to-1,'wrong.count',90,bad,{num:{n:bad.length,all:open.length}})
   add(to,'wrong.end.'+(clear(z)?'clear':lost(z)?'bad':'done'),99,[z],{...spot(z),h:z.h},{round:z})
  },undefined,shows[0].at)
 }
 // --- The last fence -----------------------------------------------------------------------------------------
 {
  const down=R.filter(r=>r.rails?.length),rails=down.reduce((n,r)=>n+r.rails!.length,0),at=down.filter(r=>r.rails!.some(s=>s.last)),off=railed(m,{from,to,last:true}).filter(q=>q.round.h>0),alone=at.filter(r=>r.rails!.length===1&&!r.stage)
  if(at.length>3&&at.length/rails>.15&&off.length+alone.length>1){
   const talk=heard('lastfence'),fin=heard('finish'),days=by([...off.map(q=>({r:q.round,q:q.result})),...alone.map(r=>({r,q:undefined}))],d=>d.r.at).filter((d,i,l)=>!i||l[i-1].r.at!==d.r.at),pick=days.length>3?[days[0],days[Math.floor(days.length/2)],days.at(-1)!]:days,end=days.at(-1)!,good=by(Q.filter(q=>q.at>end.r.at&&q.off&&q.pos&&q.pos<6&&!rounds(m,{h:q.h,from:q.at,to:q.at}).some(r=>r.rails?.some(s=>s.last))),q=>q.pos)[0]
   weave('last','l',54+at.length*2+off.length*4+(talk?6:0)+(fin?4:0),{place:end.r.place},{},(add,say)=>{
    add(from,'last.open',99,at,{num:{count:at.length,rails}})
    for(const d of pick)add(d.r.at,d.q?'last.day.off':'last.day',80,[d.r],{...spot(d.r),h:d.r.h,num:{n:d.r.rails!.find(s=>s.last)!.n,...(d.q?{pos:d.q.pos}:{})}},{round:d.r,show:true})
    say(talk,88);say(fin,78);if(good)add(good.at,'last.good',90,[good],{...spot(good),h:good.h,num:{pos:good.pos}},show)
    {const only=at.filter(r=>r.rails!.length===1&&!r.late&&!r.stops?.length&&done(r));if(only.length>1)add(to-1.4,'last.only',72,only,{num:{n:only.length}})}
    add(to,good?'last.end.good':'last.end.open',99,at.slice(-1))
   })
  }
 }
 // --- A place, twice --------------------------------------------------------------------------------------------
 {
  const list=weeksOf(R.filter(r=>!r.stage)).flatMap(r=>{const w=by(rounds(m,{place:r.place,from:from-52,to:from-1,stage:0}).filter(p=>lost(p)&&p.end!==Ends.Retired&&(p.fell||p.stops?.length)),p=>p.fell?0:1)[0],now=R.filter(p=>p.at===r.at&&!p.stage&&p.tall>=(w?.tall??0)-5&&clear(p))[0];return w&&now?[{w,r:now,q:resultOf(m,now)}]:[]}),b=by(list,x=>-(x.w.fell?8:0)-(x.q?.pos===1?12:x.q?.pos&&x.q.pos<6?6:0))[0]
  if(b){const s=b.w.fell??b.w.stops!.at(-1)!,more=R.find(r=>!r.stage&&r.place===b.r.place&&r.at>b.r.at),mine=R.filter(r=>r.h===b.r.h&&!r.stage&&r.at<b.r.at);weave('back','b'+b.r.place,62+(b.w.fell?8:0)+(b.q?.pos===1?12:b.q?.pos&&b.q.pos<6?6:0)+(heard('chairs')?6:0),{h:b.r.h,place:b.r.place},spot(b.r),(add,say)=>{
   add(b.w.at,'back.open',99,[b.w],{...spot(b.w),h:b.w.h},{round:b.w});const ch=heard('chairs',s=>s.at===b.r.at);say(ch,84)
   if(mine.length)add(b.r.at-.5,'back.between',72,[mine[0],mine.at(-1)!],{num:{n:rounds(m,{from:b.w.at+1,to:b.r.at-1,stage:0}).length}},{span:{weeks:b.r.at-b.w.at-1}})
   if(b.w.h===b.r.h)add(b.r.at-.4,'back.same',58,[b.w,b.r]);add(b.r.at,'back.day',98,[b.r],spot(b.r),{round:b.r});if(b.q?.pos===1)add(b.r.at,'back.won',90,[b.q]);else if(b.q?.pos)add(b.r.at,'back.pos',74,[b.q],{num:{pos:b.q.pos,of:b.q.of}})
   if(more)add(more.at,'back.more',70,[more],spot(more),{round:more});add(to,'back.end',99,[b.w,b.r],{...spot(b.r),num:{n:s.n}})
  },undefined,b.r.at)}
 }
 // --- The old one -------------------------------------------------------------------------------------------------
 for(const h of own){
  const a=rounds(m,{h})[0],mine=R.filter(r=>r.h===h),z=mine.at(-1)!,years=season-seasonOf(a.at);if(age(h)<15||years<2||mine.length<4||trades(m,h).some(t=>t.at<=to&&['sold','gone'].includes(t.what)))continue
  const res=Q.filter(q=>q.h===h),win=res.find(q=>q.pos===1),best=by(res.filter(q=>q.pos),q=>q.pos)[0],clean=mine.filter(r=>!r.stage&&clear(r)).length
  weave('old','o'+h,72+Math.min(12,(age(h)-14)*3)+years,{h},{num:{age:age(h)}},(add,say)=>{
   add(from,'old.open',99,[a],{num:{age:age(h)}});add(from,'old.first',88,[a],spot(a),{round:a,span:{years}})
   say(heard('oldhorse',of(h)),90);if(clean)add(mine[Math.floor(mine.length/2)].at,'old.starts',70,mine.filter(r=>!r.stage),{times:res.length,num:{clear:clean}})
   if(win)add(win.at,'old.win',84,[win],spot(win),show);else if(best)add(best.at,'old.best',76,[best],{...spot(best),num:{pos:best.pos}})
   add(z.at+.1,'old.last',82,[z],spot(z),{round:z});add(to,trades(m,h).some(t=>t.at>=from&&t.at<=to)?'old.end':'old.end.free',99,[a])
  })
 }
 // --- Nattergal ------------------------------------------------------------------------------------------------------
 {
  const list=theirs(m,'halvard',from).filter(f=>f.horse==='Nattergal'&&f.at<=to),meet=earnest(m,from,to).filter(q=>q.ahead),a=heard('askme',s=>s.answer!==undefined),t=heard('told'),off=heard('screws')
  if((off||a)&&(list.length||off))weave('natter','n',off?86:66,{who:'halvard'},{num:{age:16+season}},(add,say)=>{
   add(from,'natter.open',99,off?[off]:list.slice(0,1),{num:{age:16+season}});const win=list.find(f=>f.pos===1);if(win)add(win.at,'natter.win',76,[win],spot(win))
   const r=a&&roundAt(a.at);if(a&&r)say(a,94,{...spot(r),num:{age:16+season}},'said.askme.a'+a.answer);say(t,86);const l=theirs(m,'halvard').filter(f=>f.horse==='Nattergal'&&f.at<=to).at(-1);if(off&&l)add(Math.max(from,l.at),'natter.last',84,[l],spot(l))
   if(meet.length>1)add(to-2,'natter.you',60,meet.map(q=>q.fact),{times:meet.filter(q=>q.ahead>0).length,num:{n:meet.length}});say(off,92);add(to,off?'natter.end.gone':'natter.end',99,off?[off]:list.slice(-1))
  })
 }
 // --- When nothing holds it together ----------------------------------------------------------------------------------------
 {
  const open=R.filter(r=>!r.stage),z=open.at(-1)??R.at(-1)!,best=by(Q.filter(q=>q.pos),q=>q.pos*100-q.tall)[0],bad=by(open.filter(r=>r!==opening&&r!==z&&(lost(r)||r.faults>8)),r=>-(lost(r)?40:0)-r.faults)[0],y=all(m,'year').find(f=>f.season===season),owe=all(m,'money').find(f=>f.what==='owing'&&f.at>=from&&f.at<=to),even=owe&&all(m,'money').find(f=>f.what==='even'&&f.at>=owe.at&&f.at<=to),clean=open.filter(clear)
  weave('plain','y',30,{h:best?.h??opening.h,place:opening.place},{...spot(opening),num:{starts:Q.length||open.length},places:{second:z.place}},add=>{
   add(opening.at,'plain.open',99,[opening],{...spot(opening),h:opening.h},{round:opening});add(opening.at,'plain.count',80,Q.length?Q:open,{num:{starts:Q.length||open.length,towns:new Set(R.map(r=>r.place)).size}})
   if(clean.length)add(opening.at,'plain.clear',70,clean,{num:{clear:clean.length}});if(best)add(best.at,'plain.best',90,[best],{...spot(best),h:best.h,num:{pos:best.pos,of:best.of}});if(bad)add(bad.at,'plain.bad',72,[bad],{...spot(bad),h:bad.h},{round:bad});if(owe&&even)add(even.at,'plain.owing',60,[owe,even])
   if(z!==opening)add(z.at+.1,'plain.last',86,[z],{...spot(z),h:z.h},{round:z});if(y?.rank)add(to,'plain.end',99,[y],{num:{rank:y.rank}});else add(to,'plain.end0',99,[z],{h:z.h})
  })
 }
 // A thread that is too short is told with more of the same horse, and is worth less for it.
 for(const t of out)if(t.about.h!==undefined&&!['plain','old','wrong','team','aachen','final'].includes(t.kind)&&t.beats.length<7){
  const h=t.about.h,mine=R.filter(r=>r.h===h&&!r.stage),res=Q.filter(q=>q.h===h),gone=trades(m,h).find(q=>q.at<=to&&['sold','gone','retired'].includes(q.what)),last=mine.at(-1),told=new Set(t.beats.flatMap(b=>b.f.facts)),room=7-t.beats.length
  const put=(at:number,key:string,z:number,facts:Fact[],f:Omit<Found,'facts'>,more:Partial<Beat>={})=>{const i=t.beats.findIndex(b=>b.at>at||b.key.includes('.end'));t.beats.splice(i<0?t.beats.length:Math.max(1,i),0,{at,key,z,f:{facts,h,...f},...more})}
  if(!mine.length||gone)continue
  const wins=res.filter(q=>q.pos===1),best=by(res.filter(q=>q.pos&&q.pos<16&&!told.has(q)),q=>q.pos)[0],clean=mine.filter(clear)
  if(last&&!told.has(last))put(to-1,'horse.last',28,[last],spot(last),{round:last})
  if(room>1&&clean.length>1)put(to-1.3,'horse.clear',26,mine,{num:{n:clean.length,all:mine.length}})
  if(room>2&&t.kind!=='win'){if(wins.length)put(to-1.2,'horse.won',30,wins,{...spot(wins[0]),num:{wins:wins.length}});else if(best)put(to-1.2,'horse.best',30,[best],{...spot(best),num:{pos:best.pos}})}
  t.z-=Math.min(room,3)*4
 }
 return out
}

// --- Which one, and how it is told ---------------------------------------------------------------
const books=new WeakMap<Fact[],{n:number,last?:Fact,by:Map<string,YearPage|undefined>}>()
export function year(m:Memory,season:number,lang:Lang='en'):YearPage|undefined{
 let b=books.get(m.facts);if(!b||b.n!==m.facts.length||b.last!==m.facts.at(-1))books.set(m.facts,b={n:m.facts.length,last:m.facts.at(-1),by:new Map()})
 const id=lang+season;if(b.by.has(id))return b.by.get(id)
 const out=lang==='en'?compose(m,season):render(m,season,lang);b.by.set(id,out);return out
}
type Composed=YearPage&{t:Thread,told:{b:Beat,take:number}[],title:number}
const holes=(s:string)=>/[{}]|undefined|NaN/.test(s),phrases=(s:string)=>(s.match(/[.?!](?=\s|$)/g)??[]).length
const moment=(at:number):Moment=>({where:'winter',at,seed:0,horses:[]})
function fill(m:Memory,b:Beat,lang:Lang,text:string,prev:number|undefined,from:number){
 const at=Math.floor(b.at),slots:Record<string,string>={...wordsOf(lang)(m,b.f,moment(at)),...yearSlots(lang)(m,{...b,at:b.f.then&&b.f.then.at>=from?b.f.then.at:at},prev,from)}
 return text.replace(/\{(\w+)\}/g,(whole,key:string)=>{const small=key[0].toLowerCase()+key.slice(1),v=slots[key]??slots[small];return v===undefined?whole:slots[key]===undefined?v[0].toUpperCase()+v.slice(1):v})
}
// Sums of a whole year have no week from which the next sentence could count.
const after=(b:Beat,prev:number|undefined,from:number)=>{const at=Math.floor(b.f.then?.at??b.at);return at>from+1&&at<from+50&&b.at<from+50&&!/\.end|\.half|\.between|\.other|\.gap|\.way$|chairs|back\.same|win\.(smaller|lesser|tries|before)/.test(b.key)?at:prev}
function compose(m:Memory,season:number):Composed|undefined{
 const first=rounds(m)[0];if(!first)return
 const past:Composed[]=[];for(let s=seasonOf(first.at);s<season;s++){const p=year(m,s) as Composed|undefined;if(p)past.push(p)}
 const list=threads(m,season),from=season*52,lines=yearOf('en'),who=Object.values(m.horses)[0]?.name??'',ids=Object.values(m.ids).join()
 // What was told last winter is not told again this winter.
 const stale=(t:Thread)=>past.reduce((n,p)=>n+(p.thread!==t.kind?0:p.season===season-1?20:p.season===season-2?11:4)+(p.thread===t.kind&&p.t.subject===t.subject?9:0),0)
 const uses=(key:string,i:number)=>past.reduce((n,p)=>n+p.told.filter(q=>q.b.key===key&&q.take===i).length+(p.t.head.key===key&&p.title===i?1:0),0)
 const choose=(b:Beat,prev:number|undefined,late:string[])=>{
  const all_=lines[b.key];if(!all_)return
  const r=dice(who,ids,'year',b.key),can=all_.map((text,i)=>({i,z:r(),text})).flatMap(q=>{const line=fill(m,b,'en',q.text,prev,from);return holes(line)||holes(fill(m,b,'de',yearOf('de')[b.key][q.i],prev,from))?[]:[{...q,line,n:uses(b.key,q.i)+(late.filter(k=>k===b.key+q.i).length*3)+(q.text.startsWith('{When}')&&late.at(-1)?.endsWith('*')?.5:0)}]})
  return can.sort((a,b)=>a.n-b.n||a.z-b.z)[0]
 }
 // Two careers with the same luck do not have to tell the same year.
 for(const t of by(list,t=>-(t.z-stale(t)+dice(who,ids,'thread',t.kind,season)()*12))){
  // Trim to ten sentences, the least first, and never the first or the last.
  let beats=t.beats.filter(b=>lines[b.key]),told:{b:Beat,take:number,line:string}[]=[]
  for(;;){
   told=[];const late:string[]=[];let prev:number|undefined
   for(const b of beats){const c=choose(b,prev,late);if(!c)continue;told.push({b,take:c.i,line:c.line});late.push(b.key+c.i,c.text.includes('{when}')||c.text.includes('{When}')?'*':'');prev=after(b,prev,from)}
   const n=told.reduce((n,q)=>n+phrases(q.line),0);if(n<=10&&told.length<=9)break
   const least=by(told.slice(1,-1),q=>q.b.z)[0];if(!least)break
   beats=told.map(q=>q.b).filter(b=>b!==least.b)
  }
  const n=told.reduce((n,q)=>n+phrases(q.line),0);if(n<6&&t.kind!=='plain'||!told.at(-1)?.b.key.includes('.end'))continue
  const title=choose(t.head,undefined,[]);if(!title||title.line===past.at(-1)?.head)continue
  return {season,thread:t.kind,head:title.line,about:t.about,lines:told.map(q=>({at:Math.floor(q.b.at),key:q.b.key,take:q.take,line:q.line,facts:q.b.f.facts})),t,told:told.map(({b,take})=>({b,take})),title:title.i}
 }
}
function render(m:Memory,season:number,lang:Lang):YearPage|undefined{
 const p=year(m,season) as Composed|undefined;if(!p)return
 const from=season*52,lines=yearOf(lang);let prev:number|undefined
 const out=p.told.map(({b,take},i):YearLine=>{const line=fill(m,b,lang,lines[b.key][take],prev,from);prev=after(b,prev,from);return {...p.lines[i],line}})
 return {season:p.season,thread:p.thread,about:p.about,head:fill(m,p.t.head,lang,lines[p.t.head.key][p.title],undefined,from),lines:out}
}
export type {Result}
