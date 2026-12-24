// The page of a show against the rules of the career, in whole seasons ridden by
// the players of tools/career: every number it shows can be found there, what it
// says you need is really enough and a hair less is not, and nobody's result is
// known before they have ridden.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {classes,standings,through,type Row} from '../../web/contest'
import {known,weekend,type Weekend} from '../../web/interface/weekend'
import {play} from '../../tools/career/play'
let pages=0,lines=0,needs=0,starts=0,entries=0,kinds=new Set<string>(),conditions=new Set<string>()
function honest(c:K.Career,w:Weekend){
 const y=c.state!,v=y.visit!,l=v.live,list=classes(w.show);pages++
 assert.equal(w.parts.length,list.reduce((n,k)=>n+k.stages,0));assert.equal(w.over,v.next>=list.length&&!l)
 assert.deepEqual(w.parts.map(p=>p.day),[...w.parts.map(p=>p.day)].sort((a,b)=>a-b),'the days in their order')
 assert.ok(w.parts.filter(p=>p.state==='now').length<2)
 for(const p of w.parts){
  lines++;conditions.add(p.state);const d=v.done[p.at]
  if(p.state==='shut')assert.ok(p.why);if(p.state==='done')assert.ok(p.mine)
  if(d&&p.mine&&p.stage===list[p.at].stages-1)assert.equal(p.mine.place,d.place)
 }
 assert.equal(w.parts.reduce((n,p)=>n+(p.prize??0),0),w.won,'the prizes of the lines are the prize of the show')
 assert.equal(w.entered,!!l);assert.equal(w.drawn,!!l)
 if(!l){assert.ok(w.order.every(q=>!q.gone&&!q.me));assert.equal(w.order.length,v.line.riders.length);return}
 const t=K.ticket(c)!,k=t.cls,stage=t.stage,all=K.order(y,k,l,stage),me=all.findIndex(q=>!q.id);starts++
 assert.deepEqual(w.order.map(q=>q.id),all.map(q=>q.id));assert.equal(w.at,me);assert.ok(w.order[me].me)
 // Nothing of the rounds that are still to come.
 w.order.forEach((q,i)=>assert.equal(!!q.gone,i<me))
 const later=new Set(all.slice(me).map(q=>q.id));for(const q of w.table?.rows??[])assert.ok(q.rounds.length<=(later.has(q.id)?stage:stage+1),'a result before its round')
 const before=known(y,k,l),gone=before.filter(q=>q.id&&q.r[stage]),mine=(f:number,s:number):Row=>({id:0,h:'',r:[...l.me,[f,s,0]]})
 for(const n of w.needs){
  needs++;kinds.add(n.what)
  if(n.what!=='lead'&&n.what!=='through')continue
  const enough=(f:number,s:number)=>n.what==='lead'?standings(k,[...gone,mine(f,s)],stage).filter(q=>q.place===1).map(q=>q.row.id).join()==='0':through(k,[...before.filter(q=>q.id),mine(f,s)],stage,0)
  assert.ok(enough(n.faults,n.time??200),`${k.kind} ${stage}: ${JSON.stringify(n)} is not enough`)
  assert.ok(!enough(n.faults+4,n.time??1),`${k.kind} ${stage}: ${JSON.stringify(n)} could have a rail more`)
  if(n.time!==undefined)assert.ok(!enough(n.faults,n.time+.02),`${k.kind} ${stage}: ${JSON.stringify(n)} could be slower`)
 }
}
const say=(at:{career:K.Career})=>{const c=at.career,was=JSON.stringify(c),w=weekend(c);assert.ok(w);assert.equal(JSON.stringify(c),was,'reading changes nothing');honest(c,w!)}
for(const [level,seed,seasons] of [['weak',3,1],['fair',4,2],['strong',8,3]] as const)
 play({seed,level,seasons,on:{arrive:say,gate:say,leave:say,enter(at,k){
  say(at);const c=at.career
  // The same page with an empty account, and with horses that are too green.
  if(entries%5===0)for(const change of [(q:K.Career)=>{q.cash=-400},(q:K.Career)=>{for(const h of q.state!.horses){h.grade=100;h.scope=150}}]){
   const q=structuredClone(c);change(q);const w=weekend(q)!;for(const n of w.needs){kinds.add(n.what);if(n.what==='money')assert.ok(K.enter(q,w.horse!.id),'the entry is refused');if(n.what==='fit')assert.ok(n.rounds>0&&!q.state!.horses.some(h=>h.grade>=n.tall)&&q.state!.horses.some(h=>h.scope>=n.tall))}
  }
  return ++entries%6>0}}})
assert.equal(weekend(K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5})),undefined,'at home there is no show')
for(const s of ['done','now','later','left','shut','missed'])assert.ok(conditions.has(s),'never seen: '+s)
for(const s of ['through','lead','licence','money','fit'])assert.ok(kinds.has(s),'never needed: '+s)
console.log(`${pages} pages of shows, ${lines} lines, ${starts} at the gate, ${needs} needs that are enough and no more: ${[...kinds].join(', ')}`)
