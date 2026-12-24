// The pages of the career: the week, the calendar, a show and its classes,
// the horses, the ranking and the record.
import {rider as listed} from './interface/names'
import {counted,language,say,tr} from '../content/text'
import './career.css'
import {label,type Course} from '../content/courses'
import {trails,landOf} from '../content/country'
import {shortcut} from '../content/jumpoff'
import {test} from '../content/tests'
import {nations,horseNames,dice} from '../content/people'
import {calendar,closing,codes,dateOf,dates,inWeek,levels,monthOf,opening,placeAt,places,series,showOf,type Show,type Tour} from '../content/season-plan'
import {mounts} from '../content/circuit'
import {pairs} from './competition'
import * as K from './career'
import {classes,courseOf,days,how,kinds,phaseEnd,pointsOf,prizeOf,stageName,standings,teamPrize,teams,through,turned,type Class,type Row} from './contest'
import {ranking,stamp,worth,type Rival} from './rivals'
import {drawn} from './flags'
import {money,thousands as metres} from './show'
import {map,shaped} from './map'
import {btn,panel,tabs,ui} from './ui'
import {blank} from './career/facts'
import {desk,join} from './career/desk'
import {add,crew,drop,pass,propose,renew,swap,type Plan} from './career/plan'
import {chapterAt} from '../content/season-shape'
import {settle} from './career/story'
import {talker} from './career/talk'
import {sunday,waits,weekend,type Shown} from './career/monday'
import {passedText,reasons,weekPage} from './career/week'
import {atStake,wishList} from './career/pages/stake'
import {homecoming,spoken} from './career/evening'
import {firstShow,inTime,ready,sound,waiting} from './career/onward'
import {horizons,type Where} from './career/horizons'
import {rival} from './career/rival'
import {news,type When} from './career/sudden'
import type {Session,Trained} from './career/training'
import {goalLines,goalNotes,oddBox,prospectLines,rivalLine,sessionBox,sessionEnd} from './career/pages/goals'
import {greatDay} from './career/pages/greatday'
import {greatOf} from './career/day'
import {told as wished} from './career/wishes'
import {calling,news as sent,ownerName} from './career/owners'
import {prospect} from './career/prospect'
import {callBox} from './career/pages/owner'
import {aged} from './career/last/keep'
import * as End from './career/last/when'
import {boardBox,beforeBox,eveningLine,lastBox,wordBox} from './career/last/page'
import {podium} from './career/podium'
import {prizePage,ribbon,type Prize} from './career/pages/prize'
import {planPage,type Open} from './career/pages/plan'
import * as M from './career/market'
import {least,lotPage,told,type Told} from './career/pages/market'
import {back as harmed} from './career/harm'
import {setback} from './career/setback'
import {wayOn,wentWrong} from './career/pages/setback'
import {lineOf,lines} from '../content/season-ledger'
import * as L from './career/level'
import {advised,dial,turned as dialled} from './career/pages/strength'
import {yearStory} from './career/pages/year'
import {between} from './career/between'
import {book,horseKeys,rated,riderKeys} from './career/pages/horse'
import {horse as horseRated,horseOf,rider as riderRated} from './career/ratings'
import * as W from './career/showday'
import {type Much} from '../content/season-weekend'
import {onRide} from './app/ride/listen'
import {held} from './show/honour/when'
import {because} from './yard/effect'
import {eveningDue} from './yard/evening'
import {evening as evenings} from '../content/yard/evening'
import {keep} from './career/memory'
import * as P from './career/photos/page'
import {albums} from './career/album/books'
import * as D from './career/photos/desk'
import {ratingName,whyMoved} from '../content/season-ratings'
import {againText} from '../content/season-market'
import {tongue} from '../content/season-weekend'
import {atHome} from './career/home/home'
import {faces,people} from '../content/story/people'
import type {Rider as Three} from './career/facts'
import type {Disk,Ride} from './vault'

export type Host={
 disk():Disk,store():void,page(name:string,back?:string):void,home():void,toast(text:string):void
 time(t:number):string,colours(team:string):string,head(mount:number):string,coat(mount:number):string,help():number,setHelp(n:number):void,aids:string[]
 ride(c:Course,fatigue:number,from:number):void,tell(text:string,seconds:number):void,prime(c:Course,horse:number):void,preview(list:boolean):void
 // The first look at a show. False where there is none, otherwise `then` comes after it.
 arrive?(m:ReturnType<typeof blank>,then:()=>void):boolean
 // The last classes are over and one of the horses leaves the ring for good.
 farewell?(h:K.Horse,then:()=>void):boolean
}
const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
const m=(cm:number)=>K.metres(cm),pct=(n:number)=>Math.round(n)+'%'
const many=(n:number,one:string,more=one+'s')=>counted(n,one,more)
const times=(n:number)=>n===1?tr`once`:n===2?tr`twice`:n?tr`${n} times`:tr`never`
// Brings a row to the middle of its own list and leaves the page where it is.
function centre(e:Element|null,within:string){
 const list=e?.closest(within);if(!e||!list)return
 const a=e.getBoundingClientRect(),b=list.getBoundingClientRect();list.scrollTop+=a.top-b.top-(b.height-a.height)/2
}
const month=[tr`Jan`,tr`Feb`,tr`Mar`,tr`Apr`,tr`May`,tr`Jun`,tr`Jul`,tr`Aug`,tr`Sep`,tr`Oct`,tr`Nov`,tr`Dec`]
const photo=(place:string)=>places[place].land?'land-'+places[place].land:String(places[place].site)
const specials:Record<string,string>={gold:tr`Gold Tour`,derby:tr`Derby`,nations:tr`Nations Trophy`,bars:tr`Six bars`,ride:tr`Cross-country`,combined:tr`Dressage and cross-country`,bronzeFinal:tr`Bronze Tour Final`,silverFinal:tr`Silver Tour Final`,nationsFinal:tr`Nations Trophy Final`,worldFinal:tr`World Final`,championship:tr`The Championship`}
const surface=(s:Show)=>places[s.place].land?'':places[s.place].sand?tr`Sand`:tr`Grass`
const list=[tr`Week`,tr`Calendar`,tr`Horses`,tr`Rankings`,tr`Record`]

export function careerPages(h:Host){
 let all=false,tab=0,sub:Record<number,number>={},picked='',taking:number[]=[],mount=0,rider=-1,onFoot='',verdict:K.Verdict|undefined,filter=0,sure='',back='home',own=0,leaf:number|undefined
 // The line of the plan that is open.
 let line:Open
 // The horse of the market that is looked at, what was said about it, what you would
 // offer, and the three fences that are being ridden with it.
 let picking=0,lot=-1,heard:Told={},bid=0,trying:{i:number,out?:{say:string[]}}|undefined
 // How much of the show is ridden, chosen before the journey, and the warm-up that
 // is being ridden or was just ridden.
 let much:Much='all',warming:{w:W.Warm,h:number,met:number,out?:W.Warmed}|undefined
 // The whole start list with everything about the class, for whoever asks for it. And
 // the nation and the strength of the others on the page of a new career.
 let whole=false,more=false,warm=false
 // The ride of a week at home, and what it brought once it is over.
 let session:{q:Session,h:number,out?:Trained,seen?:boolean}|undefined
 let draft:K.Setup={name:pairs[0].name,team:pairs[0].team,rider:0,look:0,horse:'',hard:1,level:50,seed:0}
 const life=()=>h.disk().career!,state=()=>life().state!
 // The memory of the career. One from before there was a memory starts to
 // remember on the day it is opened.
 const memory=()=>{const c=life(),y=state(),old=y.memory;y.looked??=[];const m=y.memory??=blank();if(!old||!m.ids.halvard)join(c,m);return m}
 const now=()=>desk(life(),memory(),{looked:state().looked})
 const plan=():Plan=>{const c=life(),y=state();return y.plan=End.kept(c,y.plan?.season===c.season?y.plan:propose(c,memory()))}
 let redraw:()=>void=()=>{}
 // Your numbers, with what the rounds of the last show changed about them.
 const mine=()=>{const all=memory().facts.filter(f=>f.k==='round'),last=all.at(-1);return now().rating(last?all.filter(f=>f.at===last.at).length:0)}
 const shift=(why=true)=>{const q=mine().moved;return q?`<p class="shift"><b>${ratingName[q.key][tongue()]}</b><span>${q.from}</span><i>${q.to>q.from?tr`up to`:tr`down to`}</i><span>${q.to}</span></p>${why?`<p>${whyMoved(q.why)}</p>`:''}`:''}
 // What this round, this weekend and this season are about, as far as somebody has counted it.
 const aims=(where:Where,only?:Parameters<typeof goalLines>[1])=>goalLines(horizons(life(),memory(),where),only)
 const foe=()=>rivalLine(rival(life()),fl)
 // Something nobody saw coming. It stands on the page until it has an answer.
 let odd:When|undefined
 const happens=(when:When)=>{const q=now().sudden(when);odd=q?when:undefined;return q}
 // The ride of this week at home: on the horse that goes to the next show, or on
 // whichever has a reason. `only` is the horse in front of whose box somebody asks.
 const drill=(only=0)=>{const c=life(),y=state(),h=only?[only]:plan().stops.find(q=>q.week>=y.week)?.h??[];for(const id of only?h:[...h,...y.horses.map(q=>q.id)]){const q=now().session(id);if(q)return {q,h:id}}}
 // The year as a book before the winter, and four pages of a horse on the day it leaves.
 const books=albums({life,memory,page:h.page,toast:h.toast})
 // The weeks at home: the trainer, a guest, the line of the next show. See career/home.
 const hosts=atHome({life,memory,plan,desk:now,drill:()=>drill(),flag:t=>fl(t),time:h.time,ride:(c,look,tired)=>{warming=session=trying=undefined;h.store();h.prime(c,look);h.ride(c,tired,0)}})
 // What is wrong and what can be done. An old flaw of a horse is not told every
 // week: it stands on the page of that horse, where `asked` looks at it alone.
 let asked=0
 const wrong=(id=0)=>{asked=id;const c=life(),y=state(),at=K.now(c),hide=(q:K.Horse)=>!id&&q.flaw?.out&&q.flaw.at!==undefined&&at-q.flaw.at>2?{...q,flaw:undefined}:id&&id!==q.id?{...q,flaw:undefined,hurt:undefined,shaken:undefined}:q
  return setback({...c,state:{...y,...(id?{hurt:undefined}:{}),horses:y.horses.map(hide)}} as K.Career,plan())}
 const talk=talker({life,memory,store:h.store,redraw:()=>again2(redraw)})
 const fl=(team:string)=>drawn(team)?`<img class="fl" alt="${team}" src="${h.colours(team)}">`:`<span class="fl code">${team}</span>`
 const row=(cells:(string|number)[],me=false,act='')=>`<tr${me?' class="me"':act?' class="to"':''}${act?` data-act="${act}" tabindex="0" role="button"`:''}>${cells.map(c=>'<td>'+c+'</td>').join('')}</tr>`
 // A head that begins with > sets its column flush right, as figures are.
 const table=(heads:string[],rows:string[],name:string,kind='')=>`<div class="scroll ${kind}" tabindex="0" role="region" aria-label="${name}"><table class="${heads.map((t,i)=>t[0]==='>'?'r'+(i+1):'').filter(Boolean).join(' ')}"><thead><tr>${heads.map(t=>'<th>'+t.replace(/^>/,'')+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
 const bar=(n:number,low=0)=>`<span class="gauge${n<low?' low':''}" style="--v:${Math.round(n)}%"></span>`
 const spent=(a:Record<string,number>)=>`<div class="figs sums">${[...lines,'tack' as const].filter(k=>a[k]).map(k=>fig(lineOf(k),(a[k]>0?'+':'')+money(a[k]))).join('')}</div>`
 const fig=(k:string,v:string,note='')=>`<div class="fig"><span>${k}</span><b>${v}</b>${note?`<small>${note}</small>`:''}</div>`
 // The canter of the horse itself, 0 even, 1 long, 2 short.
 const strideOf=(q:K.Horse)=>{const n=K.recordFor(state(),q).traits.stride;return n>=60?1:n<=40?2:0}
 // Its ratings with the years taken off, as it is ridden today.
 const ratedNow=(q:K.Horse)=>{const r=K.recordFor(state(),q);return horseOf({...r,traits:aged(r.traits,q.age)})}
 const primary=(a:string,text:string)=>btn(a,text,'primary')
 // Every page of the career carries the same bar: money, ranking, sections.
 function frame(title:string,kicker:string,body:string,actions:string,ground:string,kind='',bars=true){
  const c=life(),y=state(),r=y.review?y.books.at(-1)!.rank:K.rankOf(c)
  // More than one sentence closes with a full stop, a single phrase does not.
  panel(title,/[a-z]\. [A-Z]/.test(kicker)?kicker+'.':kicker,body,actions,true,back==='home'?tr`Main menu`:tr`Back`,ground,'career '+kind)
  // Before a round nobody looks at the account.
  if(kind==='entry')return
  const head=ui.querySelector('header')!
  head.insertAdjacentHTML('beforeend',`<div class="wallet">${fig(tr`Account`,money(c.cash))}${K.licensed(y)?fig(tr`World ranking`,r?ordinal(r):tr`None yet`):fig(tr`Licence`,tr`${y.licence} of 3`)}</div>`)
  if(bars)head.insertAdjacentHTML('afterend',tabs(list,tab,'c-tab').replace('class="tabs"','class="tabs" data-main'))
 }
 const season=(c:K.Career)=>tr`Season ${c.season}`
 const head=(look:number)=>`<span class="pic">${h.head(look)}</span>`
 const horseLine=(q:K.Horse,was='')=>`<span class="hl">${head(q.look)}<span><b>${q.name}</b><small>${was||(q.hurt?tr`Out until week ${harmed(q.hurt.until)}`:tr`Ready for ${m(q.grade)}`)}</small></span></span>`

 // --- Founding -------------------------------------------------------------
 function founding(from='home'){
  back=from;h.page('found',from)
  if(!draft.seed){draft.seed=Math.floor(Math.random()*4e9)+1;draft.horse=horseNames[draft.seed%horseNames.length]}
  const n=nations[draft.team],old=h.disk().career,earned=old?.state?0:K.carried(old?.cash)
  panel(tr`A new career`,'',`<div class="grid founding"><section>
  <div class="tabs" role="group" aria-label="${tr`Rider`}">${pairs.map((p,i)=>`<button class="tab${i===draft.rider?' active':''}" data-act="c-rider${i}" aria-pressed="${i===draft.rider}">${p.name}</button>`).join('')}</div>
  <label class="field"><span>${tr`Rider`}</span><input id="ridername" maxlength="26" autocomplete="off" spellcheck="false" value="${draft.name}"></label>
  ${more?`<span class="tag">${tr`Rides for`}</span><div class="lands" role="group" aria-label="${tr`Nation`}">${Object.keys(nations).map(t=>`<button data-act="c-nation${t}" aria-pressed="${t===draft.team}" title="${say(nations[t].country)}">${fl(t)}<small>${t}</small></button>`).join('')}</div><p>${tr`The horses stand in ${n.yard}. Shows nearby cost less to reach.`}</p>`:`<p>${fl(draft.team)}${say(n.country).replace(/^the /,'')}</p>`}</section>
  <section><div class="heads" role="group" aria-label="${tr`Horse`}">${mounts.map((_,i)=>`<button data-act="c-look${i}" aria-pressed="${i===draft.look}" aria-label="${h.coat(i)}" title="${h.coat(i)}">${head(i)}</button>`).join('')}</div>
  <label class="field"><span>${tr`Horse`}</span><input id="horsename" maxlength="26" autocomplete="off" spellcheck="false" value="${draft.horse}"></label>
  <p>${more?[tr`An even stride that suits every course.`,tr`A long stride. Fast between the fences, wide in the turns.`,tr`A short stride. Slower between the fences, quick in the turns.`][draft.look%3]:[tr`Even stride`,tr`Long stride`,tr`Short stride`][draft.look%3]}</p>
  ${more?`${earned?`<p>${tr`Your earlier prize money adds ${money(earned)} to the ${money(K.start)} you start with.`}</p>`:''}<span class="tag">${tr`Strength of the others`}</span>${dial(draft.level??50,tr`You can change this at any time.`)}`:''}</section></div>`,
  primary('c-found',tr`To the first class`)+(more?'':btn('c-more',tr`Nation and strength`,'secondary')),true,from==='home'?tr`Main menu`:tr`Back`,'1','career')
 }
 const typed=(id:string,was:string)=>{const v=(document.getElementById(id) as HTMLInputElement|null)?.value;return v===undefined?was:v.replace(/[<>&"\0]/g,'').replace(/\s+/g,' ').trim().slice(0,26)||was}
 const read=()=>{draft.name=typed('ridername',draft.name);draft.horse=typed('horsename',draft.horse)}

 // --- The week ---------------------------------------------------------------
 const flagOf=(p:string)=>places[p].flag
 const headline=(s:Show)=>{const cs=classes(s),big=cs.find(k=>k.kind==='championship')??cs.find(k=>k.kind==='final')??cs.find(k=>k.kind==='grandprix')??cs[0],more=s.legs.filter(l=>!l.endsWith('Final')&&l!=='championship'&&l!=='ride'&&l!=='combined').map(l=>specials[l])
  return {big,text:(big.kind==='ride'||big.kind==='combined'?specials[s.legs[0]]:big.name===big.kind?kinds[big.kind]:(big.kind==='grandprix'?tr`Grand Prix`:big.name)+' '+m(big.tall))+(more.length?' · '+more.join(' · '):'')}}
 const lv=(s:Show)=>s.level?levels[s.level]:'National'
 function showRow(s:Show){
  const c=life(),gate=K.admission(c,s),t=K.trip(c,s,1),at=places[s.place],{big,text}=headline(s)
  return `<button class="showrow${gate.open?'':' shut'}" data-act="c-show${s.id}"><img alt="" src="./venues/${photo(s.place)}-small.webp"><span><b>${at.city}</b><small>${fl(at.flag)}${lv(s)} · ${text}</small></span><span class="far">${gate.open?`<b>${tr`${money(big.purse)} in prizes`}</b><small>${tr`${metres(t.km)} km${t.air?` ${tr`by air`}`:''}`}</small>`:`<small>${gate.why}</small>`}</span></button>`
 }
 // Somebody rings about a horse. The offer stands for this week.
 const rings=()=>{const y=state(),q=y.again;if(!q)return [];const o=y.horses.find(p=>p.id===q.h),name=q.name??o?.name;return name?[`<div class="letter"><p>${againText(q.k,name,money(o?.paid??0),money(q.n))}</p><div class="inline">${btn('c-again',sure==='again'?tr`${name} goes for ${money(q.n)}?`:tr`Agree`,'secondary')}${btn('c-keep',tr`${name} stays`,'link')}</div></div>`]:[]}
 // `shown` is the show on the card beside them: that you are invited there stands on it.
 const letters=(shown?:string)=>{const c=life(),y=state();return [advised(L.advice(c)),...news(c).map(t=>`<div class="letter"><p>${t}</p></div>`),...[...sent(c),...wished(c)].map(t=>`<div class="letter"><p>${t}</p></div>`),...rings(),...y.offer?[`<div class="letter"><p><b>${y.offer.name}</b>${tr`, ${y.offer.trade}, would like to support you: ${money(y.offer.week)} a week and ${money(y.offer.podium)} for each place in the first three, until the end of season ${y.offer.until}. They ask for ${y.offer.starts} classes a season.`}</p><div class="inline">${btn('c-yes',tr`Accept`,'secondary')}${btn('c-no',tr`Decline`,'link')}</div></div>`]:[],
   ...y.invites.filter(q=>q.show!==shown).map(q=>{const s=showOf(c.season,q.show)!;return `<div class="letter"><p>${tr`Invited: ${btn('c-show'+s.id,places[s.place].city,'link')}, ${lv(s)}, week ${s.week}`}</p></div>`})].join('')}
 // One line for each horse. What it does in the week stands with the horses.
 // On the first page after a show each horse stands there with what it did.
 const lately=(q?:Shown)=>!q?'':q.how?tr`${places[q.place].city}: ${q.how}`:tr`${ordinal(q.pos)} of ${q.of} in ${places[q.place].city}`
 const stable=(was?:Map<number,Shown>)=>`<div role="group" aria-label="${tr`Horses`}">${state().horses.map(q=>`<div class="stall">${horseLine(q,q.hurt?'':lately(was?.get(q.id)))}<span class="fresh"><small>${tr`Freshness`}</small><b>${pct(q.fresh)}</b>${bar(q.fresh,60)}</span></div>`).join('')}</div>`
 // The page of the week: a person, a horse, one decision.
 function week(){
  const c=life(),y=state();tab=0;all=false;redraw=week
  if(y.visit){picked=y.visit.show;show();return}
  back='home';h.page('career','home')
  if(y.review){review();return}
  if(session?.out)session.seen=true
  hosts.leave()
  const m2=memory(),p=plan(),stop=End.word(c,m2),call=waits(c,p)?'':callBox(calling(c),c.cash,head),after=weekend(c)!==undefined,voice=call&&!after?'':stop&&!after?wordBox(stop,(who,...lines)=>talk.one(who,lines.join(' '))):once('week',()=>talk.week(),after),strip=call?'':hosts.strip(),q=call||strip?undefined:drill()?.q
  const page=weekPage(c,m2,p,{talk:voice+call+wayOn(c,wrong(),sure),
   strip,session:strip?'':q?sessionBox(q):session?.out?sessionEnd(session.out,true):'',numbers:aims('week',['season'])+foe(),about:horizons(c,m2,'week').season?.about,stable:stable(sunday(c,m2)),prints:P.monday(c,m2),letters,photo,flag:fl})
  frame(tr`Week ${y.week}`,`${dates(y.week)} · ${season(c)}`,page.body,page.actions,page.ground)
 }
 // Every show of the week, the next ones, last week's winners and the goals.
 function everything(){
  const c=life(),y=state();tab=0;all=true;back='career';h.page('career','career')
  const shows=[...inWeek(c.season,y.week)].sort((a,b)=>Number(K.admission(c,b).open)-Number(K.admission(c,a).open)||b.level-a.level||K.trip(c,a,1).km-K.trip(c,b,1).km),best=shows[0]
  // The best that is open in each of the next weeks, to plan the freshness by.
  const ahead=[1,2,3].flatMap(d=>inWeek(c.season,y.week+d).filter(s=>K.admission(c,s).open&&classes(s).some(k=>y.horses.some(q=>K.fits(q,k)))).map(s=>({s,km:K.trip(c,s,1).km})).sort((a,b)=>b.s.level-a.s.level||a.km-b.km).slice(0,1).map(q=>q.s))
  frame(tr`Shows in week ${y.week}`,`${dates(y.week)} · ${season(c)}`,`<div class="duo"><section>${shows.map(showRow).join('')}</section>
  <section>${ahead.length?`<span class="tag">${tr`The next weeks`}</span><table class="ledger">${ahead.map(s=>row([tr`Week ${s.week}`,fl(flagOf(s.place))+places[s.place].city,s.level?levels[s.level]:tr`Nat.`,headline(s).text],false,'c-show'+s.id)).join('')}</table>`:''}
  ${y.news.length?`<span class="tag">${tr`Last week`}</span><table class="ledger winners">${y.news.slice().sort((a,b)=>b.l-a.l).slice(0,5).map(q=>row([levels[q.l]==='National'?'Nat.':levels[q.l],places[q.p].city,fl(q.t)+q.n,q.h,q.c],q.i===0)).join('')}</table>`:''}
  <span class="tag">${tr`Goals this season`}</span><table class="ledger aims">${y.goals.map(g=>{const p=K.progress(c,g);return row([p.text.trim(),g.done?tr`Done`:p.n>1?tr`${Math.min(p.at,p.n)} of ${p.n}`:''],false).replace('<tr','<tr'+(g.done?' class="won"':''))}).join('')}</table><small class="muted">${tr`Each goal reached pays ${money(K.reward(y))} from the federation. A week at home brings ${money(K.lessons(y))} for lessons.`}</small></section></div>`,
  btn('c-tab0',tr`Back to the week`,'secondary'),photo(best.place))
 }

 // --- Calendar --------------------------------------------------------------
 function cross(){
  const c=life(),all=calendar(c.season)
  return `<div class="trails">${trails.map(t=>({t,l:landOf(t)!,s:all.find(q=>q.place===landOf(t)!.id)!})).sort((a,b)=>a.s.week-b.s.week).map(({t,l,s})=>{const done=state().log.find(q=>q.s===c.season&&q.p===l.id)
   return `<button class="showrow" data-act="c-show${s.id}"><img alt="" src="./venues/land-${l.id}-small.webp"><span><b>${l.name}</b><small>${fl(codes[l.flag])}${l.city}, ${l.region}</small></span><span class="far"><b>${metres(t.len)} m</b><small>${tr`${t.g.filter(g=>g.k&&!g.alt).length} fences · ${h.time(t.limit).slice(0,-3)}`}</small></span><span class="far when"><b>${done?done.n?ordinal(done.n):tr`Eliminated`:tr`Week ${s.week}`}</b><small>${s.legs.includes('combined')?tr`With dressage`:dates(s.week)}</small></span></button>`}).join('')}</div>`
 }
 function calendarPage(){
  const c=life(),y=state();tab=1;back='home';h.page('career','home');redraw=calendarPage
  const mine=y.log.filter(q=>q.s===c.season),cell=(s:Show)=>{
   const res=mine.filter(q=>q.w===s.week&&q.p===s.place),top=res.filter(q=>q.n).sort((a,b)=>b.q-a.q||a.n-b.n)[0],open=s.week>=y.week&&K.admission(c,s).open,mark=s.legs.map(l=>specials[l]).join(', ')
   return `<button class="ev${s.week<y.week||!open?' shut':''}${res.length?' been':''}" data-act="c-show${s.id}">${fl(flagOf(s.place))}<b>${places[s.place].city}</b><i>${s.level?levels[s.level]:tr`Nat.`}</i>${mark?`<small>${mark}</small>`:''}${res.length?`<em>${top?ordinal(top.n):tr`Unplaced`}</em>`:''}</button>`}
  const shown=filter-1
  let last=''
  const rows=shown===2?'':Array.from({length:closing-opening+1},(_,i)=>opening+i).map(w=>{
   const all=inWeek(c.season,w).filter(s=>shown===0||(shown===1?w>=y.week&&K.admission(c,s).open:mine.some(q=>q.w===w&&q.p===s.place)||w===y.week)),name=monthOf(w),first=name!==last;last=name
   if(shown===3&&!all.length)return ''
   const d=dateOf(w,3),e=dateOf(w,6),lane=(a:number,b:number)=>all.filter(s=>s.level>=a&&s.level<=b).map(cell).join('')
   return `<tr class="${w===y.week?'now':''}${first?' first':''}"${w===y.week?' id="now"':''}><th scope="row"><b>${w}</b><small>${d.day}${d.month===e.month?'':' '+month[d.month]}–${e.day} ${month[e.month]}</small></th><td>${lane(0,1)}</td><td>${lane(2,3)}</td><td>${lane(4,5)}</td></tr>`}).join('')
  frame(tr`Calendar`,tr`${season(c)} · ${many(calendar(c.season).filter(s=>s.week>=y.week).length,'show')} to come`,`${tabs([tr`The plan`,tr`All shows`,tr`Open to you`,tr`Cross-country`,tr`Your season`],filter,'c-filter')}${!filter?planPage(c,memory(),plan(),line,{flag:p=>fl(flagOf(p)),photo,more:`<dl class="ridefor">${talk.aims().map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${wishList(atStake(c,memory()).wishes)}`,result:(w,p)=>{const r=mine.filter(q=>q.w===w&&q.p===p&&q.n).sort((a,b)=>a.n-b.n)[0];return r?tr`${ordinal(r.n)}, ${say(kinds[r.k])} at ${m(r.h)}`:tr`Unplaced`}}):shown===2?cross():`<div class="scroll year" tabindex="0" role="region" aria-label="${tr`Season calendar`}"><table><thead><tr><th>${tr`Week`}</th><th>${tr`National and 1*`}</th><th>${tr`2* and 3*`}</th><th>${tr`4* and 5*`}</th></tr></thead><tbody>${rows}</tbody></table></div>`}`,!filter&&plan().stops.some(q=>q.mine)?btn('c-replan',tr`Hanneke’s plan again`,'secondary'):'',shown===2?'country':photo(inWeek(c.season,y.week).at(-1)!.place),'full')
  if(!filter&&!line){const b=ui.querySelector('.body'),t=ui.querySelector('.stopsofyear .now');if(b&&t)b.scrollTop+=t.getBoundingClientRect().top-b.getBoundingClientRect().top-8}
  const now=document.getElementById('now');centre(now,'.scroll');centre(now,'.body')
 }

 // --- A show ------------------------------------------------------------------
 const best=(y:K.State,p:string)=>y.log.filter(q=>q.p===p&&q.n).sort((a,b)=>a.n-b.n||b.h-a.h)[0]
 // On a phone the answer stands under the list, and the page goes there.
 const toSide=()=>{const s=ui.querySelector('.yearplan>section:last-child');if(s&&s.getBoundingClientRect().top>innerHeight*.6)s.scrollIntoView()}
 function show(){
  const c=life(),y=state(),v=y.visit,s=showOf(c.season,picked)
  if(!s){week();return}
  redraw=show;memory();if(v?.show===s.id&&!v.live){const was=v.next;K.onward(c);if(v.next!==was)h.store()}
  const at=places[s.place],here=v?.show===s.id,old=y.past?.show===s.id&&y.past.season===c.season?y.past:undefined,cs=classes(s),gate=K.admission(c,s)
  back=here?'home':'career';h.page('career',here?'home':'career')
  if(!here)tab=tab===1?1:0
  if(here&&v!.live){const done=v!.live.me.length;if(!done||K.ticket(c)){starting();return}}
  if(here&&v!.next>=cs.length){if(!leads())evening();return}
  const plan_=here?W.timetable(c):[]
  const rows=cs.map((k,i)=>{
   const e=plan_[i],d=(here?v:old)?.done[i],shut=K.classOpen(c,s,k),next=here&&v!.next===i,res=d?d.place?ordinal(d.place):(d.rows.find(q=>!q.id)?.r.at(-1)?.[2]??1)>1?tr`Retired`:tr`Eliminated`:here&&i<v!.next?shut||tr`Not ridden`:here&&!e.on&&!shut?tr`Left out`:''
   return row([say(days[k.day]),`<b>${say(k.name)}</b><small>${kinds[k.kind]===k.name?'':say(kinds[k.kind])}${k.tour?(kinds[k.kind]===k.name?'':' · ')+say(series[k.tour].name):''}${shut&&gate.open&&!res&&!next?`<i class="why">${shut}</i>`:''}</small>`,at.land?metres(courseOf(s,c.season,k,k.stages-1).len)+' m':m(k.tall),money(k.purse),k.fee?money(k.fee):'None',k.points||'',res||(next?'Next':'')],next,d?'c-sheet'+i:'')})
  const honour=y.honours[s.id]??Object.entries(y.honours).find(([id])=>id.slice(String(s.week).length)===s.place)?.[1],own=best(y,s.place)
  const facts=[honour?`<p>${tr`Last winner here: ${fl(honour[1])}${honour[0]} with ${honour[2]}.`}</p>`:'',own?`<p>${tr`Your best result here: ${ordinal(own.n)}, ${kinds[own.k]} at ${m(own.h)}, season ${own.s}.`}</p>`:''].join('')
  let side='',act='',entries='',voice='',goals=''
  if(!here&&s.week===y.week&&!y.visit){
   const line=new Set(K.lineOf(c,s).riders),top=K.ranks(c).filter(q=>line.has(q.id))
   const met=top.slice(0,5).some(q=>y.duels[q.id])
   entries=`<span class="tag">${tr`Entries · ${line.size} riders`}</span>${table([tr`Rider`,tr`Horse`,'>'+tr`World ranking`,...met?['>'+tr`Head to head`]:[]],top.slice(0,5).map(q=>{const p=K.riderOf(y,q.id)!,d=y.duels[q.id];return row([fl(p.t)+p.n,p.h[0][0],q.place,...met?[d?d[0]+' : '+d[1]:'']:[]])}),tr`The best riders entered`,'entries')}`
  }
  if(here){
   const k=cs[v!.next]
   // On arrival, in the evening after a class, before a big day, on the way home.
   const q=happens('arrive');voice=oddBox(q)
   if(!q&&!v!.next)voice=once('show',()=>talk.at('arrive'))
   if(k){
    const shut=K.classOpen(c,s,k),able=K.eligible(y,k);if(!able.some(q=>q.id===mount))mount=[...able].sort((a,b)=>b.fresh-a.fresh)[0]?.id??0
    if(!q&&!voice)voice=saying(cs,shut?0:mount)
    const e=plan_[v!.next],known=v!.next?W.learned(c):undefined,ring=shut?undefined:now().warmUp(mount),before=greatDay(c,memory(),'eve',shut?undefined:k,mount),done=v!.warm?.find(q=>q.day===k.day&&q.h===mount)
    // What Hanneke wants to see there stands on the page once somebody means to go.
    if(ring&&warm)goals=wants(ring)
    // How a class is ridden is said before the first one of its kind, and what it gives
    // to the others as well. After that a rider knows.
    const told=rode(k.kind)?'':[say(how[k.kind]),e?.on&&e.role!=='more'&&!before.less('gives')?e.gives:''].filter(Boolean).join(' ')
    side=`<span class="tag">${say(days[k.day])}${e?.on?` · ${e.name}`:''}</span><h3>${say(k.name)}</h3>${aims('show')}${shut?'':prospectLines(prospect(c,s,k,y.horses.find(q=>q.id===mount)))}${told&&!shut?`<p>${told}</p>`:''}${known&&!shut?`<p class="seen">${known.say}</p>`:''}${shut?`<p>${shut}.</p>`:`<div${v!.horses.length>2?' class="several"':''} role="group" aria-label="${tr`Horse`}">${y.horses.filter(q=>v!.horses.includes(q.id)).map(q=>`<button class="stall pick" ${K.fits(q,k)?'':'disabled'} data-act="c-mount${q.id}" aria-pressed="${q.id===mount}">${horseLine(q)}<span class="fresh"><small>${tr`Freshness`}</small><b>${pct(q.fresh)}</b>${bar(q.fresh,60)}</span></button>`).join('')}</div>${tiredness(y.horses.find(q=>q.id===mount)!)}${!ring&&done?`<p class="seen">${tr`Warmed up. ${done.n} of ${done.of} goals.`}</p>`:''}`}`
    act=(shut?'':primary('c-enter',K.feeOf(c,s,k)&&!before.less('fee')?tr`Enter for ${money(K.feeOf(c,s,k))}`:'Enter'))+(ring?btn('c-ring',warm?tr`Into the warm-up ring`:tr`Warm up first`,'secondary'):'')+(shut?primary('c-skip',v!.next<cs.length-1?tr`Next class`:tr`End the show`):btn('c-skip',tr`Leave it out`,'link'))+btn('weekend',tr`The weekend`,'link')+(eveningDue(c)?btn('yard-evening',evenings.way(),'secondary'):'')
   }
  }else if(s.week>=y.week&&!old){
   const planned=plan().stops.find(q=>q.show===s.id),ways=reasons(c,plan(),s.id,memory())
   if(!taking.length&&planned)taking=planned.h.filter(id=>y.horses.some(q=>q.id===id&&q.fresh>=62))
   if(!taking.length||taking.some(id=>!y.horses.some(q=>q.id===id)))taking=[...y.horses].filter(q=>cs.some(k=>K.fits(q,k))).sort((a,b)=>b.fresh-a.fresh).slice(0,1).map(q=>q.id)
   const t=K.trip(c,s,Math.max(1,taking.length)),able=cs.some(k=>!K.classOpen(c,s,k))
   const steps=s.week===y.week&&gate.open&&taking.length?W.scales(c,s,taking):[];if(steps.length&&!steps.some(q=>q.much===much))much=steps.at(-1)!.much
   side=`${ways.length?`<div class="because">${ways.map(w=>`<p class="says">${w}</p>`).join('')}</div>`:''}${gate.open&&!s.level?'':`<span class="tag">${tr`Entry`}</span><p>${say(gate.why)}${gate.open?'.':` ${tr`only.`}`}</p>`}
   ${gate.open?`<span class="tag">${tr`Horses to take`}</span><div${y.horses.length>2?' class="several"':''} role="group" aria-label="${tr`Horses to take`}">${y.horses.map(q=>`<button class="stall pick" data-act="c-take${q.id}" aria-pressed="${taking.includes(q.id)}">${horseLine(q)}<span class="fresh"><small>${tr`Freshness`}</small><b>${pct(q.fresh)}</b>${bar(q.fresh,60)}</span></button>`).join('')}</div>
   ${steps.length>1?`<span class="tag">${tr`What you ride there`}</span><div class="scales" role="group" aria-label="${tr`What you ride there`}">${steps.map((q,i)=>`<button class="pick" data-act="c-much${i}" aria-pressed="${q.much===much}"><b>${q.name}</b><small>${many(q.classes,'class','classes')}${q.fees?' · '+money(q.fees):''}</small></button>`).join('')}</div><p>${steps.find(q=>q.much===much)!.about}</p>`:''}
   <span class="tag">${tr`The way there`}</span><p>${tr`${metres(t.km)} km ${t.air?tr`by air`:tr`by road`} from ${t.from}. ${t.lift?tr`You cannot pay for it, so a neighbour takes you along.`:t.free?s.level===5?tr`The show pays for the horses.`:tr`The federation pays.`:money(t.cost)+(s.level===4?tr`, half of it paid by the show.`:!K.licensed(y)?tr`, half of it paid by your federation.`:'.')} Each horse arrives ${many(t.tired,'point')} less fresh.`}</p>${able?'':`<p>${tr`None of your horses is ready for the classes here.`}</p>`}`:''}`
   act=s.week===y.week?gate.open?primary('c-travel',t.cost?tr`Travel for ${money(t.cost)}`:tr`Travel`):'':btn('c-until'+s.week,tr`Move on to week ${s.week}`,gate.open?'primary':'secondary')+(planned?btn('c-unplan'+s.id,tr`Take it out of the plan`,'secondary'):gate.open?btn('c-plan'+s.id,tr`Put it in the plan`,'secondary'):'')
  }
  frame(at.city,`${fl(at.flag)}${at.name} · ${[surface(s),lv(s)==='National'?tr`National show`:tr`${lv(s)} show`,dates(s.week,Math.min(...cs.map(k=>k.day))+2,Math.max(...cs.map(k=>k.day))+2)].filter(Boolean).join(' · ')}`,`<div class="duo"><section>${table([tr`Day`,tr`Class`,at.land?'>'+tr`Length`:'>'+tr`Height`,'>'+tr`Prizes`,'>'+tr`Fee`,'>'+tr`Points`,''],rows,tr`Classes`,'classes2'+(cs.some(k=>k.points)?'':' plainly'))}${goals}${entries}${goals||entries||here?'':facts}</section><section>${voice}${side}${goals||entries?here?'':facts:''}</section></div>`,act,photo(s.place),'show')
 }
 // Between two rounds one of them speaks, on one page. Whoever comes later has said it
 // the next time. A great day is the exception.
 let spoke:{n:number,page:string}|undefined
 const once=(page:string,ask:()=>string,always=false)=>{const n=state().log.length;if(!always&&spoke?.n===n&&spoke.page!==page)return '';const t=ask();if(t)spoke={n,page};return t}
 // Whether a class of this kind has been ridden in this career.
 const rode=(k:Class['kind'])=>state().log.some(q=>q.k===k)
 // One of the horses had its last class. It is led out in front of everybody, and then
 // the evening is like any other.
 let led:{h:K.Horse,sum:number}|undefined
 function leads():boolean{
  const q=End.hopes(life());if(!q)return false
  const then=()=>{const o=now().farewell();led=o.h?{h:o.h,sum:o.sum!}:undefined;h.store();evening()}
  if(!h.farewell?.(q,then))then()
  return true
 }
 // The evening after the last class: what came of it, one line by somebody who was
 // there, and what is next. The page is a plain one until web/interface draws it.
 function evening(){
  const c=life(),y=state(),v=y.visit,s=K.visiting(c);if(!v||!s){week();return}
  back='home';h.page('career','home');tab=0;redraw=evening
  const m2=memory(),cs=classes(s),big=cs.filter((_,i)=>v.done[i]).reverse().find(k=>greatOf({cls:k.kind,place:s.place,level:s.level})),quiet=greatDay(c,m2,'drive',big,big?v.done[cs.indexOf(big)]!.horse:0)
  drawUp();const e=homecoming(c,m2),q=happens('after'),scene=q?oddBox(q):K.trip(c,s,1).air?'':once('evening',()=>talk.at('drive')),voice=scene||(e.who&&e.says&&!quiet.less('closing')?talk.one(e.who,e.says):''),sums=!quiet.less('sums')
  const rows=cs.flatMap((k,i)=>{const d=v.done[i];return d?[row([say(days[k.day]),`${say(k.name)}, ${m(k.tall)}`,d.place?`<b>${ordinal(d.place)}</b> ${tr`of ${d.rows.length}`}`:`<b>${tr`Out`}</b>`,sums&&d.prize?money(d.prize):''],false,'c-sheet'+i)]:[]})
  const n=e.next,at=n&&places[n.place],next=n&&at?`<div class="nextshow"><img alt="" src="./venues/${photo(n.place)}.webp"><span class="name"><b>${at.city}</b><small>${fl(at.flag)}${n.cls?`${kinds[n.cls]}${n.tall?' '+m(n.tall):''}`:lv(showOf(c.season,n.show)!)}</small></span><span class="when"><b>${tr`Week ${n.week}`}</b><small>${n.dates}</small></span></div>`:''
  frame(places[s.place].city,tr`${say(days[cs.at(-1)!.day])} evening · week ${s.week}`,`<div class="duo"><section>${voice}${rows.length?`<table class="ledger lasts">${rows.join('')}</table>`:`<p>${tr`No class ridden.`}</p>`}${led&&y.last?.some(q=>q.done&&q.h===led!.h.id)?eveningLine(led.h,led.sum):''}${sums?shift(false):''}</section><section>${next}${aims('after',['season'])}${foe()}</section></div>`,
   primary('c-leave',y.week>=closing?tr`Finish the season`:tr`Home`),photo(s.place),'show',false)
 }
 const wants=(w:W.Warm)=>`<div class="goals"><span class="tag">${tr`In the warm-up`}</span><ul>${w.say.map(q=>`<li><b>${q.goal}</b></li>`).join('')}</ul></div>`
 // Nobody has to be told what cannot be felt.
 const tiredness=(q?:K.Horse)=>q&&K.fatigueOf(q)>=.12?`<p>${tr`${q.name} starts with ${pct(K.fatigueOf(q)*100)} fatigue. ${K.fatigueOf(q)<.3?tr`Balance comes back a little more slowly after each fence.`:tr`Rails fall more easily and balance is slow to come back.`}`}</p>`:''

 // --- Before the round ----------------------------------------------------------
 function starting(){
  const c=life(),y=state(),v=y.visit,l=v?.live,t=K.ticket(c)
  if(!v||!l||!t){show();return}
  const {show:s,cls:k,stage}=t,course=K.rideOf(c,t),flat=course.mode===1,at=places[s.place],n=course.g.filter(g=>g.k&&!g.alt)
  // A class that is entered has no page in front of it: the way back is the main menu.
  back=whole?'c-short':'home';h.prime(course,t.horse.look%3);h.page('brief',back);redraw=starting;memory()
  // Before the very first round there is the course, one line and the button.
  const green=!y.log.length&&!stage,quiet=greatDay(c,memory(),stage||onFoot===course.id?'gate':'walk',k,t.horse.id),voice=green?'':once('start'+stage,()=>talk.at(stage?'gate':['walk','gate'],{h:t.horse.id,day:k.day,cls:{cls:k.kind,tall:k.tall,stage}},String(l.i)),!!greatOf({cls:k.kind,place:s.place,level:s.level}))
  const rank=new Map(K.ranks(c).filter(q=>q.points).map(q=>[q.id,q.place])),first=!stage,list=K.order(y,k,l,stage),mine=list.findIndex(q=>!q.id),lead=K.chase(y,k,l,stage)
  const ranked=!quiet.less('rank')
  // What each rider brings into a later round, and the place in the class of those who have gone.
  const carry=stage&&['final','nations','championship','combined'].includes(k.kind)?new Map(standings(k,list,stage-1).map(q=>[q.row.id,q.total])):undefined,board=new Map(standings(k,list.slice(0,mine),stage).map(q=>[q.row.id,q.place]))
  const timed=!flat&&!(stage&&['nations','championship','combined'].includes(k.kind))&&k.kind!=='bars'
  // The list in short: the three in front so far, whoever has just been in, and you.
  const ahead=[...board].sort((a,b)=>a[1]-b[1]).slice(0,3).map(([id])=>id),short=(q:Row,i:number)=>whole||!q.id||(green?ahead[0]===q.id:q.id===list[mine-1]?.id||ahead.includes(q.id))&&i<mine
  const rows=list.map((q,i)=>{const r=i<mine?q.r[stage]:undefined;return `<tr class="${q.id?i>mine?'wait':'':'me'}"><td>${i+1}</td><td>${fl(K.teamOf(y,q.id))}${listed(K.nameOf(y,q.id))}</td><td>${q.h}</td>${ranked?`<td>${rank.get(q.id)||''}</td>`:''}${carry?`<td>${carry.get(q.id)}</td>`:''}${r?r[2]?`${(timed?'<td></td>':'')}<td>${r[2]>1?tr`Ret.`:tr`El.`}</td>`:`<td>${r[0]}</td>${timed?`<td>${h.time(k.kind==='phases'?r[3]??r[1]:r[1])}</td>`:''}`:timed?'<td></td><td></td>':'<td></td>'}<td>${r&&board.get(q.id)||''}</td></tr>`}).filter((_,i)=>short(list[i],i))
  const facts=flat?fig(tr`Movements`,String(courseMoves(course)))+fig(tr`Arena`,'20 × 60 m'):fig(tr`Height`,at.land?m(Math.round(Math.max(...n.map(g=>g.h))*100)):m(k.kind==='bars'?k.tall+stage*10:Math.round(Math.max(...n.map(g=>g.h))*100)))+fig(at.land?tr`Fences`:tr`Efforts`,String(n.length))+fig(tr`Length`,metres(course.len)+' m')+(k.kind==='bars'?'':fig(tr`Time allowed`,h.time(course.limit).slice(0,-3)))
  // The warm-up belongs to whoever comes straight from the last class, too.
  const ring=stage||flat||at.land||green?undefined:now().warmUp(t.horse.id),done=stage?undefined:v.warm?.find(q=>q.day===k.day&&q.h===t.horse.id)
  const from=stage?undefined:W.startOf(c),beat=flat||at.land?undefined:W.toBeat(c)
  const race=quiet.less('race')?'':from||beat?.time!==undefined?`<p class="says">${[from?.say,beat?.say].filter(Boolean).join(' ')}</p>`:lead?`<p>${tr`${K.nameOf(y,lead.id)} leads with a clear round in ${h.time(lead.time)}.`}</p>`:first&&(k.kind==='grandprix'||k.kind==='jumpoff')?`<p>${tr`${many(l.rows.slice(0,l.at).filter(q=>!q.r[0][0]&&!q.r[0][2]).length,'clear round')} so far. Clear rounds go to the jump-off.`}</p>`:''
  frame(say(k.name),[at.city,say(days[k.day]),say(stageName(k,stage))].filter(Boolean).join(' · '),`<div class="ring"><section>${stage?'':beforeBox(c)}${voice}<div class="figs">${facts}</div>${whole||!green&&!rode(k.kind)?`<p>${say(how[k.kind])}</p>`:''}${oddBox(happens('before'))}${aims('start',['round'])||race}${stage?'':hosts.known(t.course)}${stage||green&&!whole?'':prospectLines(prospect(c,s,k,t.horse))}${!whole||quiet.less('question')?'':`<p>${say(course.question)}</p>`}
  ${green&&!whole?'':`<div class="stall">${horseLine(t.horse)}<span class="fresh"><small>${tr`Fatigue`}</small><b>${pct(t.fatigue*100)}</b></span></div>`}
  ${ring&&warm?wants(ring):done&&!whole?`<p class="seen">${tr`Warmed up. ${done.n} of ${done.of} goals.`}</p>`:''}
  ${whole?`<span class="tag">${tr`Riding aids`}</span>${tabs(h.aids,h.help(),'c-help')}`:''}</section>
  <section>${table(['>',tr`Rider`,tr`Horse`,...ranked?['>'+tr`Rank`]:[],...carry?[`>${(k.kind==='combined'?tr`Dressage`:k.kind==='championship'?tr`So far`:tr`First`)}`]:[],flat?'>'+tr`Penalties`:'>'+tr`Faults`,...timed?['>'+tr`Time`]:[],'>'+tr`Place`],rows,'Start list','order')}</section>
  <section class="plan">${flat?'':`<canvas class="minimap" id="course" width="486" height="570" aria-label="${tr`Plan of the course`}"></canvas>`}</section></div>`,
  primary('c-ride',tr`Ride`)+(ring?btn('c-ring',warm?tr`Into the warm-up ring`:tr`Warm up first`,'secondary'):flat||at.land?'':btn('c-warm',tr`Walk in`,'secondary'))+(green&&!whole?'':btn('guide',tr`Course guide`,'secondary'))+(whole?btn('weekend',tr`The weekend on one sheet`,'link'):btn('c-list',tr`Start list, ${list.length}`,'link'))+(first&&(whole||!green)?btn('c-scratch',tr`Withdraw`,'link'):''),photo(s.place),'entry',false)
  const plan=document.getElementById('course') as HTMLCanvasElement|null;if(plan){
   // On a phone the numbers have to be seen under it.
   if(course.mode!==2)shaped(plan,course,innerWidth>760?ui.querySelector('.ring')!.clientHeight/plan.clientWidth:1.1)
   map(plan,course,undefined,course.route,true,true)
  }
  centre(ui.querySelector('.order .me'),'.scroll')
  // On the page before the ride there is room for one thing: something to decide, somebody
  // who speaks, or the line of this course that you know from home.
  word=oddBox(happens('before'))||voice||(stage?'':hosts.known(t.course));h.preview(whole)
 }
 let word=''
 const courseMoves=(c:Course)=>test(c.id).length

 // --- After the round -----------------------------------------------------------
 // Rounds, faults and prizes of one class.
 function sheet(k:Class,rows:Row[],upTo:number,open:boolean,full=true){
  const y=state(),board=standings(k,rows,upTo),mine=board.findIndex(q=>!q.row.id),shown=full?board.map((q,i)=>({q,i})):board.map((q,i)=>({q,i})).filter(({i})=>i<(mine<7?7:6)||i===mine)
  // The page after a round leaves out the times that no longer decide: those of
  // classes with faults over several rounds, and of the round before a jump-off.
  const n=Math.min(k.stages,upTo+1),phases=k.kind==='phases',combined=k.kind==='combined',brief=(i:number)=>!full&&(['final','championship','nations'].includes(k.kind)||i<n-1),total=['final','championship','combined','nations'].includes(k.kind),money2=!open&&k.kind!=='nations',pts=!open&&k.points>0
  const heads=combined?n>1?['>'+`${tr`Dressage`}`,'>'+`${tr`Cross-country`}`,'>'+`${tr`Time`}`]:['>'+`${tr`Dressage`}`]:k.kind==='bars'?Array.from({length:n},(_,i)=>'>'+m(Math.min(200,k.tall+i*10))):n>1?Array.from({length:n},(_,i)=>['>'+stageName(k,i),...brief(i)?[]:['>'+`${tr`Time`}`]]).flat():['>'+`${tr`Faults`}`,phases?'>'+`${tr`Second phase`}`:'>'+`${tr`Time`}`]
  const mark=(r:Row,i:number)=>{
   const q=r.r[i],lone=k.kind==='bars'||combined&&!i||brief(i)
   if(!q)return lone?'<td></td>':'<td></td><td></td>'
   const off=q[2]>1?tr`RT`:tr`EL`
   if(q[2])return lone?`<td>${off}</td>`:`<td></td><td>${off}</td>`
   return `<td>${k.kind==='bars'&&!q[0]?tr`Clear`:q[0]}</td>${(lone?'':`<td>${h.time(phases?q[3]??q[1]:q[1])}</td>`)}`}
  return table(['>',tr`Rider`,tr`Horse`,...heads,...total?['>'+tr`Total`]:[],...money2?['>'+tr`Prize`]:[],...pts?['>'+tr`Points`]:[]],shown.map(({q})=>`<tr class="${q.row.id?'':'me'}"><td>${q.place||''}</td><td>${fl(K.teamOf(y,q.row.id))}${listed(K.nameOf(y,q.row.id))}</td><td>${q.row.h}</td>${Array.from({length:n},(_,i)=>mark(q.row,i)).join('')}${total?`<td>${q.place?q.total:''}</td>`:''}${money2?`<td>${prizeOf(k,board,q.place)?money(prizeOf(k,board,q.place)):''}</td>`:''}${pts?`<td>${pointsOf(k,q.place)||''}</td>`:''}</tr>`),tr`Results`,'leaders'+(full?' tall':''))
 }
 function sides(k:Class,rows:Row[],upTo:number,full=true){
  const y=state();if(k.kind!=='nations'&&k.kind!=='championship')return ''
  const t=teams(k,rows,id=>K.teamOf(y,id),upTo);if(!t.length)return ''
  return table(['>',tr`Team`,...full?[tr`Riders`]:[],...t[0].rounds.map((_,i)=>'>'+`${tr`Round ${(i+1)}`}`),'>'+tr`Total`],t.map(q=>`<tr class="${q.team===y.team&&y.visit?.called?'me':''}"><td>${q.place}</td><td>${fl(q.team)}${K.federation(q.team).replace(/^the /,'')}</td>${full?`<td class="mates">${q.riders.map(r=>K.nameOf(y,r.id).split(' ').slice(1).join(' ')+' '+r.scores.join('/')).join(', ')}</td>`:''}${q.rounds.map(n=>`<td>${n}</td>`).join('')}<td>${q.total}</td></tr>`),tr`Teams`,'leaders squads')
 }
 // Called from the results page of the game.
 let rideId=''
 function finished(r:Ride,c:Course){
  rideId=r.id
  if(trying&&!trying.out){trying.out=M.tried(life(),trying.i,r.events)??{say:[]};heard.ride=trying.out.say;return[]}
  if(session&&!session.out){session.out=now().trained(session.h,session.q.id,r.events,r.result)??{n:0,need:session.q.need,done:false};return[]}
  if(hosts.finished(r))return[]
  if(warming&&!warming.out){warming.out=now().warmed(warming.h,warming.w,r.events);return[]}
  const t=K.ticket(life());if(!t)return
  yardSays=because(r)
  const seen=D.describe(life());if(seen)D.after(r,seen)
  let part:number|undefined
  if(t.cls.kind==='phases'){const i=phaseEnd(c),e=r.events.filter(q=>q.index===i&&[4,6].includes(q.type)).at(-1);part=e&&r.result.status===1?Math.max(1,Math.round((r.ticks-e.tick)/1.2)/100):r.result.time;if(r.result.status===1)part=Math.min(part,r.result.time)}
  verdict=now().ridden(c,r.events,r.result,{tired,...(part===undefined?{}:{part})},()=>memory().facts.push(...settle(memory(),K.now(life()))))?.verdict
  return verdict&&K.feats(verdict)
 }
 let tired=0,yardSays='',voiced=''
 // Where the report of a class leads: to the next class, or into the evening.
 const onto=()=>{
  const s=K.visiting(life()),v=state().visit;if(!s||!v)return tr`Back to the show`
  K.onward(life());const cs=classes(s),k=cs[v.next];return !k?tr`${say(days[cs.at(-1)!.day])} evening`:k.day===cs[v.next-1]?.day?tr`On to the next class`:tr`On to ${say(days[k.day])}`
 }
 // From one round to the next start list. The page of the show comes between them only
 // if there is a choice of horses, a great day ahead, somebody who wants something, or
 // an evening in the stable before the next day.
 function straight(){
  const c=life(),y=state(),v=y.visit,s=K.visiting(c);if(!v||!s||v.live){show();return}
  K.onward(c);picked=s.id
  const cs=classes(s),k=cs[v.next],able=k&&v.next?K.eligible(y,k):[],h=able[0]
  if(able.length!==1||eveningDue(c)||K.classOpen(c,s,k)||greatOf({cls:k.kind,place:s.place,level:s.level})||now().sudden('arrive')||saying(cs,h.id)||now().enter(h.id)){show();return}
  mount=h.id;whole=warm=false;go(starting)
 }
 // What is said between two classes: about the day that was, or about the one to come.
 function saying(cs:Class[],h:number){
  const v=state().visit!,k=cs[v.next],last=v.done.at(v.next-1),ran=cs[v.next-1]
  // Whoever can still go to the stable sees for himself how the horse is.
  return (ran&&last&&!eveningDue(life())?once('show',()=>talk.at('evening',{h:last.horse,day:ran.day,cls:{cls:ran.kind,tall:ran.tall,stage:0}})):'')||(k?.day&&h?once('show',()=>talk.at('eve',{h,day:k.day-1,cls:{cls:k.kind,tall:k.tall,stage:0}}),!!greatOf({cls:k.kind,place:K.visiting(life())!.place,level:K.visiting(life())!.level})):'')
 }
 function after(){
  if(trying?.out)return {title:tr`A first look`,wide:false,facts:'',body:'',voice:`<div class="talk"><div><h4>Hanneke Boswinkel</h4>${trying.out.say.map(l=>`<p class="says">${l}</p>`).join('')}</div></div>`,actions:primary('c-tried',tr`Back to ${state().market[trying.i]?.name??tr`the market`}`)}
  if(session?.out&&!session.seen)return {title:session.q.why,wide:false,facts:'',body:'',voice:sessionEnd(session.out),actions:primary('c-tab0',tr`Back to the week`)}
  const home=hosts.after();if(home)return home
  if(warming?.out){
   const o=warming.out,w=warming.w
   return {title:tr`${o.n} of ${o.of} goals`,wide:false,facts:'',body:'',
    voice:`<div class="talk"><div><h4>Hanneke Boswinkel</h4><p class="says">${o.say}</p><ul class="goals">${w.say.map((q,i)=>`<li class="${o.met[i].met?'met':''}"><b>${q.goal}</b><small>${o.met[i].met?tr`Done`:tr`${o.met[i].n} of ${o.met[i].of}`}</small></li>`).join('')}</ul></div></div>`,
    actions:primary('c-back',tr`To the class`)}
  }
  const q=verdict;if(!q)return {facts:'',body:'',voice:'',wide:false,actions:primary('c-show',tr`Back to the show`)}
  const y=state(),v=y.visit!,done=v.done.at(v.next-1),stat=(k:string,b:string)=>`<div class="stat"><span class="tiny">${k}</span><strong>${b}</strong></div>`
  redraw=()=>{};const scene=!yardSays&&done&&!q.again?talk.at('after',{h:done.horse,day:q.cls.day,cls:{cls:q.cls.kind,tall:q.cls.tall,stage:0}}):'',quiet=greatDay(life(),memory(),'after',done&&!q.again?q.cls:undefined,done?.horse??0),voice=(yardSays?`<p class="says">${yardSays}</p>`:scene||rail(q))+(y.hurt||v.fell!==undefined&&v.fell===q.cls.day?wentWrong(wrong()):'');voiced=voice
  const last=v.done.filter(Boolean).length&&!q.again?done:undefined,side=sides(q.cls,q.rows,q.stage,false)
  // Riders and teams beside each other need the whole width.
  return {wide:!!side,place:q.again?0:q.place,facts:(q.again?stat(tr`Standing`,q.place?ordinal(q.place):''):q.place?stat(tr`Place`,ordinal(q.place)):'')+(q.team?stat(tr`Team`,ordinal(q.team)):'')+(q.prize&&!quiet.less('prize')?stat(tr`Prize money`,money(q.prize)):'')+(q.points&&!quiet.less('points')?stat(tr`Ranking points`,String(q.points)):''),
   voice,
   body:`<div class="classend">${q.again?'':goalNotes(horizons(life(),memory(),'after'))}${q.notes.map(n=>`<p class="noteline">${n}</p>`).join('')}${side?`<div class="duo"><section>${sheet(q.cls,q.rows,q.stage,q.again,false)}</section><section>${side}</section></div>`:sheet(q.cls,q.rows,q.stage,q.again,false)}</div>`,
   actions:q.again?primary('c-next',q.cls.kind==='grandprix'||q.cls.kind==='jumpoff'?tr`To the jump-off`:q.cls.kind==='bars'?tr`Next round, ${m(q.cls.tall+(q.stage+1)*10)}`:q.cls.kind==='combined'?tr`To the cross-country`:tr`To the ${(stageName(q.cls,q.stage+1)||tr`next round`).toLowerCase()}`):stand(q)>0&&stand(q)<4&&!held(rideId)?primary('c-prize',tr`To the prize-giving`)+btn('c-back',onto(),'secondary'):primary('c-back',onto())+(last?btn('c-sheet'+(v.next-1),tr`Full result`,'secondary')+btn('c-here',tr`The show`,'link'):'')}
 }
 // The first three of a class stand in the ring once more.
 function prizeGiving(){
  const q=verdict,y=state(),c=life(),s=K.visiting(c);if(!q||!s||q.again||stand(q)<1||stand(q)>3){show();return}
  back='career';h.page('career','career');redraw=prizeGiving
  const k=q.cls,board=standings(k,q.rows,q.stage),mine=board.find(b=>!b.row.id)!,at=places[s.place],timed=['speed','clock','jumpoff','grandprix'].includes(k.kind),mark=(b:typeof mine)=>{const r=b.row.r.at(-1)!;return timed&&!r[0]?h.time(r[1]):many(r[0],'fault')}
  const told=podiumWords(q,timed&&!mine.row.r.at(-1)![2]?mine.row.r.at(-1)![1]:undefined),p:Prize={place:stand(q),horse:mine.row.h,rider:y.name,team:fl(y.team),cls:say(k.name),where:at.city.toUpperCase(),sash:k.tall?m(k.tall).replace(/\u00a0/g,' '):'',prize:q.prize?money(q.prize):'',...told,others:k.kind==='nations'&&q.teams?q.teams.slice(0,3).map(t=>({place:t.place,flag:fl(t.team),name:K.federation(t.team).replace(/^the /,''),horse:'',mark:many(t.total,'fault'),you:t.team===y.team})):board.slice(0,3).map(b=>({place:b.place,flag:fl(K.teamOf(y,b.row.id)),name:K.nameOf(y,b.row.id),horse:b.row.h,mark:mark(b),you:!b.row.id}))}
  panel(p.horse,`${p.cls} · ${at.city} · ${say(days[k.day])}`,prizePage(p),primary('c-back',onto())+btn('c-sheet'+(y.visit!.next-1),tr`Full result`,'secondary'),false,'',photo(s.place),'career giving')
  ui.querySelector('.cover')!.insertAdjacentHTML('beforeend',ribbon(p))
 }
 // What is read out and said there. Which page it is stays with the class.
 function podiumWords(q:K.Verdict,time?:number):Pick<Prize,'call'|'who'|'says'>{
  const y=state(),f=memory().facts.filter(f=>f.k==='result').at(-1),t=f&&podium(memory(),f,{at:f.at,seed:y.seed,names:id=>K.nameOf(y,id),nation:id=>id?K.teamOf(y,id):y.team,...(time?{time}:{})},y.heard??=[],language==='de'?'de':'en')
  // Whoever has just said something about it on the page before does not say it again.
  return t?t.who&&voiced.includes(`data-who="${t.who}"`)?{call:t.call,says:[]}:{call:t.call,...(t.who?{who:t.who}:{}),says:t.line?[t.line]:[]}:{call:q.place===1?tr`First: ${y.name}.`:tr`In ${ordinal(q.place)} place, ${y.name}.`,says:[]}
 }
 // A Nations Cup is stood for by four, so there the place of the team counts.
 const stand=(q:K.Verdict)=>q.cls.kind==='nations'?q.team??0:q.place
 // Somebody has watched. If nobody has a story to tell, there is a sentence
 // about the round.
 function rail(q:K.Verdict){
  const c=life(),y=state(),m=memory(),s=K.visiting(c)!,round=m.facts.filter(f=>f.k==='round').at(-1),result=q.again?undefined:m.facts.filter(f=>f.k==='result').at(-1);if(!round)return ''
  const first=courseOf(s,c.season,q.cls,q.stage),next=q.again?courseOf(s,c.season,q.cls,q.stage+1):undefined,turn=next&&['grandprix','jumpoff'].includes(q.cls.kind)?shortcut(first,next):undefined,rival=result?.with?.id
  return talk.rail(q,{round,...(result?{result}:{}),again:q.again,land:!!places[s.place].land,...(turn?{off:{...turn,nums:[...new Set(next!.g.filter(g=>g.k).map(g=>g.num))]}}:{}),...(rival!==undefined?{who:K.nameOf(y,rival)}:{})})
 }
 function classSheet(i:number){
  const c=life(),y=state(),v=y.visit?.show===picked?y.visit:y.past?.show===picked?y.past:y.visit??y.past,s=v&&showOf(v.season,v.show),k=s&&classes(s)[i],d=v?.done[i]
  if(!s||!k||!d){show();return}
  picked=s.id;h.page('career','c-show');back='career'
  const all=Object.entries(d.falls[0]??{}).sort((a,b)=>b[1]-a[1]),fell=all.slice(0,3),course=courseOf(s,v!.season,k,0),clear=d.rows.filter(q=>!q.r[0][0]&&!q.r[0][2]).length
  // Where the rails came down, with a number only where it says something.
  const names=fell.map(([g,n])=>label(course.g[+g])+(n>1?` (${n})`:'')),spots=(names.length>1?'fences '+names.slice(0,-1).join(', ')+' and ':'fence ')+names.at(-1)
  const rails=!all.length?'':all.length<4?` ${tr`Rails fell at ${spots}.`}`:all[0][1]>1?` ${tr`Rails fell most often at ${spots}.`}`:` ${tr`Rails fell at ${all.length} different fences.`}`
  const told=places[s.place].land?'':`<p>${tr`${many(clear,'clear first round')} from ${d.rows.length} starters.${rails}`}</p>`
  frame(say(k.name),`${places[s.place].city} · ${say(days[k.day])} · ${m(k.tall)} · ${money(k.purse)}`,told+(sides(k,d.rows,k.stages-1)&&`${sides(k,d.rows,k.stages-1)}<span class="tag">${tr`Riders`}</span>`)+sheet(k,d.rows,k.stages-1,false),'',photo(s.place),'full',false)
 }

 // --- Horses ------------------------------------------------------------------------
 function horses(){
  const c=life(),y=state(),n=sub[2]??0;tab=2;back='home';h.page('career','home');redraw=horses
  const away=y.visit?`<p>${tr`You can buy, sell and build when you are back from the show.`}</p>`:''
  const builds=[tr`Even stride`,tr`Long stride`,tr`Short stride`]
  // What each of the three does to him by next Monday, in the numbers that stand above it.
  const work=(q:K.Horse)=>q.hurt||y.visit?.horses.includes(q.id)?'':`<div class="scales" style="grid-column:1/-1;margin:0" role="group" aria-label="${tr`Week at home for ${q.name}`}">${K.plans.map((p,i)=>{const w=K.weekFor(y,q,i);return `<button class="pick" data-act="c-work${i}.${q.id}" aria-pressed="${i===q.plan}"><b>${p}</b><small>${tr`Freshness ${Math.round(q.fresh)} to ${pct(w.fresh)}, fitness ${Math.round(q.fit)} to ${pct(w.fit)}`}</small>${i===2&&K.schools(y,q)?`<small>${tr`A good round every second week`}</small>`:''}</button>`}).join('')}</div>`
  const mine=()=>`${y.horses.map(q=>`<div class="horse">${head(q.look)}<div class="who"><h3><button class="link" data-act="c-horse${q.id}">${q.name}</button></h3><small>${tr`${q.age} years, ${say(K.sexes[q.sex])}, ${builds[strideOf(q)].toLowerCase()}`}</small><small>${q.rides?tr`${many(q.rides,'round')}, ${q.clear} clear, ${many(q.wins,'win')}`:tr`Not started yet`}</small></div>
   <div class="figs">${fig(tr`Ready for`,m(q.grade),q.grade<Math.min(q.scope,K.ripe(q.age))?many(K.roundsFor(q.grade)-q.good,'good round')+' to '+m(q.grade+5):q.grade>=q.scope?'Full height reached':'Enough at '+q.age+' years')}${fig(tr`Outlook`,K.outlook(q))}<div class="fig"><span>${tr`Freshness`}</span><b>${pct(q.fresh)}</b>${bar(q.fresh,60)}</div><div class="fig"><span>${tr`Fitness`}</span><b>${pct(q.fit)}</b>${bar(q.fit)}</div>${fig(tr`Last rounds`,q.form||tr`None`,q.won?money(q.won)+' won':'')}</div>
   <div class="deal">${btn('yard-week'+q.id,tr`Day by day`,'link')}${memory().horses[q.id]?.owner||q.call?`<small class="muted">${tr`Not yours to sell`}</small>`:y.horses.length>1&&!y.visit?btn('c-sell'+q.id,sure==='sell'+q.id?tr`Sell for ${money(K.saleOf(q))}?`:tr`Sell`,'link'):''}</div>${work(q)}</div>`).join('')}<p>${tr`At 80% freshness a horse starts the round with 16% fatigue. A fit one tires less and is fresh again sooner. A horse moves up after good rounds, four faults at most, at a class within 10 cm of its height.`}</p>${boardBox(y)}${y.gone.some(g=>!g.p)?`<span class="tag">${tr`No longer here`}</span><table class="ledger">${y.gone.filter(g=>!g.p).slice(-8).reverse().map(g=>row([g.name,g.why,many(g.rides,'round'),many(g.wins,'win'),money(g.won)])).join('')}</table>`:''}`
  const market=()=>`<p>${K.housed(y)>=K.boxes(y)?tr`All ${K.boxes(y)} boxes are taken. Build another or sell a horse first.`:tr`New horses are shown every four weeks. You have ${many(K.boxes(y)-K.housed(y),'free box','free boxes')}.`}</p>${table([tr`Horse`,'>'+tr`Age`,tr`Stride`,'>'+tr`Ready for`,tr`Outlook`,tr`Seller`,'>'+tr`Price`],y.market.map((q,i)=>{const k=y.talks?.[q.id],s=M.sight(c,i)!;return row([`<span class="hl">${head(q.look)}<span><b>${q.name}</b><small>${say(K.sexes[q.sex])}<i>${tr`, ${q.age} years, ${builds[strideOf(q)].split(' ')[0].toLowerCase()} stride. Ready for ${m(q.grade)}, outlook ${K.outlook(q)}.`}</i></small></span></span>`,q.age,builds[strideOf(q)].split(' ')[0],m(q.grade),K.outlook(q),`${s.title}${k?.out?`<small>${tr`Not for you`}</small>`:k?.found?`<small>${tr`Something was found`}</small>`:k?`<small>${tr`Looked at`}</small>`:''}`,k&&k.ask>q.paid?`<b>${money(q.paid)}</b><small><s>${money(k.ask)}</s></small>`:money(q.paid)],false,'c-lot'+i)}),tr`Horses for sale`,'market')}`
  const yard=()=>`${table(['',tr`Now`,tr`Next step`,'>'+tr`Cost`,''],K.works.map(w=>{const at=K.step(y,w.id),cost=w.cost[at];return row([`<b>${w.name}</b>`,w.does[at],cost?w.does[at+1]:'Complete',cost?money(cost):'',cost&&!y.visit?c.cash>=cost?btn('c-build'+w.id,sure==='build'+w.id?tr`Build for ${money(cost)}?`:tr`Build`,sure==='build'+w.id?'secondary':'link'):'<small>Too dear</small>':''])}),tr`Buildings`,'works')}<span class="tag">${tr`Bills this week, ${money(K.upkeep(y))} in all`}</span><div class="figs sums">${K.billsOf(y).filter(b=>b.sum).map(b=>fig(lineOf(b.what),money(b.sum))).join('')}</div>${y.sponsors.length?`<span class="tag">${tr`Supporters`}</span><table class="ledger supporters">${y.sponsors.map(s=>row([s.name,s.trade[0].toUpperCase()+s.trade.slice(1),money(s.week)+' a week',money(s.podium)+' for the first three','Until season '+s.until])).join('')}</table>`:''}`
  frame(tr`Horses`,`${nations[y.team].yard}, ${K.federation(y.team)}`,tabs([tr`In the stable`,tr`For sale`,tr`Buildings`],n,'c-sub')+away+[mine,market,yard][n](),n?'':btn('yard',tr`To the yard`,'primary')+P.toAll(life()),'12','full')
 }

 // A horse of the market, with everything that can be done before it is bought.
 function lotFor(){
  const c=life(),y=state(),q=y.market[lot];if(!q){sub[2]=1;horses();return}
  tab=2;back='career';h.page('career','c-sub1');redraw=lotFor;now().look(lot)
  const half=K.halfOf(c,lot)
  const builds=[tr`Even stride`,tr`Long stride`,tr`Short stride`],k=y.talks?.[q.id];heard=told(c,lot,heard);bid=Math.min(Math.max(bid||Math.round(q.paid*.9/100)*100,least(q,k?.ask??q.paid)),q.paid)
  const free=K.housed(y)<K.boxes(y),busy=!k?.tried&&!M.trial(c,lot)
  frame(q.name,tr`${q.age} years, ${say(K.sexes[q.sex])}`,lotPage(c,lot,{head:head(q.look),said:heard,bid,busy,figs:fig(tr`Ready for`,m(q.grade))+fig(tr`Outlook`,K.outlook(q))+fig(tr`Stride`,builds[strideOf(q)].split(' ')[0])+fig(tr`Fitness`,pct(q.fit))+fig(tr`Seller`,M.sight(c,lot)!.title)}),
   k?.out||y.visit?'':!free?`<p class="muted">${tr`All ${K.boxes(y)} boxes are taken.`}</p>`:(c.cash<q.paid?`<p class="muted">${tr`Too dear for the account today.`}</p>`:primary('c-buy'+lot,sure==='buy'+lot?tr`Sign for ${q.name}?`:tr`Buy for ${money(q.paid)}`))+(half&&c.cash>=half?btn('c-share'+lot,sure==='share'+lot?tr`Sign for half of ${q.name}?`:tr`Buy half of it for ${money(half)}`,'secondary'):''),'12','full')
 }

 // One horse: what it is, what it has done, and the book about it.
 function ownPage(){
  const y=state(),q=y.horses.find(h=>h.id===own);if(!q){horses();return}
  tab=2;back='career';h.page('career','c-sub0');redraw=ownPage
  const wrongHere=wrong(q.id),m2=memory(),known=m2.horses[q.id],last=[...y.log].reverse().filter(r=>r.o===q.name).slice(0,6),wins=y.log.filter(r=>r.o===q.name&&r.n===1&&(r.k==='grandprix'||r.k==='final')).length
  const facts=[tr`${q.age} years, ${say(K.sexes[q.sex])}`,known?.owner||q.call?tr`Belongs to ${ownerName(q)??people[known!.owner!].name}`:'',q.rides?tr`${many(q.rides,'round')}, ${q.clear} clear, ${many(q.wins,'win')}`:tr`Not started yet`].filter(Boolean).join('. ')
  frame(q.name,facts,`<div class="duo ownhorse"><section><div class="stand">${head(q.look)}<div class="figs">${fig(tr`Ready for`,m(q.grade))}${fig(tr`Outlook`,K.outlook(q))}${q.won?fig(tr`Prize money`,money(q.won)):''}${wins?fig(tr`Grands Prix won`,String(wins)):''}<div class="fig"><span>${tr`Freshness`}</span><b>${pct(q.fresh)}</b>${bar(q.fresh,60)}</div><div class="fig"><span>${tr`Fitness`}</span><b>${pct(q.fit)}</b>${bar(q.fit)}</div></div></div>
  ${wrongHere?wayOn(life(),wrongHere,sure,false):''}${rated(ratedNow(q),horseKeys)}${lastBox(life(),m2,plan(),q,picking===q.id)}
  ${last.length?`<span class="tag">${tr`Last results`}</span><table class="ledger lasts">${last.map(r=>row([fl(flagOf(r.p))+places[r.p].city,kinds[r.k],m(r.h),r.n?`<b>${ordinal(r.n)}</b>`:tr`Out`])).join('')}</table>`:''}</section>${book(m2,q.id,y.seed,leaf)}</div>`,btn('yard',tr`To the yard`,'primary')+P.toPictures(life(),q.id),'12','full')
 }

 // The pictures of a horse, also of one that was sold.
 let sitter=0,shown=''
 function pictures(){
  const c=life(),who=P.sitters(c),n=who.findIndex(([id])=>id===sitter);if(n<0){horses();return}
  tab=2;back='career';h.page('career',state().horses.some(q=>q.id===sitter)?'c-horse'+sitter:'c-sub0');redraw=pictures
  frame(tr`Pictures`,who[n][1],(who.length>1?tabs(who.map(([,name])=>name),n,'c-albumof'):'')+P.album(c,sitter,shown),'','12','full')
 }

 // --- Rankings -----------------------------------------------------------------------
 function rankings(){
  const c=life(),y=state(),n=sub[3]??0,at=K.now(c);tab=3;back='home';h.page('career','home')
  let body='',note=''
  if(!n){
   const now=K.ranks(c),then=new Map(ranking(y.world,at-1,y.p).map(q=>[q.id,q])),you=now.find(q=>!q.id)!
   note=tr`Best twenty results of the last twelve months`
   body=table(['>','',tr`Rider`,tr`Horse`,'>'+tr`Points`,'>'+tr`Head to head`],now.filter(q=>q.points||!q.id).map(q=>{const p=K.riderOf(y,q.id),o=then.get(q.id),move=o&&o.points&&q.points?o.place-q.place:0,d=y.duels[q.id]
    return row([q.points?q.place:'',move?`<small class="move">${move>0?'+'+move:'−'+-move}</small>`:'',fl(K.teamOf(y,q.id))+listed(K.nameOf(y,q.id)),p?p.h[0][0]:[...y.horses].sort((a,b)=>b.grade-a.grade)[0].name,q.points.toFixed(1),d?d[0]+' : '+d[1]:''],!q.id,'c-who'+q.id).replace('<tr','<tr'+(q.id===rider?' aria-selected="true"':''))}),tr`World ranking`,'ranks world')
   if(rider<0)rider=now.find(q=>q.id)!.id
   if(!you.points)note+='. Your first points come from 1* shows'
  }else if(n<4){
   const t=(['gold','silver','bronze'] as Tour[])[n-1],q=series[t],rows=K.tourTable(y,t)
   note=`${say(q.about)}. The best ${q.best} results count. The first ${q.places} ride the final in ${places[calendar(c.season).find(s=>s.legs.includes(t==='gold'?'worldFinal':t==='silver'?'silverFinal':'bronzeFinal'))!.place].city} in week ${q.final}`
   body=rows.length?table(['>',tr`Rider`,tr`Horse`,'>'+tr`Results`,'>'+tr`Points`],rows.map((r,i)=>row([r.place,fl(K.teamOf(y,r.id))+listed(K.nameOf(y,r.id)),K.riderOf(y,r.id)?.h[0][0]??[...y.horses].sort((a,b)=>b.grade-a.grade)[0].name,r.starts,r.points],!r.id,'c-who'+r.id).replace('<tr',i===q.places?'<tr data-cut':'<tr')),q.name,'ranks tours'):`<p>${tr`No points have been given yet this season.`}</p>`
   if(rider<0&&rows[0])rider=rows.find(r=>r.id)?.id??-1
  }else{
   const now=K.ranks(c),by=Object.keys(nations).map(t=>({t,four:now.filter(q=>K.teamOf(y,q.id)===t&&q.points).slice(0,4)})).filter(q=>q.four.length>3).map(q=>({...q,sum:q.four.reduce((a,b)=>a+b.points,0)})).sort((a,b)=>b.sum-a.sum)
   note=tr`The four best riders of each nation. They ride in the Nations Trophy and at the Championship`
   body=table(['>',tr`Nation`,tr`Riders`,'>'+tr`Points`],by.map((q,i)=>`<tr class="${q.t===y.team?'me':''}"><td>${i+1}</td><td>${fl(q.t)}${K.federation(q.t).replace(/^the /,'')}</td><td class="mates">${q.four.map(r=>listed(K.nameOf(y,r.id))).join(', ')}</td><td>${q.sum.toFixed(1)}</td></tr>`),tr`Nations`,'ranks')
  }
  const who=K.riderOf(y,rider)
  frame(tr`Rankings`,note,tabs([tr`World ranking`,tr`Gold Tour`,tr`Silver Tour`,tr`Bronze Tour`,tr`Nations`],n,'c-sub')+(n===4?body:`<div class="duo ranked${sure==='kept'?' chosen':''}"><section>${body}</section><section>${!rider?yourself():who?profile(who):''}</section></div>`),'','1','full')
  if(sure!=='kept'){const e=ui.querySelector('.ranks .me');if(e&&n===0&&K.rankOf(c)>12){centre(e,'section');centre(e,'.body')}}
  sure=''
 }
 function yourself(){
  const c=life(),y=state(),r=mine(),w=r.moved,rank=K.rankOf(c)
  return `<h3>${y.name}</h3><p>${fl(y.team)}${K.federation(y.team).replace(/^the /,'')}</p>${rated(r,riderKeys,w)}${w?shift():''}<p class="muted">${r.rounds?tr`From your last ${many(r.rounds,'round')}.`:tr`No rounds yet.`}</p>
  <div class="figs">${fig(tr`World ranking`,rank?ordinal(rank):tr`None yet`)}${fig(tr`Classes won`,String(y.log.filter(q=>q.n===1).length))}</div>
  <span class="tag">${tr`Horses`}</span><table class="ledger rates">${y.horses.map(q=>`<tr class="to" data-act="c-horse${q.id}" tabindex="0" role="button"><td>${q.name}</td><td>${tr`${q.age} years`}</td><td>${ratedNow(q).all}</td></tr>`).join('')}</table>`
 }
 function profile(q:Rival){
  const c=life(),y=state(),at=K.now(c),d=y.duels[q.id],r=K.ranks(c).find(p=>p.id===q.id)!,weeks=Array(52).fill(0);for(const p of q.p){const w=at-Math.floor(p/10000);if(w>=0&&w<52)weeks[51-w]+=p%10000/10}
  const top=Math.max(40,...weeks),mood=q.f>4?tr`In form`:q.f<-4?tr`Out of form`:tr`Steady form`,traits=[q.q>3?tr`Fast in the jump-off`:q.q<-3?tr`Careful against the clock`:'',q.k>3?tr`Strong on big days`:q.k<-3?tr`Below par on big days`:'',q.g>3?tr`Better on grass`:q.g<-3?tr`Better on sand`:'',q.x?tr`Also rides cross-country`:''].filter(Boolean)
  const one=(Object.entries(memory().ids) as [Three,number][]).find(([,id])=>id===q.id)?.[0],us=one&&between(memory(),one,language==='de'?'de':'en')
  const versus=us?`<div class="talk versus" data-who="${one}">${faces[one!]?.[0]?`<img class="face" alt="" src="./people/${one}-${faces[one!]![0]}.webp">`:''}<div><p class="score">${us.score}</p><p class="says">${us.today.line}</p>${us.last?`<p>${us.last.line}</p>`:''}${us.closest?`<p>${us.closest.line}</p>`:''}</div></div>`:''
  return `<h3>${q.n}</h3>${versus}<p>${tr`${fl(q.t)}${K.federation(q.t).replace(/^the /,'')}, ${q.b} years old. ${[mood,...traits.map(t=>t[0].toLowerCase()+t.slice(1))].join(', ')}.`}</p>
  ${rated(riderRated(q),riderKeys)}
  <div class="figs">${fig(tr`World ranking`,r.points?ordinal(r.place):tr`None`)}${fig(tr`Grands Prix won`,String(q.w))}${q.m.some(Boolean)?fig(tr`Championship`,q.m.map((n,i)=>n?n+' '+['gold','silver','bronze'][i]:'').filter(Boolean).join(', ')):''}${fig(tr`Head to head`,d?d[0]+' : '+d[1]:tr`Not met`)}${hosts.met(q.id)}</div>${d&&!us?`<p>${tr`You finished ahead ${times(d[0])} and behind ${times(d[1])}.`}</p>`:''}
  <span class="tag">${tr`Points by week`}</span><svg class="weeks" viewBox="0 0 520 90" preserveAspectRatio="none" role="img" aria-label="${tr`Ranking points in the last 52 weeks`}">${weeks.map((v,i)=>v?`<rect x="${i*10+1}" y="${90-v/top*88}" width="8" height="${v/top*88}"/>`:'').join('')}<path d="M0 89.5h520"/></svg><div class="axis"><small>${tr`52 weeks ago`}</small><small>${tr`This week`}</small></div>
  <span class="tag">${tr`Horses`}</span><table class="ledger rates">${q.h.map(z=>row([z[0],tr`${z[1]} years`,horseRated(z).all])).join('')}</table>`
 }

 // --- Record ---------------------------------------------------------------------------
 let page=0
 function record(){
  const c=life(),y=state(),n=sub[4]??0;tab=4;back='home';h.page('career','home');redraw=record
  const grand=(q:K.Rec)=>q.k==='grandprix'||q.k==='final',won=y.log.filter(q=>q.n===1)
  const archive=()=>{
   const all=[...y.log].reverse(),part=all.slice(page*60,page*60+60)
   return all.length?table([tr`Season`,tr`Week`,tr`Show`,tr`Class`,'>'+tr`Height`,tr`Horse`,'>'+tr`Place`,'>'+tr`Faults`,'>'+tr`Time`,'>'+tr`Points`,'>'+tr`Prize`],part.map(q=>row([q.s,q.w,fl(flagOf(q.p))+places[q.p].city+' <small>'+(q.l?levels[q.l]:tr`Nat.`)+'</small>',kinds[q.k],m(q.h),q.o,q.n?`<b>${q.n}</b> <small>of ${q.of}</small>`:'Out',q.k==='bars'?'':q.f,q.t?h.time(q.t):'',q.q||'',q.e?money(q.e):''],false).replace('<tr',q.n===1?'<tr class="won"':'<tr')),tr`Results`,'tall')+(all.length>60?`<div class="inline">${page?btn('c-newer',tr`Newer`,'link'):''}<small>${tr`${page*60+1}–${Math.min(all.length,page*60+60)} of ${all.length}`}</small>${(page+1)*60<all.length?btn('c-older',tr`Older`,'link'):''}</div>`:''):`<p>${tr`No classes ridden yet.`}</p>`}
  const honours=()=>{
   const stops=Object.values(places).filter(p=>!p.land),gp=new Map<string,K.Rec>();for(const q of y.log)if(grand(q)&&q.n&&(!gp.get(q.p)||q.n<gp.get(q.p)!.n||q.n===gp.get(q.p)!.n&&q.l>gp.get(q.p)!.l))gp.set(q.p,q)
   const wins=stops.filter(p=>gp.get(p.id)?.n===1).length,medals=y.medals.map((n,i)=>n?n+' '+['gold','silver','bronze'][i]:'').filter(Boolean).join(', ')
   let run=0,most=0;for(const q of y.log){run=q.n&&!q.f?run+1:0;most=Math.max(most,run)}
   const high=Math.max(0,...y.log.filter(q=>q.n&&!q.f&&q.k!=='bars').map(q=>q.h)),bars=Math.max(0,...y.log.filter(q=>q.k==='bars'&&q.f).map(q=>q.h+(q.f-1)*10)),top=y.log.reduce((a,q)=>q.e>(a?.e??0)?q:a,undefined as K.Rec|undefined)
   return `<div class="figs big">${fig(tr`Classes won`,String(won.length))}${fig(tr`Grands Prix won`,String(won.filter(grand).length))}${fig(tr`Championship medals`,medals||tr`None`)}${fig(tr`Clear rounds in a row`,String(most))}${fig(tr`Highest clear round`,high?m(high):tr`None`)}${fig(tr`Six bars`,bars?m(Math.min(200,bars)):tr`Not cleared`)}${fig(tr`Largest prize`,top?money(top.e):tr`None`,top?places[top.p].city+', season '+top.s:'')}</div>
   <span class="tag">${tr`Best Grand Prix by venue · ${wins} of ${stops.length} won`}</span><div class="venues">${stops.map(p=>{const q=gp.get(p.id);return `<div class="${q?.n===1?'won':q?'':'none'}">${fl(p.flag)}<span>${p.city}</span><b>${q?ordinal(q.n):''}</b><small>${q?q.l?levels[q.l]:tr`Nat.`:''}</small></div>`}).join('')}</div>
   ${y.titles.length?`<span class="tag">${y.titles.length>20?tr`The last twenty titles of ${y.titles.length}`:tr`Titles`}</span>${table([tr`Season`,tr`Title`,tr`Show`,tr`Horse`,'>'+tr`Place`],y.titles.slice(-20).reverse().map(t=>row([t.s,say(t.what),fl(flagOf(t.p))+places[t.p].city,t.o,ordinal(t.n)])),tr`Titles`)}`:''}`}
  const seasons=()=>{
   const own=y.books.filter(b=>b.s),acc=K.accounts(c)
   return `${(Object.values(acc).some(Boolean)?`<span class="tag">${tr`Account this season`}</span>${spent(acc)}`:'')}${(own.length?table([tr`Season`,'>'+tr`Ranking`,'>'+tr`Points`,'>'+tr`Classes`,'>'+tr`Wins`,'>'+tr`First three`,'>'+tr`Clear`,'>'+tr`Prize money`,'>'+tr`Account`,'>'+tr`Goals`],[...own].reverse().map(b=>row([b.s,b.rank?ordinal(b.rank):'',b.points||'',b.starts,b.wins,b.top3,b.clear,money(b.prize),money(b.cash),b.goals+' of 4'])),tr`Your seasons`)+'':'')}<span class="tag">${tr`Winners`}</span>${table([tr`Season`,tr`World number one`,tr`World Final`,tr`Silver Tour Final`,tr`Bronze Tour Final`,tr`The Championship`,tr`Nations Trophy`],[...y.books].reverse().map(b=>{const w=(q?:[string,string,string])=>q?fl(q[1])+q[0]:'';return row([b.s||'Before',fl(b.world[0][1])+b.world[0][0],w(b.finals.gold?.[0]),w(b.finals.silver?.[0]),w(b.finals.bronze?.[0]),w(b.finals.championship?.[0]),b.finals.nations?.[0]?fl(b.finals.nations[0][1])+b.finals.nations[0][0].replace(/^the /,''):''])}),tr`Roll of honour`)}`}
  const careers=()=>{const all=h.disk().parked??[],line=(q:K.Career,i:number)=>`<div class="stall saved"><span class="hl">${fl(q.state!.team)}<span><b>${q.state!.name}</b><small>${tr`Season ${q.season}, week ${q.state!.week}. ${K.rankOf(q)?tr`World ranking ${K.rankOf(q)}`:tr`No ranking yet`}. ${money(q.cash)}.`}</small></span></span><span class="inline">${i<0?`<small>${tr`Now riding`}</small>`:btn('c-switch'+i,tr`Ride on`,'secondary')+btn('c-drop'+i,sure==='drop'+i?tr`Delete for good?`:tr`Delete`,'link')}</span></div>`
   return `${line(c,-1)}${all.map(line).join('')}<div class="inline">${all.length<3?btn('c-new',tr`Start another career`,'secondary'):`<small>${tr`Three careers can wait beside this one.`}</small>`}</div>
   <span class="tag">${tr`Strength of the others`}</span>${y.visit?'':advised(L.advice(c))}${dial(L.levelOf(y),tr`Applies from the next class you enter. Your horse, the fences and the prizes stay as they are.`)}`}
  frame(tr`Record`,`${y.name}, ${K.federation(y.team).replace(/^the /,'')}`,tabs([tr`Honours`,tr`Results`,tr`Seasons`,tr`Careers`],n,'c-sub')+[honours,archive,seasons,careers][n](),'','night','full')
 }

 // --- The winter ----------------------------------------------------------------------
 function review(){
  const c=life(),y=state(),b=y.books.at(-1)!,prev=y.books.at(-2),w=(name:string,q?:[string,string,string])=>q?row([name,fl(q[1])+q[0],q[2]],q[0]===y.name):''
  if(books.year(review))return
  back='home';h.page('career','home');tab=0;redraw=review;memory()
  const winter={at:stamp(c.season-1,50)},voices=[talk.at('winter',winter,'1'),talk.at('winter',winter,'2')]
  const change=b.rank&&prev?.rank?prev.rank-b.rank:0
  frame(tr`Season ${b.s}`,tr`The year in review`,`${yearStory(memory(),b.s,photo)}${voices.join('')?`<div class="duo voices">${voices.map(v=>`<section>${v}</section>`).join('')}</div>`:''}<div class="figs big">${fig(tr`World ranking`,b.rank?ordinal(b.rank):tr`None yet`,change?change>0?change+' places up':-change+' places down':'')}${fig(tr`Classes`,String(b.starts))}${fig(tr`Wins`,String(b.wins))}${fig(tr`First three`,String(b.top3))}${fig(tr`Clear first rounds`,b.starts?pct(100*b.clear/b.starts):'0%')}${fig(tr`Prize money`,money(b.prize))}${fig(tr`Goals`,tr`${b.goals} of 4`)}</div>
  <div class="duo"><section>${b.best?`<span class="tag">${tr`Result of the year`}</span><p>${tr`${b.best.n?ordinal(b.best.n):tr`A start`} in ${places[b.best.p].city} with ${b.best.o}. ${b.best.k==='final'?['',tr`Bronze Tour Final`,'',tr`Silver Tour Final`,'',tr`World Final`][b.best.l]:kinds[b.best.k]}, ${m(b.best.h)}${b.best.e?', '+money(b.best.e):''}.`}</p>`:''}
  <span class="tag">${tr`Winners of the season`}</span><table class="ledger">${w(tr`World Final`,b.finals.gold?.[0])}${w(tr`The Championship`,b.finals.championship?.[0])}${w(tr`Silver Tour Final`,b.finals.silver?.[0])}${w(tr`Bronze Tour Final`,b.finals.bronze?.[0])}${b.finals.nations?.[0]?row(['Nations Trophy',fl(b.finals.nations[0][1])+b.finals.nations[0][0].replace(/^the /,''),'']):''}</table>
  <span class="tag">${tr`Next season`}</span><table class="ledger aims">${y.goals.map(g=>row([K.progress(c,g).text.trim(),''])).join('')}</table>${b.acc?`<span class="tag">${tr`Account`}</span>${spent(b.acc)}`:''}</section>
  <section><span class="tag">${tr`World ranking at the end of the year`}</span>${table(['>',tr`Rider`,'>'+tr`Points`],b.world.map((q,i)=>row([i+1,fl(q[1])+q[0],q[2].toFixed(1)],q[0]===y.name)),tr`Top ten`)}<span class="tag">${tr`The horses`}</span>${y.horses.map(q=>`<div class="stall">${horseLine(q)}</div>`).join('')}</section></div>`,primary('c-year',tr`Start season ${c.season}`)+btn('c-book',tr`The year in pictures`,'secondary'),'8','full',false)
 }

 // --- Actions ---------------------------------------------------------------------------
 const views=[week,calendarPage,horses,rankings,record]
 function open(){
  const c=h.disk().career
  if(!c?.state){founding();return}
  if(c.state.visit){picked=c.state.visit.show;tab=0;show()}else views[tab]()
 }
 function again2(f:()=>void){const side=ui.querySelector('.ranked>section')?.scrollTop??0,top=ui.querySelector('.body')?.scrollTop??0,inner=ui.querySelector('.body .scroll')?.scrollTop??0;f();const b=ui.querySelector('.body');if(b)b.scrollTop=top;const s=ui.querySelector('.body .scroll');if(s&&inner)s.scrollTop=inner;const l=ui.querySelector('.ranked>section');if(l&&side)l.scrollTop=side}
 function go(f:()=>void){h.store();f()}
 // The same after a journey: the ring is seen before the page of the show.
 function there(f:()=>void){h.store();if(!h.arrive?.(memory(),f))f()}
 // A new career begins in the ring. The weeks to the nearest small show go by, the
 // journey and the entry are booked like every other one, and the plan of the year is
 // made when somebody has seen the two of you ride.
 function firstDay(){
  const c=life(),y=state(),s=(memory(),firstShow(c));if(!s){week();return}
  while(y.week<s.week)now().endWeek()
  sound(c,memory())
  const id=y.horses[0].id;if(arrive(s,[id])){go(week);return}
  there(()=>{if(now().enter(id))go(week);else{mount=id;go(starting)}})
 }
 // Drives to a show with everything that can be ridden there. Says why, if it can't.
 function arrive(s:Show,horses:number[]){
  const c=life(),t=K.trip(c,s,horses.length);much=W.scales(c,s,horses).at(-1)?.much??'all'
  const {why}=now().arrive(s.id,horses,t.lift?{km:t.km}:undefined,much);if(!why){picked=s.id;mount=0;tab=0;taking=[]}return why
 }
 // From the page of the week into the next ring. The weeks at home go by, and the
 // lorry stops only where somebody wants an answer or the plan can't be kept.
 function onwards(){
  const c=life();let told='',gone=false
  // A show of the plan for which no horse is back goes by like a week at home.
  while(!ready(c,plan())){
   gone=true;const [stop,text]=homeward();told=text||told
   if(waiting(c)||stop!=='show'&&stop!=='invited'||stop==='show'&&plan().stops.some(q=>q.week===state().week&&inTime(c,q)))break
  }
  if(waiting(c)){go(week);if(told)h.toast(told);return}
  const to=ready(life(),plan()),why=to&&!(gone&&to.why)?arrive(to.show,to.h):''
  const say=()=>{if(why||told)h.toast(why||told)}
  if(to&&!why&&state().visit)there(()=>{show();say()});else{go(week);say()}
 }
 // The weeks until the next show of the plan. A tired horse rests first, whatever it
 // is meant to do after that.
 function homeward(most?:number){
  const c=life(),y=state(),wish=new Map(y.horses.map(q=>[q.id,q.plan])),done=pass(c,memory(),plan(),()=>{for(const q of y.horses)q.plan=q.fresh<72?0:q.fresh>94?wish.get(q.id)||1:wish.get(q.id)??0},most);for(const q of y.horses)q.plan=wish.get(q.id)??q.plan
  session=undefined;weekTurned();taking=[];return [done.for,passedText(c,memory(),done)] as const
 }
 // The entry of the strip that is next. The weeks before it go by, unless somebody wants an
 // answer, and the ride begins.
 function toNext(){
  const e=hosts.next,y=state();if(!e||e.k==='show'){onwards();return}
  if(e.week>y.week){const [,told]=homeward(e.week-y.week);hosts.strip();if(state().week!==e.week||hosts.next?.k!==e.k||waiting(life())){go(week);if(told)h.toast(told);return}}
  if(e.k==='drill')act('c-session');else if(!hosts.begin())go(week)
 }
 // After the week has turned: horses that were promised go, promises are looked
 // at, and at the start of each chapter the trainer draws up the plan again.
 function weekTurned(){
  const c=life(),y=state(),m=memory();talk.settleDeals();m.facts.push(...settle(m,K.now(c)))
  if(!y.plan||y.plan.season!==c.season||chapterAt(y.week).from===y.week&&y.plan.made!==y.week)y.plan=propose(c,m,{keep:y.plan?.season===c.season?y.plan.stops:[]})
  else y.plan=renew(c,m,y.plan)
 }
 // The evening after a show names the next one, so the plan has to hold by then: after
 // the first show of a career and before a new chapter it is drawn up here, for the week
 // as it begins on Monday.
 function drawUp(){
  const c=life(),y=state(),next=y.week+1,early=new Set(y.log.map(r=>r.s*100+r.w)).size<2
  if(next>closing||y.plan?.season===c.season&&(y.plan.made===next||!early&&chapterAt(next).from!==next))return
  const on=structuredClone(c);K.endWeek(on)
  y.plan=propose(on,memory(),{keep:y.plan?.season===c.season?y.plan.stops:[]});h.store()
 }
 function weekEnds(){
  const c=life(),y=state(),was=y.goals.filter(g=>g.done).length,season=c.season,held=y.horses.map(q=>[q.id,q.grade] as const)
  now().endWeek();weekTurned()
  if(c.season===season){const n=state().goals.filter(g=>g.done).length-was;if(n>0)return tr`${many(n,'goal')} reached. The federation pays ${money(n*K.reward(y))}.`
   const up=y.horses.find(q=>held.some(([id,g])=>id===q.id&&q.grade>g));if(up)return tr`${up.name} is ready for ${m(up.grade)} after the work at home.`}
  return ''
 }
 // A horse that has left with this press gets its pages first.
 function act(a:string):boolean{const before=a.startsWith('c-')&&h.disk().career?.state?.memory?books.stock():undefined,ok=press(a);if(before&&h.disk().career?.state)books.left(before,()=>redraw());return ok}
 function press(a:string):boolean{
  if(books.act(a))return true
  if(a==='career'){back='home';open();return true}
  if(!a.startsWith('c-'))return false
  const x=a.slice(2),n=parseInt(x.match(/\d+$/)?.[0]??'0'),had=document.activeElement&&ui.contains(document.activeElement),wasSure=sure;sure=''
  const is=(p:string)=>x.startsWith(p)
  if(is('found')||is('rider')||is('nation')||is('look')||x==='more'){
   read()
   if(x==='found'){
    const d=h.disk(),old=d.career
    if(old?.state)d.parked=[old,...(d.parked??[])].slice(0,3)
    d.career=K.found(draft,old?.state?0:K.carried(old?.cash),old?.owned,old?.places??{})
    draft={...draft,seed:0};tab=0;sub={};rider=-1;taking=[];whole=more=false;go(firstDay);return true
   }
   if(is('rider')){const known=pairs.some(p=>p.name===draft.name);draft.rider=n;if(known){draft.name=pairs[n].name;draft.team=pairs[n].team}}
   else if(is('nation'))draft.team=x.slice(6)
   else if(x==='more')more=true
   else draft.look=n
   again2(()=>founding(back))
  }else if(!h.disk().career?.state)founding()
  else{
   const c=life(),y=state()
   if(is('albumat-')){shown=x.slice(8);again2(pictures)}
   else if(is('albumof')){sitter=P.sitters(c)[n]?.[0]??sitter;shown='';pictures()}
   else if(is('album')){sitter=n;shown='';pictures()}
   else if(is('print')){const ok=P.buy(c,memory(),x.slice(5));go(week);if(!ok)h.toast(tr`There is not enough money for it.`)}
   else if(is('tab')){page=0;tab=n;if(!n&&y.visit)picked=y.visit.show;views[n]()}
   else if(is('sub')){sub[tab]=n;page=0;rider=-1;views[tab]()}
   else if(is('filter')){filter=n;calendarPage()}
   else if(is('until')){let told='';while(state().week<n&&c.season===life().season&&!state().offer)told=weekEnds()||told;const s=showOf(c.season,picked);go(s&&s.week===state().week?show:week);if(told)h.toast(told)}
   else if(is('show')){if(x.length>4){picked=x.slice(4);taking=[]}show()}
   else if(is('say')){const html=talk.answer(n),box=ui.querySelector('.talk');if(html&&box)box.outerHTML=html;if(html)ui.querySelector('.body')?.scrollTo(0,0);ui.querySelector<HTMLElement>('.primary')?.focus({preventScroll:true})}
   else if(x==='all')everything()
   else if(x==='here'){warming=undefined;picked=y.visit?.show??picked;show()}
   else if(x==='list'||x==='short'){whole=x==='list';again2(starting)}
   else if(x==='go')onwards()
   else if(x==='homeagain')hosts.begin(true)
   else if(x==='home')toNext()
   else if(is('odd')){const q=odd&&now().sudden(odd),t=q&&now().decide(q.id,n).text;odd=undefined;go(redraw);if(t)h.toast(t)}
   else if(is('session')){const d=drill(n),o=d&&y.horses.find(p=>p.id===d.h);if(!d||!o){week();return true}warming=undefined;trying=undefined;session={...d};h.store();h.prime(d.q.course,o.look%3);h.ride(d.q.course,d.q.fatigue,0)}
   else if(x==='pass'){const [,t]=homeward();go(week);if(t)h.toast(t)}
   else if(x==='week'){const t=weekEnds();taking=[];go(week);if(t)h.toast(t)}
   else if(x==='book')books.year(review,true)
   else if(x==='year'){books.over();y.review=undefined;delete y.review;y.memory=keep(memory(),K.now(c));go(week)}
   else if(is('take')){taking=taking.includes(n)?taking.filter(q=>q!==n):[...taking,n];again2(show)}
   else if(x==='travel'){const s=showOf(c.season,picked),t=s&&K.trip(c,s,taking.length),{why}=now().arrive(picked,taking,t?.lift?{km:t.km}:undefined,much);if(why){h.toast(why);go(show)}else{mount=0;tab=0;there(show)}}
   else if(is('much')){const s=showOf(c.season,picked),q=s&&W.scales(c,s,taking)[n];if(q)much=q.much;again2(show)}
   else if(x==='ring'&&!warm){warm=true;again2(redraw);ui.querySelector<HTMLElement>('[data-act=c-ring]')?.focus({preventScroll:true});return true}
   else if(x==='ring'){warm=false;const id=y.visit?.live?.horse??mount,w=now().warmUp(id),q=y.horses.find(q=>q.id===id);if(!w||!q){show();return true}trying=session=undefined;warming={w,h:id,met:0};h.store();h.prime(w.course,q.look%3);h.ride(w.course,0,0)}
   else if(is('stop')){line={k:'stop',show:x.slice(4)};again2(calendarPage);toSide()}
   else if(is('gap')){line={k:'gap',from:Math.floor(n/100),to:n%100};again2(calendarPage);toSide()}
   else if(is('swap')&&line?.k==='stop'){const id=x.slice(4);y.plan=swap(c,plan(),line.show,id);line={k:'stop',show:id};go(()=>again2(calendarPage));ui.querySelector<HTMLElement>(`[data-act=c-stop${id}]`)?.focus({preventScroll:true});return true}
   else if(is('plan')){const id=x.slice(4);y.plan=add(c,plan(),id);line={k:'stop',show:id};go(()=>again2(redraw))}
   else if(is('work')){const [i,id]=x.slice(4).split('.').map(Number),q=y.horses.find(p=>p.id===id);if(q){q.plan=i;h.store();again2(horses);ui.querySelector<HTMLElement>(`[data-act="c-work${i}.${id}"]`)?.focus({preventScroll:true})}}
   else if(is('unplan')){y.plan=drop(plan(),x.slice(6));line=undefined;go(()=>again2(redraw))}
   else if(x==='replan'){y.plan=propose(c,memory());line=undefined;go(calendarPage)}
   else if(is('lot')){if(lot!==n||!heard){heard={};bid=0}lot=n;lotFor()}
   else if(is('test-')){
    const w=x.slice(5)
    if(w==='ride'){const t=M.trial(c,lot);if(!t){lotFor();return true}warming=session=undefined;trying={i:lot};h.store();h.prime(t.course,y.market[lot].look%3);h.ride(t.course,0,0);return true}
    if(w==='ask')heard.ask=M.ask(c,lot)?.say;else if(w==='papers')heard.papers=M.papers(c,lot)?.say;else{const t=M.vet(c,lot,w as 'small'|'large');if(t)heard.vet=t.say}
    go(()=>again2(lotFor))
   }
   else if(x==='bid'){const t=M.offer(c,lot,bid);if(t){heard.bid=t.say;heard.agreed=t.reply==='yes';bid=0}go(()=>again2(lotFor))}
   else if(x==='tried'){trying=undefined;lotFor()}
   else if(is('horse')){own=n;leaf=undefined;ownPage()}
   else if(is('last')){
    // Yes and no to whoever brought it up, then the shows on the page of the horse.
    const [i,id]=is('lastat')?x.slice(6).split('.').map(Number):[0,n],q=y.horses.find(p=>p.id===id);if(!q){go(redraw);return true}
    if(is('lastat')){const s=End.stages(c,plan(),q)[i];picking=0;if(s)y.plan=End.choose(c,plan(),id,s.show,s.season)}
    else if(is('lastoff')){picking=0;End.forget(c,id)}
    else{if(is('lastyes')||is('lastno'))End.heard(c,id);if(!is('lastno'))picking=id}
    if(is('lastno'))go(week);else{own=id;leaf=undefined;go(()=>again2(ownPage))}
   }
   else if(is('leaf')){leaf=n;again2(ownPage)}
   else if(is('mount')){mount=n;again2(show)}
   else if(x==='enter'){whole=warm=false;const why=now().enter(mount);if(why){h.toast(why);show()}else go(starting)}
   else if(x==='skip'){K.skip(c);go(show)}
   else if(x==='scratch'){if(wasSure==='scratch'){const v=y.visit!;v.live=undefined;delete v.live;K.skip(c);go(show)}else{sure='scratch';starting();const b=ui.querySelector('[data-act=c-scratch]');if(b)b.textContent=tr`Withdraw? The fee is not returned.`}}
   else if(x==='leave'){spoken(c,memory());session=undefined;const t=weekEnds();taking=[];picked='';go(week);if(t)h.toast(t)}
   else if(is('help')){h.setHelp(n);starting()}
   else if(x==='ride'||x==='warm'){warming=session=undefined;trying=undefined;const t=K.ticket(c);if(!t){show();return true}h.store();h.ride(K.rideOf(c,t),t.fatigue,x==='warm'?1:0)}
   else if(x==='next'){whole=false;starting()}
   else if(x==='prize')prizeGiving()
   else if(x==='back'){const rode=!warming;warming=undefined;picked=y.visit?.show??picked;if(rode)straight();else show()}
   else if(is('sheet'))classSheet(n)
   else if(x==='again'){if(wasSure===x){now().giveBack();go(week)}else{sure=x;again2(week)}}
   else if(x==='keep'){delete y.again;go(week)}
   else if(is('share')){if(wasSure===x){now().share(n);sub[2]=0;go(horses)}else{sure=x;again2(lotFor)}}
   else if(x==='call1'||x==='call0'){now().call(x==='call1');y.plan=crew(c,plan());go(week)}
   else if(x==='yes'||x==='no'){now().answer(x==='yes');go(week)}
   else if(is('sell')){if(wasSure===x){now().sell(n);go(horses)}else{sure=x;again2(horses)}}
   else if(is('buy')){if(wasSure===x){now().buy(n);sub[2]=0;go(horses)}else{now().look(n);sure=x;again2(redraw)}}
   else if(is('build')){if(wasSure===x){now().build(x.slice(5));go(()=>again2(horses))}else{sure=x;again2(horses)}}
   else if(is('who')){rider=n;sure='kept';again2(rankings);const b=ui.querySelector('.body');if(b&&b.scrollHeight>b.clientHeight+1)b.scrollTop=0}
   else if(x==='older'||x==='newer'){page+=x==='older'?1:-1;record()}
   else if(is('step')){
    const q=wrong(asked)?.steps[n];if(!q){go(redraw);return true}
    if(q.way){now().take(q.way);go(redraw)}
    else if(q.k==='market'){sub[2]=1;horses()}
    else if((q.k==='treat'||q.k==='sell')&&wasSure!==x){sure=x;again2(redraw)}
    else if(q.k==='treat'){const t=now().treat(q.h!).say;go(redraw);if(t)h.toast(t)}
    else if(q.k==='sell'){now().sell(q.h!);go(redraw)}
   }
   else if(is('way')){const w=K.ways(c)[n];if(!w)go(redraw);else if(wasSure!==x&&w.k!=='dealer'){sure=x;again2(redraw)}else{now().take(w);go(redraw)}}
   else if(is('level')){L.setLevel(c,n);go(redraw)}
   else if(x==='later'){L.later(c);go(redraw)}
   else if(x==='new')founding('career')
   // Bought tack and the places of the single rides belong to the player, whichever career is ridden.
   else if(is('switch')){const d=h.disk(),q=d.parked![n];d.parked=[c,...d.parked!.filter(p=>p!==q)];d.career={...q,places:c.places,...(c.owned?{owned:c.owned}:{})};tab=0;picked='';rider=-1;taking=[];go(open)}
   else if(is('drop')){if(wasSure===x){const d=h.disk();d.parked=d.parked!.filter((_,i)=>i!==n);if(!d.parked.length)delete d.parked;go(record)}else{sure=x;record()}}
  }
  if(had)ui.querySelector<HTMLElement>(`[data-act="${a}"]`)?.focus({preventScroll:true})
  return true
 }
 // Whoever has walked the course or read its guide comes back to the gate.
 ui.addEventListener('click',e=>{if((e.target as Element).closest('[data-act=guide],[data-act=c-warm]')){const c=h.disk().career,t=c?.state?.visit?.live&&K.ticket(c);if(t)onFoot=K.rideOf(c!,t).id}},true)
 // In the warm-up and at home a goal is ticked off while you ride.
 onRide({event(e,run,live){
  if(!live||![4,5,6].includes(e.type))return
  const q=warming;if(!q||q.out||run.course!==q.w.course)return
  const met=W.count(q.w.goals,q.w.course,run.rec.events),n=met.filter(m=>m.met).length;if(n<=q.met)return
  q.met=n;h.tell(tr`${n} of ${met.length} goals`,2)
 }})
 ui.addEventListener('input',e=>{const s=e.target as HTMLInputElement;if(s.id==='bid'){bid=+s.value;s.style.setProperty('--v',(100*(bid-+s.min)/Math.max(1,+s.max-+s.min)).toFixed(1)+'%');const b=ui.querySelector('[data-act=c-bid]');if(b)b.textContent=tr`Offer ${money(bid)}`;return}if(s.id!=='level')return;const n=dialled(s);if(ui.querySelector('#ridername'))draft.level=n;else if(state()){L.setLevel(life(),n);h.store()}})
 return {act,open,starting,after,word:()=>word,
  finished(r:Ride,c:Course,end:number){tired=end;return finished(r,c)??[]},
  // Time to beat in the round, for the strap.
  target(){const own=hosts.target();if(own!==undefined)return own;const t=life()?.state&&K.ticket(life()),l=life()?.state?.visit?.live;return t&&l&&t.cls.kind!=='phases'?K.chase(life().state!,t.cls,l,t.stage)?.time:undefined},
  note(){const c=h.disk().career;if(!c?.state)return tr`Start your first season`;const v=K.visiting(c);return tr`${c.state.name} · Season ${c.season}, ${(v?places[v.place].city:tr`week ${c.state.week}`)}`}}
}
