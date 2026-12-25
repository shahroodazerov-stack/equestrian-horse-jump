// The big arena ahead: what stands on the page of the week is what opens the door. The good
// rounds that are asked for are ridden, the place and the wins are taken, and then the arena
// that was named lets the rider in.
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {classes,pointsOf} from '../../web/contest'
import {blank} from '../../web/career/facts'
import {desk,join} from '../../web/career/desk'
import {propose} from '../../web/career/plan'
import {road} from '../../web/career/road'
import {placed} from '../../web/career/prospect'
import {ahead as onBoard} from '../../web/yard/board'
import {daysAtHome} from '../../web/career/home/days'
import {calendar,places,showOf} from '../../content/season-plan'

const whole=(t:string)=>ok.ok(t.length>5&&!/undefined|NaN|\{|\[object/.test(t),t),seen=new Set<string>(),had:string[]=[]
let rounds=0
for(let seed=1;seed<=5;seed++){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000,[],{}),m=blank();join(c,m);const y=c.state!,d=desk(c,m)
 const plan=()=>propose(c,m),way=()=>{const p=plan(),q=p.stops.find(q=>q.week>=y.week);return road(c,m,p,q&&showOf(1,q.show))}
 const first=way()!;ok.equal(first.k,'licence');ok.equal(first.show.level,1);ok.ok(first.show.week>y.week)
 // --- The licence: as many good rounds as the page asks for, and not one more ---
 let left=parseInt(first.far)
 for(const show of calendar(1)){
  if(K.licensed(y)||show.level||places[show.place].land)continue
  y.week=show.week;y.cash=1e6;for(const h of y.horses){h.fresh=100;delete h.hurt;delete h.shaken}
  if(d.arrive(show.id,y.horses.map(h=>h.id)).why)continue
  const list=classes(K.visiting(c)!)
  for(;;){
   K.onward(c);const v=y.visit!,k=list[v.next];if(!k||K.licensed(y))break
   const h=K.eligible(y,k)[0];if(!h||d.enter(h.id)){K.skip(c);continue}
   // One rail down in every first round: a good one, and no jump-off for it.
   for(let t=K.ticket(c);t&&y.visit?.live;t=K.ticket(c)){K.ridden(c,{status:1,score:4,time:t.course.len/6} as never);if(!t.stage){rounds++;const now=road(c,m,plan());const n=K.licensed(y)?0:parseInt(now!.far);ok.ok(n<=left,`${n} after ${left}`);if(k.tall>=h.grade-15)left=n}}
  }
  delete y.visit
 }
 ok.ok(K.licensed(y));ok.equal(left,0)
 ok.ok(K.admission(c,first.show).open,'The arena that was named is open')
 // --- The ranking, door by door ---
 const h=y.horses[0];h.grade=h.scope=160;h.age=11;h.fresh=100;y.week=12;y.p=[]
 for(let i=0;i<60;i++){
  const next=calendar(1).find(s=>s.week===y.week+i%3+1&&K.admission(c,s).open&&s.level&&classes(s).some(k=>k.kind==='grandprix')),q=road(c,m,plan(),next);if(!q)break
  ok.notEqual(q.k,'licence');whole(q.to);whole(q.far);whole(q.how);seen.add(q.k);if(!had.some(t=>t.includes(': '+q.far+'.'))){had.push(`${q.to}: ${q.far}. ${q.how}`)}
  if(q.k==='open')break
  const gate=K.gates[q.show.level],wins=/^(\d+) Grand Prix wins?$/.exec(q.far),place=/^(\d+)\w\w or better/.exec(q.far)??(/^A win/.test(q.far)?['','1']:undefined)
  if(q.k==='invited')ok.equal(q.show.level,next!.level+1)
  if(place){const k=classes(next!).find(k=>k.kind==='grandprix')!,at=(n:number)=>placed(c,pointsOf(k,n));ok.ok(at(+place[1])<=gate);ok.ok(!pointsOf(k,+place[1]+1)||!at(+place[1]+1)||at(+place[1]+1)>gate,'and one place lower is not enough')}
  if(wins)ok.ok(+wins[1]>1)
  y.p.push(K.now(c)*10000+(i%2?150:420))
 }
 // --- A horse that can't follow ---
 for(let i=0;i<20;i++)y.p.push(K.now(c)*10000+1500);h.grade=130;h.scope=160
 const q=road(c,m,plan())!;ok.equal(q.k,'horse');whole(q.how);seen.add(q.k);had.push(`${q.to}: ${q.far}. ${q.how}`)
 // Whoever said Aachen on the first day hears of Aachen.
 h.grade=160;m.dream='aachen';ok.match(road(c,m,plan())!.to,/Aachen/)
 ok.deepEqual(daysAtHome(c,h),[],'Without a plan there is nothing on the board')
}
ok.deepEqual([...seen].sort(),['horse','invited','open','rank'].filter(k=>seen.has(k)).sort());ok.ok(seen.has('rank')&&seen.has('open'))
if(process.argv.includes('-v'))console.log(had.join('\n'))
console.log(`${rounds} rounds to five licences, and every door opened when it was said to`)
// The place in the world on Sunday evening is asked of a copy of the week: the same one that
// stands there on Monday, and asking changes nothing.
{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:9},60000,[],{}),y=c.state!;y.licence=3;y.week=12;for(let i=0;i<9;i++)y.p.push((K.now(c)-3)*10000+400)
 for(let i=0;i<6;i++){const was=JSON.stringify(y),on=structuredClone(c);K.endWeek(on);const said=K.rankOf(on);ok.equal(JSON.stringify(y),was);K.endWeek(c);ok.equal(K.rankOf(c),said)}
}
// The board in the stable has the ride of the week on its day, under the name it has on the
// page of the week, and a week without one has none.
{
 let had=0,without=0
 for(let seed=1;seed<=4;seed++){
  const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000,[],{}),m=blank();join(c,m);const y=c.state!,d=desk(c,m);y.memory=m
  for(let i=0;i<9;i++){
   const p=y.plan=propose(c,m),h=y.horses[0];h.fresh=100;delete h.hurt
   const due=(d.weeks(p,false)?.list??[]).filter(e=>e.week===y.week&&e.k!=='show'),own=daysAtHome(c,h),board=onBoard(c,h).days
   ok.deepEqual(own.map(q=>q.day),due.map(e=>(e.day+6)%7));for(const q of own){whole(q.name);ok.equal(board[q.day].own,q.name)}
   ok.equal(board.filter(q=>q.own).length,own.length);if(own.length)had++;else without++
   const next=p.stops.find(q=>q.week===y.week);if(next&&!d.arrive(next.show,[h.id]).why)while(y.visit!.next<classes(K.visiting(c)!).length)K.skip(c)
   d.endWeek()
  }
 }
 ok.ok(had>3&&without>3,`${had} weeks with a ride, ${without} without`)
}
