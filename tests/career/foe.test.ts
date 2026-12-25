// The rival speaks before the last round and on the evening after it: only what is true, on
// one line of the page, and not at every show.
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {blank} from '../../web/career/facts'
import {desk,join} from '../../web/career/desk'
import {atGate,atNight} from '../../web/career/foe'
import {rival} from '../../web/career/rival'
import {calendar} from '../../content/season-plan'

const said=new Map<string,number>();let gates=0,nods=0,nights=0,quiet=0,twice=0
// Twelve careers: with the harder courses of Paris, Geneva and Aachen the rival is in fewer last rounds.
for(let seed=1;seed<=12;seed++){
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed},60000,[],{}),m=blank();join(c,m)
 const d=desk(c,m),y=c.state!;let before=''
 for(const show of calendar(c.season)){
  if(show.week<y.week)continue
  while(y.week<show.week){if(y.visit)delete y.visit;d.endWeek()}
  y.cash=1e6;for(const h of y.horses){h.fresh=100;h.grade=150;delete h.hurt}
  delete y.hurt
  if(d.arrive(show.id,y.horses.map(h=>h.id)).why)continue
  const list=classes(K.visiting(c)!)
  for(let i=0;i<list.length;i++){
   K.onward(c);if(y.visit!.next!==i)continue
   const h=K.eligible(y,list[i])[0];if(!h||K.classOpen(c,K.visiting(c)!,list[i])||d.enter(h.id))continue
   for(let t=K.ticket(c);t&&y.visit?.live;t=K.ticket(c)){
    const was=JSON.stringify(c.state),q=atGate(c,t),foe=rival(c,'en');ok.equal(JSON.stringify(c.state),was)
    if(q){
     gates++;ok.ok(t.stage>0&&t.stage===t.cls.stages-1);ok.equal(q.id,foe!.id)
     const row=y.visit.live.rows.find(r=>r.id===q.id)!;ok.ok(row.r[t.stage],'Still in the class')
     ok.ok(q.text.length<=100,q.text);ok.ok(!/[{}<>—–…]|undefined|NaN|(^|[.!?] )\d(?!\.\d\d)/.test(q.text),q.text)
     if(q.text===before)twice++;before=q.text;said.set(q.text,(said.get(q.text)??0)+1)
    }else if(t.stage&&t.stage===t.cls.stages-1)nods++
    const k=(seed*7+i*3+t.stage+show.week)%6;K.ridden(c,{status:1,score:[0,0,4,0,0,8][k],time:t.course.len/(5.5+.17*k)} as never)
   }
  }
  const n=atNight(c,show),l=y.foe?.last
  if(n){nights++;ok.ok(l!.p===show.place&&l!.w===show.week);ok.ok(n.text.length<=96&&!/[{}<>—–…]|undefined|NaN/.test(n.text),n.text);said.set('  '+n.text,(said.get('  '+n.text)??0)+1)}else quiet++
 }
}
if(process.argv.includes('--say'))for(const [t,n] of said)console.log(n,t)
ok.ok(gates>40&&nods>10&&nights>25&&quiet>nights/3&&said.size>40&&twice<gates/8,`${gates} at the gate, ${nods} nods, ${nights} evenings, ${quiet} without, ${said.size} different, ${twice} twice running`)
console.log(`${gates} at the gate, ${nods} nods, ${nights} evenings, ${quiet} without a word, ${said.size} different`)
