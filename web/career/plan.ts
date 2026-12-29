// The plan of a year: ten to fourteen shows out of 181, with a true reason for
// each, one aim for each chapter and rests between them. The trainer proposes,
// the rider changes, and the plan says what the change costs. Nothing is bound
// to it: the calendar stays as open as it was.
//
// Everything is worked out from the career as it stands. Doors that are still
// shut (a licence, a ranking) may stand in the plan if they should be open by
// then, always with a small show of the same week to fall back on.
import {nations} from '../../content/people'
import {calendar,closing,inWeek,places,series,showOf,type Show,type Tour} from '../../content/season-plan'
import {chapterAt,chapters,type Aim,type Chapter,type Why} from '../../content/season-shape'
import {classes,courseOf,type Class} from '../contest'
import {stamp} from '../rivals'
import * as K from '../career'
import * as M from '../../content/money'
import {eve,remember,still,weekFacts} from './notice'
import type {Fact,Memory} from './facts'

// `or` is the show of the same week that takes everybody, for a door that is
// still shut. `mine` was put there by the player and is never moved.
export type Stop={show:string,week:number,h:number[],why:Why[],or?:string,mine?:1}
export type Plan={v:1,season:number,made:number,stops:Stop[],aims:Aim[]}

// --- What things cost -------------------------------------------------------------
// The prices of web/career.ts for a career that is only thought of: `cash` is
// what the account would hold by then. `week` is what comes in less what goes out,
// without sponsors.
const till={
 trip:(c:K.Career,s:Show,horses:number)=>K.trip(c,s,horses),limit:M.limit,
 fee:(s:Show,k:Class,cash:number)=>s.level?k.fee:Math.min(k.fee,Math.max(0,cash-M.limit)),
 week:(y:K.State,week:number,horses:number,away:boolean)=>K.lessons(y,away)-M.total(M.bills(week,horses,horses,K.built(y),K.step(y,'own')>0,K.step(y,'groom')>0,K.dearOf(y)))}

// --- What is known about the pairs ------------------------------------------------
const sandy=(s:Show)=>places[s.place].sand||places[s.place].indoor,wild=(s:Show)=>!!places[s.place].land
const wet=new Map<string,number>()
// The lowest class of a show with open water in its first round, in centimetres.
export function waterIn(s:Show,season:number):number{
 const key=s.id+season%2;let v=wet.get(key)
 if(v===undefined){v=wild(s)?0:classes(s).filter(k=>courseOf(s,season,k).g.some(g=>g.k===2)).reduce((n,k)=>Math.min(n,k.tall),999);wet.set(key,v=v===999?0:v)}
 return v
}
// Share of rounds with four faults at most, from the last forty classes.
export function steady(y:K.State){
 const log=y.log.slice(-40).filter(q=>!['ride','combined'].includes(q.k)),n=log.length
 return Math.min(.9,Math.max(.3,(3+log.filter(q=>q.n&&q.f<=4).length)/(6+n)))
}
// Prize money that a show of this level has brought on average. Before the
// first one it is nothing, so that no plan is built on money to be won.
const usual=(y:K.State,level:number)=>{const log=y.log.slice(-60).filter(q=>q.l===level),shows=new Set(log.map(q=>q.s*100+q.w)).size;return shows?log.reduce((n,q)=>n+q.e,0)/(shows+1)*.6:0}
export type Liking={sand:boolean,clear:number,of:number,clear2:number,of2:number}
// Which ground a horse goes better on, if its results say so: at least four
// classes on each and a clear difference.
export function likes(y:K.State,h:K.Horse):Liking|undefined{
 const all=y.log.filter(q=>q.o===h.name&&!places[q.p].land),part=(sand:boolean)=>all.filter(q=>(places[q.p].sand||places[q.p].indoor)===sand),count=(l:K.Rec[])=>[l.filter(q=>q.c).length,l.length]
 const [a,b]=count(part(true)),[c,d]=count(part(false));if(b<4||d<4||Math.abs(a/b-c/d)<.2)return
 return a/b>c/d?{sand:true,clear:a,of:b,clear2:c,of2:d}:{sand:false,clear:c,of:d,clear2:a,of2:b}
}

// --- A look ahead --------------------------------------------------------------------
// The weeks as they should go: journeys, fees, freshness, heights. The horses
// are copies. Fresh and money follow the rules of endWeek in web/career.ts.
type Beast={id:number,fresh:number,fit:number,grade:number,good:number,cap:number,
 // Sent by an owner who waits for something. It goes on the lorry before the others.
 sent?:1,
 // The first week in which it can start again.
 back?:number}
export type Leg={show:string,week:number,cash:number,cost:number,fresh:Record<number,number>,open:boolean,classes:number}
export type Outlook={legs:Leg[],cash:number,least:number,low:{h:number,fresh:number,week:number}|undefined}
type Now={week:number,cash:number,horses:Beast[],licence:number,rank:number,past?:Show,points:Partial<Record<Tour,number>>,
 // The shows of this season that a horse has been to, by its number.
 been:Record<number,number>}
const start=(c:K.Career):Now=>{
 const y=c.state!,past=y.past&&y.past.season===c.season?showOf(c.season,y.past.show):undefined
 return {week:y.week,cash:c.cash,horses:y.horses.map(h=>({id:h.id,fresh:h.fresh,fit:h.fit,grade:h.grade,good:h.good,cap:Math.min(h.scope,K.ripe(h.age)),...(h.call&&!h.call.kept?{sent:1 as const}:{}),...(h.hurt?{back:h.hurt.until-c.season*52}:{})})),licence:y.licence,rank:K.rankOf(c),past,points:{},been:Object.fromEntries(y.horses.map(h=>[h.id,outings(c,h)]))}
}
const well=(q:Now)=>q.horses.filter(h=>!(h.back!>q.week))
const best=(q:Now)=>[...well(q).length?well(q):q.horses].sort((a,b)=>b.grade-a.grade||b.fresh-a.fresh)
// What the owner, the federation or a firm has asked for this season and still waits for.
const asked=(c:K.Career)=>c.state!.asks?.s===c.season?c.state!.asks.list.filter(q=>!q.end):[]
// A horse that its owner wants to see seldom has been out often enough.
const spare=(c:K.Career,been:number,id:number)=>asked(c).some(w=>w.k==='few'&&w.h===id&&been>=w.n!)
const outings=(c:K.Career,h:K.Horse)=>new Set(c.state!.log.filter(r=>r.s===c.season&&r.o===h.name).map(r=>r.w)).size
// The same for today, for whoever decides on a Wednesday.
export const spared=(c:K.Career,h:K.Horse)=>spare(c,outings(c,h),h.id)
// The door of a show for the rider that this will be by then.
export function doorOpen(c:K.Career,s:Show,q:{licence:number,rank:number,horses:{grade:number}[]}):boolean{
 const off=c.state!.hurt;if(off&&off.until>stamp(c.season,s.week))return false
 if(s.legs.some(l=>l.endsWith('Final')||l==='championship'))return K.admission(c,s).open
 if(!s.level||wild(s)||c.state!.invites.some(i=>i.show===s.id))return true
 if(q.licence<3)return false
 return s.level===1||q.rank>0&&q.rank<=K.gates[s.level]
}
const home=(c:K.Career)=>nations[c.state!.team].home
// The journey with the rules of the career, from where the last show left us.
const road=(c:K.Career,s:Show,q:Now,horses:number)=>{const y=c.state!,{past,...rest}=y;return till.trip({...c,cash:q.cash,state:{...rest,licence:q.licence,...(q.past?{past:{show:q.past.id,season:c.season} as K.Visit}:{})} as K.State},s,horses)}
// The classes that one rider starts in: the big one with the best horse, the
// others with whoever is fresh. One horse does all three only when it is easy.
function entries(s:Show,q:Now,ids:number[]):{k:Class,h:Beast}[]{
 const out:{k:Class,h:Beast}[]=[],list=well(q).filter(h=>ids.includes(h.id)),left=new Map(list.map(h=>[h.id,h.fresh]))
 for(const k of classes(s)){
  if(k.kind==='nations'||k.kind==='bars'||k.kind==='championship'||k.back)continue
  const h=list.filter(h=>K.fits(h,k)&&left.get(h.id)!>55).sort((a,b)=>k.kind==='grandprix'||k.kind==='final'?b.grade-a.grade:left.get(b.id)!-left.get(a.id)!)[0]
  if(h){out.push({k,h});left.set(h.id,left.get(h.id)!-14)}
 }
 return out
}
function goHome(c:K.Career,q:Now,away:number[]){
 const y=c.state!,rest=[1,1.2,1.4][K.step(y,'care')],gallop=[1,1.25,1.5][K.step(y,'gallop')]
 for(const h of q.horses){
  const gone=away.includes(h.id),slow=.82+.36*h.fit/100,plan=h.fresh<72?0:1
  h.fresh=Math.min(100,h.fresh+(gone?10:[31,20][plan]*rest)*slow);h.fit=Math.min(100,Math.max(25,h.fit+(gone?1.4:plan?4.4*gallop*(1-h.fit/112):-1.8)))
 }
 q.cash+=till.week(y,q.week,q.horses.length,!!away.length)+y.sponsors.reduce((n,s)=>n+s.week,0);q.week++
}
// Drives to one show and home again. Good rounds bring horse and rider on by
// the share that this rider has shown so far.
function visit(c:K.Career,q:Now,p:{show:string,h:number[]}):Leg{
 const s=showOf(c.season,p.show)!,y=c.state!,ids=p.h.filter(id=>q.horses.some(h=>h.id===id)),open=doorOpen(c,s,q),t=road(c,s,q,Math.max(1,ids.length)),g=steady(y)
 const fresh=Object.fromEntries(q.horses.filter(h=>ids.includes(h.id)).map(h=>[h.id,Math.round(h.fresh)]))
 for(const id of ids)q.been[id]=(q.been[id]??0)+1
 q.cash-=t.cost;for(const h of q.horses)if(ids.includes(h.id))h.fresh=Math.max(0,h.fresh-t.tired)
 const list=entries(s,q,ids);let paid=t.cost
 for(const {k,h} of list){
  const real=y.horses.find(r=>r.id===h.id)!,fee=till.fee(s,k,q.cash);q.cash-=fee;paid+=fee
  for(let i=0;i<(k.stages>1?1+g*.5:1);i++)h.fresh=Math.max(0,h.fresh-K.effortOf(courseOf(s,c.season,k,0),k.tall,{...real,fit:h.fit}))
  if(!wild(s)&&k.tall>=h.grade-10&&h.grade<h.cap){h.good+=g;const need=K.roundsFor(h.grade);if(h.good>=need){h.good-=need;h.grade+=5}}
  if(!wild(s)&&k.tall>=130)q.licence=Math.min(3,q.licence+g)
  if(k.tour)q.points[k.tour]=(q.points[k.tour]??0)+1
 }
 q.cash+=usual(y,s.level);q.past=s
 const days=classes(s);for(const h of q.horses)if(ids.includes(h.id))h.fresh=Math.min(100,h.fresh+3*(days.at(-1)!.day-days[0].day))
 return {show:s.id,week:s.week,cash:Math.round(q.cash),cost:Math.round(paid),fresh,open,classes:list.length}
}
export function outlook(c:K.Career,stops:readonly Stop[],from?:Now):Outlook{
 const q=from??start(c),legs:Leg[]=[],by=new Map(stops.map(p=>[p.week,p]));let least=q.cash,low:Outlook['low']
 while(q.week<=closing){
  const p=by.get(q.week)
  if(p){
   const leg=visit(c,q,p);legs.push(leg);least=Math.min(least,q.cash)
   for(const [h,fresh] of Object.entries(leg.fresh))if(!low||fresh<low.fresh)low={h:+h,fresh,week:q.week}
  }
  goHome(c,q,p?p.h:[])
 }
 return {legs,cash:Math.round(q.cash),least:Math.round(least),low}
}

// --- The proposal ---------------------------------------------------------------------
// Freshness below which the trainer does not put a horse on the lorry.
export const rested=72
type Pick={s:Show,z:number,why:Why[],or?:string}
type Ask={c:K.Career,m?:Memory,q:Now,taken:readonly Stop[],goal:number}
// What speaks for a show, in points, each with its reason. Money and distance
// speak against it.
function weigh({c,m,q,taken,goal}:Ask,s:Show,ch:Chapter):Pick|undefined{
 const y=c.state!,cs=classes(s),lead=best({...q,week:s.week})[0],h=y.horses.find(p=>p.id===lead.id)!,open=doorOpen(c,s,q)
 if(lead.back!>s.week)return
 if(!open||!cs.some(k=>lead.grade>=k.need&&!(k.final&&!K.qualified(y,k.final))))return
 const grand=cs.find(k=>k.kind==='grandprix'||k.kind==='final'&&K.qualified(y,k.final!)),t=road(c,s,q,1),fees=cs.filter(k=>K.fits(lead,k)).reduce((n,k)=>n+till.fee(s,k,q.cash),0),cost=t.cost+fees,why:{z:number,w:Why}[]=[],say=(z:number,w:Why)=>why.push({z,w}),at=places[s.place]
 if(!t.lift&&q.cash-cost<floor(q.cash)||t.air&&cost>q.cash*.3)return
 if(wild(s)){
  if(s.week<11||y.log.some(r=>r.s===c.season&&places[r.p].land)||taken.some(p=>wild(showOf(c.season,p.show)!)))return
  // Nobody of the first thirty in the world takes the Grand Prix horse across the fields.
  if(lead.grade>=150&&q.rank&&q.rank<=30&&!y.goals.some(g=>g.k==='country'&&!g.done))return
  return {s,z:(y.goals.some(g=>g.k==='country'&&!g.done)?2.4:.7)-t.km/900-cost/2500,why:[{k:'country'}]}
 }
 // Promises and doors come first.
 // What was promised of Aachen is the Grand Prix of July, and no small show in August is that.
 const vow=m?.facts.filter(f=>f.k==='vow'&&f.place===s.place&&(s.level===5||f.what!=='aachen'&&f.what!=='win')&&f.until>=stamp(c.season,s.week)&&!m.facts.some(p=>(p.k==='kept'||p.k==='broke')&&p.vow===f.id)).at(-1)
 if(vow?.k==='vow')say(9,{k:'vow',to:vow.to})
 // Where two of them want the same week, the horse can be lost and the money can't.
 const want=asked(c).find(q=>q.w===s.week&&q.p===s.place)
 if(want)say(want.who==='owner'?14:7.4,{k:'wish',who:want.who,...(want.firm?{firm:want.firm}:{}),...(want.h?{h:want.h}:{})})
 for(const tour of ['bronze','silver','gold'] as const){
  if(cs.some(k=>k.final===tour)){const in_=K.qualified(y,tour);if(in_||(y.tours[tour][0]?.length??0)+(q.points[tour]??0)>2)say(in_?12:3,{k:in_?'final':'hope',tour,have:0,need:series[tour].places});continue}
  const k=cs.find(k=>k.tour===tour);if(!k||lead.grade<k.need||s.week>=series[tour].final)continue
  const have=(y.tours[tour][0]?.length??0)+(q.points[tour]??0),need=series[tour].best,left=calendar(c.season).filter(p=>p.week>s.week&&p.week<series[tour].final&&doorOpen(c,p,q)&&classes(p).some(k=>k.tour===tour)).length
  if(have>1&&have<need&&s.week>series[tour].final-4&&left<6)say(3.4,{k:'last',tour,have:Math.round(have),need});else if(have<need)say(tour==='bronze'&&s.level===0?.8:1.7,{k:'tour',tour,have:Math.round(have),need})
 }
 if(K.called(c,s))say(8,{k:'team',country:K.federation(y.team)})
 if((m?.dream==='aachen'||m?.dream==='win')&&s.place==='aachen'&&s.level<5&&(s.level||!q.rank))say(4.5,{k:'dream'})
 if(s.level&&s.level>Math.max(0,...y.log.map(r=>r.l),...taken.map(p=>showOf(c.season,p.show)!.level)))say(4.2,{k:'door',level:s.level})
 // What horse and rider need next.
 if(q.licence<3&&cs.some(k=>k.tall>=130&&lead.grade>=k.need))say(3.6,{k:'licence',left:Math.max(1,Math.ceil(3-q.licence))})
 if(lead.grade<lead.cap&&cs.some(k=>k.tall>=lead.grade-10&&lead.grade>=k.need))say(2.6,{k:'raise',h:h.id,tall:lead.grade+5,left:Math.max(1,Math.ceil(K.roundsFor(lead.grade)-lead.good))})
 const water=waterIn(s,c.season)
 if(water&&water<=lead.grade){
  const stop=m?.facts.filter(f=>f.k==='round'&&f.h===h.id&&f.at>=stamp(c.season,0)-52&&f.stops?.some(p=>p.kind==='water')).at(-1)
  if(stop?.k==='round'&&water<=130)say(3.2,{k:'again',h:h.id,tall:water,at:stop.place})
 }
 const like=likes(y,h);if(like&&like.sand===sandy(s))say(2.4,{k:'surface',h:h.id,...like})
 const was=y.log.filter(r=>r.p===s.place&&r.n&&r.n<4&&r.s<c.season).sort((a,b)=>a.n-b.n||b.s-a.s)[0];if(was)say(2,{k:'back',pos:was.n})
 if(ch.id==='winter'&&at.indoor)say(1.8,{k:'indoor'})
 if(t.km<=350)say(2.3-t.km/250,{k:'near',km:t.km})
 if(q.cash<3500&&!s.level)say(2,{k:'purse',fee:fees+(t.stable??0)})
 if(s.level===goal&&s.level>1)say(1.5,{k:'big',level:s.level})
 if(grand&&grand.points&&lead.grade>=grand.need)say(.6+grand.points/60,{k:'points',n:grand.points})
 if(!why.length)return
 why.sort((a,b)=>b.z-a.z)
 const again=taken.filter(p=>showOf(c.season,p.show)!.place===s.place).length,rode=y.log.some(r=>r.s===c.season&&r.p===s.place)
 // The second journey of a career goes somewhere else: at the same place a month later stand
 // the same three courses.
 const twice=rode&&!taken.some(p=>p.week<s.week)&&y.log.every(r=>r.s===y.log[0].s&&r.w===y.log[0].w)
 // A new year does not open over fences that the horse outgrew, in the hall where the career
 // began, unless the account is empty.
 const outgrown=!s.level&&c.season>y.log[0]?.s&&!taken.length&&!y.log.some(r=>r.s===c.season)&&q.rank>0&&q.cash>=3500&&lead.grade-Math.max(...cs.map(k=>k.tall))>=15
 const z=why.reduce((n,p,i)=>n+p.z/(i+1),0)-(goal-s.level)*(s.level<goal?1.5:0)-t.km/1200-cost/Math.max(1500,q.cash*.12)-again*3.5-(twice?6:rode?2:0)-(outgrown?6:0)
 // A door that is shut today needs another show in the same week that is open.
 const shut=!K.admission(c,s).open,small=shut?inWeek(c.season,s.week).filter(p=>p.level<2&&!wild(p)&&K.admission(c,p).open).sort((a,b)=>road(c,a,q,1).km-road(c,b,q,1).km)[0]?.id:undefined
 return shut&&!small?undefined:{s,z,why:why.map(p=>p.w),...(small?{or:small}:{})}
}
// How far into the red a plan may lead. Whoever is there already gets the
// cheapest shows, because staying at home pays less than twelve places do.
const floor=(cash:number)=>cash>4000?1500:cash>0?-1500:Math.max(till.limit+1000,cash-1200)
// The highest level this rider should mostly ride at.
const goalOf=(q:Now)=>{const top=best(q)[0].grade,door=q.licence<3?0:!q.rank?1:q.rank<=35?5:q.rank<=70?4:q.rank<=120?3:q.rank<=190?2:1;return Math.min(door,top>=155?5:top>=150?4:top>=145?3:top>=140?2:top>=125?1:0)}
export type Keep={keep?:readonly Stop[],shows?:number}
// The plan from this week on. Shows that were ridden already are the log's
// business. What the player chose is kept.
export function propose(c:K.Career,m?:Memory,o:Keep={}):Plan{
 const y=c.state!,mine=(o.keep??[]).filter(p=>p.mine&&p.week>=y.week&&showOf(c.season,p.show)),stops:Stop[]=[...mine],q=start(c),aims:Aim[]=[]
 const ridden=new Set(y.log.filter(r=>r.s===c.season).map(r=>r.w)),last=Math.max(-9,...ridden),been=ridden.size
 for(const ch of chapters){
  if(ch.to<y.week)continue
  const goal=goalOf(q),before=copy(q),from=Math.max(ch.from,y.week),share=(ch.to-from+1)/(ch.to-ch.from+1),had=[...ridden].filter(w=>w>=ch.from&&w<=ch.to).length,own=mine.filter(p=>p.week>=ch.from&&p.week<=ch.to)
  const want=Math.max(share>.3||ch.id==='final'&&!had?1:0,Math.round((o.shows?ch.shows[1]*o.shows/14:ch.shows[1])*share-had*.5))-own.length
  aims.push(aimOf(c,ch,q,goal,stops))
  const weeks:Pick[][]=[]
  for(let w=from;w<=ch.to;w++){
   if(own.some(p=>Math.abs(p.week-w)<2)||w-last<2&&last>0)continue
   const list=inWeek(c.season,w).flatMap(s=>{const p=weigh({c,m,q,taken:stops,goal},s,ch);return p?[p]:[]}).sort((a,b)=>b.z-a.z);if(list.length)weeks.push(list.slice(0,2))
  }
  // Every choice of weeks with a week at home between two shows. The value of
  // the shows counts, and so does an even spacing.
  const past=stops.filter(p=>p.week<from).map(p=>p.week).concat(last).reduce((a,b)=>Math.max(a,b),-9)
  let sets:{z:number,list:Pick[]}[]=[]
  const go=(i:number,list:Pick[],z:number)=>{
   if(list.length===want||i===weeks.length){if(list.length)sets.push({z:z-(want-list.length)*4,list});if(list.length===want)return}
   for(let j=i;j<weeks.length;j++)for(const p of weeks[j]){
    const gap=p.s.week-(list.at(-1)?.s.week??past);if(gap<2)continue
    if(list.some(r=>r.s.place===p.s.place))continue
    go(j+1,[...list,p],z+p.z-(gap===2?1.6:0)-(gap>5?(gap-5)*.4:0))
   }
  }
  if(want>0)go(0,[],0)
  sets.sort((a,b)=>b.z-a.z);sets=sets.slice(0,60)
  let took:Stop[]=[...own]
  for(const set of [...sets,...sets.slice(0,6).flatMap(s=>s.list.map((_,i)=>({z:0,list:s.list.filter((_,j)=>j!==i)})))]){
   const test=copy(before),list=set.list.map((p):Stop=>({show:p.s.id,week:p.s.week,h:[],why:p.why,...(p.or?{or:p.or}:{})}));if(ahead(c,test,[...own,...list].sort((a,b)=>a.week-b.week),ch.to)){took=[...own,...list];break}
  }
  const line=took.sort((a,b)=>a.week-b.week);ahead(c,q,line,ch.to,true);for(const p of line)if(!stops.includes(p))stops.push(p)
 }
 // A yard far from everything gets its ten shows as well, if the money allows
 // it: the cheapest that fit between the others.
 for(let w=y.week,late=stops.length+been<10;late&&w<=closing&&stops.length+been<10;w++){
  if(stops.some(p=>Math.abs(p.week-w)<2)||w-last<2&&last>0)continue
  const goal=goalOf(start(c)),p=inWeek(c.season,w).flatMap(s=>{const p=weigh({c,m,q:start(c),taken:[],goal},s,chapterAt(w));return p?[p]:[]}).sort((a,b)=>b.z-a.z)[0];if(!p)continue
  const more=[...stops,{show:p.s.id,week:w,h:best(start(c)).slice(0,1).map(h=>h.id),why:p.why,...(p.or?{or:p.or}:{})}].sort((a,b)=>a.week-b.week),look=outlook(c,more)
  if(look.least>(stops.length+been<9?till.limit:-4000)&&look.legs.every(l=>Object.values(l.fresh).every(f=>f>=rested)))stops.push(more.find(q=>q.week===w)!)
 }
 stops.sort((a,b)=>a.week-b.week);foresee(c,stops);spread(stops)
 return {v:1,season:c.season,made:y.week,stops,aims:aims.flatMap(a=>named(c,a,stops))}
}
const copy=<X>(x:X):X=>structuredClone(x)
// Rides a part of the plan in the head. True if every horse is fresh enough and
// the money lasts. Who travels is decided on the way: whoever is rested.
function ahead(c:K.Career,q:Now,stops:Stop[],to:number,force=false):boolean{
 for(const by=new Map(stops.map(p=>[p.week,p]));q.week<=to;){
  const p=by.get(q.week)
  if(p){
   const s=showOf(c.season,p.show)!,need=Math.min(...classes(s).map(k=>k.need)),able=best(q).filter(h=>h.fresh>=rested&&h.grade>=need),free=able.filter(h=>!spare(c,q.been[h.id],h.id)),fit=free.length?free:able,own=p.why.find(w=>w.k==='wish'&&w.h)
   if(!fit.length&&!force)return false
   if(!p.h.length||!p.h.every(id=>q.horses.some(h=>h.id===id)))p.h=(fit.length?[...fit].sort((a,b)=>(b.sent??0)-(a.sent??0)):best(q)).filter((h,i)=>!i||!(h.back!>q.week)).slice(0,road(c,s,q,1).air?1:2).map(h=>h.id)
   // The one that was asked for comes along, whoever else does.
   if(own?.k==='wish'&&!p.h.includes(own.h!)&&able.some(h=>h.id===own.h))p.h=[own.h!,...p.h].slice(0,2)
   const was=q.cash;visit(c,q,p);if(!force&&q.cash<floor(was)-1)return false
  }
  goHome(c,q,p?p.h:[])
 }
 return true
}
// Small water before big water can only be seen once the later shows are known.
function foresee(c:K.Career,stops:Stop[]){
 for(const [i,p] of stops.entries()){
  const s=showOf(c.season,p.show)!,low=waterIn(s,c.season);if(!low||low>130)continue
  const then=stops.slice(i+1).map(q=>showOf(c.season,q.show)!).find(q=>q.place!==s.place&&waterIn(q,c.season)>=low+10)
  if(then)p.why.splice(p.why[0]?.k==='vow'||p.why[0]?.k==='final'?1:0,0,{k:'water',tall:low,then:then.place,high:waterIn(then,c.season)})
 }
}
// The strongest reason goes first, and no reason leads more than three times in
// a year while there is another true one. What was said twice is left out where
// it would only be the second or third reason.
function spread(stops:Stop[]){
 const used:Record<string,number>={},told:Record<string,number>={},heavy=['final','vow','wish','team','door','dream','last','hope']
 for(const p of stops){
  // A show may have none, and then its page has no line.
  if(!p.why.length)continue
  const at=p.why.findIndex(w=>heavy.includes(w.k)||(used[w.k]??0)<2),k=Math.max(0,at),[w]=p.why.splice(k,1);p.why=[w,...p.why.filter(q=>heavy.includes(q.k)||(told[q.k]??0)<2)].slice(0,3);used[w.k]=(used[w.k]??0)+1;for(const q of p.why)told[q.k]=(told[q.k]??0)+1
 }
}
const aimOf=(c:K.Career,ch:Chapter,q:Now,goal:number,before:readonly Stop[]):Aim=>{
 const y=c.state!,h=best(q)[0],ridden=Math.max(0,...y.log.map(r=>r.l),...before.map(p=>showOf(c.season,p.show)!.level)),chapter=ch.id,tour:Tour=goal<2?'bronze':goal<4?'silver':'gold',grow=h.grade<h.cap
 const raise:Aim={chapter,k:'raise',h:h.id,tall:Math.min(h.cap,h.grade+(ch.id==='winter'?5:10))}
 if(ch.id==='final')return {chapter,k:K.qualified(y,tour)?'final':'clear',tour,place:''} as Aim
 if(q.licence<3)return h.grade<130&&grow?raise:{chapter,k:'licence'}
 if(ch.id==='autumn')return {chapter,k:'qualify',tour}
 if(goal>ridden)return {chapter,k:'door',level:goal}
 if(ch.id==='winter'&&grow)return raise
 if(ch.id==='spring'){const next=[190,120,70,35,12].find(n=>!q.rank||q.rank>n);if(next)return {chapter,k:'rank',n:next}}
 return {chapter,k:'top',level:goal}
}
// A horse has come that somebody waits for. The shows stay, and who travels to them is
// decided again. What the player has chosen is not touched.
export function crew(c:K.Career,p:Plan):Plan{
 const now=c.state!.week,stops=p.stops.map(s=>s.week<now||s.mine?s:{...s,h:[]});ahead(c,start(c),stops.filter(s=>s.week>=now),closing,true);return {...p,stops}
}

// Reasons grow old: a horse is ready, a round for the licence is ridden. The
// shows stay as they are. What no longer holds goes, and only a show that has
// nothing left to speak for it is asked again.
export function renew(c:K.Career,m:Memory|undefined,p:Plan):Plan{
 const y=c.state!,q=start(c),goal=goalOf(q),now=chapterAt(y.week),said=new Set<string>()
 const holds=(w:Why)=>{
  if(w.k==='licence')return q.licence<3
  if(w.k!=='raise')return w.k!=='door'||!y.log.some(r=>r.l>=w.level)
  const h=q.horses.find(h=>h.id===w.h),key=w.h+'/'+w.tall;return !!h&&w.tall>h.grade&&!said.has(key)&&!!said.add(key)
 }
 const stops=p.stops.map((s):Stop=>{
  if(s.week<y.week)return s
  const old=s.why.filter(holds);if(old.length)return {...s,why:old}
  const why=weigh({c,m,q:copy(q),taken:[],goal},showOf(c.season,s.show)!,chapterAt(s.week))?.why.filter(w=>w.k!=='tour'||w.need).filter(holds);return why?.length?{...s,why}:s
 })
 return {...p,stops,aims:p.aims.flatMap(a=>a.chapter===now.id?named(c,aimOf(c,now,q,goal,stops.filter(s=>s.week>=y.week)),stops):[a])}
}
// A clear round somewhere is an aim only with a name.
const named=(c:K.Career,a:Aim,stops:Stop[]):Aim[]=>{if(a.k!=='clear')return [a];const p=stops.filter(p=>chapterAt(p.week).id===a.chapter).at(-1);return p?[{...a,place:showOf(c.season,p.show)!.place}]:[]}

// --- Changes by the player ---------------------------------------------------------
const stopFor=(c:K.Career,id:string,h?:number[]):Stop=>{
 const s=showOf(c.season,id)!,y=c.state!,need=Math.min(...classes(s).map(k=>k.need)),ready=[...y.horses].sort((a,b)=>b.grade-a.grade).filter(p=>p.grade>=need)
 const q=start(c),w=weigh({c,q,taken:[],goal:goalOf(q)},s,chapterAt(s.week))
 return {show:id,week:s.week,h:h??ready.slice(0,1).map(p=>p.id),why:w?.why.slice(0,3)??[],mine:1}
}
export const add=(c:K.Career,p:Plan,id:string,h?:number[]):Plan=>({...p,stops:[...p.stops.filter(q=>q.week!==showOf(c.season,id)!.week),stopFor(c,id,h)].sort((a,b)=>a.week-b.week)})
export const drop=(p:Plan,id:string):Plan=>({...p,stops:p.stops.filter(q=>q.show!==id)})
export const swap=(c:K.Career,p:Plan,out:string,id:string,h?:number[]):Plan=>add(c,drop(p,out),id,h)
// What a change costs: money at the end of the year, the tiredest start, starts
// for a tour, water that would come without practice, and doors that are shut.
export type Cost={money:number,least:number,low?:{h:number,fresh:number,week:number},tired?:{h:number,fresh:number,show:string},shut?:{show:string,why:string},tour?:{tour:Tour,have:number,had:number},water?:{show:string,high:number},broke?:string}
export function price(c:K.Career,was:Plan,now:Plan):Cost{
 const a=outlook(c,was.stops),b=outlook(c,now.stops),added=now.stops.filter(p=>!was.stops.some(q=>q.show===p.show)),out:Cost={money:b.cash-a.cash,least:b.least,...(b.low?{low:b.low}:{})}
 const tired=b.legs.flatMap(l=>Object.entries(l.fresh).map(([h,fresh])=>({h:+h,fresh,show:l.show}))).filter(p=>p.fresh<rested&&!a.legs.some(l=>l.show===p.show&&(l.fresh[p.h]??100)<rested)).sort((p,q)=>p.fresh-q.fresh)[0];if(tired)out.tired=tired
 const shut=added.map(p=>({p,g:K.admission(c,showOf(c.season,p.show)!)})).find(q=>!q.g.open);if(shut)out.shut={show:shut.p.show,why:shut.g.why}
 const legs=(o:Outlook,t:Tour)=>o.legs.filter(l=>l.open&&classes(showOf(c.season,l.show)!).some(k=>k.tour===t)).length+(c.state!.tours[t][0]?.length??0)
 for(const tour of ['gold','silver','bronze'] as const)if(legs(b,tour)<legs(a,tour)&&legs(b,tour)<series[tour].best){out.tour={tour,have:legs(b,tour),had:legs(a,tour)};break}
 const small=was.stops.find(p=>p.why.some(w=>w.k==='water')&&!now.stops.some(q=>q.show===p.show)),big=small?.why.find(w=>w.k==='water')
 if(big?.k==='water'&&now.stops.some(q=>showOf(c.season,q.show)!.place===big.then))out.water={show:now.stops.find(q=>showOf(c.season,q.show)!.place===big.then)!.show,high:big.high}
 const vow=was.stops.find(p=>p.why.some(w=>w.k==='vow')&&!now.stops.some(q=>q.show===p.show));if(vow)out.broke=vow.show
 return out
}
// Weeks at home on purpose, before the shows that need them.
export const rests=(p:Plan):{from:number,to:number,before:string}[]=>p.stops.flatMap((s,i)=>{const last=p.stops[i-1]?.week??p.made-1;return s.week-last>3?[{from:last+1,to:s.week-1,before:s.show}]:[]})

// --- The week has come ------------------------------------------------------------------
// The show to travel to now, or why not. A door that is still shut leads to the
// small show of the same week. A tired horse stays at home.
export type Due={show?:Show,h:number[],why?:'shut'|'tired'|'money'|'horse'}
export function due(c:K.Career,p:Plan):Due|undefined{
 const y=c.state!,stop=p.season===c.season?p.stops.find(q=>q.week===y.week):undefined;if(!stop||y.visit)return
 let why:Due['why']
 for(const id of [stop.show,...stop.or?[stop.or]:[],...inWeek(c.season,y.week).filter(s=>!s.level&&!wild(s)).sort((a,b)=>till.trip(c,a,1).km-till.trip(c,b,1).km).map(s=>s.id)]){
  const s=showOf(c.season,id);if(!s)continue
  if(!K.admission(c,s).open){why??='shut';continue}
  const need=Math.min(...classes(s).filter(k=>!K.classOpen(c,s,k)).map(k=>k.need)),able=y.horses.filter(h=>!h.hurt&&h.grade>=need&&!K.stays(c,h))
  if(!able.length){why??='horse';continue}
  const well=able.filter(h=>h.fresh>=62),free=well.filter(h=>!spared(c,h)),fit=free.length?free:well;if(!fit.length){why??='tired';break}
  const h=[...fit.filter(q=>stop.h.includes(q.id)),...fit.filter(q=>!stop.h.includes(q.id)).sort((a,b)=>b.grade-a.grade)].slice(0,Math.max(1,stop.h.length)),t=till.trip(c,s,h.length)
  if(t.cost&&c.cash-t.cost<till.limit||s.level>1&&c.cash-t.cost<Math.min(...classes(s).map(k=>till.fee(s,k,c.cash)))){why??='money';continue}
  return {show:s,h:h.map(q=>q.id),...(id===stop.show?{}:{why:why??'shut'})}
 }
 return {h:[],why:why??'shut'}
}

// Weeks without a show go by together, until the next one or until somebody
// needs an answer. `gist` is the one thing worth a line.
export type Passed={weeks:number,facts:Fact[],gist?:Fact,for:'show'|'offer'|'invited'|'winter'|'week'}
const weight=(f:Fact)=>f.k==='trade'?f.what==='gone'?7:9:f.k==='year'?10:f.k==='raised'?8:f.k==='door'?9:f.k==='money'?6:f.k==='theirs'?(f.pos===1?5+f.level*.4:f.pos&&f.pos<4?3+f.level*.3:f.who==='luana'?1.5:0):f.k==='home'&&f.rested?2:f.k==='body'?9:0
export const gistOf=(facts:readonly Fact[])=>[...facts].sort((a,b)=>weight(b)-weight(a))[0]
// `each` is called before a week ends, for what the yard does in it.
export function pass(c:K.Career,m:Memory,p?:Plan,each?:()=>void,most=99):Passed{
 const facts:Fact[]=[];let weeks=0,stop:Passed['for']='week'
 while(weeks<most){
  const y=c.state!,season=c.season,offer=!!y.offer||!!y.call,asked=y.invites.length
  each?.();const e=eve(c,m.ids);K.endWeek(c);facts.push(...remember(m,c,weekFacts(e,still(c))));weeks++
  if(c.season>season){stop='winter';break}
  if(p?.stops.some(q=>q.week===y.week)){stop='show';break}
  // Somebody is hurt, or something has come out: the player hears it in that week.
  if(facts.some(f=>f.k==='off'||f.k==='found'||f.k==='body'&&f.what==='hurt'||f.k==='trade'&&f.what==='retired'))break
  if((y.offer||y.call)&&!offer){stop='offer';break}
  // An owner waits three weeks. The last of them is a week to answer in.
  if(y.call&&y.call.until-stamp(c.season,y.week)===1){stop='offer';break}
  if(y.invites.length>asked){stop='invited';break}
 }
 const gist=facts.length?gistOf(facts):undefined
 return {weeks,facts,...(gist&&weight(gist)?{gist}:{}),for:stop}
}
