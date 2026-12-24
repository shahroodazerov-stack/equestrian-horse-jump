// What others want of this season. The federation, the owner of a horse in your yard
// and a firm that pays each ask for one thing, and two of them ask for things that
// can't both be had: two shows in the same week, or the same horse seldom and often.
// The rider has to disappoint somebody, and it is felt: a seat in the squad, a
// contract, a horse.
//
//   wishes(c)     what each of them wants, for the page of the week
//   told(c)       what came of it last week, in a sentence each
//
// `turn` asks and `judge` settles. Only web/career.ts calls them, when a week ends, and
// hands over what this file has to know of its rules, so that it need not import them.
import * as M from '../../content/money'
import {dice,horseNames,nations,pickOf} from '../../content/people'
import {calendar,closing,distance,places,type Show} from '../../content/season-plan'
import {askers,askerName,asks,askText,cityName,newsText,rewardText,riskText,rivers,standText,type Ask,type Asker,type State,type Words} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import type {Line} from '../../content/season-ledger'
import {classes} from '../contest'
import {stamp} from '../rivals'
import type * as K from '../career'

// One wish in the save. `w` and `p` are the week and the place of a show, `h` a horse,
// `n` how many shows, `firm` who pays, `x` the wish it stands against.
export type Asked={id:string,who:Asker,k:Ask,w?:number,p?:string,h?:number,n?:number,firm?:string,x?:string,end?:Exclude<State,'open'>,
 // The stamp of the week in which it was settled, and what came of it.
 at?:number,sum?:number,alone?:1,next?:string,o?:string}
export type Asks={s:number,list:Asked[],
 // The season until whose end you are in the squad.
 squad?:number,
 // What was settled in the last week of the year before.
 old?:Asked[]}
export type Wish={id:string,who:Asker,name:string,wants:string,stands:string,reward:string,risk:string,clash:string|null,state:State}
export type Rules={open:(s:Show)=>boolean,called:(s:Show)=>boolean}

export const inSquad=(y:K.State,season:number)=>(y.asks?.squad??0)>=season
const last=8                                    // weeks before the end after which nobody asks any more
const horseOf=(y:K.State,q:Asked)=>y.horses.find(h=>h.id===q.h)
const nameOf=(y:K.State,q:Asked)=>q.o??horseOf(y,q)?.name??''
// The shows of this season at which a horse has started, by its name in the results.
const shows=(y:K.State,season:number,name:string)=>new Set(y.log.filter(r=>r.s===season&&r.o===name).map(r=>r.w)).size
const at=(y:K.State,season:number,q:Asked)=>y.log.filter(r=>r.s===season&&r.w===q.w&&r.p===q.p)
const reached=(y:K.State,season:number,q:Asked):boolean=>{
 switch(q.k){
  case 'clear':return at(y,season,q).some(r=>r.c)
  case 'team':return at(y,season,q).some(r=>r.k==='nations')
  case 'place':return at(y,season,q).some(r=>r.n>0&&r.o===nameOf(y,q))
  case 'top':return at(y,season,q).some(r=>r.n>0&&r.n<6)
  case 'many':return shows(y,season,nameOf(y,q))>=q.n!
  case 'few':return false                        // nobody can say so before the year is over
 }
}

// --- What a page shows ------------------------------------------------------------------
const wordsOf=(c:K.Career,q:Asked,l:Lang):Words=>{const y=c.state!;return {horse:nameOf(y,q),city:q.p?cityName(places[q.p].city,l):'',week:q.w,n:q.n,firm:q.firm,sum:sumOf(c,q)}}
const firmOf=(y:K.State,q:Asked)=>y.sponsors.find(s=>s.name===q.firm)
const sumOf=(c:K.Career,q:Asked)=>q.sum??(q.who==='federation'?M.asks.federation(c.state!.rep):q.who==='sponsor'?Math.round((firmOf(c.state!,q)?.week??0)*M.asks.firm/50)*50:0)
const stays=(y:K.State,h?:K.Horse)=>y.horses.length<2||!!h&&(h.cut!==M.asks.poor||bound(y,h.id))
// A second horse comes if there is a box for it and she has only one with you.
const more=(y:K.State,room:boolean)=>room&&y.horses.filter(h=>h.owner==='philippa'&&!h.call).length<2
export function wishes(c:K.Career,l:Lang=tongue()):Wish[]{
 const y=c.state!,room=roomIn(y),list=y.asks?.s===c.season?y.asks.list:[]
 return list.map(q=>{const w=wordsOf(c,q,l),state=q.end??'open';return {id:q.id,who:q.who,name:q.who==='sponsor'?q.firm!:askerName[q.who][l],wants:askText(q.k,w,l),state,
  stands:state!=='open'?standText[state][l]:q.k==='few'||q.k==='many'?standText.of(shows(y,c.season,w.horse!),q.n!,l):standText.in(q.w!-y.week,l),
  reward:rewardText(q.who,{...w,next:more(y,room)},l),risk:riskText(q.who,{...w,alone:stays(y,horseOf(y,q))},l),clash:list.some(p=>p.id===q.x)?q.x!:null}})
}
const roomIn=(y:K.State)=>y.horses.filter(h=>!h.lent&&!h.call).length<2+(y.works.boxes??0)
export function told(c:K.Career,l:Lang=tongue()):string[]{
 const y=c.state!,was=stamp(c.season,y.week)-1,a=y.asks;if(!a)return []
 return [...a.old??[],...a.list].filter(q=>q.end&&(q.at===was||y.week<=3&&a.old?.includes(q))).map(q=>newsText(q.who,q.end!,{...wordsOf(c,q,l),alone:!!q.alone,next:q.next},l))
}

// --- How it ends ---------------------------------------------------------------------------
// What has come of the wishes by the end of this week, before the winter. Gives the
// money to book, and the horse that goes home.
export type Came={pay:{what:Line,sum:number}[],goes?:number}
export function judge(c:K.Career,make:(more:Partial<K.Horse>)=>K.Horse):Came{
 const y=c.state!,out:Came={pay:[]},a=y.asks;if(!a||a.s!==c.season)return out
 for(const q of a.list)if(!q.end){
  const end=endOf(c,q);if(!end)continue
  Object.assign(q,{end,at:stamp(c.season,y.week),sum:sumOf(c,q),...(q.h?{o:nameOf(y,q)}:{})});if(end==='void')continue
  const ok=end==='done',firm=firmOf(y,q),h=horseOf(y,q)
  if(q.who==='federation'){
   if(ok){out.pay.push({what:'federation',sum:sumOf(c,q)});a.squad=c.season+1}else if(inSquad(y,c.season))a.squad=c.season
  }else if(q.who==='sponsor'&&firm){
   if(ok){out.pay.push({what:'sponsors',sum:sumOf(c,q)});firm.until++}else y.sponsors=y.sponsors.filter(s=>s!==firm)
  }else if(q.who==='owner'&&h){
   if(ok){h.cut=M.asks.fair;if(more(y,roomIn(y))){const n=make(young(y,c.season));y.horses.push(n);q.next=n.name}}
   // The first time it costs money, the second time the horse. She keeps her word
   // where one is open between you, and leaves nobody on foot.
   else if(stays(y,h)){h.cut=M.asks.poor;q.alone=1}else out.goes=h.id
  }
 }
 return out
}
function endOf(c:K.Career,q:Asked):Asked['end']{
 const y=c.state!,over=y.week>=closing,h=horseOf(y,q),dated=q.w!==undefined
 if(reached(y,c.season,q))return 'done'
 if(q.who==='sponsor'&&!firmOf(y,q)||q.h&&!h)return 'void'
 if(q.k==='few'){const n=shows(y,c.season,nameOf(y,q));return n>q.n!?'missed':over?n>1?'done':'void':undefined}
 if(dated?y.week<q.w!:!over)return
 // Nobody holds a broken collarbone against you, or a horse that can't go.
 return y.hurt||h?.hurt||!dated&&y.horses.length===1&&y.horses[0].hurt?'void':'missed'
}
// A date that Philippa has your word on. The story keeps it, not this file.
const bound=(y:K.State,h:number)=>{const f=y.memory?.facts??[];return f.some(v=>v.k==='vow'&&v.to==='philippa'&&v.h===h&&!f.some(k=>(k.k==='kept'||k.k==='broke')&&k.vow===v.id))}
function young(y:K.State,season:number):Partial<K.Horse>&{name:string}{
 const r=dice(y.seed,'george',season),used=new Set([...y.horses,...y.gone].map(h=>h.name)),free=rivers.filter(n=>!used.has(n)),age=6+Math.floor(r()*2),scope=150+5*Math.floor(r()*3)
 return {name:free.length?pickOf(r,free):pickOf(r,horseNames),sex:Math.floor(r()*2),age,grade:age===6?120:130,scope,owner:'philippa'}
}

// --- What they ask -----------------------------------------------------------------------
// In her first year with you Philippa only wants Dublin, and that is in the story.
// Those who have not asked yet this season do, as soon as there is somebody to ask and
// time enough to do it. Who comes later asks for what stands against an earlier wish.
export function turn(c:K.Career,o:Rules):void{
 const y=c.state!
 if(y.asks?.s!==c.season)y.asks={s:c.season,list:[],...(inSquad(y,c.season)?{squad:y.asks!.squad}:{}),...(y.asks?.list.some(q=>q.at===stamp(c.season-1,closing))?{old:y.asks.list.filter(q=>q.at===stamp(c.season-1,closing))}:{})}
 else if(y.week>3)delete y.asks.old
 // Nobody asks anything of somebody who has not been seen riding yet.
 if(y.week>closing-last||!y.log.length)return
 for(const who of askers)if(!y.asks.list.some(q=>q.who===who)){
  const q=ask(c,who,y.asks.list,o);if(!q)continue
  const against=y.asks.list.find(p=>p.id===q.x);if(against)against.x=q.id
  y.asks.list.push(q)
 }
}
const best=(y:K.State)=>[...y.horses].filter(h=>!h.lent).sort((a,b)=>b.grade-a.grade||a.id-b.id)[0]
function ask(c:K.Career,who:Asker,list:Asked[],o:Rules):Asked|undefined{
 const y=c.state!,id=who+c.season,r=dice(y.seed,'ask',c.season,who),free=list.filter(q=>!q.end&&!q.x),left=(closing-y.week+1)/47,base={id,who}
 const show=(week:number,not?:string,h?:K.Horse)=>good(c,o,week,not,h)
 if(who==='federation'){
  // The team, if they would call you today. Otherwise the best show that takes you.
  const list=calendar(c.season).filter(s=>s.week>y.week+3&&s.week<y.week+30&&s.week<closing-2),team=list.filter(s=>s.legs.includes('nations')&&o.called(s));if(team.length&&r()<.6){const s=pickOf(r,team);return {...base,k:'team',w:s.week,p:s.place}}
  const all=list.filter(s=>s.week<y.week+22).flatMap(s=>show(s.week).filter(q=>q.id===s.id)),top=Math.max(...all.map(s=>s.level)),most=all.filter(s=>s.level===top);if(!most.length)return
  const s=pickOf(r,near(y,most).slice(0,5));return {...base,k:'clear',w:s.week,p:s.place}
 }
 const firm=who==='sponsor'?y.sponsors[0]:undefined,h=who==='owner'?y.horses.find(h=>h.owner==='philippa'&&!h.call&&h.since<c.season):best(y);if(!h||who==='sponsor'&&!firm)return
 const to={...base,...(firm?{firm:firm.name}:{})},dated=free.find(q=>q.w!==undefined&&q.w>y.week+2),few=free.find(q=>q.k==='few')
 // The same week somewhere else.
 const other=dated&&near(y,show(dated.w!,dated.p,who==='owner'?h:undefined))[0]
 if(who==='owner'){
  if(other&&r()<.5)return {...to,k:'place',w:other.week,p:other.place,h:h.id,x:dated!.id}
  return {...to,k:'few',h:h.id,n:Math.max(3,Math.round(7*left))+shows(y,c.season,h.name)}
 }
 if(few&&(!other||r()<.5))return {...to,k:'many',h:few.h,n:few.n!+Math.max(2,Math.round(4*left)),x:few.id}
 if(other)return {...to,k:'top',w:other.week,p:other.place,x:dated!.id}
 return {...to,k:'many',h:h.id,n:shows(y,c.season,h.name)+Math.max(3,Math.round(15*left))}
}
const near=(y:K.State,list:Show[])=>{const [lat,lon]=nations[y.team].home,home={lat,lon};return [...list].sort((a,b)=>distance(home,places[a.place])-distance(home,places[b.place])||a.id.localeCompare(b.id))}
// Shows of a week that take you today and have a class for a horse of yours. No
// final, no championship and no country: those are invitations of their own. Nothing
// that has to be flown to either: a firm in Suffolk has no stand in Calgary.
function good(c:K.Career,o:Rules,week:number,not?:string,h?:K.Horse):Show[]{
 const y=c.state!,own=h?[h]:y.horses,[lat,lon]=nations[y.team].home,home={lat,lon}
 return calendar(c.season).filter(s=>s.week===week&&s.place!==not&&!places[s.place].land&&distance(home,places[s.place])<4200&&!s.legs.some(g=>/Final|championship/.test(g))&&o.open(s)&&classes(s).some(k=>!k.final&&k.kind!=='nations'&&own.some(q=>q.grade>=k.need&&(!k.upto||q.grade<=k.upto))))
}

// --- From a save ---------------------------------------------------------------------------
const int=(n:unknown,a=0,b=1e6)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b,text=(s:unknown)=>typeof s==='string'&&s.length<=60&&!/[<>&"\0]/.test(s)
const sound=(q:Asked)=>!!q&&text(q.id)&&askers.includes(q.who)&&asks.includes(q.k)&&(['clear','team','place','top'].includes(q.k)?int(q.w,1,52)&&!!places[q.p!]:int(q.n,1,60)&&int(q.h))&&(q.who!=='sponsor'||text(q.firm))&&(q.h===undefined||int(q.h))&&(q.x===undefined||text(q.x))&&(q.at===undefined||int(q.at))&&(q.sum===undefined||int(q.sum))&&(q.end===undefined||['done','missed','void'].includes(q.end))&&(q.o===undefined||text(q.o))&&(q.next===undefined||text(q.next))
// What can't be read is left out, and they ask again at the end of the week.
export const checkedAsks=(a:unknown):Asks|undefined=>{const q=a as Asks|undefined;return q&&int(q.s,1)&&Array.isArray(q.list)&&q.list.length<9&&q.list.every(sound)&&(q.squad===undefined||int(q.squad))&&(q.old===undefined||Array.isArray(q.old)&&q.old.every(sound))?q:undefined}
