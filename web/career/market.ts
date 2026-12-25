// The market: what is written about a horse, three fences with it, its legs and
// papers, the price, and what it did not tell you. Rules and values. The words are
// in content/season-market.ts, and the horses themselves come from web/career.ts.
//
//   sight(c,i)            the advert, who sells and why, what Hanneke would ask
//   ask(c,i)              a question. Free, and not everybody answers it
//   papers(c,i)           free as well
//   vet(c,i,'small')      the vet, small or large. The fee is gone either way
//   trial(c,i)            the course, the horse and the strength for three fences
//   tried(c,i,events)     what was to be seen
//   offer(c,i,sum)        a price. `yes` sets it, then K.buy(c,i) as before
//
// One horse in three hides something. Nothing shows it over three fences. Who asks,
// reads and pays the vet finds most of it, and who doesn't finds out in May.
import {trial as three} from '../../content/classes'
import {dice,type Dice} from '../../content/people'
import type {Course} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import {mountOf,type HorseRecord,type Mount} from '../../content/horse'
import * as T from '../../content/season-market'
import {tongue,type Lang} from '../../content/season-weekend'
import {stamp} from '../rivals'
import {say as told} from '../../content/text'
import {before} from '../../content/season-hand'
import {traits} from './hand/habit'
import type {Career,Horse} from '../career'
import type {Seen} from './weekend'

type Flaw=T.Flaw
export type Offered={k:T.Seller,hurry:number,why:number}
// `ease` is how much of it is gone, from 0 to 1, by a treatment or by work. `done`
// after the treatment.
export type Flawed={k:Flaw,at?:number,known?:1,out?:1,ease?:number,done?:1}
export type Talk={ask:number,n:number,asked?:T.Answer,papers?:1,vet?:'small'|'large',
 // The week in which you rode it.
 tried?:number,seen?:string[],found?:Flaw,last?:1,out?:1}
export type Talks=Record<string,Talk>
const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n)),hundred=(n:number)=>Math.round(n/100)*100

// --- What stands behind a horse of the market -----------------------------------------
// Who has it, how much of a hurry they are in, and what is wrong with it.
const share:Record<T.Seller,number>={dealer:.44,rider:.3,breeder:.16,family:.3}
export function dealt(r:Dice,h:Pick<Horse,'age'|'scope'|'grade'>,clean=false):{by:Offered,flaw?:Flawed}{
 const n=r(),k:T.Seller=h.age<7&&n<.4?'breeder':h.scope<150&&n>.8?'family':n<.62?'dealer':'rider',hurry=r()<.36?Math.round(60+40*r()):Math.round(5+30*r()),why=Math.floor(r()*6),bad=r()<share[k],which=r()
 const list=([['legs',.36],['wind',.15],['hot',k==='dealer'||k==='rider'?.14:0],['limit',h.scope-h.grade>=10?.14:0],['old',h.age>7?.11:0],['shy',.16]] as [Flaw,number][]).filter(q=>q[1]),sum=list.reduce((a,q)=>a+q[1],0)
 let at=which*sum;const flaw=list.find(q=>(at-=q[1])<=0)?.[0]??'legs';return {by:{k,hurry,why},...(bad&&!clean?{flaw:{k:flaw}}:{})}
}
// Out of a few that would cost the same, the one that is least like the other.
export function offers(a:HorseRecord,tries:(()=>HorseRecord)[],worth:(r:HorseRecord)=>number):HorseRecord{
 const far=(b:HorseRecord)=>(['care','courage','temper','stamina','stride','power'] as const).reduce((n,k)=>n+Math.min(30,Math.abs(a.traits[k]-b.traits[k])),0)-260*Math.max(0,Math.abs(worth(a)-worth(b))-.03)
 return tries.map(t=>t()).sort((p,q)=>far(q)-far(p))[0]
}
// The week in which it shows. What was given for the trial wears off in two weeks,
// the rest waits for hard ground and strange places: for May, or a quarter of a year.
export function shown(k:Flaw,now:number,r:number):number{
 const week=now%52,may=now-week+18+Math.floor(r*4);return k==='hot'?now+2:week<14?may:now+9+Math.floor(r*5)
}
// What is left of the price once everybody knows.
export const mask=(f:Flawed)=>f.out&&(f.k==='limit'||f.k==='old')?1:1-(1-{legs:.5,wind:.68,hot:.75,limit:.72,old:.75,shy:.68}[f.k])*(1-.7*(f.ease??0))
// What the ride feels of it. Before it shows, nothing.
export function flawed(m:Mount,f?:Flawed):Mount{
 if(!f?.out)return m
 const n=(v:number)=>clamp(Math.round(v),0,100),left=1-(f.ease??0)
 switch(f.k){case 'limit':return {...m,scope:n(m.scope-14)};case 'legs':return {...m,power:n(m.power-8*left),courage:n(m.courage-6*left)};case 'wind':return {...m,stamina:n(m.stamina-26*left)};case 'hot':return {...m,temper:n(m.temper+26*left)};case 'shy':return {...m,courage:n(m.courage-24*left)};default:return m}
}

// --- The advert ----------------------------------------------------------------------
const qualities=['power','care','courage','temper','stamina','stride'] as const satisfies readonly T.Quality[]
// How good each one is for a buyer: a hot horse is the low end of temper.
const good=(m:Pick<Mount,T.Quality>,k:T.Quality)=>k==='temper'?100-m.temper:m[k]
export type Sight={title:string,says:string[],gap:string,seller:string,reason:string,asks:number,tried:boolean,talk?:Talk}
// Its two best sides, if they are good ones, and never a word about the worst.
export function advert(m:Mount,tall:number,l:Lang=tongue()):{says:string[],silent:T.Quality|'none'}{
 const list=[...qualities].sort((a,b)=>good(m,b)-good(m,a)),best=list.filter(k=>good(m,k)>=58).slice(0,2),low=list.at(-1)!,says=best.map(k=>T.ad[k][l])
 if(says.length<2&&m.stride<36)says.push(T.shortStride[l]);if(says.length<2&&m.temper>62)says.push(T.hotAd[l]);if(!says.length)says.push(T.plainAd[l])
 return {says:[T.ready(tall,l),...says.map(s=>s+'.')],silent:good(m,low)<45?low:'none'}
}
const open=(c:Career,i:number)=>{const y=c.state!,h=y.market[i];return h&&{y,h,t:y.talks?.[h.id],by:h.by??{k:'dealer' as const,hurry:20,why:0}}}
const talk=(c:Career,h:Horse):Talk=>(c.state!.talks??={})[h.id]??={ask:h.paid,n:0}
export function sight(c:Career,i:number,l:Lang=tongue()):Sight|undefined{
 const o=open(c,i);if(!o)return
 const {h,t,by}=o,a=advert(mountOf(h.record??recordless),h.grade,l),list=T.reasons[by.k][by.hurry>50?'hurry':'calm']
 return {title:T.sellerName[by.k][l],says:a.says,gap:T.gap[a.silent][l],seller:by.k,reason:list[by.why%list.length][l],asks:h.paid,tried:!!t?.tried,...(t?{talk:t}:{})}
}
const recordless={traits:{power:50,scope:50,care:50,courage:50,temper:50,stamina:50,stride:50},training:{strength:50,suppleness:50,rideability:50,technique:50},trust:50} as HorseRecord

// --- Asking, reading, looking inside ----------------------------------------------------
const honest:Record<T.Seller,number>={dealer:.3,rider:.62,breeder:.85,family:.9}
const roll=(c:Career,h:Horse,what:string)=>dice(c.state!.seed,'market '+what,stamp(c.season,c.state!.week-c.state!.week%4),h.id)
export type Told={say:string,found?:Flaw}
const find=(t:Talk,f:Flaw|undefined):Flaw|undefined=>{if(f)t.found=f;return f}
export function ask(c:Career,i:number,l:Lang=tongue()):Told|undefined{
 const o=open(c,i);if(!o)return
 const t=talk(c,o.h),f=o.h.flaw?.k,r=roll(c,o.h,'ask'),n=r(),d=r()
 // A family does not hide it. It has never had the vet. A dealer who changes the
 // subject has often something to hide, and sometimes only a dealer's habit.
 t.asked??=f?o.by.k==='family'&&['legs','wind','old'].includes(f)?'unaware':n<honest[o.by.k]?'tells':'dodges':o.by.k==='dealer'&&d<.25?'dodges':'clean'
 const found=t.asked==='tells'?find(t,f):undefined;return {say:T.askText(t.asked,f,l),...(found?{found}:{})}
}
const sees:Record<T.Look,Partial<Record<Flaw,number>>>={papers:{old:.7,limit:.6,shy:.5},small:{legs:.42,wind:.55,old:.55},large:{legs:.85,wind:.8,old:.75,hot:.65}}
export function papers(c:Career,i:number,l:Lang=tongue()):Told|undefined{
 const o=open(c,i);if(!o)return
 const t=talk(c,o.h),f=o.h.flaw?.k,hit=f&&roll(c,o.h,'papers')()<(sees.papers[f]??0)?f:undefined;t.papers=1;find(t,hit);return {say:T.lookText('papers',hit,l),...(hit?{found:hit}:{})}
}
// The fee of the vet: read, Allianz, small 100 to 250 euros, large with eighteen
// pictures 500 to 1,500.
export const fees={small:200,large:900} as const
export function vet(c:Career,i:number,size:'small'|'large',l:Lang=tongue()):Told|undefined{
 const o=open(c,i);if(!o||c.cash<fees[size]||o.t?.vet===size||o.t?.vet==='large')return
 const y=c.state!,t=talk(c,o.h),f=o.h.flaw?.k,hit=f&&roll(c,o.h,'vet')()<(sees[size][f]??0)?f:undefined
 c.cash-=fees[size];y.sums.vet=(y.sums.vet??0)-fees[size];t.vet=size;find(t,hit);return {say:T.lookText(size,hit,l),...(hit?{found:hit}:{})}
}

// --- Three fences ---------------------------------------------------------------------------
export type Trial={course:Course,mount:Mount,fatigue:number,tall:number}
// Lower than it can go, in front of the seller's stable. Two horses a week: the
// others are too far away.
export const most=2
export function trial(c:Career,i:number):Trial|undefined{
 const o=open(c,i);if(!o||o.t?.tried||o.t?.out||c.state!.visit||Object.values(c.state!.talks??{}).filter(t=>t.tried===stamp(c.season,c.state!.week)).length>=most)return
 const tall=clamp(Math.round((o.h.grade-15)/5)*5,95,145),y=c.state!;return {course:{...three(tall),entry:{mount:o.h.look,rider:y.rider,name:y.name,team:y.team,horse:o.h.name}},mount:mountOf(o.h.record??recordless),fatigue:0,tall}
}
// What was to be seen from the ground. What the horse did over the fences goes
// before what it is: a rail is a rail.
export function tried(c:Career,i:number,events:readonly Seen[],l:Lang=tongue()):{say:string[],qualities:T.Quality[]}|undefined{
 const o=open(c,i);if(!o)return
 const m=mountOf(o.h.record??recordless),t=talk(c,o.h),touched=events.filter(e=>e.type===Happens.Rattle||e.type===Happens.Rail).length,looked=events.filter(e=>[Happens.Look,Happens.Spook,Happens.Refusal].includes(e.type as 7)).length
 const weight=(k:T.Quality)=>Math.abs(m[k]-50)+(k==='care'&&touched&&m.care<45||k==='courage'&&looked&&m.courage<45?18:0)
 const list=qualities.filter(k=>m[k]>=60||m[k]<=40).sort((a,b)=>weight(b)-weight(a)).slice(0,2);t.tried=stamp(c.season,c.state!.week);t.seen=list
 // And how it was ridden until now. The strongest thing shows over three fences, if there is one.
 const [hand]=traits(o.h.hand)
 return {say:[...list.map(k=>T.seen[k][m[k]>50?0:1][l]),...(hand?[told(before[hand.k][hand.z>0?1:0])]:[]),...(list.length||hand?[]:[T.nothingSeen[l]]),T.unseen[l]],qualities:list}
}

// --- The price ---------------------------------------------------------------------------------
// As low as they would go: a twentieth below what they ask, a fifth if they have no
// time, and much less for something that both of you know about.
export const floorOf=(h:Horse,t:Talk)=>hundred(t.ask*(1-.05-.17*(h.by?.hurry??20)/100)*(t.found?mask({k:t.found}):1))
export type Bid={reply:T.Reply,price:number,say:string}
export function offer(c:Career,i:number,sum:number,l:Lang=tongue()):Bid|undefined{
 const o=open(c,i);if(!o||!(sum>0)||o.t?.out)return
 const {h}=o,t=talk(c,h),low=floorOf(h,t),end=(reply:T.Reply,price=h.paid):Bid=>({reply,price,say:T.offerText(reply,price,l)});sum=hundred(sum)
 if(sum>=h.paid)return end('yes')
 t.n++
 // Close enough, or they are tired of it.
 if(sum>=low&&(sum>=(low+h.paid)/2||t.n>2)){h.paid=sum;return end('yes',sum)}
 if(sum<low*.8){if(t.n>2){t.out=1;return end('gone')}return end('no')}
 if(t.last){t.out=1;return end('gone')}
 const next=hundred(Math.max(low,sum<low?h.paid-(h.paid-low)*.5:(h.paid+Math.max(sum,low))/2));if(t.n>2||next<=low){t.last=1;h.paid=Math.max(low,Math.min(h.paid,next));return end('last')}
 h.paid=next;return end('counter',next)
}

// --- The save --------------------------------------------------------------------------------------
const num=(n:unknown,a:number,b:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b,flag=(v:unknown)=>v===undefined||v===1,flaw=(v:unknown)=>T.flaws.includes(v as Flaw)
export const checkedOffer=(b:Offered)=>!!b&&T.sellers.includes(b.k)&&num(b.hurry,0,100)&&num(b.why,0,99)
export const checkedFlaw=(f:Flawed)=>!!f&&flaw(f.k)&&(f.at===undefined||num(f.at,0,1e5))&&flag(f.known)&&flag(f.out)&&flag(f.done)&&(f.ease===undefined||num(f.ease,0,1))
export const checkedTalks=(t:Talks)=>!!t&&typeof t==='object'&&Object.values(t).every(q=>!!q&&num(q.ask,0,1e9)&&num(q.n,0,99)&&(q.found===undefined||flaw(q.found))&&(q.seen===undefined||Array.isArray(q.seen)&&q.seen.every(k=>qualities.includes(k as T.Quality)))&&(q.asked===undefined||['tells','clean','dodges','unaware'].includes(q.asked))&&(q.vet===undefined||q.vet==='small'||q.vet==='large')&&(q.tried===undefined||num(q.tried,0,1e5))&&[q.papers,q.last,q.out].every(flag))
