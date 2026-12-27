// The pages of the career: the week, the calendar, a show and its classes,
// the horses, the ranking and the record.
import {rider as listed} from './interface/names'
import {counted,language,ordinal,say,small,spelt,tr} from '../content/text'
import './career.css'
import './career/hand/hand.css'
import {label,type Course} from '../content/courses'
import {trails,landOf} from '../content/country'
import {shortcut} from '../content/jumpoff'
import {nations,horseNames,dice} from '../content/people'
import {calendar,closing,dateOf,dates,inWeek,levels,monthOf,opening,places,series,showOf,type Show,type Tour} from '../content/season-plan'
import {mounts} from '../content/circuit'
import {pairs} from './competition'
import * as K from './career'
import {classes,courseOf,days,how,kinds,phaseEnd,pointsOf,prizeOf,stageName,standings,teams,type Class,type Row,toTheTime} from './contest'
import {stamp} from './rivals'
import {drawn} from './flags'
import {money,thousands as metres} from './show'
import {announce,btn,ui} from './ui'
import {layAhead} from './career/ahead'
import {blank} from './career/facts'
import {desk,join} from './career/desk'
import {add,crew,drop,pass,price,propose,renew,type Plan} from './career/plan'
import {because as reasonOf,chapterAt} from '../content/season-shape'
import {settle} from './career/story'
import {talker} from './career/talk'
import {waits,weekend} from './career/monday'
import {ahead,level,namesOf,passedText,reasons,truly} from './career/week'
import {atStake} from './career/pages/stake'
import {homecoming,spoken} from './career/evening'
import {firstShow,inTime,ready,sound,waiting} from './career/onward'
import {road} from './career/road'
import {dayOne,dayTwo,evening as inParis,onceMore} from './career/start'
import {firstHome} from './yard/homecoming/rules'
import {horizons,type Goal} from './career/horizons'
import {skillOf,tries,type Skill} from '../content/exercises'
import {names as skillNames} from '../content/home-words'
import {doorOf,knock} from './interface/door'
import {numbers,sheet,short,town,turnTo,whole_,type Num} from './interface/season'
import {standIn} from './interface/taken'
import {ribbon as ribbonOf} from './interface/ribbon'
import {placed} from './interface/rosette-won'
import {rankOf} from './interface/finish-words'
import {rival} from './career/rival'
import * as Again from './career/again/words'
import {atGate,atNight,parisAgain,type Said} from './career/foe'
import {news,type When} from './career/sudden'
import {bestYet,echo,settled as betPaid} from './career/fork'
import {consoles,delights} from '../content/season-fork'
import type {Asker} from '../content/season-fork'
import type {Session,Trained} from './career/training'
import {forkBox,oddBox,sessionEnd} from './career/pages/goals'
import {greatDay} from './career/pages/greatday'
import {greatOf} from './career/day'
import {told as wished} from './career/wishes'
import {calling,news as sent,ownerName} from './career/owners'
import {prospect} from './career/prospect'
import {meeting,opened,rankWithout,settled,type Opened} from './career/opened'
import {callBox} from './career/pages/owner'
import {aged} from './career/last/keep'
import * as End from './career/last/when'
import {eveningLine,lastAct,lastList,ledOut,lastSet,wordBox} from './career/last/page'
import {podium} from './career/podium'
import {costText} from './career/pages/plan'
import * as M from './career/market'
import {least,told,type Told} from './career/pages/market'
import {back as harmed} from './career/harm'
import {setback} from './career/setback'
import {wayOn,wentWrong} from './career/pages/setback'
import {lineOf,lines} from '../content/season-ledger'
import * as L from './career/level'
import {advised,dial,turned as dialled} from './career/pages/strength'
import {between} from './career/between'
import {book,horseKeys,riderKeys} from './career/pages/horse'
import {handPart,handTab} from './career/hand/page'
import * as Recalls from './career/recall/words'
import {heard as heard_,type Recall} from './career/recall/rules'
import {measured} from './career/riding'
import {trace} from './interface/trace'
import {horseOf,plainly,rider as riderRated} from './career/ratings'
import * as W from './career/showday'
import {type Much} from '../content/season-weekend'
import {onRide} from './app/ride/listen'
import {held} from './show/honour/when'
import {because} from './yard/effect'
import {eveningDue} from './yard/evening'
import {gate as homeAtNight} from './yard/homecoming/rules'
import {planned} from './yard/rides'
import {evening as evenings} from '../content/yard/evening'
import {keep,results} from './career/memory'
import {lastHere,mark,named,ringNames,ringsLine} from './career/pages/wall'
import {lastYear,onBoard} from './career/walls'
import {yearOf} from '../content/season-walls'
import * as P from './career/photos/page'
import {albums} from './career/album/books'
import {theWay} from './career/way/page'
import {theWish} from './career/way/wish'
import {ways} from './career/way/rules'
import {listed as cameTrue} from './career/way/words'
import {stop as noBarn} from './career/grown/develop'
import {growth} from './career/grown/page'
import * as D from './career/photos/desk'
import {faceOf,forget} from './career/photos/store'
import {ratingName,ratingPlain} from '../content/season-ratings'
import {againText} from '../content/season-market'
import {tongue} from '../content/season-weekend'
import {atHome} from './career/home/home'
import {rematchButton} from './career/pages/home'
import {atHomeWith} from './career/home/weeks'
import {people} from '../content/story/people'
import type {Rider as Three,Who} from './career/facts'
import type {Line} from '../content/story/text'
import type {Disk,Ride} from './vault'

export type Host={
 disk():Disk,store():void,page(name:string,back?:string):void,home():void,toast(text:string):void
 time(t:number):string,colours(team:string):string,head(mount:number):string,coat(mount:number):string,shade(mount:number):string,help():number,setHelp(n:number):void,aids:string[]
 ride(c:Course,fatigue:number,from:number):void,tell(text:string,seconds:number):void,prime(c:Course,horse:number):void,preview(list:boolean):void
 // The first look at a show. False where there is none, otherwise `then` comes after it.
 arrive?(m:ReturnType<typeof blank>,then:()=>void):boolean
 // {jump} and the like as the key or the button that the player has.
 keyed?(text:string):string
 // Whether the horse keeps to the line in the ride that comes, and whether somebody without
 // that help still has to be told that he steers.
 led?():boolean,untold?():boolean
 // The board of winners with the new name on it, on the evening of a win. As above.
 board?(then:()=>void):boolean
 // The last classes are over and one of the horses leaves the ring for good.
 farewell?(h:K.Horse,then:()=>void):boolean
}
const m=(cm:number)=>K.metres(cm),pct=(n:number)=>Math.round(n)+'%'
const many=(n:number,one:string,more=one+'s')=>counted(n,one,more)
const times=(n:number)=>n===1?tr`once`:n===2?tr`twice`:n?tr`${n} times`:tr`never`
const months=[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`]
const month=[tr`Jan`,tr`Feb`,tr`Mar`,tr`Apr`,tr`May`,tr`Jun`,tr`Jul`,tr`Aug`,tr`Sep`,tr`Oct`,tr`Nov`,tr`Dec`]
// What he saw there himself after the finish, on this horse.
const mineAt=(place:string,horse?:string)=>horse?standIn(photo(place),horse,'pair'):undefined
const photo=(place:string)=>places[place].land?'land-'+places[place].land:String(places[place].site)
const specials:Record<string,string>={gold:tr`Gold Tour`,derby:tr`Derby`,nations:tr`Nations Trophy`,bars:tr`Six bars`,ride:tr`Cross-country`,combined:tr`Dressage and cross-country`,bronzeFinal:tr`Bronze Tour Final`,silverFinal:tr`Silver Tour Final`,nationsFinal:tr`Nations Trophy Final`,worldFinal:tr`World Final`,championship:tr`The Championship`}
const surface=(s:Show)=>places[s.place].land?'':places[s.place].sand?tr`Sand`:tr`Grass`

export function careerPages(h:Host){
 let tab=0,sub:Record<number,number>={},picked='',taking:number[]=[],mount=0,rider=-1,verdict:K.Verdict|undefined,filter=0,sure='',back='home',own=0,leaf:number|undefined
 // The horse of the market that is looked at, what was said about it, what you would
 // offer, and the three fences that are being ridden with it.
 let picking=0,lot=-1,heard:Told={},bid=0,trying:{i:number,out?:{say:string[]}}|undefined
 // How much of the show is ridden, chosen before the journey, and the warm-up that
 // is being ridden or was just ridden.
 let much:Much='all',warming:{w:W.Warm,h:number,met:number,out?:W.Warmed}|undefined
 // The whole start list with everything about the class, for whoever asks for it. And
 // the nation and the strength of the others on the page of a new career.
 let whole=false,more=false,warm=false
 // The week whose letters have been opened.
 let heard_=-1
 // The ride of a week at home, and what it brought once it is over.
 let session:{q:Session,h:number,out?:Trained,seen?:boolean}|undefined
 let draft:K.Setup={name:pairs[0].name,team:pairs[0].team,rider:0,look:0,horse:'',hard:1,level:50,seed:0}
 const life=()=>h.disk().career!,state=()=>life().state!
 // The memory of the career. One from before there was a memory starts to
 // remember on the day it is opened.
 const memory=()=>{const c=life(),y=state(),old=y.memory;y.looked??=[];const m=y.memory??=blank();if(!old||!m.ids.halvard)join(c,m);K.noted(c);return m}
 const now=()=>desk(life(),memory(),{looked:state().looked})
 const plan=():Plan=>{const c=life(),y=state();return y.plan=End.kept(c,y.plan?.season===c.season?y.plan:propose(c,memory()))}
 let redraw:()=>void=()=>{}
 // Your numbers, with what the rounds of the last show changed about them.
 const mine=()=>{const all=memory().facts.filter(f=>f.k==='round'),last=all.at(-1);return now().rating(last?all.filter(f=>f.at===last.at).length:0)}
 // What this round, this weekend and this season are about, as far as somebody has counted it.
 // Something nobody saw coming. It stands on the page until it has an answer.
 let odd:When|undefined
 const happens=(when:When)=>{const q=now().sudden(when);odd=q?when:undefined;return q}
 // The ride of this week at home: on the horse that goes to the next show, or on
 // whichever has a reason. `only` is the horse in front of whose box somebody asks.
 const drill=(only=0)=>{const y=state(),h=only?[only]:plan().stops.find(q=>q.week>=y.week)?.h??[];for(const id of only?h:[...h,...y.horses.map(q=>q.id)]){const q=now().session(id);if(q)return {q,h:id}}}
 // The year as a book before the winter, and four pages of a horse on the day it leaves.
 const books=albums({life,memory,page:h.page,toast:h.toast})
 // What somebody has ridden for has come true: the way there in their own pictures, on the
 // evening it happened, and later from the goals on the calendar.
 const film=theWay({life,memory,page:h.page,store:h.store})
 // And the question it all began with has a page of its own.
 const wish=theWish({life,memory,page:h.page,asked:()=>talk.asked(),answer:n=>talk.apart(n)})
 // A horse on the day he came and today, from his page, and by itself before the first
 // page of a week or in the winter: `turned` says that this press has ended one.
 const grew=growth({life,page:h.page,store:h.store,back:q=>{own=q.id;ownPage()}})
 let turned=false
 // Before a ring is built the barn of those pictures is gone.
 const ride=h.ride;h.ride=(c,tired,from)=>{noBarn();ride(c,tired,from)}
 // The weeks at home: the trainer, a guest, the line of the next show. See career/home.
 const hosts=atHome({life,memory,plan,desk:now,drill:()=>drill(),flag:t=>fl(t),time:h.time,ride:(c,look,tired)=>{warming=session=trying=undefined;h.store();h.prime(c,look);h.ride(c,tired,0)}})
 planned.of=()=>h.disk().career?.state?hosts.week():[]
 // What is wrong and what can be done. An old flaw of a horse is not told every
 // week: it stands on the page of that horse, where `asked` looks at it alone.
 let asked=0
 const wrong=(id=0)=>{asked=id;const c=life(),y=state(),at=K.now(c),hide=(q:K.Horse)=>!id&&q.flaw?.out&&q.flaw.at!==undefined&&at-q.flaw.at>2?{...q,flaw:undefined}:id&&id!==q.id?{...q,flaw:undefined,hurt:undefined,shaken:undefined}:q
  return setback({...c,state:{...y,...(id?{hurt:undefined}:{}),horses:y.horses.map(hide)}} as K.Career,plan())}
 const talk=talker({life,memory,store:h.store,redraw:()=>again2(redraw)})
 const fl=(team:string)=>drawn(team)?`<img class="fl" alt="${team}" src="${h.colours(team)}">`:`<span class="fl code">${team}</span>`
 // A head that begins with > sets its column flush right, as figures are.
 const table=(heads:string[],rows:string[],name:string,kind='')=>`<div class="scroll ${kind}" tabindex="0" role="region" aria-label="${name}"><table class="${heads.map((t,i)=>t[0]==='>'?'r'+(i+1):'').filter(Boolean).join(' ')}"><thead><tr>${heads.map(t=>'<th>'+t.replace(/^>/,'')+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
 // The canter of the horse itself, 0 even, 1 long, 2 short.
 const strideOf=(q:K.Horse)=>{const n=K.recordFor(state(),q).traits.stride;return n>=60?1:n<=40?2:0}
 // Its ratings with the years taken off, as it is ridden today.
 const ratedNow=(q:K.Horse)=>{const r=K.recordFor(state(),q);return horseOf({...r,traits:aged(r.traits,q.age)})}
 const primary=(a:string,text:string)=>btn(a,text,'primary')

 // --- Founding -------------------------------------------------------------
 // One line with a few things to choose from: left and right go through them, a press takes
 // the next one, and the mouse the one it is on.
 const pick=(key:string,name:string,list:[act:string,text:string,name?:string][],at:number)=>`<button class="pickrow" data-step="pick" data-row="${key}" aria-label="${name}: ${(list[at]?.[2]??list[at]?.[1]??'').replace(/<[^>]*>/g,' ')}">${list.map(([a,t],i)=>`<i data-act="${a}"${i===at?' class="now"':''}>${t}</i>`).join('')}</button>`
 // The name of a horse, as large as its longest word allows. It breaks at a word.
 const large=(name:string)=>{const words=name.split(' '),rows=words.reduce<string[]>((all,w)=>{const last=all.at(-1);if(last!==undefined&&(last+' '+w).length<=Math.max(7,...words.map(q=>q.length)))all[all.length-1]=last+' '+w;else all.push(w);return all},[]);return `<h2 class="big" style="--len:${Math.max(6,...rows.map(q=>q.length))};--rows:${rows.length}">${rows.join('<br>')}</h2>`}
 const builds=[tr`even stride`,tr`long stride`,tr`short stride`]
 // What it has more of than the other five in the row, and what less, in words: whoever has never sat on
 // a horse chooses one here. Beside its own numbers alone all six would be the same horse.
 const nature=(look:number)=>{const q=plainly(mounts.map((_,i)=>horseOf(K.recordFor({seed:draft.seed,week:opening,books:[]} as unknown as K.State,newcomer(i)))),look),l=tongue();return `<p class="nature">${ratingPlain[q.most].most[l]}<br>${ratingPlain[q.least].least[l]}</p>`}
 // The evening in Paris before there was a career. It belongs to the first one after it, which
 // is offered the horse of that evening before any other.
 const last_=()=>{const d=h.disk(),e=d.night;return e&&![d.career,...d.parked??[]].some(c=>c?.state?.paris?.at===e.at)?e:undefined}
 // The horse of a new career as it will be, before there is a career.
 const newcomer=(look=draft.look)=>K.newHorse(1,look,1,{name:draft.horse,sex:Math.floor(dice(draft.seed,'sex')()*2),age:8,grade:120,scope:150})
 function founding(from='home'){
  back=from;h.page('found',more?'c-less':from);redraw=()=>founding(from)
  layAhead(()=>!!document.querySelector('[data-act=c-found]'))
  if(!draft.seed){draft.seed=Math.floor(Math.random()*4e9)+1;draft.horse=horseNames[draft.seed%horseNames.length];const e=last_();if(e){draft.look=e.look;draft.horse=e.horse}}
  const q=newcomer(),old=h.disk().career,earned=old?.state?0:K.carried(old?.cash),go_=primary('c-found',tr`Start`)
  if(more){
   sheet({kind:'atdoor form',picture:'',door:doorOf(q),title:tr`Names and nation`,purse:earned?[[tr`Account`,money(earned+K.start)]]:[],back:tr`Back`,
    body:`<div class="naming"><label><span>${tr`Horse`}</span><input id="horsename" maxlength="26" autocomplete="off" spellcheck="false" value="${draft.horse}"></label><label><span>${tr`Rider`}</span><input id="ridername" maxlength="26" autocomplete="off" spellcheck="false" value="${draft.name}"></label></div>
    <div class="lands" role="group" aria-label="${tr`Nation`}">${Object.keys(nations).map(t=>`<button data-act="c-nation${t}" aria-pressed="${t===draft.team}" aria-label="${say(nations[t].country)}">${fl(t)}<small>${t}</small></button>`).join('')}</div>${dial(draft.level??50)}`,actions:go_})
  }else sheet({kind:'atdoor founding',picture:'',door:doorOf(q),title:tr`Career`,purse:[],back:wayBack(),hint:tr`Choose`,
   body:`<div>${large(q.name)}<p class="at">${tr`${q.age} years, ${say(K.sexes[q.sex])}`}</p>${nature(draft.look)}
   <div class="picks">${pick('look',tr`Horse`,mounts.map((_,i)=>['c-look'+i,`<span class="shade" style="background:${h.shade(i)}"></span>`,h.coat(i)]),draft.look)}${pick('rider',tr`Rider`,pairs.map((p,i)=>['c-rider'+i,i===draft.rider?person(draft.team,draft.name):person(p.team,p.name)]),draft.rider)}</div></div>`,
   actions:go_+btn('c-more',tr`Name, nation`)})
  knock(q,draft.seed)
 }
 const typed=(id:string,was:string)=>{const v=(document.getElementById(id) as HTMLInputElement|null)?.value;return v===undefined?was:v.replace(/[<>&"\0]/g,'').replace(/\s+/g,' ').trim().slice(0,26)||was}
 const read=()=>{draft.name=typed('ridername',draft.name);draft.horse=typed('horsename',draft.horse)}

 // --- The week ---------------------------------------------------------------
 const flagOf=(p:string)=>places[p].flag
 const headline=(s:Show)=>{const cs=classes(s),big=cs.find(k=>k.kind==='championship')??cs.find(k=>k.kind==='final')??cs.find(k=>k.kind==='grandprix')??cs[0],more=s.legs.filter(l=>!l.endsWith('Final')&&l!=='championship'&&l!=='ride'&&l!=='combined').map(l=>specials[l])
  return {big,text:(big.kind==='ride'||big.kind==='combined'?specials[s.legs[0]]:big.name===big.kind?kinds[big.kind]:(big.kind==='grandprix'?tr`Grand Prix`:big.name)+' '+m(big.tall))+(more.length?' · '+more.join(' · '):'')}}
 // Somebody rings about a horse. The offer stands for this week.
 const rings=()=>{const y=state(),q=y.again;if(!q)return [];const o=y.horses.find(p=>p.id===q.h),name=q.name??o?.name;return name?[`<div class="letter"><p>${againText(q.k,name,money(o?.paid??0),money(q.n))}</p><div class="inline">${btn('c-again',sure==='again'?tr`${name} goes for ${money(q.n)}?`:tr`Agree`,'secondary')}${btn('c-keep',tr`${name} stays`,'link')}</div></div>`]:[]}
 // Everything that somebody wrote or wants this week, what needs an answer first.
 const letters=():string[]=>{const c=life(),y=state(),on=ahead(c,memory(),plan()).show?.id,mail=(t:string)=>`<div class="letter"><p>${t}</p></div>`;return [waits(c,plan())?'':callBox(calling(c),c.cash),wayOn(c,wrong(),sure),
  ...rings(),y.offer?`<div class="letter"><h3>${y.offer.name}</h3><p>${tr`${money(y.offer.week)} a week and ${money(y.offer.podium)} for each place in the first three, until the end of season ${y.offer.until}. For ${y.offer.starts} classes a season.`}</p>${calling(c)?`<div class="inline">${btn('c-yes',tr`Accept`)}${btn('c-no',tr`Decline`)}</div>`:''}</div>`:'',advised(L.advice(c)),
  ...y.invites.filter(q=>q.show!==on).map(q=>{const s=showOf(c.season,q.show)!;return `<div class="letter"><h3>${tr`Invited to ${places[s.place].city}`}</h3><p>${tr`Week ${s.week}`}, ${say(level(s))}</p><div class="inline">${btn('c-show'+s.id,tr`The show`)}</div></div>`}),
  ...news(c).map(mail),...sent(c).map(mail),...wished(c).map(mail),P.monday(c,memory())].filter(Boolean)}
 // --- Names and numbers for every page ----------------------------------------
 const account=():Num=>[tr`Account`,money(life().cash)]
 const standing=():Num=>{const c=life(),y=state(),r=y.review?y.books.at(-1)!.rank:K.placeOf(c);return K.licensed(y)?[tr`World ranking`,r?ordinal(r):tr`None yet`]:[tr`Licence`,tr`${y.licence} of 3`]}
 // On Sunday evening the others have ridden as well, at this show and at every other one of the
 // week. So the place in the world is the one that stands there on Monday.
 const monday=(on:K.Career):Num=>{if(!K.licensed(state())||state().week>=closing)return standing();const n=K.rankOf(on);return [tr`World ranking`,n?ordinal(n):tr`None yet`]}
 const wayBack=()=>back==='home'?tr`Main menu`:tr`Back`
 const person=(team:string,name:string)=>fl(team)+listed(name)
 // The goal of the season that is nearest: its name and how far it is.
 function goalNum(q:Goal|undefined):Num|undefined{
  const y=state();if(!q||q.have===undefined||q.need===undefined)return
  if(q.about==='licence')return [tr`Licence, rounds at 1.30 m`,tr`${q.have} of ${q.need}`]
  const o=y.horses.find(p=>'height'+p.id===q.about);if(o)return [tr`${o.name} to ${m(o.grade+5)}`,tr`${q.have} of ${q.need}`]
  const t=series[q.about as Tour];if(t&&q.line)return [tr`${t.name}, ${t.places} to the final`,q.line.you?ordinal(q.line.you):tr`None yet`]
  if(q.line){const stars=K.gates.indexOf(q.line.at);return [tr`World ranking, ${stars}* from ${q.line.at}`,q.line.you?ordinal(q.line.you):tr`None yet`]}
  const [,n,what]=/^(\d+ \p{L}+ \d+) (.+)$/u.exec(q.text)??[];return n?[what[0].toUpperCase()+what.slice(1),n]:undefined
 }
 // The rider who is nearest to you: where they stand, and how often each was in front.
 function foeNum():Num|undefined{
  const c=life(),q=rival(c);if(!q)return
  const r=K.official(c).find(p=>p.id===q.id);return [r?.points?tr`Rival, ${ordinal(r.place)} in the world`:tr`Rival`,person(q.team,q.name)+(q.back?`<small>${tr`back in week ${q.back}`}</small>`:q.you+q.they?`<small>${q.you} : ${q.they}</small>`:''),'whom']
 }
 const freshNums=(ids:number[]):Num|undefined=>{const list=state().horses.filter(p=>ids.includes(p.id)).slice(0,2);return list.length?[list.map(q=>q.name).join(', '),tr`${list.map(q=>pct(q.fresh)).join(', ')}<small>fresh</small>`,list.some(q=>q.fresh<60)?'low':'']:undefined}
 // Somebody who asks something has the place over the choices. Whoever only says something
 // gets one line, and only if it is short.
 const asks=(html:string)=>/data-act="c-(say|odd|last|fork)/.test(html)
 function quip(html:string,most=96):string{
  const t=document.createElement('template');t.innerHTML=html;const who=t.content.querySelector('h4')?.firstChild?.textContent??'',says=[...t.content.querySelectorAll('.says')].map(e=>e.textContent).join(' ')
  return says&&says.length<=most?`<p class="tell">${who?`<b>${listed(who)}</b> `:''}${says}</p>`:''
 }
 // Whoever won this Grand Prix a year ago, on the line of its numbers.
 const lastNum=(s:Show,k:Class):[string,string,string]|undefined=>{const w=onBoard(k)?lastYear(life(),s,k):undefined;return w&&[tr`Won in ${yearOf(w.s)}`,person(w.t,w.n),'whom']}
 // The rival, who has a family name on every other page as well.
 // Beside what they say stands their face, as soon as there is a picture of it.
 const mug=(id:number|undefined)=>{const u=id?faceOf(life(),id):undefined;return id?`<img class="mug" data-mug="${id}" alt=""${u?` src="${u}"`:' hidden'}>`:''}
 D.onFace(()=>{for(const e of ui.querySelectorAll<HTMLImageElement>('.mug[hidden]')){const u=faceOf(life(),+e.dataset.mug!);if(u){e.src=u;e.hidden=false}}})
 const foeSays=(q:Said|undefined,sum='')=>q?`<p class="tell${q.id?' foe':''}">${mug(q.id)}<span><b>${listed(q.name)}</b>${q.text}</span>${sum}</p>`:''
 // A bet is settled on the page of the class that decided it: the money, and what they say to it.
 let bet_='',betSeen=-1,rough=false
 const betBox=()=>{const q=betPaid(life());return q?foeSays({id:q.foe,name:K.nameOf(state(),q.foe),text:q.text},`<strong class="${q.n<0?'lost':'won'}">${q.n<0?'−':'+'}${money(Math.abs(q.n))}</strong>`):''}
 // What has been said once in this career.
 const heardOf=(k:string)=>!!state().heard?.includes(k),mark_=(k:string)=>{(state().heard??=[]).push(k)}
 // Who asks on a Sunday evening, or comes back to it at the next show.
 const whoAsks=(q:{who:Asker,foe?:number})=>q.who==='foe'?K.nameOf(state(),q.foe??0):people[q.who].name
 const echoed=()=>{const q=echo(life());return q?foeSays({name:whoAsks(q),text:q.text,id:q.who==='foe'?q.foe??0:0}):''}
 // What a show costs before anything is won: the way there and the entries of these horses.
 const showCost=(c:K.Career,s:Show,ids:number[],trip:number)=>{const y=c.state!,go=y.horses.filter(h=>ids.includes(h.id));return trip+classes(s).filter(k=>!K.classOpen(c,s,k)&&go.some(h=>K.fits(h,k))).reduce((n,k)=>n+K.feeOf(c,s,k),0)}
 // After three rails or a round that did not get home somebody has a human word, if nobody else had one.
 const comfort=(says=consoles)=>{const y=state(),h=y.horses.find(h=>h.id===y.visit?.done.filter(Boolean).at(-1)?.horse),n=y.horses.reduce((n,h)=>n+h.rides,0);return h?line_(`<b>${listed(people.tomek.name)}</b>${says[(y.seed+n)%says.length].replaceAll('{own}',h.name).replace('{her}',h.sex?'him':'her')}`):''}
 const line_=(t:string)=>t?`<p class="tell">${t}</p>`:''
 // The page of the week: the place one goes to, what it is good for, one press.
 function week(){
  const c=life(),y=state();tab=0;redraw=week
  if(y.visit){picked=y.visit.show;show();return}
  const mon=turned;turned=false;if(!y.review&&film.due(week))return
  if(mon&&!y.review&&grew.due(false,week))return
  back='home';h.page('career','home')
  if(y.review){review();return}
  hosts.leave()
  const m2=memory(),p=plan(),goal=horizons(c,m2,'week').season,q=ahead(c,m2,p,goal?.about),{show:s}=q,home=hosts.strip()
  const stop=weekend(c)===undefined?End.word(c,m2):undefined,voice=stop?wordBox(stop,(who,...lines)=>talk.one(who,lines.join(' '))):once('week',()=>talk.week(),weekend(c)!==undefined),drilled=session?.out&&!session.seen?session.out:undefined,ride=home?undefined:drill()?.q,post=letters().length
  if(session?.out)session.seen=true
  const at=s&&places[s.place],way=road(c,m2,p,s),n:Num|undefined=way?[way.to,way.far]:goalNum(goal),named=standing(),busy=asks(voice)
  if(busy&&!stop&&wish.asks(week))return
  // The rule of the next door is said once, on the first page that has it.
  const key=way&&'met.way.'+way.k,rule=way&&key&&!busy&&!q.off&&!drilled&&!heardOf(key)?way.how:'';if(rule)mark_(key!)
  const first=q.big?prizeOf(q.big,[],1):0,spend=s?showCost(c,s,q.horses,q.cost):0
  const facts=numbers([q.big&&[tr`First prize at ${m(q.big.tall)}`,money(first)+(first<spend?`<small>${tr`of ${money(spend)} costs`}</small>`:'')],n,foeNum(),freshNums(q.horses)])
  const told=line_(q.off||(drilled?drilled.done?tr`${drilled.n} of ${tries}. ${drilled.gives??''}`:tr`${drilled.n} of ${tries}, ${drilled.need} were asked.`:''))||line_(rule)||quip(voice)||(home?'':line_(first<spend&&way?tr`Even a win leaves this trip ${money(spend-first)} short, the good rounds are what it is for.`:q.why))
  sheet({kind:'town',picture:photo(s?.place??showOf(c.season,y.past?.show??'')?.place??'dublin'),title:tr`Week ${y.week}`,tab:0,purse:[account(),...(n&&n[0].startsWith(named[0])?[]:[named])],back:wayBack(),
   body:`<div class="top_">${s&&at?town(spelt(at.city),`${fl(at.flag)}<b>${tr`Week ${s.week}, ${daysOf(s)}`}</b><span>${say(level(s))}</span>`):town(tr`Winter`,`<b>${tr`No further show is planned this season.`}</b>`)}</div><div>${busy?voice:home+facts+told}</div>`,
   // One press to the ring: the weeks at home go by, the horses of the plan are loaded
   // and the way is paid.
   actions:(s?primary('c-go',`${tr`To ${at!.city}`}${q.cost?`<small>${money(q.cost)}</small>`:''}`):primary('c-winter',tr`Into the winter`)+btn('c-week',tr`One week at home`))+(s&&(q.here||q.away>1)?btn('c-week',tr`One week at home`):'')+(ride?btn('c-session',tr`Schooling`):'')+(post?btn('c-post',`${tr`Letters`}<small>${post}</small>`):'')+btn('c-all',tr`Other shows`)})
 }
 // Everything that somebody wrote or wants this week. The lorry waits here once if one of
 // them needs an answer, and leaves with the next press.
 function desk_(){
  const c=life(),y=state(),list=letters();if(!list.length){week();return}
  h.page('career','c-tab0');tab=0;redraw=desk_;heard_=K.now(c)
  const {show:s}=ahead(c,memory(),plan())
  // A supporter wants a yes or a no. Unanswered, the same letter came again every week.
  const call=calling(c)
  sheet({kind:(call?'atdoor ':'')+'leaf mail',picture:photo(s?.place??'dublin'),...(call?{door:doorOf(call.horse)}:{}),title:tr`Letters`,purse:[account()],reach:.76,back:tr`Back`,body:`<div class="letters">${list.join('')}</div>`,
   actions:call&&!('sale' in call&&c.cash<call.sum)?primary('c-call1','sale' in call?tr`Buy ${call.horse.name}`:tr`Take ${call.horse.name}`)+btn('c-call0','sale' in call?tr`Let ${call.horse.sex?tr`him`:tr`her`} go`:tr`No`):call?primary('c-call0',tr`Let ${call.horse.sex?tr`him`:tr`her`} go`):y.offer?primary('c-yes',tr`Accept`)+btn('c-no',tr`Decline`):s?primary('c-go',tr`To ${places[s.place].city}`):primary('c-tab0',tr`Back to the week`)})
  if(call)knock(call.horse,y.seed)
 }
 // The shows of this week, the one with the most to win first. The picture goes with the line.
 function everything(){
  const c=life(),y=state();tab=0;back='career';h.page('career','c-tab0');redraw=everything
  const shows=[...inWeek(c.season,y.week)].sort((a,b)=>Number(K.admission(c,b).open)-Number(K.admission(c,a).open)||b.level-a.level||K.trip(c,a,1).km-K.trip(c,b,1).km)
  const told=(id:string)=>{const s=shows.find(q=>q.id===id);if(!s)return '';const gate=K.admission(c,s),t=K.trip(c,s,1),{big,text}=headline(s);return numbers([[tr`First prize`,money(prizeOf(big,[],1))],[tr`${metres(t.km)} km ${t.air?tr`by air`:tr`by road`}`,t.cost?money(t.cost):tr`Paid`],gate.open?toBeat(K.lineOf(c,s).riders):undefined])+line_(gate.open?text.replaceAll(' · ',', '):tr`${say(gate.why)} only.`)}
  tellShow=told
  sheet({kind:'classlist shows',picture:photo(shows[0].place),title:tr`Week ${y.week}`,tab:0,purse:[account(),standing()],reach:.74,back:tr`Back`,under:`<p class="under">${dates(y.week)}</p>`,
   body:`<div class="classrows" role="group" aria-label="${tr`Shows`}">${shows.map((s,i)=>`<button data-act="c-show${s.id}" data-picture="${photo(s.place)}" class="${i?K.admission(c,s).open?'':'shut':'now'}" style="--len:${Math.max(9,places[s.place].city.length)}"${i?'':' data-first'}><i>${fl(flagOf(s.place))}</i><b>${spelt(places[s.place].city)}</b><span>${s.level?levels[s.level]:tr`National`}</span></button>`).join('')}</div><div class="stake" aria-live="polite">${told(shows[0].id)}</div>`,actions:''})
 }
 let tellShow:((id:string)=>string)|undefined

 // --- Calendar --------------------------------------------------------------
 // The year as one line: a column for each week, with the shows in it. The show under the
 // board has the picture, its name and its numbers.
 function calendarPage(){
  const c=life(),y=state();tab=1;back='home';h.page('career','home');redraw=calendarPage
  const p=plan(),season_=calendar(c.season),mine=y.log.filter(q=>q.s===c.season),onPlan=new Map(p.stops.map(q=>[q.show,q])),l=tongue(),names=namesOf(c,memory())
  const result_=(s:Show)=>mine.filter(q=>q.w===s.week&&q.p===s.place).sort((a,b)=>(a.n||99)-(b.n||99)||b.h-a.h)[0]
  const land=(s:Show)=>s.legs.includes('ride')||s.legs.includes('combined'),open=(s:Show)=>s.week>=y.week&&K.admission(c,s).open
  const bright=(s:Show)=>filter===3?land(s):filter===2?open(s):filter===1?true:onPlan.has(s.id)&&s.week>=y.week||!!result_(s)
  const lead=(season_.find(s=>s.id===picked&&(filter===1||filter===4||bright(s)))??season_.filter(bright).find(s=>s.week>=y.week)??season_.filter(bright).at(-1)??season_.find(s=>s.week>=y.week)??season_.at(-1))!
  const told=(s:Show)=>{
   const at=places[s.place],gate=K.admission(c,s),t=K.trip(c,s,1),{big,text}=headline(s),r=result_(s),q=onPlan.get(s.id),past=s.week<y.week
   const why=past?r?tr`${say(kinds[r.k])} at ${m(r.h)} with ${r.o}.`:'':!gate.open?tr`${say(gate.why)} only.`:q?truly(c,p,q).map(w=>reasonOf(w,names,l)).find(Boolean)??'':costText(c,price(c,p,add(c,p,s.id)))[0]??''
   return town(spelt(at.city),`${fl(at.flag)}<b>${tr`Week ${s.week}, ${daysOf(s)}`}</b><span>${say(level(s))}</span>`)+numbers([[land(s)?tr`Cross-country`:say(big.kind==='grandprix'?tr`Grand Prix`:big.name),land(s)?tr`${metres(trails.find(t=>landOf(t)?.id===s.place||landOf(t)?.id===places[s.place].land)?.len??0)} m`:m(big.tall)],[tr`First prize`,money(prizeOf(big,[],1))],
    r?[tr`Your best`,r.n?ordinal(r.n):tr`Out`]:past?undefined:[tr`${metres(t.km)} km ${t.air?tr`by air`:tr`by road`}`,t.cost?money(t.cost):tr`Paid`],past?undefined:[tr`Your plan`,q?q.h.map(id=>y.horses.find(o=>o.id===id)?.name).filter(Boolean).join(', ')||tr`Yes`:gate.open?tr`Not in it`:tr`Closed`]])+line_(text.includes(' · ')&&!why?text.split(' · ').slice(1).join(', ')+'.':why)}
  const weeks=Array.from({length:closing-opening+1},(_,i)=>opening+i),group=(w:number)=>monthOf(w)
  const flag_=(s:Show)=>{const r=result_(s),on=onPlan.has(s.id)&&s.week>=y.week;return `<button data-act="c-show${s.id}" data-show="${s.id}" class="${on?'stop':r?'been':''}${bright(s)?'':' dim'}"${s===lead?' data-first':''} aria-label="${tr`${places[s.place].city}, week ${s.week}`}">${fl(flagOf(s.place))}${r?`<b>${r.n||tr`EL`}</b>`:''}</button>`}
  const goals_=filter===4
  tellLine={kind:'year',run:e=>{const s=e.dataset.show&&season_.find(q=>q.id===e.dataset.show);if(!s)return;picked=s.id;const box=ui.querySelector('.year .chosen');if(box)box.innerHTML=told(s);turnTo(photo(s.place))}}
  sheet({kind:goals_?'leaf year aims_':'town year',picture:photo(lead.place),title:tr`Calendar`,tab:1,purse:[account(),standing()],back:wayBack(),under:parts([tr`Your plan`,tr`All shows`,tr`Open to you`,tr`Cross-country`,tr`Goals`],filter,'c-filter'),
   body:goals_?`<div class="goals_">${talk.aims().filter(([,v])=>!/^No show planned/.test(v)).map(([k,v])=>`<p><b>${k}</b>${v}</p>`).join('')}${atStake(c,memory()).wishes.slice(0,4).map(w=>`<p><b>${w.who}</b>${w.wants.replace(/\.$/,'')}.${/\d of \d/.test(w.stands)?` ${tr`${w.stands} so far.`}`:''}</p>`).join('')}${ways(memory()).reverse().slice(0,5).map((w,i)=>`<p class="came"><b>${i?'':tr`Came true`}</b><button data-act="c-wayto-${w.id}">${cameTrue(memory(),w)}</button></p>`).join('')}</div>`
    :`<div class="chosen" aria-live="polite">${told(lead)}</div><div class="line_" style="--n:${weeks.length}">${weeks.map(w=>{const shows=inWeek(c.season,w).filter(s=>bright(s)||filter<2||filter===3&&land(s)).filter(s=>filter||bright(s)).sort((a,b)=>Number(onPlan.has(a.id)||!!result_(a))-Number(onPlan.has(b.id)||!!result_(b))||a.level-b.level);return `<div class="wk${w===y.week?' now':''}${w<y.week?' gone':''}${w===weeks[0]||group(w)!==group(w-1)?' first':''}">${shows.map(flag_).join('')}<i>${w===weeks[0]||group(w)!==group(w-1)?say(month[dateOf(w,6).month]):''}</i></div>`}).join('')}</div>`,
   actions:!goals_&&p.stops.some(q=>q.mine)?btn('c-replan',tr`Hanneke’s plan again`):''})
  const on=ui.querySelector<HTMLElement>('.line_ [data-first]'),box=ui.querySelector('.line_');if(on&&box&&box.scrollWidth>box.clientWidth)box.scrollLeft+=on.getBoundingClientRect().left-box.getBoundingClientRect().left-box.clientWidth/2
 }

 // --- A show ------------------------------------------------------------------
 const best=(y:K.State,p:string)=>y.log.filter(q=>q.p===p&&q.n).sort((a,b)=>a.n-b.n||b.h-a.h)[0]
 // The class of a show whose numbers stand under the list, if it is another one than the
 // next, and what those numbers are. The board may lie on any line of the list.
 let tellClass:((i:number)=>string)|undefined
 const heightOf=(s:Show,k:Class)=>places[s.place].land?metres(courseOf(s,life().season,k,k.stages-1).len)+' m':m(k.tall)
 // How a class ended for you, in one word.
 const endOf=(d:K.Done)=>d.place?`<em>${ribbonOf(d.place)}${ordinal(d.place)}</em>`:`<em>${(d.rows.find(q=>!q.id)?.r.at(-1)?.[2]??1)>1?tr`Retired`:tr`Out`}</em>`
 // The weekend as a list: day, class, height, and how it went. The one that is next is large.
 function programme(s:Show,cs:Class[],next:number,done:(K.Done|undefined|null)[]=[],shut:(k:Class,i:number)=>boolean=()=>false){
  return `<div class="classrows" role="group" aria-label="${tr`Classes`}">${cs.map((k,i)=>{const d=done[i],name=say(k.name);return `<button data-act="${d?'c-sheet':'c-class'}${i}" class="${i===next?'now':d||i>next&&!shut(k,i)?'':'shut'}" style="--len:${Math.max(9,name.length)}"><i>${short[k.day]}</i><b>${name}</b><span>${heightOf(s,k)}</span>${d?endOf(d):''}</button>`}).join('')}</div>`
 }
 // What a class can bring, one line, the win first.
 const brings=(q:ReturnType<typeof prospect>)=>q.win[0]||q.clear[0]?`<p class="tell">${q.clear[0]?`<b>${tr`Clear`}</b>${q.clear[0]}`:''}${q.win[0]?`<b${q.clear[0]?' class="then"':''}>${tr`Win`}</b>${q.win[0]}`:''}</p>`:''
 // The rider to beat: the rival, if they are here, or whoever stands highest in the world.
 function toBeat(riders:readonly number[]):Num|undefined{
  const c=life(),y=state(),on=new Set(riders);if(y.foe&&on.has(y.foe.id))return foeNum()
  const top=K.official(c).find(q=>q.id&&on.has(q.id)&&q.points);return top&&[tr`Best here, ${ordinal(top.place)} in the world`,person(K.teamOf(y,top.id),K.nameOf(y,top.id)),'whom']
 }
 const firstOf=(k:Class):Num=>[tr`First prize`,money(prizeOf(k,[],1))+(k.points?`<small>${tr`${k.points} points`}</small>`:'')]
 // From the first class to the last one.
 const daysOf=(s:Show)=>{const all=classes(s).map(k=>k.day);return dates(s.week,Math.min(...all)+2,Math.max(...all)+2)}
 const placeLine=(s:Show)=>{const at=places[s.place];return `<p class="under">${fl(at.flag)}<span>${[surface(s),say(level(s)).replace(/^N/,'n'),daysOf(s)].filter(Boolean).join(', ')}</span></p>`}
 function show(){
  const c=life(),y=state(),v=y.visit,s=showOf(c.season,picked)
  if(!s){week();return}
  redraw=show;memory();if(v?.show===s.id&&!v.live){const was=v.next;K.onward(c);if(v.next!==was)h.store()}
  const here=v?.show===s.id,cs=classes(s)
  back=here?'home':'career';h.page('career',here?'home':tab===1?'c-tab1':'c-tab0')
  if(!here)tab=tab===1?1:0
  if(!here){visitOf(s);return}
  const live=v!.live;if(live&&(!live.me.length||K.ticket(c))){starting();return}
  if(v!.next>=cs.length){if(!leads())evening();return}
  // On arrival, in the evening after a class, before a big day.
  const at=places[s.place],q=happens('arrive'),k=cs[v!.next],shut=K.classOpen(c,s,k),able=K.eligible(y,k);if(!able.some(q=>q.id===mount))mount=[...able].sort((a,b)=>b.fresh-a.fresh)[0]?.id??0
  const voice=oddBox(q)||(!q&&!v!.next?once('show',()=>talk.at('arrive')):'')||(q?'':saying(cs,shut?0:mount)),busy=asks(voice)
  if(busy&&!q&&wish.asks(show))return
  const horse=y.horses.find(q=>q.id===mount),ring=shut?undefined:now().warmUp(mount),less=greatDay(c,memory(),'eve',shut?undefined:k,mount),done=v!.warm?.find(q=>q.day===k.day&&q.h===mount),plan_=W.timetable(c)
  tellClass=i=>{
   const k=cs[i],d=v!.done[i],no=d?'':i<v!.next?K.classOpen(c,s,k)||tr`Not ridden`:K.classOpen(c,s,k)
   if(d){const r=d.rows.find(q=>!q.id)?.r.at(-1);return numbers([[tr`Place`,d.place?tr`${ordinal(d.place)} of ${d.rows.length}`:tr`Out`],r&&!r[2]?[tr`Faults and time`,`${r[0]} / ${h.time(r[1])}`]:undefined,d.prize?[tr`Prize money`,money(d.prize)]:undefined])}
   const now_=i===v!.next,facts=numbers([firstOf(k),lastNum(s,k)??toBeat(v!.line.riders),now_&&horse&&able.length<2?freshNums([horse.id]):undefined])
   if(no)return facts+line_(no+'.')
   if(!now_)return facts+line_(rode(k.kind)?'':say(how[k.kind]))
   // What is asked for in the warm-up stands here once somebody means to go.
   if(ring&&warm)return wants(ring)
   const after=v!.next?W.learned(c)?.say:undefined
   if(!rode(k.kind))ruled=k.kind
   return facts+(line_(done?tr`Warmed up. ${done.n} of ${done.of} goals.`:'')||(rode(k.kind)?'':line_(say(how[k.kind])))||quip(voice,70)||line_(after&&after.length<=90?after:'')||brings(prospect(c,s,k,horse)))
  }
  const fee=K.feeOf(c,s,k),other=able[(able.findIndex(q=>q.id===mount)+1)%Math.max(1,able.length)]
  sheet({kind:'classlist',picture:photo(s.place),title:spelt(at.city),tab:0,purse:[],reach:.74,back:wayBack(),under:placeLine(s),
   body:programme(s,cs,v!.next,v!.done,(k,i)=>!!K.classOpen(c,s,k)||!plan_[i]?.on)+(busy?voice:`<div class="stake" aria-live="polite">${tellClass(v!.next)}</div>`),
   actions:(shut?primary('c-skip',v!.next<cs.length-1?tr`Next class`:tr`End the show`):primary('c-enter',`${tr`Enter`}${fee&&!less.less('fee')?`<small>${money(fee)}</small>`:''}`))
    +(able.length>1&&horse?btn('c-mount'+other.id,`${horse.name}<small>${pct(horse.fresh)}</small>`):'')+(ring?btn('c-ring',warm?tr`Into the warm-up ring`:tr`Warm up`):'')+(eveningDue(c)?btn('yard-evening',evenings.way()):'')+(shut?'':btn('c-skip',tr`Leave it out`))})
 }
 // A show one is not at: what is ridden there, what the way costs, and whom to take along.
 function visitOf(s:Show){
  const c=life(),y=state(),at=places[s.place],old=y.past?.show===s.id&&y.past.season===c.season?y.past:undefined,cs=classes(s),gate=K.admission(c,s),coming=s.week>=y.week&&!old
  const planned=plan().stops.find(q=>q.show===s.id),ways=reasons(c,plan(),s.id,memory())
  if(!taking.length&&planned)taking=planned.h.filter(id=>y.horses.some(q=>q.id===id&&q.fresh>=62))
  if(!taking.length||taking.some(id=>!y.horses.some(q=>q.id===id)))taking=[...y.horses].filter(q=>cs.some(k=>K.fits(q,k))).sort((a,b)=>b.fresh-a.fresh).slice(0,1).map(q=>q.id)
  const t=K.trip(c,s,Math.max(1,taking.length)),go=coming&&gate.open&&s.week===y.week&&!y.visit,steps=go&&taking.length?W.scales(c,s,taking):[];if(steps.length&&!steps.some(q=>q.much===much))much=steps.at(-1)!.much
  const step=steps.findIndex(q=>q.much===much),big=[...cs.keys()].sort((a,b)=>cs[b].tall-cs[a].tall||cs[b].purse-cs[a].purse),lead=big.find(i=>!K.classOpen(c,s,cs[i])&&y.horses.some(q=>K.fits(q,cs[i])))??big[0],own=best(y,s.place)
  tellClass=i=>{
   const k=cs[i],d=old?.done[i];if(d)return numbers([[tr`Place`,d.place?tr`${ordinal(d.place)} of ${d.rows.length}`:tr`Out`],d.prize?[tr`Prize money`,money(d.prize)]:undefined])
   const line=!y.visit&&s.week===y.week?K.lineOf(c,s).riders:undefined
   return numbers([firstOf(k),coming&&gate.open?[tr`${metres(t.km)} km ${t.air?tr`by air`:tr`by road`}`,t.cost?money(t.cost):tr`Paid`]:undefined,line?toBeat(line):own?[tr`Your best here`,ordinal(own.n)]:undefined])
    +line_(!gate.open?tr`${say(gate.why)} only.`:K.classOpen(c,s,k)?K.classOpen(c,s,k)+'.':ways[0]??(t.lift&&go?tr`A neighbour takes you along.`:''))
  }
  const main=!coming||y.visit?'':go?primary('c-travel',`${tr`Travel`}${t.cost?`<small>${money(t.cost)}</small>`:''}`):s.week>y.week?btn('c-until'+s.week,tr`To week ${s.week}`,gate.open?'primary':'secondary'):''
  sheet({kind:'classlist'+(coming?'':' past'),picture:photo(s.place),title:spelt(at.city),tab,purse:[account(),standing()],reach:.74,back:tr`Back`,under:placeLine(s),
   body:programme(s,cs,lead,old?.done,k=>!!K.classOpen(c,s,k))+`<div class="stake" aria-live="polite">${tellClass(lead)}</div>${go&&y.horses.length>1?`<div class="team" role="group" aria-label="${tr`Horses`}">${y.horses.map(q=>`<button data-act="c-take${q.id}" aria-pressed="${taking.includes(q.id)}">${q.name}<small>${pct(q.fresh)}</small></button>`).join('')}</div>`:''}`,
   actions:main+(steps.length>1?btn('c-much'+(step+1)%steps.length,`${steps[step].name}<small>${many(steps[step].classes,'class','classes')}</small>`):'')
    +(coming&&!go?planned?btn('c-unplan'+s.id,tr`Out of the plan`):gate.open?btn('c-plan'+s.id,tr`Into the plan`):'':'')})
 }
 // A line of choices: the arrows go through it and stop at its ends.
 const chosen=(e:HTMLElement|null,by:number,wrap=false)=>{const row=e?.closest<HTMLElement>('[data-step=pick]'),all=row&&[...row.querySelectorAll<HTMLElement>('i')];if(!row||!all)return;const n=all.findIndex(q=>q.classList.contains('now'))+by,to=all[wrap?n%all.length:n];if(!to)return;act(to.dataset.act!);ui.querySelector<HTMLElement>(`[data-row=${row.dataset.row}]`)?.focus({preventScroll:true})}
 ui.addEventListener('step',e=>{const row=(e.target as HTMLElement).closest('[data-step=pick]');if(!row)return;e.stopImmediatePropagation();chosen(row as HTMLElement,(e as CustomEvent).detail)},true)
 ui.addEventListener('click',e=>{const on=e.target as HTMLElement,row=on.closest<HTMLElement>('[data-step=pick]');if(!row)return;e.stopPropagation();const to=on.closest('i'),all=[...row.querySelectorAll('i')];if(to&&row.contains(to)){const n=all.indexOf(to as HTMLElement)-all.findIndex(q=>q.classList.contains('now'));if(n)chosen(row,n)}else chosen(row,1,true)})
 ui.addEventListener('laid',e=>{const on=(e as CustomEvent<HTMLElement>).detail;if(tellLine&&on.closest('.campaign')?.classList.contains(tellLine.kind))tellLine.run(on)})
 // Another line under the board: its numbers at once, its picture as soon as it is there.
 ui.addEventListener('laid',e=>{
  const on=(e as CustomEvent<HTMLElement>).detail,box=ui.querySelector('.campaign .stake'),act=on.dataset?.act??'',q=/^c-(?:class|sheet)(\d+)$/.exec(act);if(!box||!on.closest('.classrows'))return
  if(q&&tellClass)box.innerHTML=tellClass(+q[1])
  else if(act.startsWith('c-show')&&tellShow){box.innerHTML=tellShow(act.slice(6));turnTo(on.dataset.picture!,.74)}
 })
 // Between two rounds one of them speaks, on one page. Whoever comes later has said it
 // the next time. A great day is the exception.
 let spoke:{n:number,page:string}|undefined
 // What was said on a page that nobody had to see is heard at the gate.
 let brought=''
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
 let signed=''
 // The evening after the last class: the best place, one line by somebody who was there,
 // and the way on. One press leads to the next show.
 function evening(){
  const c=life(),y=state(),v=y.visit,s=K.visiting(c);if(!v||!s){week();return}
  // The new name on the board is seen once, before anything is said about the weekend.
  const key=y.seed+s.id+c.season;if(signed!==key){signed=key;if(named(c,s,fl)&&h.board?.(evening))return}
  if(film.due(evening))return
  back='home';h.page('career','home');tab=0;redraw=evening
  const m2=memory(),cs=classes(s),last=cs.filter((_,i)=>v.done[i]).reverse().find(k=>greatOf({cls:k.kind,place:s.place,level:s.level})),quiet=greatDay(c,m2,'drive',last,last?v.done[cs.indexOf(last)]!.horse:0)
  drawUp();const e=homecoming(c,m2),q=happens('after'),odd=oddBox(q),foe=odd?'':foeSays(atNight(c,s)),last_=quiet.less('closing'),told=odd||foe||(K.trip(c,s,1).air?'':once('evening',()=>talk.at('drive')))||(e.who&&e.says&&!quiet.less('closing')?talk.one(e.who,e.says):''),
  // One question before the lorry leaves. Until it has an answer it stands where the way on is.
  ask=asks(told)||last_||y.week>=closing?undefined:now().fork(),voice=ask?forkBox(ask,listed(whoAsks(ask)),ask.who==='foe'?mug(ask.foe):''):told,busy=asks(voice)
  const done=v.done.flatMap((d,i)=>d?[{d,k:cs[i],i}]:[]),
  // A Grand Prix with a rosette is the day, whatever was won on Friday. Between two equal
  // places the higher class is.
  great=(q:typeof done[number])=>q.d.place<=8&&(['grandprix','final','championship'].includes(q.k.kind)||greatOf({cls:q.k.kind,place:s.place,level:s.level}))?0:1,top=[...done].filter(q=>q.d.place).sort((a,b)=>great(a)-great(b)||a.d.place-b.d.place||b.k.tall-a.k.tall)[0],won=done.reduce((n,q)=>n+q.d.prize,0),spent_=v.paid??0
  // The week is over in a copy: what stands here is what stands there on Monday, and the rival is
  // the one of Monday.
  const on=y.week<closing?settled(c):c,n=e.next,at=n&&places[n.place],next=n&&showOf(c.season,n.show)!,meet=next&&meeting(on,next),opens=done.length?opened(c,v.was??{...K.stood(c),r:rankWithout(on,v.season,y.week)},on)?.text:'',cost=n?K.trip(c,showOf(c.season,n.show)!,1).cost:0
  // What waits at home before that: the one thing of this show that can be put right on Tuesday.
  const home=n&&n.week>y.week+1&&top?now().session(top.d.horse,true):undefined,tue=dateOf(y.week+1,1)
  const list=done.map(({d,k,i})=>`<button data-act="c-sheet${i}"${top&&i!==top.i?'':' class="best"'}><i>${short[k.day]}</i><b>${say(k.name)}</b><span>${heightOf(s,k)}</span>${endOf(d)}</button>`).join('')
  // The picture and the first words belong to the next show: one place, one day, and how it
  // stands with whoever waits there. Today comes after it, and the money last and small.
  const title=tr`${places[s.place].city}, ${say(days[cs.at(-1)!.day])} evening`
  sheet({kind:'town sunday after',picture:photo(at?n!.place:s.place),title,purse:[monday(on)],reach:.74,back:wayBack(),
   body:`<div>${at&&meet?town(spelt(at.city),`${fl(at.flag)}<b>${tr`${say(days[meet.day])} ${meet.date} ${months[meet.month]}`}.</b>${meet.score?`<span>${meet.score}</span>`:''}`):town(spelt(places[s.place].city),`${fl(flagOf(s.place))}<b>${daysOf(s)}</b>`)}</div>
   <div>${opens?`<p class="opens">${opens}</p>`:''}${list?`<div class="classrows rest">${list}</div>`:`<p class="opens">${tr`Not ridden`}</p>`}
   ${betSeen===K.now(c)?'':betBox()}${busy||foe?voice:quip(voice)}${home&&!busy?line_(tr`Tuesday ${tue.day} ${month[tue.month]} at home: ${small(skillNames[skillOf(home.course) as Skill])}.`):''}${led&&y.last?.some(q=>q.done&&q.h===led!.h.id)?eveningLine(led.h,led.sum):''}
   ${(won||spent_)&&!ask&&!quiet.less('sums')&&done.length?`<p class="paid"><span><i>${tr`Won`}</i>${money(won)}</span>${spent_?`<span><i>${tr`Costs`}</i>${money(spent_)}</span>`:''}</p>`:''}</div>`,
   actions:ask?'':(y.week>=closing||!n||!at?primary('c-leave',y.week>=closing?tr`Finish the season`:tr`Home`):primary('c-on',`${tr`To ${at.city}`}${cost?`<small>${money(cost)}</small>`:''}`)+btn('c-leave',tr`Home`))+(done.length?besideOne(done.at(-1)!.i):'')})
 }
 const para=(t:string)=>t&&`<p class="says">${t}</p>`
 const wants=(w:W.Warm)=>`<div class="wanted"><h3>${tr`In the warm-up`}</h3>${w.say.map(q=>`<p>${q.goal}</p>`).join('')}</div>`
 // Nobody has to be told what cannot be felt.

 // --- Before the round ----------------------------------------------------------
 // The page before the ride is that of every ride, web/interface/before.ts. The start list
 // is one press away from it.
 let word='',minded:{h:number,name:string,was?:Recall}|undefined
 function starting(){
  const c=life(),y=state(),v=y.visit,l=v?.live,t=K.ticket(c)
  if(!v||!l||!t){show();return}
  const {show:s,cls:k,stage}=t,course=K.rideOf(c,t),flat=course.mode===1,at=places[s.place]
  // A class that is entered has no page in front of it: the way back is the main menu.
  back=whole?'c-short':'home';h.prime(course,t.horse.look%3);h.page('brief',back);redraw=starting;memory()
  if(!whole){
   // Before the very first round there is the course and the button.
   const green=!y.log.length&&!stage,foe=stage?foeSays(atGate(c,t)):line_(Again.before(y,l.rows,s,c.season)||measured>=heard_&&Recalls.before(y.horses.find(q=>q.id===t.horse.id)?.recall,course,t.horse.name)||''),voice=green||foe?'':brought||once('start'+stage,()=>talk.at(stage?'gate':['walk','gate'],{h:t.horse.id,day:k.day,cls:{cls:k.kind,tall:k.tall,stage}},String(l.i)),!!greatOf({cls:k.kind,place:s.place,level:s.level}))
   // On the page before the ride there is room for one thing: something to decide, somebody
   // who speaks, or the line of this course that you know from home.
   const ring=stage?undefined:now().warmUp(t.horse.id),reins=stage?'':steering(t.horse.name),rule=stage?'':[reins,dayTwo(c)&&reins?'':ruleOf(k)].filter(Boolean).reverse().join(' ');if(warm&&!ring)warm=false
   word=ring&&warm?wants(ring):oddBox(happens('before'))||(rule?`<p class="says">${rule}</p>${green?para(inParis(c,h.time)):''}`:'')||foe||echoed()||(asks(voice)?voice:quip(voice))||(stage?'':hosts.known(t.course)||lastHere(c,s,k,fl))
   // Whoever came here past the page of the show still has the ring beside it.
   if(ring&&!asks(word)&&!green)word+=`<div class="inline">${btn('c-ring',warm?tr`Into the warm-up ring`:tr`Warm up`,'link')}</div>`
   // The arena may stand there already. Then only what is said changes.
   const box=ui.querySelector('.before .word');if(box)box.innerHTML=word
   h.preview(false);return
  }
  const list=K.order(y,k,l,stage),mine=list.findIndex(q=>!q.id),lead=K.chase(y,k,l,stage)
  // What each rider brings into a later round, and the place in the class of those who have gone.
  const carry=stage&&['final','nations','championship','combined'].includes(k.kind)?new Map(standings(k,list,stage-1).map(q=>[q.row.id,q.total])):undefined,board=new Map(standings(k,list.slice(0,mine),stage).map(q=>[q.row.id,q.place]))
  const timed=!flat&&!(stage&&['nations','championship','combined'].includes(k.kind))&&k.kind!=='bars',cols=timed?2:1,took=(r:Row['r'][number])=>h.time(k.kind==='phases'?r[3]??r[1]:r[1])
  const line=(q:Row,i:number)=>{const r=i<mine?q.r[stage]:undefined;return `<tr class="${q.id?i>mine?'wait':'':'me'}"><td>${i+1}</td><td>${person(K.teamOf(y,q.id),K.nameOf(y,q.id))}</td><td>${q.h}${Again.mark(y,q.id,q.h)}</td>${carry?`<td>${carry.get(q.id)}</td>`:''}${r?r[2]?`<td>${r[2]>1?tr`RT`:tr`EL`}</td>${timed?'<td></td>':''}`:`<td>${r[0]}</td>${timed?`<td>${took(r)}</td>`:''}`:'<td></td>'.repeat(cols)}<td>${r&&board.get(q.id)?ordinal(board.get(q.id)!):''}</td></tr>`}
  const clear=list.slice(0,mine).filter(q=>q.r[stage]&&!q.r[stage][0]&&!q.r[stage][2]).length
  sheet({kind:'leaf listed',picture:photo(s.place),title:tr`Start list`,purse:[],reach:.76,back:tr`Back`,under:`<p class="under">${[spelt(at.city),say(k.name),stage?say(stageName(k,stage)):'',tr`you start ${ordinal(mine+1)} of ${list.length}`].filter(Boolean).join(', ')}</p>`,
   body:`${mine?numbers([lead?[tr`Leads`,person(K.teamOf(y,lead.id),K.nameOf(y,lead.id)),'whom']:undefined,lead&&timed?[tr`To beat`,`0 / ${h.time(lead.time)}`]:undefined,[tr`No faults so far`,tr`${clear} of ${mine}`]]):''}<div class="full">${table(['>',tr`Rider`,tr`Horse`,...carry?[`>${k.kind==='combined'?tr`Dressage`:k.kind==='championship'?tr`So far`:tr`First`}`]:[],flat?'>'+tr`Penalties`:'>'+tr`Faults`,...timed?['>'+tr`Time`]:[],'>'+tr`Place`],list.map(line),tr`Start list`,'order')}</div>`,
   actions:primary('c-ride',tr`Ride`)+(stage?'':btn('c-scratch',tr`Withdraw`))})
  whole_(ui.querySelector('.campaign .full'),ui.querySelector('.order .me'))
  h.preview(true)
 }
 // How a class is won, before the first one of its kind, unless the page of the show has just
 // said it. Before the very first round it is the one rule that decides them all.
 let ruled=''
 const ruleOf=(k:Class)=>rode(k.kind)||ruled===k.kind?'':state().log.length?say(how[k.kind]):tr`Fewest rails down, then time.`
 // On the first day of a career the horse keeps to the line, and on the next one the reins are
 // handed over with the keys for it, once. Whoever knows it hears neither.
 const kept=()=>dayOne(life())&&!!h.led?.()
 const steering=(horse:string)=>kept()?tr`${horse} steers.`:dayTwo(life())&&h.untold?.()?h.keyed?.(tr`From today you steer, with {left} and {right}.`)??'':''

 // --- After the round -----------------------------------------------------------
 // Rounds, faults and prizes of one class.
 function result(k:Class,rows:Row[],upTo:number,open:boolean,full=true){
  const y=state(),board=standings(k,rows,upTo),mine=board.findIndex(q=>!q.row.id),shown=full?board.map((q,i)=>({q,i})):board.map((q,i)=>({q,i})).filter(({i})=>i<(mine<7?7:6)||i===mine)
  // The page after a round leaves out the times that no longer decide: those of
  // classes with faults over several rounds, and of the round before a jump-off.
  const n=Math.min(k.stages,upTo+1),phases=k.kind==='phases',combined=k.kind==='combined',brief=(i:number)=>!full&&(['final','championship','nations'].includes(k.kind)||i<n-1),total=['final','championship','combined','nations'].includes(k.kind),money2=!open&&k.kind!=='nations',pts=!open&&k.points>0
  const heads=combined?n>1?['>'+`${tr`Dressage`}`,'>'+`${tr`Cross-country`}`,'>'+`${tr`Time`}`]:['>'+`${tr`Dressage`}`]:k.kind==='bars'?Array.from({length:n},(_,i)=>'>'+m(Math.min(200,k.tall+i*10))):n>1?Array.from({length:n},(_,i)=>['>'+stageName(k,i),...brief(i)?[]:['>'+`${tr`Time`}`]]).flat():['>'+`${tr`Faults`}`,phases?'>'+`${tr`Second phase`}`:'>'+`${tr`Time`}`]
  // Where a tie goes to the one nearer to the time allowed, the page shows by how much.
  const near=(k.kind==='ride'||combined&&n>1)&&rows.some(toTheTime);if(near)heads.push('>'+tr`To the time`)
  const mark=(r:Row,i:number)=>{
   const q=r.r[i],own=near&&i===n-1,lone=k.kind==='bars'||combined&&!i||brief(i)
   if(!q)return (lone?'<td></td>':'<td></td><td></td>')+(own?'<td></td>':'')
   const off=q[2]>1?tr`RT`:tr`EL`
   if(q[2])return lone?`<td>${off}</td>`:`<td></td><td>${off}</td>${own?'<td></td>':''}`
   return `<td>${k.kind==='bars'&&!q[0]?tr`Clear`:q[0]}</td>${(lone?'':`<td>${h.time(phases?q[3]??q[1]:q[1])}</td>`)}${own?`<td>${q[3]===undefined?'':q[3].toFixed(1)+' s'}</td>`:''}`}
  return table(['>',tr`Rider`,tr`Horse`,...heads,...total?['>'+tr`Total`]:[],...money2?['>'+tr`Prize`]:[],...pts?['>'+tr`Points`]:[]],shown.map(({q})=>`<tr class="${q.row.id?'':'me'}"><td>${q.place||''}</td><td>${fl(K.teamOf(y,q.row.id))}${listed(K.nameOf(y,q.row.id))}</td><td>${q.row.h}${Again.mark(y,q.row.id,q.row.h)}</td>${Array.from({length:n},(_,i)=>mark(q.row,i)).join('')}${total?`<td>${q.place?q.total:''}</td>`:''}${money2?`<td>${prizeOf(k,board,q.place)?money(prizeOf(k,board,q.place)):''}</td>`:''}${pts?`<td>${pointsOf(k,q.place)||''}</td>`:''}</tr>`),tr`Results`,'leaders'+(full?' tall':''))
 }
 function sides(k:Class,rows:Row[],upTo:number,full=true){
  const y=state();if(k.kind!=='nations'&&k.kind!=='championship')return ''
  const t=teams(k,rows,id=>K.teamOf(y,id),upTo);if(!t.length)return ''
  return table(['>',tr`Team`,...full?[tr`Riders`]:[],...t[0].rounds.map((_,i)=>'>'+`${tr`Round ${(i+1)}`}`),'>'+tr`Total`],t.map(q=>`<tr class="${q.team===y.team&&y.visit?.called?'me':''}"><td>${q.place}</td><td>${fl(q.team)}${K.federation(q.team).replace(/^the /,'')}</td>${full?`<td class="mates">${q.riders.map(r=>K.nameOf(y,r.id).split(' ').slice(1).join(' ')+' '+r.scores.join('/')).join(', ')}</td>`:''}${q.rounds.map(n=>`<td>${n}</td>`).join('')}<td>${q.total}</td></tr>`),tr`Teams`,'leaders squads')
 }
 // Called from the results page of the game.
 let rideId='',prized=false,restart=false
 function finished(r:Ride,c:Course){
  prized||=held(rideId);if(hosts.finished(r)){rideId=r.id;return[]}
  prized=false;rideId=r.id
  if(trying&&!trying.out){trying.out=M.tried(life(),trying.i,r.events)??{say:[]};heard.ride=trying.out.say;return[]}
  if(session&&!session.out){session.out=now().trained(session.h,session.q.id,r.events,r.result)??{n:0,need:session.q.need,done:false};if(session.out.done)session.out.gives=hosts.eases(session.q)??session.out.gives;return[]}
  if(warming&&!warming.out){warming.out=now().warmed(warming.h,warming.w,r.events);return[]}
  const t=K.ticket(life());if(!t)return
  if(!t.stage)stood_=K.stood(life());opening_=undefined
  yardSays=because(r)
  // The first round of a career that did not get home is taken off the list, once. Nothing of it
  // is written down: the class is still entered, and the others have ridden what they rode.
  restart=onceMore(life(),r.result.status);if(restart){state().visit!.struck=1;verdict=undefined;return[]}
  const seen=D.describe(life());if(seen)D.after(r,seen,life())
  let part:number|undefined
  if(t.cls.kind==='phases'){const i=phaseEnd(c),e=r.events.filter(q=>q.index===i&&[4,6].includes(q.type)).at(-1);part=e&&r.result.status===1?Math.max(1,Math.round((r.ticks-e.tick)/1.2)/100):r.result.time;if(r.result.status===1)part=Math.min(part,r.result.time)}
  const owed=state().forks?.at(-1)?.paid;rough=c.mode!==1&&(r.result.status!==1||r.result.score>=12)
  minded={h:t.horse.id,name:t.horse.name,was:t.horse.recall}
  verdict=now().ridden(c,r.events,r.result,{tired,...feltIn(r),...(part===undefined?{}:{part})},()=>memory().facts.push(...settle(memory(),K.now(life()))))?.verdict
  bet_=owed===undefined&&state().forks?.at(-1)?.paid!==undefined?betBox():'';if(bet_)betSeen=K.now(life())
  return verdict&&K.feats(verdict)
 }
 // What he has learned from the round. The trace is there already when the horse has cantered out.
 const feltIn=(r:Ride)=>{const {felt}=trace(r);return felt?{felt}:{}}
 let tired=0,yardSays='',voiced='',stood_:K.Stood|undefined,opening_:Opened|{text:'',came:false}|undefined
 // What the class that was just ridden has opened. The others ride their week in a copy, so the
 // place in the world is the one of Monday, on this page and on the one of the evening.
 const opening__=(q:K.Verdict,horse:number):Opened|{text:'',came:false}=>{
  if(opening_)return opening_
  const c=life(),y=state(),v=y.visit!,was=stood_??v.was??K.stood(c),on=settled(c),monday_=K.rankOf(on),without=rankWithout(on,v.season,y.week,q.points)
  // The climb is counted from the place that stood on every page before the ride. If this class did
  // nothing for it, it is not this class that says so.
  // Of the horses only the one that was ridden is meant.
  return opening_=opened(c,{...was,h:was.h.filter(h=>h[0]===horse)},on,{rank:without&&without<=monday_?monday_:K.placeOf(c),invited:was.i??[],horse})??{text:'',came:false}
 }
 // Where the report of a class leads: to the next class, or into the evening.
 const onto=()=>{
  const s=K.visiting(life()),v=state().visit;if(!s||!v)return tr`Back to the show`
  // The day of the class that was ridden, not of one that was passed over on the way.
  const from=K.latest(v);K.onward(life());const cs=classes(s),k=cs[v.next];return !k?tr`${say(days[cs.at(-1)!.day])} evening`:k.day===cs[from]?.day?tr`On to the next class`:tr`On to ${say(days[k.day])}`
 }
 // From one round to the next start list. The page of the show comes between them only
 // if there is a choice of horses, a great day ahead, somebody who wants something, or
 // an evening in the stable before the next day.
 function straight(){
  const c=life(),y=state(),v=y.visit,s=K.visiting(c);if(!v||!s||v.live){show();return}
  K.onward(c);picked=s.id
  const cs=classes(s),k=cs[v.next],able=k?K.eligible(y,k):[],h=able[0]
  // The stable in the evening is a button of the page one comes from. A tired horse is a choice.
  if(able.length!==1||h.fresh<62||K.classOpen(c,s,k)||greatOf({cls:k.kind,place:s.place,level:s.level})||now().sudden('arrive')){show();return}
  const word_=(v.next?'':once('show',()=>talk.at('arrive')))||saying(cs,h.id);if(asks(word_)||now().enter(h.id)){show();return}
  brought=word_
  mount=h.id;whole=warm=false;go(starting)
 }
 // What is said between two classes: about the day that was, or about the one to come.
 function saying(cs:Class[],h:number){
  const v=state().visit!,k=cs[v.next],at=K.latest(v),last=v.done[at],ran=cs[at]
  // Whoever can still go to the stable sees for himself how the horse is.
  return (ran&&last&&!eveningDue(life())?once('show',()=>talk.at('evening',{h:last.horse,day:ran.day,cls:{cls:ran.kind,tall:ran.tall,stage:0}})):'')||(k?.day&&h?once('show',()=>talk.at('eve',{h,day:k.day-1,cls:{cls:k.kind,tall:k.tall,stage:0}}),!!greatOf({cls:k.kind,place:K.visiting(life())!.place,level:K.visiting(life())!.level})):'')
 }
 function after():{title?:string,wide:boolean,facts:string,body:string,voice:string,actions:string,place?:number,prized?:boolean,opens?:string}{
  if(trying?.out)return {title:tr`A first look`,wide:false,facts:'',body:'',voice:`<div class="talk"><div><h4>Hanneke Boswinkel</h4>${trying.out.say.map(l=>`<p class="says">${l}</p>`).join('')}</div></div>`,actions:primary('c-tried',tr`Back to ${state().market[trying.i]?.name??tr`the market`}`)}
  if(session?.out&&!session.seen)return {title:session.q.why,wide:false,facts:'',body:'',voice:sessionEnd(session.out),actions:primary('c-tab0',tr`Back to the week`)}
  const home=hosts.after(hosts.again?onto():'');if(home)return {...home,...(hosts.again&&(prized||held(rideId))?{prized:true}:{})}
  if(warming?.out){
   const o=warming.out,w=warming.w
   return {title:tr`${o.n} of ${o.of} goals`,wide:false,facts:'',body:'',
    voice:`<div class="talk"><div><h4>Hanneke Boswinkel</h4><p class="says">${o.say}</p><ul class="goals">${w.say.map((q,i)=>`<li class="${o.met[i].met?'met':''}"><b>${q.goal}</b><small>${o.met[i].met?tr`Done`:tr`${o.met[i].n} of ${o.met[i].of}`}</small></li>`).join('')}</ul></div></div>`,
    actions:primary('c-back',tr`To the class`)}
  }
  if(restart)return {facts:'',body:'',wide:false,voice:`<p class="says">${tr`At a small show the judge lets a new pair go in again, and this round is off the list.`}</p>`,actions:primary('c-ride',tr`Ride again`)}
  const q=verdict;if(!q)return {facts:'',body:'',voice:'',wide:false,actions:primary('c-show',tr`Back to the show`)}
  const y=state(),v=y.visit!,done=v.done[K.latest(v)],stat=(k:string,b:string)=>`<div class="stat"><span class="tiny">${k}</span><strong>${b}</strong></div>`
  redraw=()=>{};const scene=!yardSays&&done&&!q.again?talk.at('after',{h:done.horse,day:q.cls.day,cls:{cls:q.cls.kind,tall:q.cls.tall,stage:0}}):'',quiet=greatDay(life(),memory(),'after',done&&!q.again?q.cls:undefined,done?.horse??0),heard=yardSays?`<p class="says">${yardSays}</p>`:scene||rail(q),old=q.again?'':line_((measured>=heard_&&done?.horse===minded?.h?Recalls.after(minded?.was,y.horses.find(h=>h.id===minded?.h)?.recall,minded?.name??''):'')||Again.after(y,q.cls,q.rows)),said_=asks(heard)?heard:bet_||foeSays(q.again||yardSays?undefined:parisAgain(life(),standings(q.cls,q.rows,q.cls.stages-1)))||old||quip(heard,110),harm=y.hurt||v.fell!==undefined&&v.fell===q.cls.day?wentWrong(wrong()):'',voice=(said_||(q.again||harm?'':rough?comfort():done&&bestYet(memory(),results(memory(),{h:done.horse,from:K.now(life()),to:K.now(life())}).find(r=>r.day===q.cls.day))?comfort(delights):''))+harm;voiced=voice
  // Once the class is over its places are those of all its rounds, whoever rode them.
  const upTo=q.again?q.stage:q.cls.stages-1,opens=!q.again&&done?opening__(q,done.horse).text:'',honoured=!q.again&&stand(q)>0&&stand(q)<4&&!held(rideId),side=sides(q.cls,q.rows,upTo,false)
  // Riders and teams beside each other need the whole width.
  return {wide:!!side,place:q.again?0:q.place,facts:(q.again?stat(tr`Standing`,q.place?ordinal(q.place):''):q.place?stat(tr`Place`,ordinal(q.place)):'')+(q.team?stat(tr`Team`,ordinal(q.team)):'')+(q.prize&&!honoured&&!quiet.less('prize')?stat(tr`Prize money`,money(q.prize)):'')+(q.points&&!opens&&!quiet.less('points')?stat(tr`Ranking points`,String(q.points)):''),
   // The money is handed over at the prize-giving, so that page has it, for the first three.
   voice,...(opens?{opens}:{}),
   body:`<div class="classend">${(opens?q.rules??[]:q.notes).map(n=>`<p class="noteline">${n}</p>`).join('')}${side?`<div class="duo"><section>${result(q.cls,q.rows,upTo,q.again,false)}</section><section>${side}</section></div>`:result(q.cls,q.rows,upTo,q.again,false)}</div>`,
   actions:q.again?primary('c-next',q.cls.kind==='grandprix'||q.cls.kind==='jumpoff'?tr`To the jump-off`:q.cls.kind==='bars'?tr`Next round, ${m(q.cls.tall+(q.stage+1)*10)}`:q.cls.kind==='combined'?tr`To the cross-country`:tr`To the ${small(stageName(q.cls,q.stage+1)||tr`next round`)}`):honoured?primary('c-prize',tr`Prize-giving`)+besideOne(K.latest(v))+btn('c-back',onto(),'secondary'):primary('c-back',onto())+besideOne(K.latest(v))+(eveningDue(life())?btn('yard-evening',evenings.way()):'')}
 }
 // The class once more beside the one in front of you. Whoever has not ridden it has no such button.
 const besideOne=(i:number)=>rematchButton(hosts.rematch(i),i,h.time)
 // The first three of a class stand in the ring once more.
 function prizeGiving(){
  const q=verdict,y=state(),c=life(),s=K.visiting(c);if(!q||!s||q.again||stand(q)<1||stand(q)>3){show();return}
  back='career';h.page('career','career');redraw=prizeGiving
  // How it was won stands on the page before this one. Here it is about the horse: what it
  // is given, what it has collected, and who had this rosette a year ago.
  const k=q.cls,mine=q.rows.find(b=>!b.id)!,at=places[s.place],n=stand(q),r_=mine.r.at(-1)!,timed=['speed','clock','jumpoff','grandprix'].includes(k.kind)
  const told=podiumWords(q,timed&&!r_[2]?r_[1]:undefined),horse=y.horses.find(h=>h.name===mine.h),year=y.log.filter(e=>e.s===c.season&&e.o===mine.h&&e.n>0&&e.n<4),first=year.filter(e=>e.n===1).length
  const team=k.kind==='nations'&&q.teams?q.teams.slice(0,3).map(t=>`${ordinal(t.place)} ${fl(t.team)}${K.federation(t.team).replace(/^the /,'')}`).join(', '):''
  const voice=told.says.map(l=>typeof l==='string'?l:l.see).join(' ')
  sheet({kind:'sunday after rank podium_',picture:photo(s.place),own:mineAt(s.place,mine.h),title:tr`${at.city}, prize-giving`,purse:[],reach:.74,back:tr`Back`,
   body:`<div>${large(mine.h)}<p class="at">${ribbonOf(n)}<b>${tr`${ordinal(n)}, ${say(k.name)}`}</b><span>${heightOf(s,k)}</span></p></div>
   <div>${voice?`<p class="tell">${told.who?`<b>${listed(people[told.who].name)}</b>`:''}${voice}</p>`:''}${team?`<p class="tell">${team}</p>`:''}${numbers([q.prize?[tr`Prize money`,money(q.prize)]:undefined,horse&&(first===year.length?[tr`Wins this year`,String(first)]:[tr`First three this year`,String(year.length)+(first?`<small>${tr`${many(first,'win')}`}</small>`:'')]),lastNum(s,k)])}</div>`,
   actions:primary('c-back',onto())+besideOne(K.latest(y.visit!))+btn('c-sheet'+K.latest(y.visit!),tr`Full result`)+(eveningDue(c)?btn('yard-evening',evenings.way()):'')})
  // Everything the speaker reads off the sheet stands here already. Whoever hears the page hears it.
  announce(told.call)
 }
 // What is read out and said there. Which page it is stays with the class.
 function podiumWords(q:K.Verdict,time?:number):{call:string,who?:Who,says:Line[]}{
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
  const y=state(),v=y.visit?.show===picked?y.visit:y.past?.show===picked?y.past:y.visit??y.past,s=v&&showOf(v.season,v.show),k=s&&classes(s)[i],d=v?.done[i]
  if(!s||!k||!d){show();return}
  picked=s.id;h.page('career','c-show');back='career'
  const all=Object.entries(d.falls[0]??{}).sort((a,b)=>b[1]-a[1]),fell=all.slice(0,3),course=courseOf(s,v!.season,k,0),clear=d.rows.filter(q=>!q.r[0][0]&&!q.r[0][2]).length
  // Where the rails came down, with a number only where it says something.
  const spots=fell.filter(([,n],i)=>!i||n>1).slice(0,2).map(([g,n])=>`${label(course.g[+g])}<small>${times(n)}</small>`).join(', '),team=sides(k,d.rows,k.stages-1)
  sheet({kind:'leaf listed sheet_'+(k.stages>1||team?' heads':''),picture:photo(s.place),title:say(k.name),purse:[],reach:.76,back:tr`Back`,under:`<p class="under">${fl(flagOf(s.place))}<span>${[spelt(places[s.place].city),say(days[k.day]),heightOf(s,k),tr`${money(k.purse)} in prizes`].join(', ')}</span></p>`,
   body:`${places[s.place].land?'':numbers([[tr`Starters`,String(d.rows.length)],[tr`Clear first rounds`,String(clear)],spots?[tr`Rails fell at`,spots]:undefined])}<div class="full">${team}${result(k,d.rows,k.stages-1,false)}</div>`,actions:''})
  fit()
 }

 // --- Horses ------------------------------------------------------------------------
 const parts=(names_:string[],at:number,act='c-sub')=>`<div class="parts tabs">${names_.map((t,i)=>`<button class="tab${i===at?' active':''}" data-act="${act}${i}" aria-pressed="${i===at}">${t}</button>`).join('')}</div>`
 const stalls=(n:number)=>parts([tr`In the stable`,tr`For sale`,tr`Buildings`],n)
 // What a page tells about the line under the board. It holds as long as that page stands.
 let tellLine:{kind:string,run:(e:HTMLElement)=>void}|undefined
 // The line of a list that the board has been on is the large one.
 const swell=(e:HTMLElement)=>{for(const q of e.parentElement?.children??[])q.classList.toggle('now',q===e)}
 const stake=(html:string)=>{const box=ui.querySelector('.campaign .stake');if(box)box.innerHTML=html}
 function horses(){
  const y=state(),n=sub[2]??0;tab=2;back='home';h.page('career','home');redraw=horses
  if(n===1||!y.horses.length){forSale();return}
  if(n===2){buildings();return}
  const q=y.horses.find(p=>p.id===own)??[...y.horses].sort((a,b)=>b.grade-a.grade)[0],away=!!y.visit?.horses.includes(q.id),owner=memory().horses[q.id]?.owner;own=q.id
  const next=q.grade<Math.min(q.scope,K.ripe(q.age)),w=q.hurt||away?undefined:K.weekFor(y,q,q.plan),soon=(a:number,b?:number):string=>pct(a)+(b!==undefined&&Math.round(b)!==Math.round(a)?`<small>${tr`${pct(b)} on Monday`}</small>`:'')
  sheet({kind:'atdoor horsepage',picture:'',door:doorOf(q),title:tr`Horses`,tab:2,purse:[account(),standing()],under:stalls(0),back:wayBack(),
   body:`<div>${large(q.name)}<p class="at">${[tr`${q.age} years, ${say(K.sexes[q.sex])}, ${builds[strideOf(q)]}`,q.rides?tr`${many(q.rides,'round')}, ${q.clear} clear, ${many(q.wins,'win')}`:''].filter(Boolean).join('. ')}</p>
   ${numbers([[tr`Ready for`,m(q.grade)],next?[tr`${m(q.grade+5)}, good rounds`,tr`${q.good} of ${K.roundsFor(q.grade)}`]:undefined,[tr`Outlook`,K.outlook(q)],[tr`Fresh`,soon(q.fresh,w?.fresh),q.fresh<60?'low':''],[tr`Fit`,soon(q.fit,w?.fit)]])}
   ${line_(q.hurt?tr`Out until week ${harmed(q.hurt.until)}.`:owner||q.call?tr`Belongs to ${ownerName(q)??people[owner!].name}.`:'')}
   <div class="picks">${y.horses.length>1?pick('horse',tr`Horse`,y.horses.map(p=>['c-own'+p.id,p.name]),y.horses.indexOf(q)):''}${w?pick('work',tr`Week at home`,K.plans.map((p,i)=>[`c-work${i}.${q.id}`,p]),q.plan):''}</div></div>`,
   actions:primary('yard',tr`To the yard`)+btn('c-horse'+q.id,tr`Book`)+(y.horses.length>1&&!y.visit&&!owner&&!q.call?btn('c-sell'+q.id,sure==='sell'+q.id?tr`Sell for ${money(K.saleOf(q))}?`:tr`Sell`):'')+P.toAll(life())})
  knock(q,y.seed)
 }
 // The horses for sale. The one under the board looks over the door.
 function forSale(){
  const c=life(),y=state(),list=y.market,full=K.housed(y)>=K.boxes(y),first=Math.max(0,list.findIndex(q=>q.id===y.market[lot]?.id))
  const told=(i:number)=>{const q=list[i],k=y.talks?.[q.id],s=M.sight(c,i)!;return numbers([[tr`Age`,String(q.age)],[tr`Ready for`,m(q.grade)],[tr`Outlook`,K.outlook(q)],[tr`Seller`,s.title]])+line_(k?.out?tr`Not for you.`:k?.found?tr`Something was found.`:[say(K.sexes[q.sex]),builds[strideOf(q)]].join(', ').replace(/^./,t=>t.toUpperCase())+'.')}
  tellLine={kind:'lots',run:e=>{const i=+(/^c-lot(\d+)$/.exec(e.dataset.act??'')?.[1]??-1);if(i<0||!list[i])return;lot=i;swell(e);stake(told(i));knock(list[i],y.seed,450)}}
  sheet({kind:'atdoor classlist lots',picture:'',door:list.length?doorOf(list[first]):undefined,title:tr`Horses`,tab:2,purse:[account(),[tr`Free boxes`,tr`${Math.max(0,K.boxes(y)-K.housed(y))} of ${K.boxes(y)}`]],under:stalls(1),back:wayBack(),
   body:list.length?`<div class="classrows" role="group" aria-label="${tr`Horses for sale`}">${list.map((q,i)=>`<button data-act="c-lot${i}"${i===first?' data-first':''} class="${i===first?'now ':''}${c.cash<q.paid?'shut':''}" style="--len:${Math.max(8,q.name.length)}"><b>${q.name}</b><span>${money(q.paid)}</span></button>`).join('')}</div><div class="stake" aria-live="polite">${told(first)}</div>${y.visit?line_(tr`You can buy when you are back from the show.`):full?line_(tr`All boxes are taken.`):''}`:line_(tr`No horse is for sale this month.`),actions:''})
  if(list[first])knock(list[first],y.seed)
 }
 function buildings(){
  const c=life(),y=state(),horse=y.horses.find(q=>q.id===own)??y.horses[0],told=(i:number)=>{const w=K.works[i],at=K.step(y,w.id),cost=w.cost[at];return numbers([cost?[tr`Next step`,money(cost)]:[tr`Built`,tr`${w.cost.length} of ${w.cost.length}`],[tr`Bills a week`,money(K.upkeep(y))],...y.sponsors.slice(0,2).map((s):Num=>[s.name,tr`${money(s.week)} a week`])])+line_(cost?w.does[at+1]:w.does[at])}
  tellLine={kind:'works',run:e=>{const i=K.works.findIndex(w=>'c-build'+w.id===e.dataset.act);if(i>=0){swell(e);stake(told(i))}}}
  sheet({kind:(horse?'atdoor ':'')+'classlist works',picture:'dressage',...(horse?{door:doorOf(horse)}:{}),title:tr`Horses`,tab:2,purse:[account()],reach:.7,under:stalls(2),back:wayBack(),
   body:`<div class="classrows" role="group" aria-label="${tr`Buildings`}">${K.works.map((w,i)=>{const at=K.step(y,w.id),cost=w.cost[at],can=cost&&!y.visit&&c.cash>=cost;return `<button data-act="c-build${w.id}"${i?'':' data-first'} class="${i?'':'now '}${can?'':'shut'}" style="--len:${Math.max(8,w.name.length)}"><b>${w.name}</b><span>${cost?sure==='build'+w.id?tr`Build for ${money(cost)}?`:tr`${at} of ${w.cost.length}`:tr`Complete`}</span></button>`}).join('')}</div><div class="stake" aria-live="polite">${told(0)}</div>${y.visit?line_(tr`You can build when you are back from the show.`):''}`,actions:''})
  if(horse)knock(horse,y.seed)
 }

 // A horse of the market, with everything that can be done before it is bought: each thing
 // is a line, and what came out of it stands beneath the list as soon as it is known.
 function lotFor(){
  const c=life(),y=state(),q=y.market[lot];if(!q){sub[2]=1;horses();return}
  tab=2;back='career';h.page('career','c-sub1');redraw=lotFor;now().look(lot)
  const half=K.halfOf(c,lot),k=y.talks?.[q.id],s=M.sight(c,lot,tongue())!;heard=told(c,lot,heard)
  const ask=k?.ask??q.paid,low=least(q,ask),down=ask-q.paid,free=K.housed(y)<K.boxes(y),busy=!k?.tried&&!M.trial(c,lot),can=(n:number)=>c.cash>=n;bid=Math.min(Math.max(bid||Math.round(q.paid*.9/100)*100,low),q.paid)
  const advert=[...s.says,s.reason].join(' '),small=heard.vet&&k?.vet==='small'
  const asks_:[act:string,name:string,note:string,text:string,done:boolean][]=k?.out?[]:[
   ['c-line',tr`Advert`,s.title,advert,false],
   ['c-test-ask',tr`Ask the seller`,tr`Free`,heard.ask??s.gap,!!heard.ask],
   ['c-test-papers',tr`Passport and results`,tr`Free`,heard.papers??'',!!heard.papers],
   ...(!heard.vet||small?[...(small?[]:[['c-test-small',tr`Vet, heart and legs`,money(M.fees.small),'',false] as [string,string,string,string,boolean]]),['c-test-large',tr`Vet, eighteen pictures`,money(M.fees.large),small?heard.vet!:'',false] as [string,string,string,string,boolean]]:[['c-line',tr`Vet`,'',heard.vet,true] as [string,string,string,string,boolean]]),
   ['c-test-ride',tr`Ride three fences`,busy&&!heard.ride?tr`Next week`:tr`Free`,heard.ride?.join(' ')??(busy?tr`You have tried two horses this week.`:''),!!heard.ride]]
  const told_=(act:string)=>asks_.find(a=>a[0]===act)?.[3]??''
  tellLine={kind:'onelot',run:e=>{const t=told_(e.dataset.act??'');if(e.closest('.classrows'))stake(line_(t))}}
  sheet({kind:'atdoor classlist onelot',picture:'',door:doorOf(q),title:q.name,purse:[account(),[tr`Free boxes`,tr`${Math.max(0,K.boxes(y)-K.housed(y))} of ${K.boxes(y)}`]],back:tr`Back`,
   under:`<p class="under">${tr`${q.age} years, ${say(K.sexes[q.sex])}, ${builds[strideOf(q)]}`}</p>`,
   body:`${numbers([[tr`Price`,`${money(q.paid)}${down>0?`<small><s>${money(ask)}</s></small>`:''}`],[tr`Ready for`,m(q.grade)],[tr`Outlook`,K.outlook(q)],[tr`Fit`,pct(q.fit)]])}
   ${k?.out?line_(heard.bid??tr`Not for you.`):`<div class="classrows" role="group" aria-label="${tr`Before you sign`}">${asks_.map(([a,name,note,,done],i)=>`<button data-act="${a}"${done?' data-done':''} class="${done?'done':''}"${i?'':' data-first'}><b>${name}</b><span>${done?tr`Done`:note}</span></button>`).join('')}</div><div class="stake" aria-live="polite">${line_(advert)}</div>
   ${heard.bid?`<p class="tell says">${heard.bid}</p>`:''}${k?.last||heard.agreed||y.visit?'':`<div class="offer"><input id="bid" type="range" min="${low}" max="${q.paid}" step="100" value="${bid}" style="--v:${(100*(bid-low)/Math.max(1,q.paid-low)).toFixed(1)}%" aria-label="${tr`Your offer`}">${btn('c-bid',tr`Offer ${money(bid)}`)}</div>`}`}${y.visit?line_(tr`You can buy when you are back from the show.`):!free?line_(tr`All boxes are taken.`):''}`,
   actions:k?.out||y.visit||!free?'':(can(q.paid)?primary('c-buy'+lot,sure==='buy'+lot?tr`Sign for ${q.name}?`:tr`Buy for ${money(q.paid)}`):'')+(half&&can(half)?btn('c-share'+lot,sure==='share'+lot?tr`Sign for half of ${q.name}?`:tr`Half of it for ${money(half)}`):'')})
  knock(q,y.seed)
 }

 // One horse: its numbers, and beneath them the results or a year of the book.
 function ownPage(){
  const y=state(),q=y.horses.find(h=>h.id===own);if(!q){horses();return}
  tab=2;back='career';h.page('career','c-sub0');redraw=ownPage
  const wrongHere=wrong(q.id),m2=memory(),known=m2.horses[q.id],last=[...y.log].reverse().filter(r=>r.o===q.name).slice(0,8),r=ratedNow(q),b=book(m2,q.id,y.seed,leaf),at=leaf===handTab&&q.hand?handTab:leaf===0||!b.years.length?0:b.now!
  const open=picking===q.id,facts=[tr`${q.age} years, ${say(K.sexes[q.sex])}, ${builds[strideOf(q)]}`,known?.owner||q.call?tr`Belongs to ${ownerName(q)??people[known!.owner!].name}`:''].filter(Boolean).join('. ')
  sheet({kind:'atdoor leaf onehorse',picture:'',door:doorOf(q),title:q.name,purse:[],back:tr`Back`,under:`<p class="under">${facts}</p>`,
   body:`${numbers([[tr`Overall`,String(r.all)],...horseKeys.map((k):Num=>[ratingName[k][tongue()],String(r[k])])])}${numbers([[tr`Rounds`,String(q.rides)],q.rides?[tr`Clear`,String(q.clear)]:undefined,q.wins?[tr`Won`,String(q.wins)]:undefined,q.won?[tr`Prize money`,money(q.won)]:undefined])}
   ${wrongHere?`<div class="wrong">${wayOn(life(),wrongHere,sure,false)}</div>`:''}
   ${open?lastList(life(),plan(),q):`${line_(lastSet(life(),q))}<div class="parts tabs">${[0,...(q.hand?[handTab]:[]),...b.years].map(n=>`<button class="tab${n===at?' active':''}" data-act="c-leaf${n}" aria-pressed="${n===at}">${n===handTab?tr`Habits`:n?tr`Book, season ${n}`:tr`Results`}</button>`).join('')}</div>
   ${at===handTab?handPart(q):at?`<div class="full diary" tabindex="0" role="region" aria-label="${tr`Tomek’s book`}">${b.html}</div>`:last.length?rows_(last.map(r=>line2([`${fl(flagOf(r.p))}${spelt(places[r.p].city)}`,say(kinds[r.k]),m(r.h),r.n?`<b>${ordinal(r.n)}</b>`:tr`Out`,r.k==='bars'?'':String(r.f),r.t?h.time(r.t):''])),tr`Last results`,'lasts'):line_(tr`Not started yet.`)}`}`,
   actions:primary('yard',tr`To the yard`)+lastAct(life(),m2,q,open)+grew.button(q)+P.toPictures(life(),q.id)})
  knock(q,y.seed)
 }

 // The pictures of a horse, also of one that was sold.
 let sitter=0,shown=''
 function pictures(){
  const c=life(),who=P.sitters(c),n=who.findIndex(([id])=>id===sitter);if(n<0){horses();return}
  tab=2;back='career';h.page('career',state().horses.some(q=>q.id===sitter)?'c-horse'+sitter:'c-sub0');redraw=pictures
  const at=P.opened(c,sitter,shown);if(!at){horses();return}
  sheet({kind:'album_',picture:'',door:P.ground(at),title:who[n][1],purse:[],back:tr`Back`,under:who.length>1?parts(who.map(([,name])=>name),n,'c-albumof'):'',body:P.album(c,sitter,at),actions:''})
  // The one that has the cursor is the page at once.
  tellLine={kind:'album_',run:e=>{
   const id=e.dataset.act?.replace(/^c-albumat-/,''),p=P.opened(c,sitter,id);if(!p||p.id!==id||shown===id)return
   shown=id;const root=ui.querySelector('.album_')!;root.querySelector('.ground')!.outerHTML=P.ground(p);root.querySelector('.facts')!.innerHTML=P.facts(p);root.querySelectorAll('.strip button').forEach(q=>q.setAttribute('aria-pressed',String(q===e)))}}
 }

 // --- A table on the shade ------------------------------------------------------------
 // No heads: what stands in a line says itself what it is. Every line can have the board,
 // and what there is to say about it stands beneath the table.
 const line2=(cells:(string|number)[],act_='c-line',kind='',more='')=>`<tr class="${kind}" data-act="${act_}" tabindex="0" role="button"${more}>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`
 const rows_=(rows:string[],name:string,kind='')=>`<div class="full ${kind}"><table aria-label="${name}"><tbody>${rows.join('')}</tbody></table></div>`
 const fit=()=>whole_(ui.querySelector('.campaign .full'),ui.querySelector('.campaign .full .me')??ui.querySelector('.campaign .full [data-first]'))

 // --- Rankings -----------------------------------------------------------------------
 // Points as they stand on a board: whole ones.
 const round_=(n:number)=>String(Math.round(n))
 function rankings(){
  const c=life(),y=state(),n=sub[3]??0,now_=K.official(c),you=now_.find(q=>!q.id)!,horse=[...y.horses].sort((a,b)=>b.grade-a.grade)[0]?.name??''
  tab=3;back='home';h.page('career','home');redraw=rankings
  const who=(id:number)=>person(K.teamOf(y,id),K.nameOf(y,id)),mount_=(id:number)=>K.riderOf(y,id)?.h[0][0]??horse
  const ahead_=(list:{id:number,place:number,points:number}[],mine_?:{place:number,points:number})=>{const i=mine_?list.findIndex(q=>!q.id):-1,q=list[i-1];return q&&mine_?[tr`${ordinal(q.place)}, ${many(Math.max(1,Math.round(q.points-mine_.points)),'point')} ahead`,who(q.id),'whom'] as Num:undefined}
  let rows:string[],top:(Num|undefined)[],name=tr`World ranking`,place='1',told=riderTold
  if(!n){
   const list_=now_.filter(q=>q.points),next=you.points?[2,3,4,5].find(s=>you.place>K.gates[s]):undefined,duel=(id:number)=>{const d=y.duels[id];return d?`${d[0]} : ${d[1]}`:''}
   rows=[...(you.points?[]:[you]),...list_].map(q=>line2([q.points?q.place:'',who(q.id),mount_(q.id),duel(q.id),q.points?round_(q.points):tr`No points`],'c-who'+q.id,q.id?'':'me',q.id?'':' data-first'))
   top=you.points?[[tr`Your place`,ordinal(you.place)],[tr`Points`,round_(you.points)],ahead_(now_,you),next?[tr`For ${next}* shows`,ordinal(K.gates[next])]:undefined]
    :[K.licensed(y)?undefined:[tr`Licence, rounds at 1.30 m`,tr`${y.licence} of 3`],[tr`First points at`,tr`1* shows`],list_[0]&&[tr`World number one`,who(list_[0].id),'whom']]
  }else if(n<4){
   const t=(['gold','silver','bronze'] as Tour[])[n-1],q=series[t],list_=K.tourTable(y,t),mine_=list_.find(r=>!r.id),final=calendar(c.season).find(s=>s.legs.includes(t==='gold'?'worldFinal':t==='silver'?'silverFinal':'bronzeFinal'))!
   name=q.name;place=photo(final.place)
   rows=list_.map((r,i)=>line2([r.place,who(r.id),mount_(r.id),many(r.starts,'result'),round_(r.points)],'c-who'+r.id,(r.id?'':'me')+(i===q.places?' cut':''),(mine_?!r.id:!i)?' data-first':''))
   top=[mine_?[tr`Your place`,ordinal(mine_.place)]:[tr`Your results`,'0'],ahead_(list_,mine_),[tr`In the final`,tr`First ${q.places}`],[tr`Final, week ${q.final}`,fl(flagOf(final.place))+spelt(places[final.place].city)],[tr`Best results that count`,String(q.best)]]
  }else{
   const by=Object.keys(nations).map(t=>({t,four:now_.filter(q=>K.teamOf(y,q.id)===t&&q.points).slice(0,4)})).filter(q=>q.four.length>3).map(q=>({...q,sum:q.four.reduce((a,b)=>a+b.points,0)})).sort((a,b)=>b.sum-a.sum),at=by.findIndex(q=>q.t===y.team),front=by[at-1]
   name=tr`Nations`;place=photo('rome')
   rows=by.map((q,i)=>line2([i+1,fl(q.t)+K.federation(q.t).replace(/^the /,''),listed(K.nameOf(y,q.four[0].id)),'',round_(q.sum)],'c-land'+q.t,i===at?'me':'',(at<0?!i:i===at)?' data-first':''))
   top=[at<0?undefined:[tr`Your nation`,ordinal(at+1)],front&&at>0?[tr`${ordinal(at)}, ${many(Math.max(1,Math.round(front.sum-by[at].sum)),'point')} ahead`,fl(front.t)+K.federation(front.t).replace(/^the /,''),'whom']:undefined]
   told=e=>{const q=by.find(q=>'c-land'+q.t===e.dataset.act);return q?line_(q.four.map(r=>tr`${listed(K.nameOf(y,r.id))} ${round_(r.points)}`).join(', ')+'.'):''}
  }
  tellLine={kind:'ranked',run:e=>{if(e.matches('tr'))stake(told(e))}}
  sheet({kind:'leaf listed ranked',picture:place,title:tr`Rankings`,tab:3,purse:[account()],reach:.76,back:wayBack(),under:parts([tr`World`,tr`Gold Tour`,tr`Silver Tour`,tr`Bronze Tour`,tr`Nations`],n),
   body:`${numbers(top)}${rows.length?rows_(rows,name,'ranks'):line_(tr`No points have been given yet this season.`)}<div class="stake" aria-live="polite"></div>`,actions:''})
  fit();const on=ui.querySelector<HTMLElement>(`[data-act=c-who${rider}]`)??ui.querySelector<HTMLElement>('.ranks [data-first]');if(on)stake(told(on))
 }
 // What there is to say about a rider: the same numbers for everybody, yours among them,
 // and one line.
 function riderTold(e:HTMLElement):string{
  const y=state(),id=+(/^c-who(\d+)$/.exec(e.dataset.act??'')?.[1]??-1);if(id<0)return ''
  const q=K.riderOf(y,id),r=q?riderRated(q):mine(),nums=numbers([[tr`Overall`,String(r.all)],...riderKeys.map((k):Num=>[ratingName[k][tongue()],String(r[k])])])
  if(!q){const w=mine().moved;return nums+line_(w?tr`${ratingName[w.key][tongue()]} went from ${w.from} to ${w.to} at the last show.`:mine().rounds?tr`From your last ${many(mine().rounds,'round')}.`:tr`No rounds yet.`)}
  const one=(Object.entries(memory().ids) as [Three,number][]).find(([,k])=>k===q.id)?.[0],us=one&&between(memory(),one,language==='de'?'de':'en'),d=y.duels[q.id],[won,lost]=atHomeWith(memory(),q.id)
  const traits=[q.f>4?tr`in form`:q.f<-4?tr`out of form`:'',q.q>3?tr`fast in the jump-off`:q.q<-3?tr`careful against the clock`:'',q.k>3?tr`strong on big days`:q.k<-3?tr`below par on big days`:'',q.g>3?tr`better on grass`:q.g<-3?tr`better on sand`:'',q.x?tr`also rides cross-country`:''].filter(Boolean).slice(0,3)
  return nums+line_(us?us.today.line:[tr`${q.b} years old`,...traits,q.w?tr`${many(q.w,'Grand Prix','Grands Prix')} won`:'',d?tr`in front of you ${times(d[1])}, behind you ${times(d[0])}`:'',won+lost?tr`at home ${won} : ${lost}`:''].filter(Boolean).join(', ')+'.')
 }

 // --- Record ---------------------------------------------------------------------------
 let page=0
 function record(){
  const c=life(),y=state(),n=sub[4]??0;tab=4;back='home';h.page('career','home');redraw=record
  const grand=(q:K.Rec)=>q.k==='grandprix'||q.k==='final',won=y.log.filter(q=>q.n===1),all=[...y.log].reverse(),day_=(w:number)=>{const d=dateOf(w,6);return tr`${d.day} ${month[d.month]}`}
  const weight=(q:K.Rec)=>(q.k==='championship'?90:q.k==='final'?60+q.l:q.k==='grandprix'?20:0)+q.l*6+q.h/20-q.n*7
  const best_=[...y.log].filter(q=>q.n&&q.n<4).sort((a,b)=>weight(b)-weight(a)),lead=n===1?all[page*60]:best_[0]??all[0]
  let body='',actions='',kind='honours'
  if(!n){
   const medals=y.medals.map((k,i)=>k?k+' '+[tr`gold`,tr`silver`,tr`bronze`][i]:'').filter(Boolean).join(', ')
   let run=0,most=0;for(const q of y.log){run=q.n&&!q.f?run+1:0;most=Math.max(most,run)}
   const high=Math.max(0,...y.log.filter(q=>q.n&&!q.f&&q.k!=='bars').map(q=>q.h)),bars=Math.max(0,...y.log.filter(q=>q.k==='bars'&&q.f).map(q=>q.h+(q.f-1)*10)),sum=y.log.reduce((a,q)=>a+q.e,0),gp=won.filter(grand).length
   body=`<div class="shown">${best_.length?`<div class="prizes" role="list" aria-label="${tr`Ribbons`}">${best_.slice(0,5).map(q=>`<div role="listitem">${ribbonOf(q.n)}<p><b>${ordinal(q.n)}</b><span>${spelt(places[q.p].city)}</span><small>${say(kinds[q.k])}, ${m(q.h)}</small></p></div>`).join('')}</div>`:''}
    <div>${numbers([[tr`Classes won`,String(won.length)],[tr`Highest clear round`,high?m(high):tr`None`],[tr`Prize money`,money(sum)]]).replace('"numbers"','"numbers trio"')}
    ${numbers([[tr`Classes`,String(y.log.length)],gp?[tr`Grands Prix won`,String(gp)]:undefined,medals?[tr`Championship medals`,medals]:undefined,most>1?[tr`Clear rounds in a row`,String(most)]:undefined,bars?[tr`Six bars`,m(Math.min(200,bars))]:undefined])}</div></div>`
  }else if(n===1){
   const part=all.slice(page*60,page*60+60);kind='listed results';let was=0
   body=part.length?rows_(part.map((q,i)=>{const s=q.s===was?'':tr`Season ${q.s}`;was=q.s;return line2([s,day_(q.w),fl(flagOf(q.p))+spelt(places[q.p].city),say(kinds[q.k]),m(q.h),q.o,q.n?`<b>${ordinal(q.n)}</b> <small>${tr`of ${q.of}`}</small>`:tr`Out`,q.k==='bars'||!q.n?'':q.f,q.t&&q.n?h.time(q.t):'',q.e?money(q.e):''],'c-line',q.n===1?'won':'',` data-place="${photo(q.p)}"${i?'':' data-first'}`)}),tr`Results`):line_(tr`No classes ridden yet.`)
   actions=(page?btn('c-newer',tr`Newer`):'')+((page+1)*60<all.length?btn('c-older',tr`Older`):'')
   tellLine={kind:'results',run:e=>{if(e.dataset.place)later(e.dataset.place)}}
  }else if(n===2){
   const own=y.books.filter(b=>b.s),acc=K.accounts(c),r=K.ranks(c).find(q=>!q.id)!,now_=y.log.filter(q=>q.s===c.season),clear=now_.filter(q=>q.n&&!q.f).length;kind='listed seasons'
   const each=(s:number,rank:number,points:number,starts:number,wins:number,clean:number,prize:number,first=false)=>line2([tr`Season ${s}`,rank?ordinal(rank):tr`Unranked`,tr`${round_(points)} points`,many(starts,'class','classes'),tr`${wins} won`,tr`${clean} clear`,money(prize)],'c-year_'+s,first?'me':'',first?' data-first':'')
   const told=(s:number):string=>{
    if(s===c.season)return numbers([...lines,'tack' as const].filter(k=>acc[k]).sort((a,b)=>Math.abs(acc[b])-Math.abs(acc[a])).slice(0,5).map((k):Num=>[say(lineOf(k)),(acc[k]>0?'+':'')+money(acc[k])]))
    const b=y.books.find(q=>q.s===s);if(!b)return '';const w=(q?:[string,string,string])=>q&&fl(q[1])+listed(q[0]),f=b.finals
    return numbers([[tr`World number one`,fl(b.world[0][1])+listed(b.world[0][0]),'whom'],...([[tr`World Final`,w(f.gold?.[0])],[tr`The Championship`,w(f.championship?.[0])],[tr`Nations Trophy`,f.nations?.[0]&&fl(f.nations[0][1])+f.nations[0][0].replace(/^the /,'')]] as [string,string|undefined][]).filter(q=>q[1]).slice(0,2).map((q):Num=>[q[0],q[1]!,'whom'])])}
   body=rows_([each(c.season,r.points?r.place:0,r.points,now_.length,now_.filter(q=>q.n===1).length,clear,now_.reduce((a,q)=>a+q.e,0),true),...[...own].reverse().map(b=>each(b.s,b.rank??0,b.points||0,b.starts,b.wins,b.clear,b.prize))],tr`Your seasons`)
    +`<div class="stake" aria-live="polite">${told(c.season)}</div>${ledOut(y).slice(0,3).map(line_).join('')}${y.gone.some(q=>!q.p)?line_(tr`Sold or gone: ${y.gone.filter(q=>!q.p).slice(-5).map(q=>q.name).join(', ')}.`):''}`
   tellLine={kind:'seasons',run:e=>{const s=/^c-year_(\d+)$/.exec(e.dataset.act??'')?.[1];if(s)stake(told(+s))}}
  }else{
   const parked=h.disk().parked??[],about=(q:K.Career)=>`${tr`Season ${q.season}, week ${q.state!.week}`}, ${K.rankOf(q)?tr`${ordinal(K.rankOf(q))} in the world`:tr`unranked`}, ${money(q.cash)}`;kind='classlist careers'
   body=`<div class="classrows" role="group" aria-label="${tr`Careers`}"><button data-act="career" class="now" data-first style="--len:${Math.max(9,y.name.length)}"><i>${fl(y.team)}</i><b>${y.name}</b><span>${about(c)}</span></button>${parked.map((q,i)=>`<button data-act="c-switch${i}"><i>${fl(q.state!.team)}</i><b>${q.state!.name}</b><span>${about(q)}</span></button><button class="away_" data-act="c-drop${i}" aria-label="${tr`Delete ${q.state!.name}`}"><span>${sure==='drop'+i?tr`Delete for good?`:tr`Delete`}</span></button>`).join('')}</div>
    <div class="levels">${y.visit?'':advised(L.advice(c))}${dial(L.levelOf(y))}</div>`
   actions=parked.length<3?btn('c-new',tr`New career`):''
  }
  sheet({kind:'leaf '+kind,picture:lead?photo(lead.p):'night',title:tr`Record`,tab:4,purse:[account(),standing()],reach:n?.76:0,back:wayBack(),under:parts([tr`Honours`,tr`Results`,tr`Seasons`,tr`Careers`],n),body,actions})
  fit()
 }
 // The picture follows the line once the board has come to rest.
 let wait_=0
 const later=(name:string)=>{clearTimeout(wait_);wait_=window.setTimeout(()=>turnTo(name,.76),260)}

 // --- The winter ----------------------------------------------------------------------
 // The album has told the year and added it up. Here is what it leaves out: what the team
 // says, who has won the others, what comes next and the account. `review` is 2 once the
 // album was closed, so that it doesn't open again when the game is started in the winter.
 function review(){
  const c=life(),y=state(),b=y.books.at(-1)!,prev=y.books.at(-2)
  if(y.review===1&&(books.year(review)||grew.due(true,review)))return
  if(y.review===1){y.review=2;h.store()}
  back='home';h.page('career','home');tab=0;redraw=review;memory()
  const winter={at:stamp(c.season-1,50)},voices=[talk.at('winter',winter,'1'),talk.at('winter',winter,'2')].map(v=>quip(v)).filter(Boolean)
  const change=b.rank&&prev?.rank?prev.rank-b.rank:0,won=(name:string,q?:[string,string,string]):Num|undefined=>q&&[name,person(q[1],q[0]),'whom']
  sheet({kind:'leaf honours winter_',picture:b.best?photo(b.best.p):'8',title:tr`Season ${b.s}`,purse:[account()],back:wayBack(),
   body:`<div class="shown"><div>${voices.join('')}<p class="tell says">${tr`Next season`}</p>${y.goals.map(g=>line_(K.progress(c,g).text.trim())).join('')}</div>
    <div>${numbers([[tr`World ranking`,(b.rank?ordinal(b.rank):tr`None yet`)+(change?`<small>${change>0?tr`${change} up`:tr`${-change} down`}</small>`:'')],[tr`Clear first rounds`,b.starts?pct(100*b.clear/b.starts):'0%'],[tr`Goals`,tr`${b.goals} of 4`]]).replace('"numbers"','"numbers trio"')}
    ${numbers([won(tr`World Final`,b.finals.gold?.[0]),won(tr`The Championship`,b.finals.championship?.[0]),b.finals.nations?.[0]?[tr`Nations Trophy`,fl(b.finals.nations[0][1])+b.finals.nations[0][0].replace(/^the /,''),'whom']:undefined])}</div></div>`,
   actions:primary('c-year',tr`Start season ${c.season}`)+btn('c-book',tr`The year in pictures`)})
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
 function onwards(before=''){
  const c=life();let told=before,gone=false
  // Somebody waits for an answer: the letters come first, once.
  if(waiting(c)&&heard_!==K.now(c)&&!state().review){if(letters().length){desk_();return}}
  // A show of the plan for which no horse is back goes by like a week at home.
  while(!ready(c,plan())){
   gone=true;const [stop,text]=homeward();told=text||told
   if(waiting(c)||stop!=='show'&&stop!=='invited'||stop==='show'&&plan().stops.some(q=>q.week===state().week&&inTime(c,q)))break
  }
  if(waiting(c)&&heard_!==K.now(c)){go(week);if(told)h.toast(told);return}
  const to=ready(life(),plan()),why=to&&!(gone&&to.why)?arrive(to.show,to.h):''
  const say=()=>{if(why||told)h.toast(why||told)}
  if(to&&!why&&state().visit)there(straight);else{go(week);say()}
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
  now().endWeek();weekTurned();turned=true
  if(c.season===season){const n=state().goals.filter(g=>g.done).length-was;if(n>0)return tr`${many(n,'goal')} reached. The federation pays ${money(n*K.reward(y))}.`
   const up=y.horses.find(q=>held.some(([id,g])=>id===q.id&&q.grade>g));if(up)return tr`${up.name} is ready for ${m(up.grade)} after the work at home.`}
  return ''
 }
 // A horse that has left with this press gets its pages first.
 function act(a:string):boolean{const before=a.startsWith('c-')&&h.disk().career?.state?.memory?books.stock():undefined,ok=press(a);if(ok&&h.disk().career?.state){if(before)books.left(before,()=>redraw());grew.think(state().review===1)}return ok}
 function press(a:string):boolean{
  turned=false
  if(books.act(a)||wish.act(a)||film.act(a)||grew.act(a))return true
  if(a.startsWith('c-wayto-')){film.again(a.slice(8),calendarPage);return true}
  if(a==='career'){back='home';open();return true}
  if(!a.startsWith('c-'))return false
  // A line that only shows something about itself.
  if(/^c-(line$|land|year_)/.test(a))return true
  const x=a.slice(2),n=parseInt(x.match(/\d+$/)?.[0]??'0'),had=document.activeElement&&ui.contains(document.activeElement),wasSure=sure;sure=''
  const is=(p:string)=>x.startsWith(p)
  if(is('found')||is('rider')||is('nation')||is('look')||x==='more'||x==='less'){
   read()
   if(x==='found'){
    const d=h.disk(),old=d.career
    if(old?.state)d.parked=[old,...(d.parked??[])].slice(0,3)
    d.career=K.found(draft,old?.state?0:K.carried(old?.cash),old?.owned,old?.places??{},last_())
    draft={...draft,seed:0};tab=0;sub={};rider=-1;taking=[];whole=more=false;go(firstDay);return true
   }
   if(is('rider')){const known=pairs.some(p=>p.name===draft.name);draft.rider=n;if(known){draft.name=pairs[n].name;draft.team=pairs[n].team}}
   else if(is('nation'))draft.team=x.slice(6)
   else if(x==='more'||x==='less')more=x==='more'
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
   else if(x==='on'){if(firstHome(c)&&homeAtNight.open?.(()=>{act(a)}))return true;spoken(c,memory());session=undefined;const t=weekEnds();taking=[];picked='';if(state().review){go(week);if(t)h.toast(t)}else{h.store();if(!grew.due(false,()=>onwards(t)))onwards(t)}}
   else if(x==='post')desk_()
   else if(is('class'))ui.querySelector<HTMLElement>('.primary')?.focus({preventScroll:true})
   else if(x==='homeagain')hosts.begin(true)
   else if(x.startsWith('beside'))hosts.beside(Number(x.slice(6)))
   else if(x==='home')toNext()
   else if(is('fork')){const t=now().answered(n).text;go(redraw);if(t)h.toast(t)}
   else if(is('odd')){const q=odd&&now().sudden(odd),t=q&&now().decide(q.id,n).text;odd=undefined;go(redraw);if(t)h.toast(t)}
   else if(is('session')){const d=drill(n),o=d&&y.horses.find(p=>p.id===d.h);if(!d||!o){week();return true}warming=undefined;trying=undefined;session={...d};h.store();h.prime(d.q.course,o.look%3);h.ride(d.q.course,d.q.fatigue,0)}
   else if(x==='pass'){const [,t]=homeward();go(week);if(t)h.toast(t)}
   // No show is left: the weeks go by until the year is over or somebody wants something.
   else if(x==='winter'){const [,t]=homeward();go(week);if(t)h.toast(t)}
   else if(x==='week'){const t=weekEnds();taking=[];go(week);if(t)h.toast(t)}
   else if(x==='book')books.year(review,true)
   else if(x==='year'){books.over();y.review=undefined;delete y.review;y.memory=keep(memory(),K.now(c));go(week)}
   else if(is('take')){taking=taking.includes(n)?taking.filter(q=>q!==n):[...taking,n];again2(show)}
   else if(x==='travel'){const s=showOf(c.season,picked),t=s&&K.trip(c,s,taking.length),{why}=now().arrive(picked,taking,t?.lift?{km:t.km}:undefined,much);if(why){h.toast(why);go(show)}else{mount=0;tab=0;there(show)}}
   else if(is('much')){const s=showOf(c.season,picked),q=s&&W.scales(c,s,taking)[n];if(q)much=q.much;again2(show)}
   else if(x==='ring'&&!warm){warm=true;again2(redraw);ui.querySelector<HTMLElement>('[data-act=c-ring]')?.focus({preventScroll:true});return true}
   else if(x==='ring'){warm=false;const id=y.visit?.live?.horse??mount,w=now().warmUp(id),q=y.horses.find(q=>q.id===id);if(!w||!q){show();return true}trying=session=undefined;warming={w,h:id,met:0};h.store();h.prime(w.course,q.look%3);h.ride(w.course,0,0)}
   else if(is('plan')){const id=x.slice(4);y.plan=add(c,plan(),id);go(()=>again2(redraw))}
   else if(is('work')){const [i,id]=x.slice(4).split('.').map(Number),q=y.horses.find(p=>p.id===id);if(q){q.plan=i;h.store();again2(horses);ui.querySelector<HTMLElement>(`[data-act="c-work${i}.${id}"]`)?.focus({preventScroll:true})}}
   else if(is('unplan')){y.plan=drop(plan(),x.slice(6));go(()=>again2(redraw))}
   else if(x==='replan'){y.plan=propose(c,memory());go(calendarPage)}
   else if(is('lot')){if(lot!==n||!heard){heard={};bid=0}lot=n;lotFor()}
   else if(is('test-')){
    const w=x.slice(5)
    if(w==='ride'){const t=M.trial(c,lot);if(!t){lotFor();return true}warming=session=undefined;trying={i:lot};h.store();h.prime(t.course,y.market[lot].look%3);h.ride(t.course,0,0);return true}
    if(w==='ask')heard.ask=M.ask(c,lot)?.say;else if(w==='papers')heard.papers=M.papers(c,lot)?.say;else{const t=M.vet(c,lot,w as 'small'|'large');if(t)heard.vet=t.say}
    go(()=>again2(lotFor))
   }
   else if(x==='bid'){const t=M.offer(c,lot,bid);if(t){heard.bid=t.say;heard.agreed=t.reply==='yes';bid=0}go(()=>again2(lotFor))}
   else if(x==='tried'){trying=undefined;lotFor()}
   else if(is('own')){own=n;again2(horses)}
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
   else if(x==='enter'){whole=warm=false;brought='';const why=now().enter(mount);if(why){h.toast(why);show()}else go(starting)}
   else if(x==='skip'){K.skip(c);go(show)}
   else if(x==='scratch'){if(wasSure==='scratch'){const v=y.visit!;v.live=undefined;delete v.live;K.skip(c);go(show)}else{sure='scratch';starting();const b=ui.querySelector<HTMLElement>('[data-act=c-scratch]');if(b){b.textContent=tr`Withdraw? The fee is lost`;b.focus({preventScroll:true})}}}
   // After a big class one sees him come home first, and this press is done afterwards.
   else if(x==='leave'){if(homeAtNight.open?.(()=>{act(a)}))return true;spoken(c,memory());session=undefined;const t=weekEnds();taking=[];picked='';go(week);if(t)h.toast(t)}
   else if(x==='ride'||x==='warm'){restart=false;hosts.leave();brought='';warming=session=undefined;trying=undefined;const t=K.ticket(c);if(!t){show();return true}h.store();h.ride(K.rideOf(c,t),t.fatigue,x==='warm'?1:0)}
   else if(x==='next'){whole=false;starting()}
   else if(x==='prize')prizeGiving()
   else if(x==='back'){hosts.leave();const rode=!warming;warming=undefined;picked=y.visit?.show??picked;if(rode)straight();else show()}
   else if(is('sheet'))classSheet(n)
   else if(x==='again'){if(wasSure===x){now().giveBack();go(week)}else{sure=x;again2(week)}}
   else if(x==='keep'){delete y.again;go(week)}
   else if(is('share')){if(wasSure===x){now().share(n);sub[2]=0;go(horses)}else{sure=x;again2(lotFor)}}
   else if(x==='call1'||x==='call0'){now().call(x==='call1');y.plan=crew(c,plan());go(week)}
   else if(x==='yes'||x==='no'){now().answer(x==='yes');go(week)}
   else if(is('sell')){if(wasSure===x){now().sell(n);go(horses)}else{sure=x;again2(horses)}}
   else if(is('buy')){if(wasSure===x){now().buy(n);sub[2]=0;go(horses)}else{now().look(n);sure=x;again2(redraw)}}
   else if(is('build')){const w=K.works.find(w=>w.id===x.slice(5)),cost=w?.cost[K.step(y,w.id)];if(!cost||y.visit||c.cash<cost){if(cost&&!y.visit)h.toast(tr`Too dear for the account today.`);return true}if(wasSure===x){now().build(x.slice(5));go(()=>again2(horses))}else{sure=x;again2(horses)}}
   else if(is('who')){rider=n;again2(rankings)}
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
   else if(is('drop')){if(wasSure===x){const d=h.disk();forget(d.parked![n]);d.parked=d.parked!.filter((_,i)=>i!==n);if(!d.parked.length)delete d.parked;go(record)}else{sure=x;record()}}
  }
  if(had)ui.querySelector<HTMLElement>(`[data-act="${a}"]`)?.focus({preventScroll:true})
  return true
 }
 // In the warm-up and at home a goal is ticked off while you ride.
 onRide({event(e,run,live){
  if(!live||![4,5,6].includes(e.type))return
  const q=warming;if(!q||q.out||run.course!==q.w.course)return
  const met=W.count(q.w.goals,q.w.course,run.rec.events),n=met.filter(m=>m.met).length;if(n<=q.met)return
  q.met=n;h.tell(tr`${n} of ${met.length} goals`,2)
 }})
 ui.addEventListener('input',e=>{const s=e.target as HTMLInputElement;if(s.id==='bid'){bid=+s.value;s.style.setProperty('--v',(100*(bid-+s.min)/Math.max(1,+s.max-+s.min)).toFixed(1)+'%');const b=ui.querySelector('[data-act=c-bid]');if(b)b.textContent=tr`Offer ${money(bid)}`;return}if(s.id!=='level')return;const n=dialled(s);if(ui.querySelector('#ridername'))draft.level=n;else if(state()){L.setLevel(life(),n);h.store()}})
 return {act,open,starting,after,word:()=>word,
  // The class that is about to be ridden is one of the first day, see career/start.ts.
  finished(r:Ride,c:Course,end:number){tired=end;return finished(r,c)??[]},
  // Time to beat in the round, for the strap.
  target(){const own=hosts.target();if(own!==undefined)return own;const t=life()?.state&&K.ticket(life()),l=life()?.state?.visit?.live;return t&&l&&t.cls.kind!=='phases'?K.chase(life().state!,t.cls,l,t.stage)?.time:undefined},
  note(){const c=h.disk().career;if(!c?.state)return tr`Start your first season`;const v=K.visiting(c);return tr`${c.state.name}, Season ${c.season}, ${(v?places[v.place].city:tr`week ${c.state.week}`)}`}}
}
