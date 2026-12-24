// Somebody rings about a horse. A rider whose results are better than his horse is
// noticed in this sport, and an owner sends a better one: not as a present, but with a
// day by which something has to have come of it.
//
//   merit(y)         how good the last results are, and how far the best horse goes
//   calling(c)       the offer that is open, as a page shows it
//   terms(c)         what is asked of the horses that came like this
//   answer(c,yes)    takes the horse, or does not. For a sale: buys it, or lets it go
//
// `turn` makes an offer and `judge` settles, when a week ends. Only web/career.ts calls
// them and hands over what this file has to know of its rules.
import {dice,horseNames,pickOf} from '../../content/people'
import {closing} from '../../content/season-plan'
import {badText,getText,goodText,houses,loseText,newsText,patrons,paysText,saleText,seenText,standText,terms as kinds,wantText,type End,type Patron,type Term,type Words} from '../../content/season-owners'
import {tongue,type Lang} from '../../content/season-weekend'
import {asks,called as sums} from '../../content/money'
import type {Line} from '../../content/season-ledger'
import {stamp,takes} from '../rivals'
import type * as K from '../career'

// What stands behind a horse that somebody sent: who, what is asked, `by` which week it
// has to be there, from which week it counts. `kept` once it was reached, `n` for `top`
// and `shows`, `tall` for `ready`, `l` the stars of the Grand Prix, `price` for a sale.
export type Bond={who:Patron,k:Term,from:number,by:number,n:number,tall?:number,l?:number,price?:number,kept?:1}
// An offer on the table. `sale` is the day on which a horse in your yard is sold.
export type Call={h:K.Horse,until:number,seen:{n:number,of:number,horse:string,scope:number}}|{sale:number,until:number}
export type Calls={at:number,
 // Those who were let down, and the week from which they might ring again.
 cross?:Partial<Record<Patron,number>>,had?:Patron[],
 news?:{at:number,who:Patron,end:End|'took'|'let',h:number,horse:string,sum?:number}[]}
type Rules={ripe:(age:number)=>number,make:(more:Partial<K.Horse>)=>K.Horse,value:(h:K.Horse)=>number,part:(h:K.Horse,why:'Returned'|'Sold')=>void}

// --- Who is noticed ---------------------------------------------------------------------
// The last fourteen classes in a ring, of a rider with a licence and half a season behind him. In the first quarter of one of them is a result
// that people see. Fences in the country are another sport to those who own jumpers.
const looks=14,least=22
export const apart=26,open=3                     // weeks between two offers, weeks for an answer
export function merit(y:K.State):{n:number,of:number,share:number,horse?:K.Horse}{
 const list=y.log.filter(q=>!['ride','combined'].includes(q.k)).slice(-looks),n=list.filter(q=>q.n&&q.n<=Math.max(1,Math.ceil(q.of/4))).length
 return {n,of:list.length,share:list.length?n/list.length:0,horse:[...y.horses].filter(h=>!h.lent&&!h.guest).sort((a,b)=>b.scope-a.scope||b.grade-a.grade)[0]}
}
// Better than the horse: nearly half of the results count, and no horse in the yard goes
// where the first of the world ride. A year in which they come to nothing, and the
// telephone is quiet.
export const wanted=(y:K.State)=>{const q=merit(y);return y.log.length>=least&&y.licence>2&&q.share>=sums.share&&!!q.horse&&q.horse.scope<sums.high}

export function turn(c:K.Career,o:Rules):void{
 const y=c.state!,now=stamp(c.season,y.week),q=y.calls
 if(y.call){if(y.call.until>now)return;if('sale' in y.call)return;answer(c,false,o)}
 if(y.visit||y.hurt||y.week<4||y.week>closing-6||q&&now-q.at<apart||y.horses.some(h=>h.call&&!h.call.kept)||y.horses.filter(h=>h.call).length>1||y.horses.length>5||!wanted(y))return
 const r=dice(y.seed,'owner',c.season,y.week);if(r()>.3)return
 const m=merit(y),best=m.horse!,top=Math.max(...y.horses.map(h=>h.grade)),free=patrons.filter(p=>!(q?.cross?.[p]!>now))
 // Philippa is the one you know. After her whoever has not rung yet.
 const who=!q?.had?.length&&free.includes('philippa')?'philippa':[...free].sort((a,b)=>times(q,a)-times(q,b)||(r()<.5?-1:1))[0];if(!who)return
 const h=houses[who],age=h.age[0]+Math.floor(r()*(h.age[1]-h.age[0]+1)),scope=Math.max(Math.min(165,best.scope+5),h.scope[0]+5*Math.floor(r()*((h.scope[1]-h.scope[0])/5+1))),grade=Math.min(scope,o.ripe(age),top+h.step)
 if(scope<=best.scope)return
 const used=new Set([...y.horses,...y.gone,...y.market].map(p=>p.name)),names=h.names.filter(n=>!used.has(n)),name=names.length?pickOf(r,names):pickOf(r,horseNames)
 const horse=o.make({name,sex:r()<.45?0:1,age,scope,grade,owner:'philippa'})
 // One side that is good, a second one, and the flaw that is told.
 const t=horse.record!.traits;for(const k of h.good)t[k]=Math.max(t[k],64+Math.floor(r()*18));t[h.bad[0]]=h.bad[1]+Math.floor(r()*8)-4
 // A day in the winter is no day: then it is the last show of that year.
 const by=now+h.weeks,w=by%52,end=w>=closing?by-w+closing-1:w<9?by-w-52+closing-1:by,years=Math.floor(end/52)-c.season,level=Math.max(0,...y.log.slice(-looks).map(p=>p.l))
 horse.call={who,k:h.wants,from:now,by:end,n:h.wants==='top'?3:h.wants==='shows'?Math.max(4,Math.round((end-now)/4.4)):1,
  ...(h.wants==='ready'?{tall:Math.max(grade,Math.min(scope,o.ripe(age+years),grade+10))}:{}),...(h.wants==='top'?{l:Math.max(1,level)}:{}),
  ...(h.wants==='shows'?{price:Math.round(o.value(horse)*sums.price/500)*500}:{})}
 y.call={h:horse,until:now+open,seen:{n:m.n,of:m.of,horse:best.name,scope:best.scope}};y.calls={...y.calls,at:now}
}
const times=(q:Calls|undefined,p:Patron)=>q?.had?.filter(x=>x===p).length??0

// --- How far it is ----------------------------------------------------------------------
const mine=(y:K.State,h:K.Horse,from:number)=>y.log.filter(q=>q.o===h.name&&stamp(q.s,q.w)>=from)
export function reached(y:K.State,h:K.Horse):number{
 const b=h.call!,list=mine(y,h,b.from)
 return b.k==='ready'?h.grade:b.k==='top'?list.filter(q=>(q.k==='grandprix'||q.k==='final')&&q.l>=b.l!&&q.n>0&&q.n<6).length:new Set(list.map(q=>stamp(q.s,q.w))).size
}
const done=(y:K.State,h:K.Horse)=>reached(y,h)>=(h.call!.k==='ready'?h.call!.tall!:h.call!.n)

// The end of a week. What was reached, what was not, and the money that comes of it.
export function judge(c:K.Career,o:Rules):{what:Line,sum:number}[]{
 const y=c.state!,now=stamp(c.season,y.week),pay:{what:Line,sum:number}[]=[],last=y.calls?.news?.filter(q=>q.at>=now-1);if(y.calls){if(last?.length)y.calls.news=last;else delete y.calls.news}
 if(y.call&&'sale' in y.call&&(y.call.until<=now||!y.horses.some(h=>h.id===(y.call as {sale:number}).sale)))pay.push(...answer(c,false,o).pay)
 for(const h of [...y.horses]){
  const b=h.call;if(!b||b.kept)continue
  if(b.k!=='shows'&&done(y,h)){b.kept=1;h.cut=asks.fair;tell(y,now,b.who,'kept',h);continue}
  if(now<b.by)continue
  // Nobody loses a horse because it was lame, or because he was, or his only one.
  if(h.hurt||y.hurt||y.horses.length<2){b.by=now+8;continue}
  if(done(y,h)){y.call={sale:h.id,until:now+2};continue}
  tell(y,now,b.who,'lost',h);(y.calls!.cross??={})[b.who]=now+104;o.part(h,'Returned');if(b.who==='dekkers')takes(y.world,'valentin',h)
 }
 return pay
}
const tell=(y:K.State,at:number,who:Patron,end:NonNullable<Calls['news']>[number]['end'],h:K.Horse,sum?:number)=>{(y.calls??={at}).news=[...y.calls.news??[],{at,who,end,h:h.id,horse:h.name,...(sum?{sum}:{})}]}

// --- Yes or no -----------------------------------------------------------------------------
export type Answered={ok:boolean,pay:{what:Line,sum:number}[]}
export function answer(c:K.Career,yes:boolean,o:Pick<Rules,'part'>):Answered{
 const y=c.state!,q=y.call,now=stamp(c.season,y.week),no:Answered={ok:false,pay:[]};if(!q||y.visit&&yes)return no
 if('sale' in q){
  const h=y.horses.find(h=>h.id===q.sale),b=h?.call;if(!h||!b){delete y.call;return no}
  if(yes){
   if(c.cash<b.price!)return no
   delete y.call;delete h.call;delete h.owner;delete h.cut;h.paid=b.price!;tell(y,now,b.who,'bought',h,b.price);return {ok:true,pay:[{what:'horses',sum:-b.price!}]}
  }
  delete y.call;const sum=Math.round(b.price!*sums.tenth/100)*100;tell(y,now,b.who,'sold',h,sum);o.part(h,'Returned');return {ok:true,pay:[{what:'rides',sum}]}
 }
 delete y.call;const b=q.h.call!;if(!yes){tell(y,now,b.who,'let',q.h);return {ok:true,pay:[]}}
 y.horses.push(q.h);y.calls={...y.calls!,had:[...y.calls?.had??[],b.who]};tell(y,now,b.who,'took',q.h);return {ok:true,pay:[]}
}

// --- What a page shows ------------------------------------------------------------------------
const words=(h:{name:string,sex:number},b:Bond):Words=>({horse:h.name,mare:!h.sex,n:b.n,week:b.by%52,season:Math.floor(b.by/52),...(b.tall?{tall:b.tall}:{}),...(b.l!==undefined?{level:b.l}:{}),...(b.price?{sum:b.price}:{})})
export type Shown={who:string,from:string,horse:K.Horse,seen:string,good:string[],bad:string,wants:string,brings:string,loses:string,pays:string,weeks:number}|{who:string,horse:K.Horse,sale:string,sum:number}
export function calling(c:K.Career,l:Lang=tongue()):Shown|undefined{
 const y=c.state!,q=y.call;if(!q)return
 if('sale' in q){const h=y.horses.find(h=>h.id===q.sale);return h?.call?{who:houses[h.call.who].name,horse:h,sale:saleText(words(h,h.call),l),sum:h.call.price!}:undefined}
 const {h}=q,b=h.call!,p=houses[b.who],w=words(h,b),mare=!h.sex
 return {who:p.name,from:p.is[l],horse:h,seen:seenText(q.seen,l),good:p.good.map(k=>goodText(k,mare,l)),bad:badText(p.bad[0],mare,l),wants:wantText(b.k,w,l),brings:getText(b.k,w,l),loses:loseText(b.who,w,l),pays:paysText(l),weeks:q.until-stamp(c.season,y.week)}
}
// In the same form as the other wishes of the season, for the list of them.
export type Owed={id:string,who:string,wants:string,stands:string,reward:string,clash:null}
export const owed=(c:K.Career,l:Lang=tongue()):Owed[]=>c.state!.horses.filter(h=>h.call&&!h.call.kept).map(h=>{const b=h.call!,w=words(h,b);return {id:'call'+h.id,who:houses[b.who].name,wants:wantText(b.k,w,l),stands:standText(b.k,reached(c.state!,h),w,l),reward:getText(b.k,w,l),clash:null}})
export const news=(c:K.Career,l:Lang=tongue()):string[]=>{const y=c.state!,now=stamp(c.season,y.week);return (y.calls?.news??[]).filter(q=>q.end!=='took'&&q.end!=='let'&&(q.at>=now-1||y.week<3&&q.at>=now-7)).map(q=>newsText(q.who,q.end as End,{horse:q.horse,mare:false,n:0,week:0,season:0,...(q.sum?{sum:q.sum}:{})},l))}
// Whose horse it is, for a page that shows one.
export const ownerName=(h:Pick<K.Horse,'call'>)=>h.call&&houses[h.call.who].name

// --- From a save --------------------------------------------------------------------------------
const int=(n:unknown,a=0,b=1e9)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
export const checkedBond=(b:Bond)=>!!b&&patrons.includes(b.who)&&kinds.includes(b.k)&&int(b.from)&&int(b.by)&&int(b.n,1,60)&&(b.tall===undefined||int(b.tall,100,165))&&(b.l===undefined||int(b.l,0,5))&&(b.price===undefined||int(b.price))&&(b.kept===undefined||b.kept===1)&&(b.k!=='ready'||b.tall!==undefined)&&(b.k!=='top'||b.l!==undefined)&&(b.k!=='shows'||b.price!==undefined)
export function checkedCall(q:unknown,horse:(h:K.Horse)=>boolean):Call|undefined{const c=q as {h:K.Horse,sale:number,until:number,seen:{n:number,of:number,horse:string,scope:number}};try{return c&&int(c.until)&&(int(c.sale)||horse(c.h)&&checkedBond(c.h.call!)&&int(c.seen.n)&&int(c.seen.of)&&typeof c.seen.horse==='string'&&int(c.seen.scope))?c:undefined}catch{return}}
export function checkedCalls(q:unknown):Calls|undefined{const c=q as Calls;return c&&int(c.at)&&(c.had===undefined||Array.isArray(c.had)&&c.had.every(p=>patrons.includes(p)))&&(c.cross===undefined||Object.entries(c.cross).every(([k,v])=>patrons.includes(k as Patron)&&int(v)))&&(c.news===undefined||Array.isArray(c.news)&&c.news.every(n=>int(n.at)&&patrons.includes(n.who)&&int(n.h)&&typeof n.horse==='string'))?c:undefined}
