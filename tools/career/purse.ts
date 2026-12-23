// The table of content/money.ts in the place of the money rules of
// web/career.ts, without changing those: every action of the career is done
// with borrowed money, and then the account is set to what the new table says.
// Only for tools/career/play.ts. The lines that web/career.ts needs are the
// same sums in the same places.
import {dice,nations} from '../../content/people'
import {places,showOf,type Show} from '../../content/season-plan'
import * as M from '../../content/money'
import * as K from '../../web/career'
import {classes,prizeOf,teamPrize,type Class} from '../../web/contest'
import {travelled} from '../../web/rivals'
import {rules,type Till} from '../../web/career/plan'
import type {Rules} from '../../web/career/desk'

export function purseOf(s:Show,k:Class):number{
 const p=M.purses[s.level],x=M.special
 if(k.kind==='championship')return x.championship
 if(k.kind==='nations')return s.legs.includes('nationsFinal')?x.nationsFinal:s.level===5?x.nations5:x.nations3
 if(k.kind==='final')return x[({bronze:'bronze',silver:'silver',gold:'world'} as const)[k.final!]]
 if(k.kind==='bars')return x.bars[s.level]
 if(k.kind==='ride')return x.ride
 if(k.kind==='combined')return x.combined
 if(k.kind==='derby')return Math.round(p[2]*x.derby)
 if(k.kind==='grandprix')return s.legs.includes('gold')?x.gold:p[2]
 if(s.legs.includes('championship'))return x.speed
 return k.kind==='speed'?p[0]:p[1]
}
const wild=(s:Show)=>!!places[s.place].land
const start=(s:Show,k:Class)=>wild(s)?40:s.level?0:M.starts[k.kind==='speed'?0:k.kind==='grandprix'?2:1]
const stable=(s:Show,horses:number)=>horses*(wild(s)||!s.level?M.figures.box[0]:M.entries[s.level])
// The way there by the new prices, and the box or the entry of each horse.
export type Fare=K.Trip&{road:number,stable:number}
export function fare(c:K.Career,s:Show,horses:number):Fare{
 const y=c.state!,t=K.trip(c,s,horses),share=t.free?0:s.level===4||!K.licensed(y)?.5:1,full=M.journey(t.km,horses,t.air,K.step(y,'lorry'),share),lift=!s.level&&!t.air&&c.cash<full
 const road=lift?0:full,box=K.called(c,s)?0:stable(s,horses)
 return {...t,cost:road+box,lift,road,stable:box}
}
export const till:Till={
 trip:fare,fee:start,limit:M.limit,
 week:(y,week,horses,_,away)=>M.lessons(y.rep,away)-M.total(M.bills(week,horses,horses,built(y)))}

export type Line='prize'|'lessons'|'rides'|'sponsors'|'federation'|'half'|'wages'|'lease'|'feed'|'farrier'|'vet'|'cover'|'upkeep'|'road'|'stable'|'starts'|'horses'|'works'|'wishes'
export type Account=Partial<Record<Line,number>>
// What the steps of the yard have cost that were built so far.
export const built=(y:K.State)=>K.works.reduce((n,w)=>n+w.cost.slice(0,K.step(y,w.id)).reduce((a,b)=>a+b,0),0)
// The rules of web/career.ts with an account of what each line brought and
// cost, and with the new table if asked for.
export type Bank=Rules&{
 table:'old'|'new',till:Till,years:Account[],low:number
 poor(c:K.Career):void                                    // before a week: what somebody without money does
 wishes:string[],half?:{h:number,paid:number},halves:number,dealer:number,catch:number,visits:number,swaps:number}

// `theirs` tells which horses belong to somebody else. Their owner pays for them.
// `lets` is a rider who parts with the only horse when the money runs out.
export function bank(kind:'old'|'new',seed:number,theirs:(h:K.Horse)=>boolean=()=>false,lets=false):Bank{
 const book=():Account=>b.years.at(-1)!,put=(line:Line,n:number)=>{if(n)book()[line]=Math.round((book()[line]??0)+n)}
 const pay=(c:K.Career,line:Line,n:number)=>{n=Math.round(n);c.cash+=n;put(line,n);b.low=Math.min(b.low,c.cash)}
 const note=<X>(c:K.Career,line:Line,does:()=>X):X=>{const had=c.cash,x=does();put(line,c.cash-had);b.low=Math.min(b.low,c.cash);return x}
 // Does something with a full purse and puts the old account back.
 const lent=<X>(c:K.Career,does:()=>X):X=>{const had=c.cash;c.cash=1e7;const x=does();c.cash=had;return x}
 const sums=(c:K.Career,season:number)=>c.season===season?c.state!.sums:c.state!.books.at(-1)!.acc??{}
 let working=false,worn=new Set<number>()
 const deals:Pick<Rules,'buy'|'sell'|'build'|'answer'>={buy:(c,i)=>note(c,'horses',()=>K.buy(c,i)),sell:(c,h)=>note(c,'horses',()=>K.sell(c,h)),build:(c,id)=>note(c,'works',()=>K.build(c,id)),answer:K.answer}
 const b:Bank=kind==='old'?{
  ...deals,table:'old',till:rules,years:[{}],low:0,wishes:[],halves:0,dealer:0,catch:0,visits:0,swaps:0,poor(){},
  arrive:(c,id,h)=>note(c,'road',()=>K.arrive(c,id,h)),enter:(c,h)=>note(c,'starts',()=>K.enter(c,h)),
  ridden(c,r){const y=c.state!,was=y.sums.sponsors??0,had=c.cash,v=K.ridden(c,r),firms=(y.sums.sponsors??0)-was;put('sponsors',firms);put('prize',c.cash-had-firms);return v},
  endWeek(c){
   const season=c.season,was={...c.state!.sums};K.endWeek(c);const now=sums(c,season)
   for(const [k,l] of [['lessons','lessons'],['sponsors','sponsors'],['federation','federation'],['keep','lease']] as const)put(l,(now[k]??0)-(was[k]??0))
   b.low=Math.min(b.low,c.cash);if(c.season>season)b.years.push({})
  }}:{
  ...deals,table:'new',till,years:[{}],low:0,wishes:[],halves:0,dealer:0,catch:0,visits:0,swaps:0,
  arrive(c,id,horses){
   const s=showOf(c.season,id)!,t=fare(c,s,horses.length);if(t.cost&&c.cash-t.cost<M.limit)return 'Your account cannot cover the journey.'
   const said=lent(c,()=>K.arrive(c,id,horses));if(said)return said
   pay(c,'road',-t.road);pay(c,'stable',-t.stable)
   if(!s.level&&!wild(s)&&c.cash<M.ways.ride.below){b.catch+=M.ways.ride.most;pay(c,'rides',M.ways.ride.fee*M.ways.ride.most)}
   return ''
  },
  enter(c,h){
   const s=K.visiting(c)!,k=classes(s)[c.state!.visit!.next],fee=k?start(s,k):0;if(c.cash-fee<M.limit)return 'Your account does not cover the entry fee.'
   const said=lent(c,()=>K.enter(c,h));if(said)return said
   const q=c.state!.horses.find(q=>q.id===h)!;if(q.fresh<M.trouble.below)worn.add(h)
   c.state!.visit!.live!.fee=fee;pay(c,'starts',-fee);return ''
  },
  ridden(c,r){
   const y=c.state!,s=K.visiting(c)!,l=y.visit!.live!,i=l.i,h=y.horses.find(q=>q.id===l.horse)!,season=c.season,was=y.sums.sponsors??0
   const v=lent(c,()=>K.ridden(c,r));if(!v||v.again)return v
   const k={...v.cls,purse:purseOf(s,v.cls)},prize=k.kind==='nations'?teamPrize(k,v.team??0):prizeOf(k,v.board,v.place),mine=Math.round(prize*(theirs(h)?M.owner.share:b.half?.h===h.id?M.ways.half.share:1))
   h.won+=mine-v.prize;y.log.at(-1)!.e=mine;y.visit!.done[i]!.prize=mine;y.sums.prize=(y.sums.prize??0)+mine-v.prize
   pay(c,'prize',mine);pay(c,'sponsors',((sums(c,season).sponsors??0)-was)*M.firms)
   return {...v,prize:mine}
  },
  poor(c){
   const y=c.state!,x=M.ways;working=c.cash<x.dealer.below
   if(c.cash<x.sale.below&&y.horses.length>1){const out=y.horses.filter(h=>!theirs(h)).sort((a,b)=>K.valueOf(b)-K.valueOf(a))[0];if(out)deals.sell(c,out.id);if(out&&b.half?.h===out.id)b.half=undefined}
   if(lets&&c.season>=x.swap.season&&c.cash<x.swap.below&&y.horses.length===1&&!b.half&&!theirs(y.horses[0])){
    const h=y.horses[0],worth=K.saleOf(h),i=y.market.map((q,i)=>({q,i})).filter(({q})=>q.scope>=h.scope&&q.age<h.age&&q.paid<worth*x.swap.most).sort((a,b)=>b.q.scope-a.q.scope||a.q.paid-b.q.paid)[0]?.i
    if(i!==undefined){b.swaps++;note(c,'horses',()=>{const had=c.cash,paid=y.market[i].paid;c.cash=1e7;K.buy(c,i);K.sell(c,h.id);c.cash=had+worth-paid})}
   }
   if(c.cash<x.half.below&&y.horses.length===1&&!b.half){const h=y.horses[0],n=Math.round(K.valueOf(h)*x.half.share/100)*100;b.half={h:h.id,paid:n};b.halves++;pay(c,'half',n)}
   if(b.half&&!y.horses.some(h=>h.id===b.half!.h))b.half=undefined
   if(b.half&&c.cash>b.half.paid*x.half.back*1.8){pay(c,'half',-Math.round(b.half.paid*x.half.back/100)*100);b.half=undefined}
   // Whoever has built everything goes on wishing.
   if(K.works.every(w=>K.step(y,w.id)===w.cost.length))for(const w of M.wishes)if(!b.wishes.includes(w.id)&&c.cash>w.cost*1.4+60000){b.wishes.push(w.id);pay(c,'wishes',-w.cost)}
  },
  endWeek(c){
   const y=c.state!,season=c.season,week=y.week,away=!!y.visit,rep=y.rep,had={...y.sums},done=y.goals.filter(g=>g.done).length,horses=y.horses.filter(h=>!theirs(h)).map(h=>h.id),all=y.horses.length
   working&&=!away;if(working)for(const h of y.horses)h.plan=0
   lent(c,()=>K.endWeek(c))
   const now=sums(c,season),over=c.season>season,goals=(over?y.books.at(-1)!.goals:y.goals.filter(g=>g.done).length)-done
   pay(c,'lessons',M.lessons(rep,away));if(working){b.dealer++;pay(c,'rides',M.ways.dealer.sum)}
   for(const q of M.bills(week,horses.length,all,built(y)+M.wishes.filter(w=>w.id==='indoor'&&b.wishes.includes(w.id)).reduce((n,w)=>n+w.cost,0),b.wishes.includes('own')))pay(c,q.what,-q.sum)
   for(const w of M.wishes)if(w.week&&b.wishes.includes(w.id))pay(c,'wages',-w.week)
   for(const id of horses){const r=dice(seed,'vet',season,week,id);if(r()<M.trouble.week*(worn.has(id)?M.trouble.tired:1)){b.visits++;pay(c,'vet',-Math.round((M.trouble.from+(M.trouble.to-M.trouble.from)*r()**2)/10)*10)}}
   pay(c,'sponsors',((now.sponsors??0)-(had.sponsors??0))*M.firms);for(let i=0;i<goals;i++)pay(c,'federation',M.reward(rep))
   worn=new Set();working=false
   if(over){y.books.at(-1)!.cash=c.cash;y.open=c.cash;b.years.push({})}
  }}
 return b
}
export const roadHome=(c:K.Career,s:Show)=>travelled(nations[c.state!.team].home,s.place)
