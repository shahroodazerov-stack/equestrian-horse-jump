// The last show of a horse: who may stop, who says it first, at which show, and what is
// told about the two of you on that day. Everything is counted from the career as it
// stands. Nothing here asks twice, and nothing is lost by going on.
//
//   word(c)            somebody has seen something, once for each horse
//   mayStop(c,h)       whether the page of a horse offers it
//   stages(c,plan,h)   the shows to choose from, the one with the most wins first
//   choose, forget     the choice, and taking it back
//   hopes(c)           the horse that says goodbye at the show you are at
//   lead(c)            it has been led out, the show thanks for it
//   deeds(c,h)         three true facts for the announcer
import {places,showOf,calendar,type Show} from '../../../content/season-plan'
import {classes} from '../../contest'
import * as K from '../../career'
import {add,doorOpen,type Plan} from '../plan'
import type {Memory,Round,Who} from '../facts'
import type {Last} from './keep'

export const old=17,story=20,known=6,spoken=12
const lastOf=(y:K.State,h:number)=>y.last?.find(q=>q.h===h)
const line=(y:K.State,h:number):Last=>{const had=lastOf(y,h);if(had)return had;const q:Last={h};(y.last??=[]).push(q);return y.last.at(-1)!}
const logOf=(y:K.State,h:K.Horse)=>y.log.filter(r=>r.o===h.name)
// Shows together, and not classes: a weekend with three starts is one.
export const shows=(y:K.State,h:K.Horse)=>new Set(logOf(y,h).map(r=>r.s*100+r.w)).size
// Ten weeks and more in the box. The leg is good again, and everybody has thought of it.
const long=10
export const hurtOf=(m:Memory|undefined,h:number)=>m?.facts.filter(f=>f.k==='body'&&f.h===h&&f.what==='hurt'&&(f.weeks??0)>=long).at(-1)

const own=(h:K.Horse)=>!h.lent&&!h.call&&!h.guest
export function mayStop(c:K.Career,h:K.Horse,m?:Memory):boolean{
 const n=shows(c.state!,h);return own(h)&&n>=known&&(h.age>=old||n>=story||!!hurtOf(m,h.id))
}

// --- The word ------------------------------------------------------------------------
// What was seen, with its numbers. The words are in words.ts.
export type Seen={k:'clear',a:number,of:number,b:number,was:number}|{k:'late',n:number,of:number}|{k:'time',n:number,of:number,was:number}|{k:'rest',now:number,then:number,age:number}|{k:'leg',weeks:number}|{k:'end',age:number}
export type Word={h:K.Horse,who:Who,seen:Seen}
const firsts=(m:Memory,h:number,from:number,to:number)=>m.facts.filter((f):f is Round=>f.k==='round'&&f.h===h&&!f.stage&&f.at>from&&f.at<=to&&f.cls!=='ride'&&f.cls!=='combined')
const clean=(r:Round)=>r.end===1&&!r.faults
// The first that is true. The last one always is.
export function seenIn(c:K.Career,m:Memory,h:K.Horse):Seen{
 const at=K.now(c),y=c.state!,year=firsts(m,h.id,at-52,at),before=firsts(m,h.id,at-104,at-52),a=year.filter(clean).length,b=before.filter(clean).length
 if(year.length>=8&&before.length>=8&&b/before.length-a/year.length>=.12)return {k:'clear',a,of:year.length,b,was:before.length}
 const rails=year.flatMap(r=>r.rails??[]).slice(-8),behind=rails.filter(s=>s.n>=8).length
 if(rails.length>=5&&behind/rails.length>=.7)return {k:'late',n:behind,of:rails.length}
 const slow=year.filter(r=>r.late).length,then=before.filter(r=>r.late).length
 if(year.length>=8&&before.length>=8&&slow>=3&&slow/year.length>then/before.length+.15)return {k:'time',n:slow,of:year.length,was:then}
 // A week of rest today and with the same legs at fifteen, by the rules of the week.
 const tired={...h,fresh:40},gain=(age:number)=>Math.round(K.weekFor(y,{...tired,age},0).fresh-40);return {k:'rest',now:gain(h.age),then:gain(15),age:15}
}
export function word(c:K.Career,m:Memory):Word|undefined{
 const y=c.state!;if(y.visit||y.hurt||y.review)return
 for(const h of [...y.horses].sort((a,b)=>b.age-a.age)){
  const told=lastOf(y,h.id)?.told,set=lastOf(y,h.id)?.show;if(!own(h)||h.hurt||set||shows(y,h)<spoken)continue
  // At nineteen the winter decides, and that has to be known in time.
  if(h.age>=19){if(told===undefined||told<19)return {h,who:'tomek',seen:{k:'end',age:h.age}};continue}
  const leg=hurtOf(m,h.id);if(leg?.k==='body'&&told===undefined)return {h,who:'tomek',seen:{k:'leg',weeks:leg.weeks!}}
  if(h.age<old||told!==undefined&&told>=old)continue
  const seen=seenIn(c,m,h);return {h,who:seen.k==='rest'?'tomek':'hanneke',seen}
 }
 return
}
// It has been said, whatever the answer was.
export function heard(c:K.Career,id:number){const y=c.state!,h=y.horses.find(h=>h.id===id);if(h)line(y,id).told=h.age}

// --- Where ---------------------------------------------------------------------------
export type Stage={show:string,season:number,week:number,place:string,level:number,wins:number,starts:number,top?:number}
const special=(s:Show)=>s.legs.some(l=>l.endsWith('Final')||l==='championship'||l==='ride'||l==='combined')
// How high it goes next season, by the winter of web/career.ts.
const next=(h:K.Horse)=>({...h,age:h.age+1,grade:h.age>15?Math.min(h.grade,[150,140,130][Math.min(2,h.age-16)]):h.grade})
export function stages(c:K.Career,plan:Plan,h:K.Horse):Stage[]{
 const y=c.state!,log=logOf(y,h),free=h.hurt?h.hurt.until-c.season*52:-1,q={licence:y.licence,rank:K.rankOf(c),horses:y.horses}
 const fits=(s:Show,b:K.Horse)=>!special(s)&&classes(s).some(k=>!k.final&&k.kind!=='nations'&&K.fits(b,k))
 const of=(s:Show,season:number):Stage=>{const here=log.filter(r=>r.p===s.place),won=here.filter(r=>r.n===1&&r.k!=='nations');return {show:s.id,season,week:s.week,place:s.place,level:s.level,wins:won.length,starts:here.length,...(won.length?{top:Math.max(...won.map(r=>r.h))}:{})}}
 // The place where it won most, and of two alike the one with the bigger win.
 const won=new Map<string,{n:number,z:number}>();for(const r of log)if(r.n===1&&r.k!=='nations'&&!places[r.p].land){const w=won.get(r.p)??{n:0,z:0};won.set(r.p,{n:w.n+1,z:Math.max(w.z,r.l*100+r.h)})}
 const out:Stage[]=[]
 for(const [place] of [...won].sort((a,b)=>b[1].n-a[1].n||b[1].z-a[1].z).slice(0,3)){
  const now=calendar(c.season).filter(s=>s.place===place&&s.week>=y.week&&s.week>=free&&fits(s,h)&&K.admission(c,s).open).sort((a,b)=>b.level-a.level||a.week-b.week)[0]
  if(now){out.push(of(now,c.season));break}
  const later=h.age>18?undefined:calendar(c.season+1).filter(s=>s.place===place&&fits(s,next(h))&&doorOpen(c,s,q)).sort((a,b)=>b.level-a.level||a.week-b.week)[0]
  if(later){out.push(of(later,c.season+1));break}
 }
 for(const p of plan.stops){const s=showOf(c.season,p.show);if(s&&p.week>=y.week&&p.week>=free&&out.length<5&&!out.some(o=>o.show===s.id)&&fits(s,h)&&K.admission(c,s).open)out.push(of(s,c.season))}
 return out
}
export const chosen=(y:K.State,h:number)=>{const q=lastOf(y,h);return q?.show?{show:q.show,season:q.s!}:undefined}
export function choose(c:K.Career,plan:Plan,id:number,show:string,season:number):Plan{
 const q=line(c.state!,id);q.show=show;q.s=season;q.told??=c.state!.horses.find(h=>h.id===id)?.age;return kept(c,plan)
}
export function forget(c:K.Career,id:number){const q=lastOf(c.state!,id);if(q){delete q.show;delete q.s}}
// The show stands in the plan of its season with that horse, also in a plan that was drawn
// up later.
export function kept(c:K.Career,plan:Plan):Plan{
 let p=plan
 for(const q of c.state!.last??[]){
  const s=q.show&&q.s===c.season?showOf(c.season,q.show):undefined;if(!s||s.week<c.state!.week)continue
  const had=p.stops.find(o=>o.show===s.id);if(!had)p=add(c,p,s.id,[q.h]);else if(!had.h.includes(q.h)||!had.mine)p={...p,stops:p.stops.map(o=>o===had?{...o,h:[q.h,...o.h.filter(h=>h!==q.h)].slice(0,2),mine:1 as const}:o)}
 }
 return p
}

// --- At the show ----------------------------------------------------------------------
// The horse whose last show this is.
export function ending(c:K.Career):K.Horse|undefined{
 const y=c.state!,v=y.visit;return v&&y.horses.find(h=>v.horses.includes(h.id)&&y.last?.some(q=>q.h===h.id&&q.show===v.show&&q.s===v.season))
}
// The last class in which it can start there. Nothing else is said before the others.
export function finalRide(c:K.Career):boolean{
 const y=c.state!,v=y.visit,h=ending(c),s=K.visiting(c);if(!v?.live||!h||!s||v.live.horse!==h.id)return false
 const may=K.mayRide(c,s);return !classes(s).some((k,i)=>i>v.live!.i&&may(i)&&K.fits(h,k))
}
// It has started here, whatever came of it, and the show is over.
export function hopes(c:K.Career):K.Horse|undefined{
 const y=c.state!,v=y.visit,s=K.visiting(c),h=ending(c);if(!v||v.live||!s||!h||v.next<classes(s).length)return
 return y.last!.find(q=>q.h===h.id)!.done||!v.done.some(d=>d?.horse===h.id)?undefined:h
}
// The show pays for a horse that people come to see once more: what a buyer would have
// given for it that week, and never more than the winner of its big class gets.
export function thanks(c:K.Career,h:K.Horse,s:Show):number{
 if(h.owner)return 0
 const top=Math.max(...classes(s).map(k=>k.purse));return Math.round(Math.min(K.worthTo(c.state!,h),top*.5)/50)*50
}
export function lead(c:K.Career):{h:K.Horse,sum:number}|undefined{
 const y=c.state!,h=hopes(c),s=K.visiting(c);if(!h||!s)return
 const sum=thanks(c,h,s);y.last!.find(q=>q.h===h.id)!.done=1;c.cash+=sum;y.sums.prize=(y.sums.prize??0)+sum;return {h,sum}
}

// --- What is read out -------------------------------------------------------------------
export type Best={kind:K.Rec['k'],place:string,level:number,tall:number,season:number,n:number}
export type Deeds={shows:number,seasons:number,first:{place:string,season:number},starts:number,clear:number,wins:number,best?:Best}
const rank:Partial<Record<K.Rec['k'],number>>={championship:60,final:50,nations:30,grandprix:25,derby:25}
export function deeds(c:K.Career,h:K.Horse):Deeds|undefined{
 const y=c.state!,log=logOf(y,h).filter(r=>r.k!=='ride'&&r.k!=='combined');if(!log.length)return
 const one=log[0],by=(r:K.Rec)=>r.l*10+(rank[r.k]??0)+r.h/20,won=log.filter(r=>r.n===1&&r.k!=='nations'),top=(won.length?won:log.filter(r=>r.n>0&&r.k!=='nations')).sort((a,b)=>won.length?by(b)-by(a):a.n-b.n||by(b)-by(a))[0]
 return {shows:shows(y,h),seasons:c.season-one.s+1,first:{place:one.p,season:one.s},starts:log.length,clear:log.filter(r=>r.c).length,wins:won.length,
  ...(top?{best:{kind:top.k,place:top.p,level:top.l,tall:top.h,season:top.s,n:top.n}}:{})}
}
