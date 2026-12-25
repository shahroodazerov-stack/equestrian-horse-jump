// The round once more beside the one in front: who that is, that it changes nothing of the
// class, that whoever is caught makes room, and that a save from before opens.
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {classes,standings} from '../../web/contest'
import {blank} from '../../web/career/facts'
import {desk,join} from '../../web/career/desk'
import {jobOf,placeWith,triesOf} from '../../web/career/home/rematch'
import {calendar} from '../../content/season-plan'

let offered=0,caught=0,none=0,jobs=0
for(let seed=1;seed<=6;seed++){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000,[],{})
 const m=blank();join(c,m)
 const d=desk(c,m),y=c.state!
 for(const show of calendar(c.season).slice(0,14)){
  y.week=show.week;y.cash=1e6;for(const h of y.horses){h.fresh=100;h.grade=150}
  if(d.arrive(show.id,y.horses.map(h=>h.id)).why)continue
  const list=classes(K.visiting(c)!)
  for(let i=0;i<list.length;i++){
   K.onward(c);const v=y.visit!;if(v.next!==i)continue
   const h=K.eligible(y,list[i])[0];if(!h||K.classOpen(c,K.visiting(c)!,list[i])||d.enter(h.id))continue
   for(let t=K.ticket(c);t&&y.visit?.live;t=K.ticket(c)){const k=(seed*7+i*3+t.stage)%5;K.ridden(c,{status:k===4?2:1,score:[0,4,0,8,0][k],time:t.course.len/(5.4+.2*k)} as never)}
   if(!y.visit!.done[i])continue
   const was=JSON.stringify(c.state),r=d.rematch(i)
   ok.equal(JSON.stringify(c.state),was,'Asking changes nothing')
   if(!r){none++;continue}
   offered++
   const rows=y.visit!.done[i]!.rows,me=rows.find(q=>!q.id)!,mine=me.r[r.stage],board=standings(list[i],rows),at=board.find(q=>!q.row.id)!
   for(const q of r.all){ok.ok(q.id,'Somebody else');if(at.place)ok.ok(q.place<at.place,'In front of you');if(!mine[2])ok.ok(q.faults<mine[0]||q.faults===mine[0]&&q.time<mine[1],'With the better round')}
   const job=jobOf(c,r);if(job){jobs++;ok.equal(job.want.time,r.who.time);ok.ok(!job.course.entry)}
   if(!mine[2]&&r.stage+1===r.cls.stages)ok.equal(placeWith(r,[mine[0],mine[1]]).place,at.place,'Your own round again is your own place')
   // Slower first, then faster than each of them in turn.
   const slow=d.rematched(r,{status:1,score:r.who.faults,time:r.who.time+.5});ok.equal(slow.won,0);ok.equal(d.rematch(i)!.who.id,r.who.id,'Whoever is not caught stays')
   ok.equal(d.rematched(r,{status:2,score:0,time:0}).won,0)
   let next=d.rematch(i),n=0,last=1/0
   while(next){const at_=next.all.findIndex(q=>q.id===next!.who.id);ok.ok(n<99);const went=d.rematched(next,{status:1,score:next.who.faults,time:next.who.time-.01});ok.equal(went.won,1);if(n)ok.ok(at_>=0);ok.ok((went.place??1)<=last);last=went.place??1;n++;next=d.rematch(i)}
   ok.ok(n>=1);if(!r.all.length)ok.fail();caught+=n
   ok.equal(JSON.stringify(c.state),was,'The class, the horse and the money stay as they were')
   ok.ok(triesOf(m,r.key).length===n+2);ok.equal(triesOf(m,r.key)[0].tries,1)
  }
  delete y.visit
 }
}
ok.ok(offered>20&&caught>offered&&jobs===offered,`${offered} offered, ${caught} caught`)
console.log(`${offered} classes had somebody in front, ${none} not, ${caught} caught one after the other`)
