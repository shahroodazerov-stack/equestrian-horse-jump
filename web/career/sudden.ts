// Something that nobody saw coming, at about one show in four, and never twice the same
// thing in a season. The seed decides it when the show begins, so opening the save again
// changes nothing. What you say has a price or a use today, and something of it comes
// back weeks later.
//
//   roll(c)                  once, on arrival. web/career/desk.ts does it
//   sudden(c,m,when)         what has happened, if this is the time for it
//   decide(c,m,id,i)         what you said
//   handover(c)              before the week ends
//   back(c)                  after the week has ended
//   news(c)                  what came back in the last week, a line each
import {dice} from '../../content/people'
import {inWeek,places,showOf,type Show} from '../../content/season-plan'
import {cityName} from '../../content/season-wishes'
import {dayName,tongue,type Lang} from '../../content/season-weekend'
import {short} from '../../content/season-horizons'
import {later as laterText,odds,words,type Bits,type Odd} from '../../content/season-sudden'
import * as K from '../career'
import {classes,type Class} from '../contest'
import {suits} from './hand/habit'
import {castOf,injured,qualityOf,stamp,type Mount,type Rival} from '../rivals'
import {bigOf} from './weekend'
import type {Fact,Memory} from './facts'

export type When='arrive'|'before'|'after'
export const chance=.3
// `who` is a rider of the world list, `h` a horse of yours, `i` a class, `n` money, `to` a
// show. `did` is what you said.
export type Happened={id:Odd,when:When,who?:number,h?:number,i?:number,n?:number,x?:number,to?:string,name?:string,age?:number,q?:number,did?:number}
export type Later={k:'offer'|'lift',at:number,who:number,name:string,horse?:Mount,ok?:1}
export type Told={at:number,k:'offer'|'lift'|'lame',name?:string,horse?:string,own?:string,sum?:number}
export type Odds={s:number,seen:Odd[]}
const whole=Math.round,hundred=(n:number)=>whole(n/100)*100
type Here={c:K.Career,y:K.State,v:K.Visit,s:Show,list:Class[],now:number,r:()=>number}
const here=(c:K.Career,what='x'):Here|undefined=>{const y=c.state!,v=y.visit,s=K.visiting(c);return v&&s?{c,y,v,s,list:classes(s),now:stamp(c.season,y.week),r:dice(y.seed,'sudden '+what,v.season,s.id)}:undefined}
const riderOf=(y:K.State,id?:number)=>y.world.riders.find(q=>q.id===id)
const foeHere=(o:Here)=>{const q=riderOf(o.y,o.y.foe?.id);return q&&o.v.line.riders.includes(q.id)?q:undefined}
const mine=(o:Here)=>o.y.horses.filter(h=>o.v.horses.includes(h.id)&&!h.hurt&&!h.guest)

// --- What can happen here --------------------------------------------------------------------
const kinds:Record<Odd,(o:Here)=>Omit<Happened,'id'>|undefined>={
 // Somebody of the field with a good horse is out for weeks, and the horse is entered.
 ride(o){
  const k=o.list.find(k=>k.kind==='grandprix');if(!k||o.y.horses.length>5||o.y.hurt)return
  const can=o.v.line.riders.map(id=>riderOf(o.y,id)!).filter(q=>q&&!q.cast&&q.id!==o.y.foe?.id&&q.h[0][1]<15&&q.h[0][2]>=(k.tall-115)*1.5+18);if(!can.length)return
  const q=can[Math.floor(o.r()*can.length)];return {when:'arrive',who:q.id,name:q.h[0][0],age:q.h[0][1],q:q.h[0][2]}
 },
 storm(o){const at=places[o.s.place],i=o.list.findIndex(k=>k.day===3&&['clock','phases','jumpoff'].includes(k.kind)&&!k.upto);return at.indoor||i<0||o.y.week<9||o.y.week>46?undefined:{when:'arrive',i,...(foeHere(o)?{who:o.y.foe!.id}:{})}},
 shoe(o){const may=K.mayRide(o.c,o.s,o.list),i=bigOf(o.list,may);return i<0?undefined:{when:'before',i,n:60}},
 reserve(o){
  const next=[1,2].flatMap(d=>inWeek(o.c.season,o.y.week+d)).filter(s=>!places[s.place].land&&!s.legs.some(l=>/Final|championship|nations/.test(l))&&s.level>1&&s.level<=Math.max(2,o.s.level+1)&&K.licensed(o.y)&&!K.admission(o.c,s).open&&classes(s).filter(k=>o.y.horses.some(h=>!h.hurt&&K.fits(h,k))).length>1).sort((a,b)=>a.level-b.level||a.week-b.week)[0]
  return next&&{when:'after',to:next.id,...(foeHere(o)?{who:o.y.foe!.id}:{})}
 },
 groom(o){const q=foeHere(o),h=mine(o)[0];return q&&h?{when:'arrive',who:q.id,h:h.id}:undefined},
 // Only a horse that did well here, and never the only one.
 buyer(o){const all=mine(o).filter(h=>!h.owner&&!h.lent&&o.y.half?.h!==h.id);return o.y.horses.filter(h=>!h.lent&&!h.guest).length>1&&all.length?{when:'after'}:undefined}}
export function roll(c:K.Career):void{
 const o=here(c,'roll');if(!o||o.v.odd||o.y.log.length<2||places[o.s.place].land||o.v.called)return
 if(o.y.odd?.s!==c.season)o.y.odd={s:c.season,seen:[]}
 if(o.r()>=chance)return
 const free=odds.filter(k=>!o.y.odd!.seen.includes(k)).map(k=>({k,z:o.r()})).sort((a,b)=>a.z-b.z)
 for(const {k} of free){const q=kinds[k](o);if(q){o.v.odd={id:k,...q};return}}
}

// --- What is said -------------------------------------------------------------------------------
export type Sudden={id:string,text:string,choices:{say:string,note?:string}[]}
// The things that depend on how the show went are settled when it is over.
function ready(o:Here,q:Happened,when:When):Happened|undefined{
 if(q.when!==when||q.did!==undefined)return
 const l=o.v.live,may=K.mayRide(o.c,o.s,o.list),over=!l&&!o.list.some((_,i)=>i>=o.v.next&&may(i))
 switch(q.id){
  case 'ride':return !l&&o.list.some((k,i)=>i>=o.v.next&&k.kind==='grandprix')?q:undefined
  case 'storm':return !l&&o.v.next<=q.i!?q:undefined
  case 'shoe':return l&&l.i===q.i&&!l.me.length?{...q,h:l.horse}:undefined
  case 'groom':return o.y.horses.some(h=>h.id===q.h)&&!l?q:undefined
  case 'reserve':return over?q:undefined
  // Nobody bids for a horse on the day it is led out of the ring for good.
  case 'buyer':{
   const last=(id:number)=>o.y.last?.some(q=>q.h===id&&(q.done||q.show===o.v.show&&q.s===o.v.season))
   if(!over||o.y.horses.filter(h=>!h.lent&&!h.guest).length<2)return
   const good=o.v.done.flatMap(d=>d&&d.place&&d.place<=8?[{d,h:o.y.horses.find(h=>h.id===d.horse)}]:[]).filter(p=>p.h&&!p.h.owner&&!p.h.lent&&!p.h.guest&&!p.h.hurt&&o.y.half?.h!==p.h.id&&!last(p.h.id)).sort((a,b)=>a.d.place-b.d.place)[0];if(!good)return
   const who=castOf(o.y.world,'valentin'),h=good.h!,n=hundred(K.valueOf(h)*1.12);return who&&!injured(who,o.now)?{...q,h:h.id,who:who.id,n,x:n-K.saleOf(h)}:undefined
  }
 }
}
function bits(o:Here,q:Happened,l:Lang):Bits{
 const {y}=o,p=riderOf(y,q.who),foe=riderOf(y,y.foe?.id),to=q.to?showOf(o.c.season,q.to):undefined,live=o.v.live,n=(r?:Rival)=>r&&short(r.n)
 return {name:n(p),horse:q.name,own:y.horses.find(h=>h.id===q.h)?.name,foe:q.id==='ride'?foeHere(o)&&n(foe):n(p),sum:to?classes(to).length&&K.trip(o.c,to,1).stable:q.n,extra:q.id==='shoe'?live?.fee:q.x,day:q.i===undefined?undefined:dayName(o.list[q.i].day,l),of:live&&live.rows.length+1,
  ...(to?{city:cityName(places[to.place].city,l),stars:to.level,weeks:to.week-y.week}:{})}
}
// Whatever has been asked once this year is not asked again, answered or not.
export function sudden(c:K.Career,_m:Memory,when:When,l:Lang=tongue()):Sudden|undefined{
 const o=here(c),q=o?.v.odd&&ready(o,o.v.odd,when);if(!o||!q)return
 const seen=o.y.odd?.seen;if(seen&&!seen.includes(q.id))seen.push(q.id)
 const w=words(q.id,bits(o,q,l),l);return {id:q.id,text:w.text,choices:w.choices.map(({say,note})=>note?{say,note}:{say})}
}
export type Decided={text?:string,facts:Fact[]}
export function decide(c:K.Career,m:Memory,id:string,i:number,l:Lang=tongue()):Decided{
 const o=here(c),kept=o?.v.odd,q=o&&kept&&kept.id===id?ready(o,kept,kept.when):undefined;if(!o||!q||!kept)return {facts:[]}
 const b=bits(o,q,l),w=words(q.id,b,l);if(!w.choices[i])return {facts:[]}
 const h=o.y.horses.find(h=>h.id===q.h),guest=acts[q.id](o,q,i,h,m);Object.assign(kept,q,{did:i})
 return {text:w.after[i],facts:[{k:'odd',at:o.now,place:o.s.place,what:q.id,did:i,...(q.who?{who:q.who}:{}),...(guest??q.h?{h:guest??q.h}:{})}]}
}
const book=(o:Here,line:'farrier'|'travel'|'horses',n:number)=>{o.c.cash+=n;o.y.sums[line]=(o.y.sums[line]??0)+n}
const acts:Record<Odd,(o:Here,q:Happened,i:number,h:K.Horse|undefined,m:Memory)=>number|void>={
 ride(o,q,i,_h,m){
  const p=riderOf(o.y,q.who)!,foe=foeHere(o);p.o=o.now+5;o.v.line.riders=o.v.line.riders.filter(id=>id!==p.id)
  if(i){if(foe){p.h=p.h.filter(h=>h[0]!==q.name);if(!p.h.length)p.h.push([q.name!+' II',7,Math.max(10,q.q!-14)]);foe.h=[...foe.h,[q.name!,q.age!,q.q!] as Mount].sort((a,b)=>b[2]-a[2]).slice(0,4)}return}
  const k=o.list.find(k=>k.kind==='grandprix')!,grade=Math.min(165,k.need),id=o.y.nextHorse++,h=K.newHorse(id,Math.floor(o.r()*6),o.c.season,{name:q.name!,age:q.age!,grade,scope:Math.min(165,grade+5),sex:Math.floor(o.r()*2),fit:80,fresh:92,cut:1/3,guest:p.id})
  h.record=K.recordFor(o.y,h);o.y.horses.push(h);o.v.horses.push(id);m.horses[id]={name:h.name,sex:h.sex,look:h.look,born:o.c.season-h.age};return id
 },
 storm(o,q,i){if(i){o.v.off=q.i;for(const h of mine(o))h.fresh=Math.min(100,h.fresh+6)}else o.v.turn=1},
 shoe(o,q,i,h){
  const l=o.v.live!;if(!i){book(o,'farrier',-q.n!);l.at=l.rows.length}
  else if(i===1)o.v.bare=h!.id
  else{delete o.v.live;o.v.next=l.i+1}
 },
 reserve(o,q,i){if(!i){const s=showOf(o.c.season,q.to!)!;o.y.invites.push({show:s.id,why:'First reserve, and one has withdrawn'})}},
 groom(o,q,i,h){if(!i){h!.fresh=Math.max(0,h!.fresh-6);(o.y.later??=[]).push({k:'lift',at:o.now+3,who:q.who!,name:riderOf(o.y,q.who)!.n})}},
 buyer(o,q,i){if(!i)o.v.sale={h:q.h!,n:q.n!,to:q.who!}}}

// --- What comes of it ------------------------------------------------------------------------------
// The horse of somebody else goes home, with what it won in the owner's memory.
export function handover(c:K.Career):void{
 const o=here(c,'home');if(!o)return
 for(const h of o.y.horses.filter(h=>h.guest)){
  const p=riderOf(o.y,h.guest),best=o.v.done.filter(d=>d?.horse===h.id&&d.place).map(d=>d!.place).sort((a,b)=>a-b)[0],at=p?.h.find(q=>q[0]===h.name)
  // In spring, or ten weeks later: with a place among the first twelve you are asked first.
  if(p&&at&&best&&best<13)(o.y.later??=[]).push({k:'offer',at:o.y.week>30?stamp(c.season+1,11):o.now+10,who:p.id,name:p.n,horse:[...at] as Mount,ok:1})
  o.y.horses=o.y.horses.filter(q=>q!==h)
 }
}
// A sale is a sale: the same as at home, for more money. True if there was one.
export function sold(c:K.Career):{h:number,n:number,to:number}|undefined{
 const o=here(c,'sold'),q=o?.v.sale,h=o?.y.horses.find(h=>h.id===q?.h);if(!o||!q||!h||o.y.last?.some(l=>l.h===h.id&&l.done)||o.y.horses.filter(h=>!h.guest).length<2)return
 delete o.v.sale;const who=riderOf(o.y,q.to);if(who)who.h=[...who.h,[h.name,h.age,qualityOf(h)+suits(h.hand)] as Mount].sort((a,b)=>b[2]-a[2]).slice(0,4)
 book(o,'horses',q.n);K.leaves(c,h,q.to);return q
}
// After the week: the hoof without a shoe, and what is due from weeks ago.
export function back(c:K.Career):void{
 const y=c.state!,now=stamp(c.season,y.week),p=y.past;if(y.told&&y.told.at(-1)!.at<now)delete y.told
 const tell=(t:Omit<Told,'at'>)=>(y.told??=[]).push({at:now,...t})
 const bare=p?.bare,h=bare===undefined?undefined:y.horses.find(h=>h.id===bare);if(p&&bare!==undefined)delete p.bare
 if(h&&!h.hurt&&dice(y.seed,'hoof',now,h.id)()<.25){h.hurt={k:'knock',until:now+1};tell({k:'lame',own:h.name})}
 for(const q of (y.later??[]).filter(q=>q.at<=now)){
  // The offer waits for the day on which the market is new.
  if(q.k==='offer'){
   if(y.week%4)continue
   const p=riderOf(y,q.who),at=p?.h.find(h=>h[0]===q.horse![0])
   if(p&&at&&y.market.length<8){
    const scope=Math.min(165,Math.max(135,whole((at[2]/94*22+143)/5)*5)),i=y.market.length,m=K.newHorse(-1-i,Math.floor(dice(y.seed,'offer',q.at,q.who)()*6),c.season,{name:at[0],age:Math.min(16,at[1]),scope,grade:Math.min(scope,K.ripe(at[1]),scope-5),fit:70,by:{k:'rider',hurry:60,why:0}})
    m.record=K.recordFor(y,{...m,id:-(9000+now)});m.paid=hundred(K.valueOf(m)*.85);y.market.push(m);if(p.h.length>1)p.h=p.h.filter(h=>h!==at);tell({k:'offer',name:short(p.n),horse:m.name,sum:m.paid})
   }
  }else{
   // The next journey that cost anything is shared.
   const rode=p?stamp(p.season,showOf(p.season,p.show)?.week??0):0,road=rode===now-1&&rode>q.at-3?whole((p!.paid??0)*.3/10)*10:0;if(!road)continue
   c.cash+=road;y.sums.travel=(y.sums.travel??0)+road;tell({k:'lift',name:short(q.name),sum:road})
  }
  y.later=y.later!.filter(o=>o!==q)
 }
 if(!y.later?.length)delete y.later
}
export function news(c:K.Career,l:Lang=tongue()):string[]{const y=c.state!,now=stamp(c.season,y.week);return (y.told??[]).filter(t=>t.at===now).map(({k,at:_,...o})=>laterText(k,o,l))}

// --- The save ------------------------------------------------------------------------------------------
const int=(n:unknown,a=0,b=1e7)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b,text=(s:unknown)=>typeof s==='string'&&s.length<=60&&!/[<>&"\0]/.test(s),maybe=(v:unknown,ok:(v:unknown)=>boolean)=>v===undefined||ok(v)
export const checkedHappened=(x:unknown):boolean=>{const q=x as Happened;return !!q&&odds.includes(q.id)&&['arrive','before','after'].includes(q.when)&&[q.who,q.h,q.i,q.n,q.age,q.did].every(v=>maybe(v,n=>int(n)))&&maybe(q.x,n=>Number.isFinite(n))&&maybe(q.name,text)&&maybe(q.to,text)&&maybe(q.q,n=>Number.isFinite(n))}
export const checkedOdds=(x:unknown):Odds|undefined=>{const q=x as Odds;return q&&int(q.s)&&Array.isArray(q.seen)&&q.seen.every(k=>odds.includes(k))?q:undefined}
export const checkedLater=(x:unknown):Later[]|undefined=>{if(!Array.isArray(x))return;const l=(x as Later[]).filter(q=>q&&['offer','lift'].includes(q.k)&&int(q.at)&&int(q.who)&&text(q.name)&&maybe(q.horse,h=>Array.isArray(h)&&text(h[0])));return l.length?l:undefined}
export const checkedTold=(x:unknown):Told[]|undefined=>{if(!Array.isArray(x))return;const l=(x as Told[]).filter(q=>q&&['offer','lift','lame'].includes(q.k)&&int(q.at)&&[q.name,q.horse,q.own].every(v=>maybe(v,text))&&maybe(q.sum,n=>Number.isFinite(n)));return l.length?l:undefined}
