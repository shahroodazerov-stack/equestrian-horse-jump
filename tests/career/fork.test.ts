// The question of a Sunday evening: it is there when there is something true to ask, both answers do what stands under
// them, none comes twice in a year, and somebody comes back to it. Run: npx tsx tests/career/fork.test.ts
import {strict as ok} from 'node:assert'
import {consoles,delights,forks,words} from '../../content/season-fork'
import * as K from '../../web/career'
import {blank} from '../../web/career/facts'
import {bestYet,echo,settle,settled,type Forked} from '../../web/career/fork'
import {desk,join} from '../../web/career/desk'
import {homecoming} from '../../web/career/evening'
import {play} from '../../tools/career/play'
import {checked,fresh} from '../../web/vault'

const bits={own:'Paperboat',she:'she',her:'her',foe:'Luana',theirs:'Sisal',city:'Basel',n:'€180',low:'1.20 m',high:'1.25 m'}
const plain=(t:string,most:number)=>{ok.ok(t.length>2&&!/undefined|NaN|!|—|–|…|\{/.test(t),t);ok.ok(t.split(/\s+/).length<=most,t)}
const heard=new Set<string>()
for(const k of forks)for(let n=0;n<4;n++){const w=words(k,bits,n);if(n<2&&!['wedding','girl'].includes(k)){ok.ok(!heard.has(w.text),'Not in the same words twice: '+w.text);heard.add(w.text)}plain(w.text,22);for(const a of [w.yes,w.no]){plain(a.say,6);plain(a.note,12);plain(a.after,12);plain(a.later,18)}if(w.went)plain(w.went,20)}

let asked=0,evenings=0,first=0,firsts=0,wrong=0;const had=new Set<string>()
for(let seed=1;seed<=12;seed++){
 let n=0
 const {career:c,memory:m}=play({seed,level:(['weak','fair','strong'] as const)[seed%3],seasons:2,on:{leave(at){
  const c=at.career,y=c.state!,d=desk(c,at.memory);if(!y.visit!.done.some(q=>q?.horse))return
  n++;evenings++;if(n<6)firsts++;const q=d.fork();// What nobody saw coming was a question as well.
  if(!q&&at.memory.facts.some(f=>f.k==='odd'&&f.at===K.now(c))){asked++;if(n<6)first++}
  if(!q)return
  asked++;if(n<6)first++;had.add(q.id);ok.deepEqual(d.fork(),q,'The same as often as it is read');ok.equal(q.answers.length,2)
  const i=(seed+n)%2,cash=c.cash,was=y.horses.map(h=>({...h})),foe=y.world.riders.find(p=>p.id===y.foe?.id),good=foe?.h[0]?.[2]??0,rep=y.rep
  const t=d.answered(i);ok.ok(t.text);ok.equal(d.fork(),undefined,'Once an evening');const f=y.forks!.at(-1)!,h=y.horses.find(h=>h.id===f.h)!,old=was.find(q=>q.id===f.h)!;ok.equal(f.id,q.id);ok.equal(f.did,i)
  const nearer=()=>h.good===old.good+1||h.grade===old.grade+5,better=()=>foe!.h[0][2]===Math.min(99,good+2)
  if(!i)switch(q.id){
   case 'lesson':ok.ok(nearer()&&better());break
   case 'lift':ok.ok(c.cash>cash&&better());break
   case 'paper':ok.ok((y.rep>rep||rep===100)&&better());break
   case 'higher':ok.ok(f.bad?h.shaken===1:nearer());break
   case 'guests':ok.ok(c.cash>cash&&h.fit<old.fit);break
   case 'bet':ok.equal(c.cash,cash);break
   case 'film':ok.ok(y.rep>rep||rep===100);break
   case 'groom':ok.ok(c.cash>cash&&better());break
   default:ok.ok(c.cash<cash,q.id)}
  else{if(q.id==='lorry'&&f.bad)ok.ok(c.cash<cash);else ok.equal(c.cash,cash);if(q.id==='leg')ok.equal(!!h.hurt,!!f.bad)}
  if(f.bad)wrong++
 }}}),y=c.state!
 const l=y.forks??[];for(const [i,f] of l.entries())ok.ok(!l.slice(i+1).some(g=>g.id===f.id&&(g.s-f.s)*52+g.w-f.w<17),'None twice in four months')
 // It survives the save, and nonsense in it doesn't.
 y.forks=[...l,{id:'nothing',s:1,w:1,did:0,h:1} as unknown as Forked];const v=fresh();v.career=c;const back=checked(JSON.parse(JSON.stringify(v)))!;ok.deepEqual(back.career.state!.forks??[],l);void m
}
console.log(`asked on ${asked} of ${evenings} evenings, ${first} of the first ${firsts}, ${wrong} went wrong, ${had.size} of ${forks.length} seen`)
ok.ok(first/firsts>=.95);ok.ok(asked/evenings>=.7);ok.ok(had.size===forks.length,[...had].join());ok.ok(wrong>0)
// Somebody comes back to it before the first class of the next show, and only there.
{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),m=blank();join(c,m);const y=c.state!,s=homecoming(c,m).next!
 y.forks=[{id:'girl',s:c.season,w:y.week-1,did:0,h:1,n:50}]
 y.visit={show:s.show,line:{riders:[]},done:[],live:{i:0,me:[]}} as never;ok.match(echo(c)!.text,/Paperboat spelt wrong/);ok.ok(echo(c),'As often as the page is drawn');y.visit!.live!.i=1;ok.equal(echo(c),undefined,'Not before the second class')}
// A bet: the better place takes it, once, and never in the week in which it was made.
for(const [me,they,n] of [[3,5,100],[5,3,-100],[4,4,0]]){const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),y=c.state!,cash=c.cash,rows=[{row:{id:0},place:me},{row:{id:7},place:they}]
 y.forks=[{id:'bet',s:c.season,w:y.week,did:0,h:1,who:7,n:100}];settle(c,rows);ok.equal(c.cash,cash);y.forks[0].w--;settle(c,rows);settle(c,rows);ok.equal(c.cash,cash+n);ok.equal(!!settled(c),!!n)}
// The rival says so on the page of the class that settled it, with the money, and the words turn from bet to bet.
{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),y=c.state!,who=y.world.riders[0].id,words=new Set<string>();y.forks=[]
 for(const me of [3,8,3,8]){y.forks.push({id:'bet',s:c.season,w:y.week-1,did:0,h:1,who,n:150});ok.equal(settled(c),undefined,'Not before it is decided');settle(c,[{row:{id:0},place:me},{row:{id:who},place:5}]);const q=settled(c)!;ok.equal(q.n,me<5?150:-150);ok.equal(q.foe,who);plain(q.text,14);words.add(q.text)}
 ok.equal(words.size,4);y.week++;ok.equal(settled(c),undefined,'Not a week later')}
// The best day so far: once for each step up, never on the first day of all, and never for a place further back.
{
 const m=blank(),r=(at:number,day:number,pos:number,prize:number,tall=120)=>{const q={k:'result',at,day,pos,of:20,prize,points:0,h:1,place:'paris',level:0,cls:'grandprix',name:'x',tall,season:1} as unknown as Parameters<typeof bestYet>[1]&object;m.facts.push(q);return q}
 ok.ok(!bestYet(m,r(60,1,1,400)),'Nothing to compare it with');ok.ok(bestYet(m,r(61,2,2,600)));ok.ok(!bestYet(m,r(61,3,2,650)),'Hardly more');ok.ok(!bestYet(m,r(62,1,9,5000)),'Ninth');ok.ok(!bestYet(m,r(63,1,1,5100)));ok.ok(bestYet(m,r(64,1,3,9000)));ok.ok(!bestYet(m,undefined))
 ok.ok(!bestYet(m,r(65,1,6,100,140)),'Sixth at a new height');ok.ok(bestYet(m,r(66,1,5,100,140)));ok.ok(!bestYet(m,r(67,1,4,100,140)),'Only once')
}
for(const t of [...consoles,...delights])plain(t.replace('{own}','Paperboat').replace('{her}','her'),16)
