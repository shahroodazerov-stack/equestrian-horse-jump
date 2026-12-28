// The last show of a horse, by its rules: who is asked and how often, which shows can be
// chosen, what the show pays, what the years take, and that the horse stands in the field
// afterwards. Whole careers are ridden for it, by the script that rides everywhere else.
// Run: npx tsx tests/career/farewell.test.ts
import {strict as ok} from 'node:assert'
import {places,showOf} from '../../content/season-plan'
import {classes} from '../../web/contest'
import * as K from '../../web/career'
import {hooks} from '../../web/yard/hooks'
import {lifeOf} from '../../web/yard/record'
import {mayCover,shelfOf,toField} from '../../web/yard/shelf'
import {moment} from '../../web/yard/life'
import {aged,checkedLast,lost} from '../../web/career/last/keep'
import * as W from '../../web/career/last/when'
import * as T from '../../web/career/last/words'
import {farewell} from '../../web/career/album/choose'
import {checkedMemory} from '../../web/career/memory'
import {propose} from '../../web/career/plan'
import {play} from '../../tools/career/play'

// The yard as in the game, without its pages.
hooks.field=(y,h,season)=>{const at=moment(season,y.week);toField(y as K.State,h as K.Horse,lifeOf(y as K.State,h as K.Horse,at),at)}

// --- The years ------------------------------------------------------------------------
{
 const m={power:60,stamina:60};ok.equal(aged(m,14),m,'Up to fourteen nothing is lost')
 let was=0;for(let age=15;age<21;age++){ok.ok(lost(age)>=was);was=lost(age)}
 ok.ok(aged(m,17).power>=54&&aged(m,17).power<60,'Seen at seventeen, and still a jumper');ok.ok(aged(m,19).stamina<45,'And at nineteen everybody sees it');ok.equal(aged({power:3,stamina:3},19).power,0)
}
// --- From a save --------------------------------------------------------------------------
ok.equal(checkedLast(undefined),undefined);ok.equal(checkedLast('x'),undefined);ok.equal(checkedLast([{h:'<b>'},null,3]),undefined)
ok.deepEqual(checkedLast([{h:2,told:17,show:'23aachen',s:4,done:1},{h:3,show:'<i>',s:1,done:1}]),[{h:2,told:17,show:'23aachen',s:4,done:1},{h:3}])

// --- Careers -------------------------------------------------------------------------------
let led=0,asked=0,first=0
// In the last career somebody sees it before the player says a word. With other courses another one does.
// In the fortieth the plan has a show that nothing speaks for, and it must not break over that.
// The script sells the old horse in two or three careers of six, in others it is led out: these have to be of the others.
for(const [seed,stops] of [[3,17],[11,17],[1,0]]){
 const heard=new Map<string,number>()
 const r=play({seed,level:'fair',seasons:4,horse:'Thalia',stops,on:{
  season(at,s){if(s===1)for(const h of at.career.state!.horses)if(h.name==='Thalia'){h.age=16;ok.equal(W.word(at.career,at.memory),undefined,'Nobody says a word in the review')}},
  week(_,at){
   const c=at.career,q=W.word(c,at.memory);if(!q)return
   asked++;ok.ok(q.h.age>=17||W.hurtOf(at.memory,q.h.id));const lines=T.wordLines(q);for(const l of lines){ok.ok(!/undefined|NaN|[!–—…<>]/.test(l),l);ok.ok(l.length<190,l)}
   const key=q.h.name+q.seen.k;heard.set(key,(heard.get(key)??0)+1);W.heard(c,q.h.id);ok.equal(W.word(c,at.memory)?.h.id===q.h.id,false,'Once and not again')
   const p=c.state!.plan?.season===c.season?c.state!.plan:propose(c,at.memory),list=W.stages(c,p,q.h)
   for(const [i,s] of list.entries()){
    const show=showOf(s.season,s.show)!;ok.ok(show&&show.week===s.week&&show.place===s.place);ok.ok(s.season>c.season||s.week>=c.state!.week)
    ok.ok(classes(show).some(k=>K.fits(q.h,k)||s.season>c.season));if(i)ok.equal(s.season,c.season,'The others are those of the plan')
    ok.ok(!/undefined|NaN|[!–—…<>]/.test(T.stageLine(s,c.season)))
   }
   const won=new Map<string,number>();for(const l of c.state!.log)if(l.o===q.h.name&&l.n===1&&l.k!=='nations'&&!places[l.p].land)won.set(l.p,(won.get(l.p)??0)+1)
   if(list[0]?.wins){first++;ok.ok([...won.values()].sort((a,b)=>b-a).indexOf(list[0].wins)<3,'Where it won most')}
  },
  farewell(at,h,sum){
   const c=at.career,y=c.state!,s=K.visiting(c)!;led++
   ok.ok(sum>=0&&sum<=Math.max(...classes(s).map(k=>k.purse))*.5+50);ok.equal(W.hopes(c),undefined,'Led out once')
   const d=W.deeds(c,h)!,log=y.log.filter(l=>l.o===h.name);ok.equal(d.shows,new Set(log.map(l=>l.s*100+l.w)).size);ok.equal(d.wins,log.filter(l=>l.n===1&&!['nations','ride','combined'].includes(l.k)).length,'What it won over jumps: the country is another story')
   if(d.wins)ok.equal(d.best!.n,1)
   for(const q of [T.together(d,h,'Robin Sample'),T.rounds(d),T.biggest(d)])if(q)for(const t of q)ok.ok(t&&!/undefined|NaN|[!–—…<>]/.test(t),t)
   ok.ok(y.horses.some(q=>q.id===h.id),'It goes home on the same lorry')
   const kept=K.checkedState(structuredClone(y));ok.ok(kept.last?.some(q=>q.h===h.id&&q.done));ok.equal(kept.horses.length,y.horses.length)
  }}})
 for(const n of heard.values())ok.equal(n,1,'Each thing is said once')
 const y=r.career.state!,gone=y.gone.filter(g=>g.p);ok.equal(gone.length>0,!!stops,'Whoever says nothing keeps it');ok.ok(y.horses.length>0,'Nobody stands there without a horse')
 for(const g of gone){
  const f=r.memory.facts.find(f=>f.k==='trade'&&f.what==='retired'&&r.memory.horses[f.h]?.name===g.name);ok.ok(f?.k==='trade'&&f.place===g.p,'The place is remembered');ok.ok(g.s![0]<=g.s![1])
  if(f?.k==='trade'){const o=shelfOf(y).old.find(o=>o.name===g.name)!;ok.ok(o,'It stands in the field');if(!o.life.sex)ok.ok(!['mare','old','young'].includes(mayCover(r.career,o.id)),'A mare can still have foals');ok.ok(/^Seasons? \d.*\. \d+ rounds?, \d+ wins?\. The last show was [^<>!–—…]+\.$/.test(T.boardLine(g.rides,g.wins,g.p!,g.s)),T.boardLine(g.rides,g.wins,g.p!,g.s));ok.equal(farewell(r.memory,f.h,[]).length,4,'Four pages')}
 }
 ok.equal(checkedMemory(JSON.parse(JSON.stringify(r.memory))).facts.filter(f=>f.k==='trade'&&f.place).length,gone.length)
 ok.ok(!y.last?.some(q=>q.done),'Nothing is left over in the save')
}
ok.ok(led>=2,`${led} led out`);ok.ok(asked>0&&first>0,'Somebody has seen something')
// --- Without anybody choosing it --------------------------------------------------------------
{
 const r=play({seed:3,level:'fair',seasons:1}),c=r.career,y=c.state!,h=y.horses[0];delete y.review
 ok.equal(y.last,undefined);ok.equal(W.ending(c),undefined);ok.equal(W.hopes(c),undefined)
 const p=y.plan?.season===c.season?y.plan:propose(c,r.memory),list=W.stages(c,p,h);ok.ok(list.length)
 const s=list.at(-1)!,q=W.choose(c,p,h.id,s.show,s.season);if(s.season===c.season)ok.ok(q.stops.some(o=>o.show===s.show&&o.mine&&o.h.includes(h.id)))
 // Chosen and not gone there: the choice goes with the week, nothing else does.
 y.week=s.week;const before=y.horses.length;K.endWeek(c);ok.equal(W.chosen(y,h.id),undefined);ok.ok(y.horses.length>=before)
}
console.log(`farewell: ${asked} asked, ${first} times the place with the wins first, ${led} led out`)
