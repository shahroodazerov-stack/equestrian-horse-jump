// A show as a weekend: how much of it is ridden, the warm-up and its goals, what
// the opening class shows, who starts when. Run: npx tsx tests/career/weekend.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {Happens as H} from '../../content/ride-events'
import {courseAt,coursesAt} from '../../content/circuit'
import {neutral} from '../../content/horse'
import * as T from '../../content/season-weekend'
import {classes,courseOf,standings} from '../../web/contest'
import * as K from '../../web/career'
import * as W from '../../web/career/weekend'
import * as S from '../../web/career/showday'
import {asks,loads,reasonOf} from '../../web/career/ring'
import {desk,join} from '../../web/career/desk'
import {blank} from '../../web/career/facts'
import {fromCareer} from '../../web/show/honour/when'
import {checked,fresh} from '../../web/vault'

const langs=['en'] as const,clean=(t:string)=>{ok.ok(t.length>3&&!/undefined|NaN|!|\{|  /.test(t),t);return t}
const shows=calendar(2).filter(s=>!places[s.place].land)
// --- What a course asks ------------------------------------------------------------
for(const s of shows)for(const k of classes(s)){
 if(k.kind==='bars')continue
 const c=courseOf(s,2,k,0),l=loads(c),list=asks(c),even=list.reduce((n,q)=>n+(q.spread?1.14:1)*(q.part>1?1.3:1)*(q.first?.7:q.last?1.25:1),0)
 ok.ok(Math.abs([...l.values()].reduce((a,b)=>a+b,0)-even)<1e-6,'A round costs as many rails as before, only others');ok.ok(l.get(list.at(-1)!.i)!>l.get(list[0].i)!)
}
// --- How much of it is ridden --------------------------------------------------------
for(const s of shows){
 const list=classes(s),big=W.bigOf(list),q=W.qualifierOf(list,big),n=T.muches.map(m=>list.filter((_,i)=>W.chosen(list,i,m)).length)
 ok.ok(big>=0&&n[0]===(list[big].seats?2:1)&&n[0]<=n[1]&&n[1]<=n[2]&&n[2]===list.length,s.id+' '+n);if(list[big].kind==='grandprix'||list[big].kind==='final')ok.ok(q>=0&&list[q].day<list[big].day,s.id+' has a class that decides who starts when')
}
// --- The warm-up ----------------------------------------------------------------------
let rings=0;const kinds=new Set<string>(),why=new Set<string>()
for(const s of shows)for(const k of classes(s)){
 const ring=W.ringOf(s,2,k);if(!ring)continue
 rings++;ok.equal(courseAt(places[s.place].site!,ring.id)?.id,ring.id,'A saved ride finds its ring again');ok.ok(ring.len<560&&ring.id!==courseOf(s,2,k,0).id)
 for(const [i,m] of [{temper:80,courage:50,care:50},{temper:40,courage:25,care:50},{temper:50,courage:60,care:30}].entries()){
  const rounds=i?[]:[{k:'round',place:'rome',rails:[{n:4,kind:'oxer'},{n:9,kind:'upright'}],stops:[{n:6,kind:'water'}]}] as never[],goals=W.goalsOf({ring,course:courseOf(s,2,k,0),tall:k.tall,mount:m,rounds,city:p=>places[p].city,seed:i})
  ok.ok(goals.length>1&&goals.length<4,s.id);ok.equal(new Set(goals.map(g=>g.k)).size,goals.length,'Every goal is another one');const has=W.sorts(ring)
  for(const g of goals){kinds.add(g.k);why.add(g.why.k);for(const l of langs){clean(T.goalText(g,l));clean(T.whyText(g.why,'Selene',l))}if(g.of)ok.ok(has[g.of]>=g.n,'The ring has the fences for it')}
  // A round in which everything goes well meets them all, one in which nothing does meets none.
  const well=asks(ring).flatMap(q=>[{type:H.TakeOff,index:q.i,jump:{forward:5.2}},{type:H.Cleared,index:q.i},{type:H.Jumped,index:q.i,jump:{call:'right' as const,off:.05}}]),badly=asks(ring).flatMap(q=>[{type:H.Look,index:q.i},{type:H.TakeOff,index:q.i,jump:{forward:6.6}},{type:H.Rail,index:q.i},{type:H.Cleared,index:q.i},{type:H.Jumped,index:q.i,jump:{call:'long' as const,off:.6}}])
  ok.ok(W.count(goals,ring,well).every(q=>q.met));ok.ok(W.count(goals,ring,badly).every(q=>!q.met));ok.ok(W.count(goals,ring,[]).every(q=>q.n===0))
  // Rides from before there were reports carry their approach on the take-off.
  ok.ok(W.count(goals,ring,asks(ring).flatMap(q=>[{type:H.TakeOff,index:q.i,approach:[5.2,.9,0,0,.02,0,0]},{type:H.Cleared,index:q.i}])).every(q=>q.met),'and count as well')
 }
}
// Open water stands only where there is room for it, and in no warm-up of this year. Where a ring has it, a horse
// that stopped at it practises that first.
{const wet=coursesAt(1)[0],goals=W.goalsOf({ring:wet,course:wet,tall:120,mount:{temper:50,courage:50,care:50} as never,rounds:[{k:'round',place:'rome',stops:[{n:6,kind:'water'}]}] as never[],city:p=>places[p as keyof typeof places].city,seed:1});ok.equal(goals[0].k,'calm');ok.equal(goals[0].of,'water');for(const g of goals){kinds.add(g.k);why.add(g.why.k)}}
ok.deepEqual([...kinds].sort(),['calm','clean','double','quiet','spot']);ok.ok(rings>100);ok.ok(['stopped','rails','hot','shy','careless','ahead'].every(w=>why.has(w)),[...why].join())
// It never makes anything worse, and it stays small.
for(let n=0;n<4;n++)for(const temper of [20,50,56,90]){const m={...neutral,temper},a=W.today(m,{met:n,been:n>1});ok.ok(a.trust>=m.trust&&a.trust<=m.trust+6&&a.courage>=m.courage&&a.temper<=m.temper&&a.temper>=Math.min(50,m.temper)&&(n||a.trust===50&&a.temper===temper));for(const of of [2,3])if(n<=of)for(const l of langs)clean(T.warmText(n,of,W.warmth(n,temper),'Selene',l))}

// --- In a career --------------------------------------------------------------------------
const found=(seed:number)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,level:80,seed}),m=blank();join(c,m);return {c,m,d:desk(c,m)}}
const national=calendar(1).filter(s=>s.week>3&&!s.level&&!places[s.place].land)
function at(much?:T.Much,seed=6){
 const o=found(seed),y=o.c.state!,s=national[0];y.week=s.week;y.horses[0].grade=130;o.d.arrive(s.id,[1],undefined,much);return {...o,y,s,list:classes(s)}
}
const result=(faults:number,time=62)=>({status:1,score:faults,time});
{
 const {c,s,y}=at(),pick=S.scales({...c,state:{...y,visit:undefined}},s,[1],'en');ok.deepEqual(pick.map(q=>q.much),['grand','main','all']);ok.ok(pick[0].fees<pick[2].fees&&pick[0].classes===1);pick.forEach(q=>clean(q.about))
}
{
 // Whatever is passed over after a class, its report and its ceremony stay with that class.
 const {c,d,y,list}=at('all');K.onward(c);const i=y.visit!.next;ok.equal(K.latest(y.visit!),-1,'Nothing is ridden yet');ok.equal(d.enter(1),'');while(y.visit!.live)K.ridden(c,result(0))
 const before=fromCareer(c);y.visit!.fell=list[i].day;y.horses[0].grade=0;K.onward(c)
 ok.ok(y.visit!.next>i+1,'Classes are passed over');ok.equal(K.latest(y.visit!),i);ok.deepEqual(fromCareer(c),before)
}
{
 // The way on never ends at a class that has closed behind you, such as the Grand Prix when the
 // last class for it was passed over in the same step.
 let shut=0
 for(const s of calendar(2)){
  const list=classes(s),big=list.findIndex(k=>k.seats);if(big<0)continue
  const {c,d}=found(5),y=c.state!,h=y.horses[0];c.season=2;y.week=s.week;y.licence=3;h.grade=h.scope=165;h.age=10;c.cash=1e5;y.invites=[{show:s.id,why:'Asked'}];ok.equal(d.arrive(s.id,[1]).why,'')
  y.visit!.next=big-1;while(y.visit!.next>0&&list[y.visit!.next-1].day===list[big-1].day)y.visit!.next--;y.visit!.fell=list[big-1].day;K.onward(c)
  const k=list[y.visit!.next];if(k){ok.equal(K.classOpen(c,s,k),'',s.id+' '+k.name);ok.equal(d.enter(1),'')}shut++
 }
 ok.ok(shut>5)
}
{
 // Everything: warm-up, opening class, qualifier, the big one.
 const {c,m,d,y,s,list}=at('all');K.onward(c)
 const w=d.warmUp(1)!;ok.ok(w.goals.length>1&&w.course.entry?.horse==='Paperboat'&&w.say.every(q=>q.goal&&q.why));const before=S.mountFor(c,1)
 const events=asks(w.course).flatMap(q=>[{type:H.TakeOff,index:q.i,jump:{forward:5.2}},{type:H.Cleared,index:q.i},{type:H.Jumped,index:q.i,jump:{call:'right' as const,off:0}}]) as never[],done=d.warmed(1,w,events)!
 ok.equal(done.n,done.of);clean(done.say);ok.ok(S.mountFor(c,1).trust===before.trust+Math.min(6,2*done.n));ok.equal(d.warmUp(1),undefined,'Once a day');ok.equal(y.horses[0].fresh,at('all').y.horses[0].fresh,'It costs no strength')
 const q=W.qualifierOf(list,W.bigOf(list)),big=W.bigOf(list);ok.ok(q>0)
 while(y.visit!.next<=big){
  K.onward(c);const i=y.visit!.next;if(i>big)break;ok.equal(d.enter(1),'');const t=K.ticket(c)!;if(i===big){
   // The best of the qualifier start last, those who did not ride it first.
   const o=S.startOf(c,'en')!,line=K.order(y,t.cls,y.visit!.live!,0),board=standings(list[q],y.visit!.done[q]!.rows),rank=line.map(r=>board.findIndex(b=>b.row.id===r.id)),in_=rank.filter(n=>n>=0)
   ok.ok(o.q>0);ok.deepEqual(in_,[...in_].sort((a,b)=>b-a));ok.ok(rank.slice(0,rank.length-in_.length).every(n=>n<0));ok.equal(line[o.at-1].id,0);clean(o.say);clean(S.startOf(c,'de')!.say)
   const beat=S.toBeat(c,'en')!;ok.equal(beat.gone,o.at-1);clean(beat.say);clean(S.toBeat(c,'de')!.say)
  }else ok.equal(S.startOf(c),undefined)
  const v=d.ridden(t.course,[],result(i===q?0:4,i===q?t.course.len/6.3:62),{tired:.1})!
  if(v.verdict.again)d.ridden(K.ticket(c)!.course,[],result(4,40),{tired:.1})
  // The big class is named when it asks the same, and only then.
  if(i===0){const l=S.learned(c,'en')!,again=l.asks!=='plain'&&asks(courseOf(s,c.season,list[big],0)).some(q=>reasonOf(q)===l.asks);clean(l.say);clean(S.learned(c,'de')!.say);ok.ok(l.down>1);ok.equal(!!l.then,again);const f=y.visit!.done[0]!.falls[0];ok.equal(Math.max(...Object.values(f)),l.down)}
 }
 ok.ok(S.mountFor(c,1).courage>before.courage,'It has seen the ring')
 const told=m.facts.filter(f=>f.k==='result');ok.equal(m.facts.filter(f=>f.k==='warm').length,1);ok.ok(told[0].seen&&told[0].seen.down>1&&!told[1].seen);ok.ok(told.at(-1)!.q!>0&&told.at(-1)!.start!>1&&told[0].start===undefined)
 for(const l of langs)for(const e of S.timetable(c,l)){clean(e.gives);clean(e.name)}
 // Saved and read again.
 const back=checked({...fresh(),career:JSON.parse(JSON.stringify(c))}).career!;ok.deepEqual(back.state!.visit!.warm,y.visit!.warm)
 for(const bad of [{much:'half'},{warm:[{day:1,h:1,n:4,of:3}]}])ok.throws(()=>K.checkedState({...JSON.parse(JSON.stringify(y)),visit:{...JSON.parse(JSON.stringify(y.visit)),...bad}}))
 ok.equal(back.memory?.facts?.length??m.facts.length,m.facts.length)
}
{
 // Only the Grand Prix: the others are passed over, nothing is lost but the late start.
 const {c,d,y,list}=at('grand');K.onward(c);const big=W.bigOf(list);ok.equal(y.visit!.next,big);ok.equal(y.visit!.much,'grand');d.enter(1)
 const o=S.startOf(c,'en')!,n=y.visit!.live!.rows.length;ok.equal(o.q,0);clean(o.say);ok.ok(o.at<=n+1);const full=at('all'),same=full.y;same.visit!.next=big;full.d.enter(1)
 ok.deepEqual(same.visit!.live!.rows,y.visit!.live!.rows,'The others ride the same');ok.equal(S.learned(c),undefined)
}
{
 // Late starters are the good ones of the day: over many shows a clear round in
 // the qualifier starts later than none at all.
 let late=0,early=0,again=0;for(let seed=1;seed<9;seed++){const a=at('all',seed),big=W.bigOf(a.list),q=W.qualifierOf(a.list,big);a.y.visit!.next=q;a.d.enter(1);const t=K.ticket(a.c)!;let v=a.d.ridden(t.course,[],result(0,t.course.len/6.5))!;if(v.verdict.again)v=a.d.ridden(K.ticket(a.c)!.course,[],result(0,36))!
  again+=+!!S.learned(a.c)?.then;a.y.visit!.next=big;a.d.enter(1);late+=S.startOf(a.c)!.at;const b=at('grand',seed);K.onward(b.c);b.d.enter(1);early+=S.startOf(b.c)!.at}
 ok.ok(late>early*1.6,`${late} against ${early}`);ok.ok(again>4,'Mostly the big course asks the same somewhere: '+again)
}
ok.equal(T.lessonText({fence:3,part:1,down:3,of:23,asks:'plain'},'en'),'Fence 3A came down three times in 23 rounds. It is the way into the combination.')
for(const l of langs){clean(T.targetText({gone:0,clear:0},l));clean(T.targetText({gone:4,clear:1,time:41.2},l));clean(T.targetText({gone:4,clear:1},l));for(const r of ['last','line','combination','spread','turn','plain'] as const)clean(T.lessonText({fence:9,part:2,down:3,of:30,asks:r,strides:4,then:{fence:4,day:4}},l))}
ok.ok(reasonOf(asks(courseOf(shows[0],2,classes(shows[0])[0],0)).at(-1)!)==='last')
console.log('A warm-up settles, the opening class shows the fence, the qualifier decides who starts last')
