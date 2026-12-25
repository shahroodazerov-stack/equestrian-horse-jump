// A weekend that was begun before the place had its drawn courses ends on the old ones: the
// rounds, the jump-off, the warm-up and the times of the others. What was ridden there is
// remembered with the fences that stood there, and the next weekend is on the new ones.
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {asBegun,classes,courseOf,hasDrawn} from '../../web/contest'
import {blank,type Round} from '../../web/career/facts'
import {desk,join} from '../../web/career/desk'
import {courseFor,spots} from '../../web/career/memory'
import {ringOf} from '../../web/career/weekend'
import {weekend} from '../../web/interface/weekend'
import {calendar,places} from '../../content/season-plan'
import {isDrawn} from '../../content/drawn'
import {courseAt} from '../../content/circuit'

let rounds=0,shows=0
const mean=(q:number[])=>q.reduce((a,b)=>a+b,0)/q.length
function ride(place:string,old:boolean){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:4},60000,[],{}),m=blank();join(c,m)
 const d=desk(c,m);let y=c.state!;const show=calendar(1).find(s=>s.place===place&&!s.legs.some(l=>/Final|championship/.test(l)))!
 y.licence=3;y.rep=100;y.invites.push({show:show.id,why:'Test'});while(y.week<show.week){delete y.visit;d.endWeek()}
 y.cash=1e6;for(const h of y.horses){h.fresh=100;h.grade=150;delete h.hurt}delete y.hurt
 const {why}=d.arrive(show.id,y.horses.map(h=>h.id));ok.ok(!why,place+': '+why);shows++
 ok.equal(y.visit!.drawn,1)
 // As the save of an earlier version has it. It is read again as when the game starts.
 if(old)delete y.visit!.drawn
 c.state=y=K.checkedState(JSON.parse(JSON.stringify(y)));ok.equal(y.visit!.drawn,old?undefined:1)
 const here=K.visiting(c)!,list=classes(here);ok.equal(here,K.visiting(c),'The same show each time it is asked for');ok.equal(!!here.before,old)
 ok.deepEqual(weekend(c)&&list.map(k=>k.kind),classes(show).map(k=>k.kind))
 const pace:number[]=[]
 for(let i=0;i<list.length;i++){
  K.onward(c);if(y.visit!.next!==i)continue
  const warm=ringOf(here,c.season,list[i]);if(warm)ok.equal(isDrawn(warm),!old,'The warm-up '+warm.id)
  const h=K.eligible(y,list[i])[0];if(!h||K.classOpen(c,here,list[i])||d.enter(h.id))continue
  for(let t=K.ticket(c);t&&y.visit?.live;t=K.ticket(c)){
   const {course}=t;if(list[i].kind!=='bars'){ok.equal(isDrawn(course),!old,course.id);ok.ok(courseAt(places[place].site!,course.id),'It can be ridden and found again')}
   const at=t.stage,cls=t.cls,said=d.ridden(course,[],{status:1,score:0,time:course.len/6.4} as never)!;rounds++
   ok.equal(said.round.drawn,isDrawn(course)?1:undefined);ok.equal(courseFor(said.round)?.id,courseOf(here,c.season,cls,at).id)
   ok.deepEqual(spots(courseFor(said.round)!),spots(course),'What stood there')
   if(said.result)ok.equal(said.result.drawn,said.round.drawn)
   // The others needed the time that this course takes.
   for(const q of said.verdict.rows)if(q.id&&q.r[at]&&!q.r[at][2]&&list[i].kind!=='phases')pace.push(course.len/q.r[at][1])
  }
 }
 ok.ok(pace.length>20);const v=mean(pace);ok.ok(v>5&&v<7.6,`${place}: the others ride at ${v.toFixed(2)} m/s`)
 for(const q of y.log)ok.equal(q.drawn,old?undefined:1)
 ok.ok(m.facts.some(f=>f.k==='round'&&(f as Round).drawn===(old?undefined:1)))
 // At home again, and there once more: the new ones.
 d.endWeek();ok.ok(weekend(c));const next=calendar(1).find(s=>s.place===place&&s.week>y.week)
 if(next){y.invites.push({show:next.id,why:'Test'});while(y.week<next.week){delete y.visit;d.endWeek()}y.cash=1e6;for(const h of y.horses){h.fresh=100;delete h.hurt}delete y.hurt;if(!d.arrive(next.id,[y.horses[0].id]).why)ok.ok(!K.visiting(c)!.before)}
}
for(const place of ['paris','geneva','aachen'])for(const old of [true,false])ride(place,old)
// A place without courses of its own knows no before.
const dublin=calendar(1).find(s=>!hasDrawn(s.place)&&!places[s.place].land)!;ok.equal(asBegun(dublin),dublin)
console.log(`${rounds} rounds on ${shows} weekends, begun before and after`)
