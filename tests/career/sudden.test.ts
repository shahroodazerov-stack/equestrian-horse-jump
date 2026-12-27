// Something nobody saw coming: how often, never twice in a season, always with a choice
// that does what it says, and something of it comes back. And the rides at home: a reason
// from the last show, a goal, and a gift for one show. Run: npx tsx tests/career/sudden.test.ts
import {strict as ok} from 'node:assert'
import {places,calendar} from '../../content/season-plan'
import {odds,words,type Odd} from '../../content/season-sudden'
import {counted,homeCourse,homeRide,needs,tries} from '../../content/exercises'
import {goal,gives,why,type Cause} from '../../content/season-training'
import {Happens as H} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {classes} from '../../web/contest'
import * as K from '../../web/career'
import * as U from '../../web/career/sudden'
import {drilled,drills,gift,session,trained} from '../../web/career/training'
import {today} from '../../web/career/showday'
import {desk,join} from '../../web/career/desk'
import {blank,type Fact,type Round} from '../../web/career/facts'
import {pull} from '../../tools/career/pull'
import {atHome} from '../../tools/career/play'
import {checked,fresh} from '../../web/vault'

const langs=['en','de'] as const,plain=(t:string,most=14)=>{ok.ok(t.length>2&&!/undefined|NaN|!|\?|—|–|…|\{/.test(t),t);ok.ok(t.split(/\s+/).length<=most,t)}
// --- Words --------------------------------------------------------------------------------
const bits={name:'PRATES',horse:'Rowan Ledger',own:'Paperboat',sum:500,city:'Basel',stars:3,weeks:1,of:22,day:'Saturday',extra:90,foe:'LIND'}
for(const l of langs)for(const k of odds){const w=words(k,bits,l);plain(w.text,12);ok.ok(w.choices.length>1&&w.choices.length===w.after.length);for(const q of w.choices){plain(q.say,6);if(q.note)plain(q.note,7)}for(const t of w.after)plain(t,12)}
// --- The ride at home ----------------------------------------------------------------------
// What counts as right is Riding's and is tried in tests/training/exercises.test.ts.
for(const k of drills){
 const c=homeRide(k,130);ok.equal(homeCourse(c.id)?.g.length,c.g.length,'A stored ride finds its ring again');ok.ok(k in gift&&needs[k]>2&&needs[k]<=tries)
 ok.equal(counted(k,c,atHome(c,()=>true) as never),tries,k);ok.equal(counted(k,c,atHome(c,()=>false) as never),0,k+' is not a present')
 for(const l of langs){plain(goal(c.name,needs[k],tries,l),12);plain(gives(k,'Paperboat',l),13)}
 ok.deepEqual(drilled(neutral,{k,at:5}),neutral,'Not reached is a ride and nothing else');ok.ok(Object.values(gift[k]).every(n=>n!>0))
}
for(const l of langs)for(const k of ['oxer','double','upright','home','water','stop','out','slow'] as Cause[])plain(why(k,{n:2,city:'Rome',time:.42},l),12)
const found=(seed=5)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed}),m=blank();join(c,m);return {c,m,y:c.state!,d:desk(c,m)}}
{const {c,m,y,d}=found(),h=y.horses[0],now=K.now(c);ok.equal(session(c,m,1),undefined,'No show, no reason')
 const f:Round={k:'round',at:now-1,place:'rome',level:0,cls:'clock',tall:120,stage:0,h:1,fresh:90,end:1,faults:8,time:60,limit:70,rails:[{n:3,kind:'oxer'},{n:7,kind:'oxer'}]};m.facts.push({...f,rails:undefined});ok.equal(session(c,m,1),undefined,'A clear round is no reason either');m.facts.push(f)
 const s=d.session(1)!;ok.equal(s.why,'2 rails down at the wide fences in Rome');ok.ok(s.id.startsWith('oxer'));ok.equal(s.need,4);ok.equal(d.session(9),undefined)
 const was=h.fresh=80,events=atHome(s.course,()=>true),out=d.trained(1,s.id,events)!;ok.ok(out.done&&out.gives);ok.ok(h.fresh<was&&h.fresh>was-7);ok.deepEqual(out.facts.map(f=>f.k),['drill']);ok.equal(d.session(1),undefined,'Once');ok.equal(trained(c,m,1,s.id,events),undefined)
 // It goes into the next show and is gone after it.
 const at=calendar(1).find(s=>s.week===y.week+1&&!s.level&&!places[s.place].land);K.endWeek(c);if(at&&at.week===y.week){const before=K.bodyOf(y,h).power;ok.equal(K.arrive(c,at.id,[1]),'');while(!K.eligible(y,classes(at)[y.visit!.next]).length)K.skip(c);ok.equal(K.enter(c,1),'');ok.equal(today(c)!.mount.power,Math.min(100,before+gift.oxer.power!));ok.deepEqual(checked(JSON.parse(JSON.stringify({...fresh(),career:c}))).career.state!.horses[0].drill,h.drill);delete y.visit!.live;K.endWeek(c);ok.equal(h.drill?.ok,undefined);ok.ok(h.drill)}else ok.fail('a show for it')}
// --- Every one of them, and what it does ---------------------------------------------------------
const facts:Fact[]=[];let shows=0,odd=0,rides=0,many=0
for(const [level,seed] of [['fair',4],['fair',5],['strong',9]] as const){const q=pull(level,seed,3);shows+=q.shows;odd+=Object.values(q.odd).reduce((a,b)=>a+b,0);rides+=Object.values(q.drills).reduce((a,b)=>a+b[0],0);ok.equal(q.twice,0,'Never twice in a season');for(const t of q.said)ok.ok(!/undefined|NaN/.test(t),t);many+=Number(Object.keys(q.odd).length>4);ok.ok(Object.keys(q.odd).length>3,'More than half of them come in three years');ok.ok(rides>10)}
// At least five of the six come in eleven careers of twelve.
ok.ok(many>1,'Most of them come in three years');ok.ok(odd/shows>.15&&odd/shows<.35,'About one show in four: '+(odd/shows).toFixed(2))
// By hand, at one show after the other: the same save says the same, and each answer changes what it names.
const seen=new Set<Odd>()
for(let seed=1;seed<60&&seen.size<5;seed++){
 const {c,m,y,d}=found(seed);y.licence=3;c.cash=4e4;Object.assign(y.horses[0],{grade:145,scope:150});for(let i=0;i<3;i++)y.log.push({s:1,w:1,p:'rome',l:0,k:'clock',h:120,o:'Paperboat',n:5,of:30,f:0,t:60,e:0,q:0})
 const s=calendar(1).find(s=>s.week>11&&s.level===1&&classes(s).some(k=>k.seats)&&!places[s.place].indoor)!;y.week=s.week;d.arrive(s.id,[1]);const v=y.visit!,q=v.odd;if(!q||seen.has(q.id))continue
 const again=checked(JSON.parse(JSON.stringify({...fresh(),career:c}))).career;ok.deepEqual(U.sudden(again,m,'arrive'),U.sudden(c,m,'arrive'),'Opening it again changes nothing')
 if(q.when==='arrive'){
  seen.add(q.id);const w=d.sudden('arrive')!,n=y.horses.length,fresh0=y.horses[0].fresh,out=d.decide(w.id,q.id==='storm'?1:0);facts.push(...out.facts);ok.ok(out.text);ok.equal(d.sudden('arrive'),undefined,'Said once')
  if(q.id==='ride'){const g=y.horses.at(-1)!;ok.equal(y.horses.length,n+1);ok.equal(g.guest,q.who);ok.equal(K.housed(y),n);ok.ok(v.horses.includes(g.id));ok.ok(!v.line.riders.includes(q.who!));for(let i=0;i<9;i++)K.skip(c);d.endWeek();ok.equal(y.horses.length,n,'and goes home again');ok.ok(!m.facts.some(f=>f.k==='trade'),'Nobody bought anything')}
  if(q.id==='storm'){ok.ok(y.horses[0].fresh>fresh0-1);ok.match(K.classOpen(c,s,classes(s)[q.i!]),/Cancelled/)}
  if(q.id==='groom')ok.ok(y.horses[0].fresh<fresh0&&y.later?.length===1)
 }else if(q.id==='shoe'){
  seen.add(q.id);while(v.next<q.i!){if(K.enter(c,1)===''){while(K.ticket(c))K.ridden(c,{status:1,score:0,time:50,tired:.1})}else K.skip(c)}
  if(K.enter(c,1)){seen.delete(q.id);continue}
  const w=d.sudden('before')!;ok.equal(w.choices.length,3);d.decide('shoe',0);ok.equal(v.live!.at,v.live!.rows.length,'Last to go')
 }
}
// Whoever is led out for good at a show has not been sold there, whatever was said before.
for(const last of [false,true]){
 const {c,m,y}=found(3),s=calendar(1).find(s=>s.week>11&&s.level===1)!;y.horses.push(K.newHorse(7,2,1,{name:'Second One'}));y.week=s.week;y.licence=3;c.cash=4e4;desk(c,m).arrive(s.id,[1])
 y.visit!.sale={h:1,n:50000,to:y.world.riders[0].id};if(last)y.last=[{h:1,show:s.id,season:1,done:1}] as never;ok.equal(!!U.sold(c),!last);ok.equal(y.horses.some(h=>h.id===1),last)
}
ok.ok(seen.size>2,'Seen by hand: '+[...seen]);ok.ok(facts.every(f=>f.k==='odd'&&places[f.place]))
console.log('Nobody saw it coming, and it holds.',[...seen],(odd/shows).toFixed(2))
