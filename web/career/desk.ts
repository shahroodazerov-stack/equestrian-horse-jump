// The career as its pages use it. Each function does one thing by the rules of
// web/career.ts and writes down what it changed. Nothing else has to call
// notice.ts. tools/career/play.ts rides through here too, so what the scripts
// show is what a player gets.
//
//   const d=desk(career,memory)          after a career was opened or founded
//   d.arrive(id,horses)                  in place of K.arrive, and so on
//
// What comes back as `facts` is new since the button was pressed. Read
// `memory.facts` for the rest.
import {dice,nations} from '../../content/people'
import type {Course} from '../../content/courses'
import * as K from '../career'
import type {RideEvent} from '../sim'
import {plant,stamp,takes,wants} from '../rivals'
import type {Fact,Habitual,Memory,Result,Round} from './facts'
import * as N from './notice'
import * as S from './showday'
import {classes,courseOf,standings,waited} from '../contest'
import * as T from './training'
import * as U from './sudden'
import * as Q from './fork'
import type {Much} from '../../content/season-weekend'
import {moved,yours} from './ratings'
import {treat} from './setback'
import {learn,turns,type Felt} from './hand/habit'
import {recall} from './recall/rules'
import * as H from './home/weeks'
import * as A from './home/rematch'
import type {Plan} from './plan'
import {lead} from './last/when'

// Halvard, Luana and Valentin join the world, once, and the horses get their
// names in the memory. For a new career and for one from before there was a
// memory: `m` is then a blank one. Changes nothing the second time.
export function join(c:K.Career,m:Memory):void{
 const y=c.state!;m.ids=plant(y.world,y.seed,c.season,y.week,nations[y.team].home);N.remember(m,c,[])
}
export type Options={
 // Horses of the market that were looked at, by their place in the list. Keep
 // it with the career: it is emptied when the list changes.
 looked?:number[]
 // Whether Valentin buys one of them that he could use.
 buys?:(h:K.Horse)=>boolean}
export type Done={facts:Fact[]}
export type Ridden=Done&{verdict:K.Verdict,round:Round,result?:Result}
export function desk(c:K.Career,m:Memory,o:Options={}){
 const looked=o.looked??[]
 // Whose horse it is stands in the memory, because a person brought it.
 const whose=()=>{for(const h of c.state!.horses)if(!h.lent&&!h.call){const w=m.horses[h.id]?.owner;if(w)h.owner=w;else delete h.owner}}
 whose();K.wanted(c)
 const buys=o.buys??((h:K.Horse)=>dice(c.state!.seed,'valentin buys',c.season,c.state!.week,h.name)()<.6)
 const note=(more:readonly Fact[])=>N.remember(m,c,more)
 const act=<X>(does:()=>X,more:N.With={}):{x:X,facts:Fact[]}=>{const was=N.still(c),x=does();return {x,facts:note(N.changes(was,N.still(c),more))}}
 // The market changes every fourth week. Its horses are known by the week in
 // which they came and their place in the list.
 const came=()=>stamp(c.season,c.state!.week-c.state!.week%4)
 return {act,note,looked,
  // '' or the reason why not, as in web/career.ts.
  // `much` is how much of the show is ridden, see scales() in showday.ts.
  arrive(id:string,horses:number[],lift?:{km:number},much?:Much){const {x,facts}=act(()=>{const why=K.arrive(c,id,horses,much);if(!why)U.roll(c);return why},lift?{lift}:{});return {why:x,facts}},
  // The warm-up before the first class of a day, and the end of it.
  warmUp(h:number){return S.warmUp(c,h,m)},
  warmed(h:number,w:S.Warm,events:readonly RideEvent[]){
   const s=K.visiting(c),out=S.warmed(c,h,w,events);if(!s||!out)return
   return {...out,facts:note([{k:'warm',at:stamp(c.season,s.week),day:w.day,place:s.place,level:s.level,h,n:out.n,of:out.of}])}
  },
  // A ride at home for what went wrong at the last show, and what came of it.
  session(h:number,soon=false){return T.session(c,m,h,undefined,soon)},
  trained(h:number,id:string,events:readonly RideEvent[],result?:unknown){
   const out=T.trained(c,m,h,id,events,result);if(!out)return
   return {...out,facts:note([{k:'drill',at:stamp(c.season,c.state!.week),h,what:id.split('-')[0],n:out.n,need:out.need,ok:out.done?1:0}])}
  },
  // The weeks at home, see home/weeks.ts: what there is to ride until the next show, who
  // comes for a jump-off, and what came of that and of the line of the next show.
  weeks(p:Plan,drill:boolean){const f=H.asked(c,m,p);if(f)note([f]);return H.weeksOf(c,m,p,drill)},
  duel(p:Plan,again=false){return H.duelOf(c,m,p,again)},
  dueled(d:H.Duel,theirs:{faults:number,time:number},result:{status:number,score:number,time:number}){const {out,fact}=H.dueled(c,d,theirs,result);return {...out,facts:note([fact])}},
  // The last round of a class once more beside one who was in front of you, see home/rematch.ts.
  rematch(i:number){return A.again(c,m,i)},
  rematched(r:A.Rematch,result:{status:number,score:number,time:number}){const {went,fact}=A.ended(c,m,r,result);note([fact]);return went},
  line(p:Plan){return H.lineOf(c,p)},
  ahead(p:Plan){return H.aheadOf(c,p)},
  lined(w:H.Waits,events:readonly RideEvent[]){const {list,fact}=H.lined(c,w,events);return {list,facts:note([fact])}},
  // What nobody saw coming: on arrival, before a round, when the show is over.
  sudden(when:U.When){return U.sudden(c,m,when)},
  decide(id:string,i:number){const out=U.decide(c,m,id,i);return {...(out.text?{text:out.text}:{}),facts:note(out.facts)}},
  // The question of a Sunday evening, its answer, and what somebody says about it at the next show.
  fork(){return Q.fork(c,m)},
  answered(i:number){let text='';const {facts}=act(()=>{text=Q.answered(c,m,i)??''});return {text,facts}},
  echo(){return Q.echo(c)},
  enter(h:number){return K.enter(c,h)},
  // What somebody without money can do. The list is K.ways, the words are in
  // content/season-ledger.ts.
  take(w:K.Way){const {x,facts}=act(()=>K.take(c,w));return {done:x,facts}},
  // A treatment for a horse with something wrong, see setback.ts.
  treat(h:number){const {x,facts}=act(()=>treat(c,h));return {done:!!x,say:x,facts}},
  // One round. `course`, `events` and `result` are those of the ride, `raw` what
  // web/career.ts wants to know besides. `heard` is told about the round before
  // the class is closed.
  ridden(course:Course,events:readonly RideEvent[],result:Parameters<typeof N.roundFact>[3],raw?:Partial<Parameters<typeof K.ridden>[1]>&{felt?:Felt},heard?:(f:Round)=>void):Ridden|undefined{
   const t=K.ticket(c);if(!t)return
   whose();const where=N.whereOf(c,t),round=N.roundFact(where,course,events,result),was=N.still(c),show=t.show,horse=t.horse.id,from=S.startOf(c),own=t.horse,verdict=K.ridden(c,{status:result.status,score:result.score,time:result.time,...(waited(course,events)?{waited:true}:{}),...raw} as Parameters<typeof K.ridden>[1]);if(!verdict)return
   // What the round has taught him, whatever came out in the end.
   if(raw?.felt)own.hand=learn(own.hand,raw.felt,own.age)
   const minds=recall(own.recall,course,events,{at:where.at,place:where.place,age:own.age});if(minds)own.recall=minds;else delete own.recall
   const habit=raw?.felt?turns(own.hand!,k=>m.facts.filter((f):f is Habitual=>f.k==='habit'&&f.h===horse&&f.what===k).at(-1)).map((q):Fact=>({k:'habit',at:where.at,h:horse,...q})):[]
   const facts=note([round,...habit]);heard?.(round)
   if(verdict.again){facts.push(...note(N.changes(was,N.still(c))));return {verdict,round,facts}}
   {const cs=classes(show),i=cs.findIndex(k=>k.name===t.cls.name&&k.day===t.cls.day),d=c.state!.visit?.done[i];if(d)Q.settle(c,standings(cs[i],d.rows))}
   const out=N.resultFact({at:where.at,place:show.place,level:show.level,cls:t.cls},{...verdict,horse},m.ids)
   // The first class shows the ring: which fence most had down. The big one has
   // an order of start that you rode for.
   if(from)Object.assign(out,{start:from.at,q:from.q})
   const seen=c.state!.visit!.done.filter(d=>d).length===1?S.learned(c):undefined
   if(seen){const track=courseOf(show,c.season,t.cls,0),i=track.g.findIndex(g=>g.k&&g.num===seen.fence&&(g.part||undefined)===seen.part);if(i>0)out.seen={spot:N.spotOf(track,i),down:seen.down,of:seen.of,...(seen.then?{then:seen.then.fence}:{})}}
   facts.push(...note([out,...N.prizeFact(m.facts,out)]));facts.push(...note(N.changes(was,N.still(c))));return {verdict,round,facts,result:out}
  },
  // Your ratings, and what the last `n` rounds changed about them.
  rating(n=0){const rounds=m.facts.filter((f):f is Round=>f.k==='round'),y=c.state!,o={total:[...y.horses,...y.gone].reduce((n,h)=>n+h.rides,0)};return {...yours(rounds,o),moved:moved(rounds,n,o)}},
  endWeek():Done{
   // A horse that was sold at the show goes before the bills of the week are paid.
   const deal=c.state!.visit?.sale,went=deal?act(()=>U.sold(c)).facts:[]
   whose();const eve=N.eve(c,m.ids),y=c.state!,market=y.market,since=came(),season=c.season;K.endWeek(c)
   const facts=N.weekFacts(eve,N.still(c))
   if(y.market!==market){
    // `market` still holds what was not sold to you.
    for(const i of looked){const h=market.find(h=>h.id===-1-i);if(!h)continue
     // Valentin buys what he can use, and it stands in his yard from now on.
     const his=wants(h)&&buys(h);if(his)takes(y.world,'valentin',h)
     facts.push({...N.goneFact(since,i,h.paid,his?'valentin':undefined),at:eve.still.at});m.horses[N.stallOf(since,i)]=N.knownOf(h,season)}
    looked.length=0
   }
   return {facts:[...went,...note(facts)]}
  },
  // The page of a horse in the market was opened. `i` is its place in the list now.
  look(i:number){const h=c.state!.market[i];if(h&&!looked.includes(-1-h.id))looked.push(-1-h.id)},
  buy(i:number){const {x,facts}=act(()=>K.buy(c,i));return {done:x,facts}},
  // Half of a horse, for half of its price. K.halfOf says what that is, 0 for no.
  share(i:number){const {x,facts}=act(()=>K.share(c,i));return {done:x,facts}},
  // The dealer takes back what he sold you. y.again holds the offer, againText of
  // content/season-market.ts says it.
  giveBack(){const {x,facts}=act(()=>K.giveBack(c));return {done:x,facts}},
  sell(h:number,to?:N.With['to']){const {x,facts}=act(()=>K.sell(c,h),to?{to}:{});return {done:x,facts}},
  build(id:string){const {x,facts}=act(()=>K.build(c,id));return {done:x,facts}},
  answer(yes:boolean){K.answer(c,yes)},
  // The horse has been led out of the ring after its last class, see last/when.ts. It
  // goes to the field when the week is over, and the fact is written then.
  farewell(){const {x,facts}=act(()=>lead(c));return {...(x??{}),facts}},
  // The owner on the telephone, see owners.ts.
  call(yes:boolean){const {x,facts}=act(()=>K.reply(c,yes));return {done:x,facts}}}
}
export type Desk=ReturnType<typeof desk>
