// The first weekend of a career: who keeps to the line and when, the first round that may be
// ridden again, the evening in Paris, and the first clear round.
// Run: npx tsx tests/career/start.test.ts
import {again,inLane} from '../../content/season-again'
import {parisAgain} from '../../web/career/foe'
import {strict as ok} from 'node:assert'
import {packAssists} from '../../content/ride-events'
import {coreAt} from '../../tools/career/saddle'
import * as K from '../../web/career.ts'
import {blank} from '../../web/career/facts'
import {desk} from '../../web/career/desk'
import {firstShow,sound} from '../../web/career/onward'
import {today} from '../../web/career/showday'
import {dayOne,dayTwo,evening,onceMore,theirs,waiting} from '../../web/career/start'
import {classes} from '../../web/contest'
import {defaults} from '../../web/controls'
import type {Evening} from '../../web/evening'
import {presetAids,setAids,steer} from '../../web/interface/aids'
import {nightAids} from '../../web/interface/first-class'
import {groundOf} from '../../web/ride/ground'
import {Run} from '../../web/run'
import {firstClear,fromCareer,inCareer} from '../../web/show/honour/when'
import {calls,shots} from '../../web/show/honour/calls'
import {approach} from '../../web/stride'
import {checked,fresh} from '../../web/vault'
import {firstHome,nightOf} from '../../web/yard/homecoming/rules'
import {Beginner} from '../interface/beginner'

const clock=(t:number)=>t.toFixed(2),copy=<X,>(x:X):X=>JSON.parse(JSON.stringify(x)) as X
const paris:Evening={look:2,horse:'Dakota',place:2,of:12,faults:0,time:62.4,off:{faults:0,time:35.82},rival:{name:'Theo Berger',team:'GER',horse:'Kestrel',faults:0,time:61,off:{faults:0,time:35}},at:1000}
function begun(seed=5,night?:Evening,name='New Rider'){
 const c=K.found({name,team:'GRE',rider:0,look:2,horse:'Dakota',hard:1,level:50,seed},0,undefined,{},night),m=blank(),d=desk(c,m),s=firstShow(c)!
 while(c.state!.week<s.week)d.endWeek()
 sound(c,m);const h=c.state!.horses[0].id;return {c,d,s,h,list:classes(s),arrive(){d.arrive(s.id,[h]);d.enter(h)}}
}
const rides=(c:K.Career,score:number,status=1)=>K.ridden(c,{status,score,time:50,tired:0})
// --- The days ----------------------------------------------------------------------
{
 const o=begun();o.arrive();const {c,h,list}=o,v=c.state!.visit!;ok.equal(v.first,1)
 ok.ok(list[0].day<list[v.live!.i+1].day,'The show has a class on the first day and one on the next');ok.ok(dayOne(c)&&!dayTwo(c))
 const old=copy(c);delete old.state!.visit!.first;ok.ok(!dayOne(old)&&!dayTwo(old)&&!onceMore(old,3)&&K.ticket(old),'A visit from an older save goes on as it was')
 // It outlives the save, and what is no flag does not.
 const kept=K.checkedState(copy(c.state!));ok.equal(kept.visit!.first,1);const bad=copy(c.state!);(bad.visit as {first:unknown}).first=4;ok.throws(()=>K.checkedState(bad))
 const first=rides(c,8);ok.ok(first&&!first.again);K.onward(c);const now=c.state!.visit!;if(!now.live)K.enter(c,h)
 ok.ok(now.live&&list[now.live.i].day>list[0].day);ok.ok(dayTwo(c)&&!dayOne(c),'From the next day the player steers')
}
// --- Once more, as if nothing had been --------------------------------------------------
{
 const o=begun();o.arrive();const {c}=o
 for(const s of [2,3,4,5,8])ok.ok(onceMore(c,s),'status '+s);for(const s of [0,1,6])ok.ok(!onceMore(c,s),'status '+s)
 const rows=copy(c.state!.visit!.live!),log=c.state!.log.length;c.state!.visit!.struck=1
 ok.deepEqual(copy(c.state!.visit!.live),rows);ok.equal(c.state!.log.length,log);ok.ok(K.ticket(c)&&dayOne(c)&&!onceMore(c,4),'It is still entered, and once only')
 ok.equal(K.checkedState(copy(c.state!)).visit!.struck,1);rides(c,0,4);ok.equal(c.state!.log.length,log+1);ok.ok(!c.state!.visit!.live||!onceMore(c,4))
}
// --- Paris -----------------------------------------------------------------------------
for(let seed=1;seed<13;seed++){
 const a=begun(seed),b=begun(seed,paris),y=b.c.state!,id=y.paris!.id!;ok.ok(id,'seed '+seed);ok.equal(a.c.state!.paris,undefined)
 ok.equal(K.nameOf(y,id),'Theo Berger');ok.deepEqual(y.world.riders.filter(q=>q.n!=='Theo Berger').map(q=>q.id),y.world.riders.filter(q=>q.id!==id).map(q=>q.id),'One and only one')
 const plain=copy(y);delete plain.paris;for(const s of [plain,a.c.state!])for(const q of s.world.riders)if(q.id===id)q.n='';ok.deepEqual({...plain,started:0},{...copy(a.c.state!),started:0},'Nothing else in the world changes')
 b.arrive();a.arrive();const l=y.visit!.live!,row=l.rows.findIndex(q=>q.id===id);ok.ok(row>=0,'He rides on the first day');ok.ok(row<l.at,'and before you');ok.equal(new Set(l.rows.map(q=>q.id)).size,l.rows.length)
 const his=theirs(b.c);ok.equal(!!his,!l.rows[row].r[0][2]);if(his)ok.deepEqual([his.name,his.faults],['Theo Berger',l.rows[row].r[0][0]]);ok.equal(theirs(a.c),undefined)
 const foe=(c:K.Career)=>c.state!.visit!.line.foe;ok.equal(foe(b.c),foe(a.c),'The rival of the story stays who it was')
 const line=evening(b.c,clock);ok.match(line,/^You were 2nd in Paris, 0\.82 s behind Theo Berger, who .+\.$/);ok.equal(evening(a.c,clock),'')
 ok.deepEqual(K.checkedState(copy(y)).paris,copy(y.paris))
 // Whoever has ridden before you waits in the lane: he after an evening in Paris, Luana without one, and only once.
 const his_=waiting(b.c),hers=waiting(a.c);ok.equal(his_?.name,his?'Theo Berger':undefined);if(his_)ok.deepEqual([his_.word,his_.time],[inLane.they,l.rows[row].r[0][1]]);if(hers)ok.deepEqual([hers.name,hers.word],['Luana Prates',inLane.luana])
 l.me.push([0,50,0] as never);ok.equal(waiting(b.c),undefined);l.me.pop()
 // He has something to say once both have ridden, and only after the very first class.
 ok.equal(parisAgain(b.c,[{row:{id:0},place:9},{row:{id},place:3}]),undefined);y.log.push({} as never);const said=parisAgain(b.c,[{row:{id:0},place:9},{row:{id},place:3}])!;ok.equal(said.name,'Theo Berger');ok.ok(again['they.they'].includes(said.text))
 ok.ok(again['they.you'].includes(parisAgain(b.c,[{row:{id:0},place:1},{row:{id},place:3}])!.text));ok.equal(parisAgain(a.c,[]),undefined);y.log.pop()
}
{
 const say=(e:Partial<Evening>)=>{const o=begun(3,{...paris,...e});o.arrive();return evening(o.c,clock)}
 ok.match(say({place:1}),/^You won in Paris, 0\.82 s in front of Theo Berger, who/)
 ok.match(say({place:3,faults:8,off:undefined,rival:{...paris.rival!,faults:4,off:undefined}}),/^You were 3rd in Paris, one rail behind Theo Berger/)
 ok.match(say({place:4,off:undefined}),/^You were 4th in Paris behind Theo Berger/,'Different rounds are not set beside each other')
 ok.match(say({place:0,off:undefined}),/^Theo Berger got round in Paris and/);ok.equal(say({rival:undefined}),'')
 // Whoever is called like the rider of the evening does not meet himself.
 const o=begun(3,paris,'Theo Berger');ok.equal(o.c.state!.paris!.id,undefined);o.arrive();ok.equal(evening(o.c,clock),'')
 // In the save it is optional, and what cannot be read is left out.
 ok.equal(checked({...fresh(),night:{look:'x'}} as never).night,undefined);ok.deepEqual(checked({...fresh(),night:paris} as never).night,paris);ok.equal('night' in checked(fresh())&&checked(fresh()).night!==undefined,false)
}
// --- The line --------------------------------------------------------------------------
// Who gets it is asked in tests/interface/first-friday.test.ts. Here it is ridden.
{
 const o=begun(2);o.arrive();const t=K.ticket(o.c)!,course=K.rideOf(o.c,t),day=today(o.c)!,{line,marks,...aids}=presetAids.club as never as Record<string,never>,help=packAssists(aids as never,day.version);void line;void marks
 const run=new Run(coreAt(day.version),course,t.horse.look%3,help,day.fatigue,0,undefined,{...day,ground:groundOf(course,day.version)} as never),st=run.s;{const lent={...defaults};setAids(lent,nightAids);steer(run,lent)}
 const b=new Beginner(3,1,true);b.input.ups=()=>Math.max(1,3-st[5]);b.input.halted=()=>st[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:aids,target:st[5],air:st[19]>=0,country:false,own:true}) as never
 while(!run.finished&&st[0]<120*200){b.look(st[0]/120,{line:'',near:approach(course,st),target:st[25]<0?0:st[24],alone:true},course,st);const cmd=b.input.read(0);cmd[6]=help;cmd[0]=0;if(st[0]%120===60&&st[5]<3)cmd[5]=1;run.step(cmd)}
 ok.ok(run.finished,'He comes home without one touch of the reins');const rec=run.finish();ok.equal(rec.result.status,1);ok.ok(rec.follow);ok.equal(rec.help,help,'The help is written down as it was')
 const again=new Run(coreAt(rec.version),course,rec.horse,rec.help,rec.fatigue,rec.start,rec);for(const q of rec.steps)again.step(q);const twice=again.finish();ok.equal(twice.hash,rec.hash,'The replay is the same ride');ok.deepEqual(twice.result,rec.result)
}
// --- The walk home, and the lap ---------------------------------------------------------
{
 const o=begun();o.arrive();ok.ok(!firstHome(o.c));rides(o.c,12);const c=o.c;c.state!.visit!.live=undefined
 ok.ok(firstHome(c),'However small');ok.equal(nightOf(c)?.horse.id,o.h);const later=copy(c);later.state!.log.unshift({...later.state!.log[0],w:later.state!.log[0].w-1});ok.equal(nightOf(later),undefined,'A second small show has none')
 ok.equal(firstClear(c),undefined)
}
{
 let alone=0;for(let seed=1;seed<30;seed++){
  const o=begun(seed);o.arrive();
  // Clear, and only just within the time: others were faster.
  K.ridden(o.c,{status:1,score:0,time:K.ticket(o.c)!.course.limit-.3,tired:0});const h=inCareer(o.c),with_=fromCareer(o.c);ok.ok(h,'The first clear round has a lap');if(with_){ok.deepEqual(h,with_);continue}
  alone++;ok.ok(h.alone&&h.in.length===1&&h.in[0].you&&h.in[0].place>3);ok.deepEqual(calls(h,()=>1),[]);ok.deepEqual(shots(h,[]).map(q=>q.shot),['you']);ok.match(h.lines[0],/clear for the first time\.$/)
  const twice=copy(o.c);twice.state!.log.push({...twice.state!.log.at(-1)!});ok.equal(firstClear(twice),undefined,'once')
 }
 ok.ok(alone>5,String(alone))
}
console.log('the first weekend: days, once more, Paris, the line, the way home and the lap ok')
