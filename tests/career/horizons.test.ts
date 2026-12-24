// The line before Sunday and the three goals: who rides the Grand Prix, what is left for
// the others, and that there is always something to reach, in numbers, in both languages.
// Run: npx tsx tests/career/horizons.test.ts
import {strict as ok} from 'node:assert'
import {calendar,places} from '../../content/season-plan'
import {classes,seats as chairs,type Row} from '../../web/contest'
import * as K from '../../web/career'
import {lineIn,seats,starts} from '../../web/career/cut'
import {horizons,type Goal} from '../../web/career/horizons'
import {bigOf,chosen,qualifierOf} from '../../web/career/weekend'
import {blank} from '../../web/career/facts'
import {scales} from '../../web/career/showday'
import {play} from '../../tools/career/play'
import {checked,fresh} from '../../web/vault'

// --- Where there is a line ---------------------------------------------------------------
let lines=0
for(const s of calendar(1)){
 const list=classes(s),l=lineIn(list);ok.equal(!!l,s.level>0&&!places[s.place].land&&list.some(k=>k.kind==='grandprix')&&!s.legs.some(q=>q==='nations'||q==='nationsFinal'),s.id)
 if(!l)continue
 lines++;ok.equal(l.seats,chairs[s.level]);ok.ok(l.from.length>0&&l.from.length<3);ok.equal(list[l.back].day,4);ok.ok(list[l.back].tall<list[l.i].tall);ok.equal(qualifierOf(list,l.i),l.from.at(-1))
 ok.ok(chosen(list,l.from.at(-1)!,'grand'),'Whoever only wants the Grand Prix rides what leads to it');ok.equal(bigOf(list,i=>i!==l.i),l.back,'and has another Sunday if it goes wrong')
}
ok.ok(lines>60)
// The better of two places counts. The second is out of the first class and third in the other.
{const s=calendar(1).find(s=>classes(s).some(k=>k.seats)&&lineIn(classes(s))!.from.length===2)!,list=classes(s),l=lineIn(list)!,row=(id:number,f:number,t:number,out=0):Row=>({id,h:'',r:[[f,t,out,t]]}),a=[row(1,0,50),row(2,0,60,1),row(3,4,50),row(4,8,50)],b=[row(1,8,70),row(2,0,72),row(3,4,71),row(4,12,72)]
 const board=seats(list,l,j=>j===l.from[0]?a:b);ok.deepEqual(board.map(q=>[q.id,q.best]),[[2,1],[1,1],[3,2],[4,3]].sort((p,q)=>board.findIndex(o=>o.id===p[0])-board.findIndex(o=>o.id===q[0])));ok.equal(board.at(-1)!.id,4)
 ok.deepEqual(starts(list,l.i,[4,3,2,1],j=>j===l.from[0]?a:b),[4,3,2,1]);ok.deepEqual(starts(list,l.back,[4,3,2,1,9],j=>j===l.from[0]?a:b),[9],'Who has no place rides the other class');ok.equal(starts(list,l.from[0],[1],()=>a),undefined)}
// --- Goals over whole careers ---------------------------------------------------------------
const good=(g:Goal|undefined,l:'en'|'de')=>{if(!g)return;ok.ok(!/undefined|NaN|!|\?|—|–|\.\.\.|…/.test(g.text),g.text);ok.ok(g.text.split(/\s+/).length<=(l==='de'?15:13),g.text);for(const n of [g.have,g.need])ok.ok(n===undefined||Number.isFinite(n),g.text);if(g.line){ok.ok(g.line.at>0&&g.line.you>=0);for(const q of [g.line.ahead,g.line.behind])ok.ok(!q||q.name.length>2&&q.team.length===3&&q.by>=0,g.text)}}
let missed=0,starred=0,none=0,starting=0,weeks=0;const seen=new Set<string>()
for(const [level,seed] of [['weak',4],['fair',9]] as const)play({level,seed,seasons:2,on:{
 gate(at,t){starting++;for(const l of ['en','de'] as const){const h=horizons(at.career,at.memory,'start',l);ok.ok(h.round||t.cls.kind==='nations',t.cls.name+' has something to beat');for(const g of [h.round,h.weekend,h.season])good(g,l)}
  const v=at.career.state!.visit!;if(t.cls.seats&&v.cut)ok.ok(v.live!.rows.length<t.cls.seats,'Not more than the seats, with you');if(t.cls.back)ok.ok(!K.sunday(at.career)!.in)},
 result(_,at){for(const l of ['en','de'] as const){const h=horizons(at.career,at.memory,'after',l);good(h.round,l);good(h.weekend,l);good(h.season,l);if(h.weekend)seen.add(h.weekend.text.replace(/[\d.,]+|[A-ZÄÖÜ]{3,}/g,'#').slice(0,18))}},
 leave(at,s){const q=K.sunday(at.career),v=at.career.state!.visit!,list=classes(s);if(!q||!v.done.some(d=>d))return;starred++;ok.ok(q.over);const gp=list.findIndex(k=>k.seats),back=list.findIndex(k=>k.back);if(!q.in){missed++;ok.equal(v.done[gp],null);ok.ok(K.classOpen(at.career,s,list[gp]).length>5)}else ok.equal(v.done[back],null)},
 week(_,at){weeks++;const h=horizons(at.career,at.memory,'week');if(!h.season)none++;else good(h.season,'en')}}})
console.log({starting,starred,missed,weeks,none,seen:seen.size})
ok.ok(missed>0&&missed<starred*.45,'It can be missed, and mostly is not');ok.ok(none<weeks*.03,'There is something to reach in the season');ok.ok(seen.size>3)
// --- One show by hand ---------------------------------------------------------------------------
{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),y=c.state!,s=calendar(1).find(s=>s.level===1&&lineIn(classes(s)))!,list=classes(s),l=lineIn(list)!
 y.licence=3;y.week=s.week;y.horses[0].grade=150;y.horses[0].scope=150;c.cash=9e4
 ok.equal(scales(c,s,[1])[0].classes,2);ok.ok(!K.classOpen(c,s,list[l.i])&&K.classOpen(c,s,list[l.back]),'Before the show the Grand Prix is open and the other one is not')
 ok.equal(K.arrive(c,s.id,[1]),'');const at=y.visit!;ok.equal(at.cut,1);ok.ok(at.paid!>0)
 // A visit from before there was a line rides as it was begun.
 const old=JSON.parse(JSON.stringify({...fresh(),career:c})),v=old.career.state.visit;delete v.cut;delete v.paid;v.done.pop();const then=checked(old).career;ok.equal(then.state!.visit!.done.length,list.length)
 for(const x of [c,then]){while(x.state!.visit!.next<l.i)K.skip(x)}
 ok.equal(K.classOpen(then,s,list[l.i]),'');ok.ok(K.classOpen(then,s,list[l.back]));ok.ok(K.classOpen(c,s,list[l.i]),'No result, no Sunday');ok.equal(K.classOpen(c,s,list[l.back]),'');ok.ok(!K.enter(then,1));ok.ok(then.state!.visit!.live!.rows.length>chairs[1])
 while(at.next<l.back)K.skip(c);ok.equal(K.enter(c,1),'');const field=at.live!.rows.map(q=>q.id),all=K.sunday(c)!.list.slice(0,chairs[1]).map(q=>q.id);ok.ok(field.length>4&&!field.some(id=>all.includes(id)),'Nobody rides both')}
// With nothing on the lorry that is ready for 1.30 m the season asks for the way there, and
// not for a round that none of today's classes can bring.
{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),h=c.state!.horses[0];h.grade=125;h.good=0;ok.match(horizons(c,blank(),'show').season!.text,/to 1\.30/);h.grade=130;ok.match(horizons(c,blank(),'show').season!.text,/licence/)}
// The table of a tour on a Sunday evening has the points of that Sunday in it, as the
// table of the next morning has, and the page of the week says a score once.
{
 let evenings=0,before=0,place=0
 play({seed:6,level:'strong',seasons:1,on:{leave({career:c}){
  const y=c.state!,old=JSON.stringify(y.tours);for(const t of ['bronze','silver','gold'] as const){
   const now=K.tourToday(y,t).find(q=>!q.id)?.points??0,was=K.tourTable(y,t).find(q=>!q.id)?.points??0;ok.ok(now>=was);if(now>was){evenings++;before=now;place=t==='bronze'?1:t==='silver'?2:3}}
  ok.equal(JSON.stringify(y.tours),old,'Looking changes nothing')
 },week(_,{career:c,memory:m}){
  // After the last week of a year the tours begin again.
  const y=c.state!;if(c.season>1)place=0;if(place){ok.equal(K.tourToday(y,(['bronze','silver','gold'] as const)[place-1]).find(q=>!q.id)!.points,before,'The next morning says the same');place=0}
  ok.ok(!/^Against /.test(horizons(c,m,'week').season?.text??''),'The rival has a line of their own')
 }}})
 ok.ok(evenings>2,evenings+' evenings with points')
}
console.log('The horizons hold.')
