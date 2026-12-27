// The career: the calendar week, the horses, the money, and who may ride
// where. Everything here is plain data in the save and plain functions on it,
// so a season can be played in a test without a screen.
import {counted,say,tr} from '../content/text'
import {bell,dice,horseNames,nations,pickOf} from '../content/people'
import {visit} from '../content/circuit'
import {climateOf} from '../content/climate'
import {calendar,closing,distance,inWeek,opening,places,series,showOf,type Show,type Tour} from '../content/season-plan'
import {hooks as yard} from './yard/hooks'
import type {Course} from '../content/courses'
import {levelOf,real,strongest} from '../content/strength'
import * as M from '../content/money'
import {lines,turnover,type Line,type WayKind} from '../content/season-ledger'
import {checkedRecord,checkedSlot,mountOf,recordOf,type HorseRecord,type Mount,type Slot} from '../content/horse'
import {laidNew,type Laid} from './career/laid'
import {classes,courseOf,phaseEnd,pointsOf,prizeOf,settle,sheets,stageName,standings,teamPrize,teams,through,tourPoints,stableOf,type Class,type Row,type Standing,type Team,off,toTheTime,waiting} from './contest'
import {checkedMemory,checkedPlan} from './career/saved'
import {forecast,underGlass} from './light/conditions'
import {cast,type Memory,type Who} from './career/facts'
import type {Plan} from './career/plan'
import {checkedFlaw,checkedOffer,checkedTalks,dealt,flawed,mask,offers,shown,type Flawed,type Offered,type Talks} from './career/market'
import {checkedForks,type Forked} from './career/fork'
import {back,bill,checkedHurt,checkedOff,fallen,lent,shaken,strained,worked,wound,type Hurting,type Off} from './career/harm'
import {closed} from '../content/season-setback'
import type {Again} from '../content/season-market'
import {byTheClock,older,versionOf} from './career/riding'
import {chosen,lineUp,muches,qualifierOf,type Much} from './career/weekend'
import {ahead,apart,brings,checkedFoe,choose,gone,met,week as weekOf,type Foe,type Guess} from './career/rival'
import {lineIn,seats,starts,type Seat as Place} from './career/cut'
import {checkedDrill,spent,type Drilled} from './career/training'
import {back as returned,checkedHappened,checkedLater,checkedOdds,checkedTold,handover,type Happened,type Later,type Odds,type Told} from './career/sudden'
import {checkedAsks,inSquad,judge,turn,type Asks} from './career/wishes'
import * as O from './career/owners'
import {asHolder,bonus,isFour,run} from './career/four'
import {checkedWalls,has as hasBoard,onBoard,write,type Walls} from './career/walls'
import {aged,checkedLast,type Last} from './career/last/keep'
import {checkedWays} from './career/way/keep'
import {buyer,checkedAway,handed,joins,meets,raced,type Away} from './career/again/rules'
import {checkedParis,knownIn,type Paris} from './career/start'
import {before,checkedHand,habits,pricedBy,type Hand} from './career/hand/habit'
import {checkedRecall,type Recall} from './career/recall/rules'
import {checkedCame,remember,type Came} from './career/grown/came'
import type {Evening} from './evening'
import {injured,lineups,type Lineup,newcomer,newYear,people,ranking,stamp,travelled,weather,worth,type Rank,type Sheet,type World} from './rivals'

// Ready for `grade` centimetres, able to learn up to `scope`. `good` counts
// the good rounds towards the next height. Plans: rest, work, jumping school.
export type Horse={id:number,name:string,look:number,sex:number,age:number,grade:number,scope:number,good:number,fresh:number,fit:number,plan:number,paid:number,form:string,rides:number,clear:number,wins:number,won:number,since:number,record?:HorseRecord,
 // Somebody else's. The owner pays what it costs and keeps two thirds of its
 // prizes, and it can't be sold.
 owner?:Who,
 // Your share of its prizes, where that is not a third. See web/career/wishes.ts.
 cut?:number,
 // In the market: who sells it and how much of a hurry they are in. And what it
 // hides, see web/career/market.ts.
 by?:Offered,flaw?:Flawed,
 // Bought from a dealer in the week `got`, ready for this height then. `rang` once he
 // has rung about it.
 sold?:number,got?:number,rang?:1,
 // Out until then, see web/career/harm.ts. `shaken` after a fall, until it has
 // finished a round well. `lent` if it goes back as soon as you have your own.
 hurt?:Hurting,shaken?:1,lent?:1,
 // Sent by an owner who wants something of it, see web/career/owners.ts.
 call?:O.Bond,
 // What it was ridden for at home, see web/career/training.ts.
 drill?:Drilled,
 // Ridden for somebody of the world list who is hurt, until the show is over.
 guest?:number,
 // The day he came: how strong and how fat he was and what he could jump, see
 // web/career/grown. A horse of an older save has it from the day that is opened again.
 came?:Came,
 // What it has taken on from the hands and legs of its riders, see web/career/hand.
 hand?:Hand
 // What he remembers of the fences he met with you, see career/recall.
 recall?:Recall}
// `small` is the Small Grand Prix, which shares its kind and height with another class.
export type Rec={s:number,w:number,p:string,l:number,k:Class['kind'],h:number,o:string,n:number,of:number,f:number,t:number,e:number,q:number,j?:1,c?:1,small?:1,
 // Strength of the others in this class. Not there in older saves.
 d?:number}
export type Live={i:number,horse:number,at:number,rows:Row[],me:Sheet[],carry:number,falls:Record<number,number>[],fee:number,
 // Place in the qualifier that decided the order of start, 0 without one.
 q?:number,
 // The riding it was started on, and is finished on. Not there in older saves.
 v?:number}
export type Done={rows:Row[],horse:number,place:number,prize:number,points:number,team?:number,falls:Record<number,number>[]}
// How it stood on arrival: the licence, the place in the world, height and good rounds of
// each horse, and the invitations. See web/career/opened.ts.
export type Stood={l:number,r:number,h:[id:number,grade:number,good:number][],i?:string[]}
export const stood=(c:Career):Stood=>{const y=c.state!;return {l:y.licence,r:rankOf(c),h:y.horses.map(h=>[h.id,h.grade,h.good]),...(y.invites.length?{i:y.invites.map(q=>q.show)}:{})}}
const checkedStood=(q?:Stood)=>q===undefined||int(q.l,0,3)&&int(q.r)&&Array.isArray(q.h)&&q.h.length<9&&q.h.every(h=>Array.isArray(h)&&h.length===3&&h.every(n=>int(n)))&&(q.i===undefined||Array.isArray(q.i)&&q.i.every(s=>text(s,40)))
export type Visit={
 // The day on which you fell. No more starts on it.
 fell?:number,
 show:string,season:number,from:string,horses:number[],line:Lineup,called?:1,done:(Done|null)[],next:number,live?:Live,
 // The line before Sunday counts. Not there in visits from before there was one.
 cut?:1,
 // What the way there, the boxes and the entries have cost so far.
 paid?:number,
 // Ridden for the prizes of today. A weekend that was begun before ends on the old ones,
 // see `former` in web/contest.ts, and pays no tax.
 pay?:2,was?:Stood,
 // What nobody saw coming, see web/career/sudden.ts, and what came of it: a class that
 // is cancelled, the order of start turned round, a horse without a shoe, and one that
 // is sold when the show is over.
 odd?:Happened,off?:number,turn?:1,bare?:number,sale?:{h:number,n:number,to:number},
 // How much of it is ridden, nothing for everything, and the warm-ups: day,
 // horse, goals met and goals set.
 much?:Much,
 // The first weekend of the career, and that its first round was taken off the list, see
 // web/career/start.ts. Not there in older saves.
 first?:1,struck?:1,
 warm?:{day:number,h:number,n:number,of:number}[]}
export type Goal={k:string,n:number,l?:number,done?:1}
export type Sponsor={name:string,trade:string,week:number,podium:number,starts:number,until:number,seen:number}
export type Winner={w:number,p:string,l:number,c:string,i:number,n:string,t:string,h:string}
export type Season={s:number,rank:number,points:number,starts:number,wins:number,top3:number,clear:number,prize:number,cash:number,world:[string,string,number][],tours:Record<Tour,[string,string,number][]>,finals:Record<string,[string,string,string][]>,teams:string[],goals:number,best?:Rec,acc?:Record<string,number>}
export type State={v:1,seed:number,name:string,team:string,rider:number,
 // Strength of the other riders, 0 to 110. A save from before there was one has
 // only `hard`, 0 to 2, and levelOf of content/strength.ts reads that. `mute` is
 // the week until which nothing is said about it.
 hard:number,level?:number,mute?:number,week:number,horses:Horse[],works:Record<string,number>,gone:{name:string,look:number,rides:number,wins:number,won:number,why:string,
 // The place where it was led out of the ring for the last time, and the seasons it was here.
 p?:string,s?:[number,number],
 // And how it goes, for whoever rides it now.
 hand?:Hand,
 // Who that is, and how it stands between you and them.
 away?:Away}[],nextHorse:number,market:Horse[],world:World,p:number[],tours:Record<Tour,Record<number,number[]>>,rep:number,licence:number,visit?:Visit,past?:Visit,log:Rec[],goals:Goal[],sponsors:Sponsor[],offer?:Sponsor,invites:{show:string,why:string}[],books:Season[],duels:Record<number,[number,number]>,news:Winner[],honours:Record<string,[string,string,string,number]>,
 // Who won the Grand Prix of each show, year by year, see web/career/walls.ts. Not there in
 // older saves.
 walls?:Walls,finals:Record<string,[string,string,string][]>,medals:[number,number,number],titles:{s:number,what:string,p:string,o:string,n:number}[],sums:Record<string,number>,was:number,review?:1|2,started:number,open?:number,yard?:Slot,
 // What happened, what is planned, which horses of the market were looked at, and
 // the horses that were promised to somebody during a show.
 // From which show on the new courses of a venue count.
 laid?:Laid,
 // The table of content/money.ts is in force and the player knows. `floor` is how
 // far the bank waits for a debt from before it. `half` is a horse of which half
 // was sold, or of which you bought only half (`mine`), `worn` the horses that started tired this week, `dealer` a week on
 // other people's horses, `paid` every line of the account of last week.
 table?:2,floor?:number,half?:{h:number,paid:number,mine?:1},worn?:number[],dealer?:1,paid?:{what:Line,sum:number,h?:number}[],
 // What has been asked, seen and offered for the horses of the market.
 talks?:Talks,
 // You are out yourself, and how many of your horses teach children now.
 hurt?:Off,school?:number,
 // The dealer wants a horse back that he sold you: which, for how much, and why. Or
 // a breeder asks for a young one of the yard, which has a name and no box.
 again?:{h:number,n:number,k:Again,name?:string},
 // The rival, the ones before, and how the last meetings with everybody else went.
 odd?:Odds,later?:Later[],told?:Told[],
 // What was asked on a Sunday evening and what you said, see web/career/fork.ts.
 forks?:Forked[],
 foe?:Foe,foes?:number[],near?:Record<number,[number,number]>,guess?:Guess,
 // What the owner, the federation and a firm want this season.
 asks?:Asks,
 // Somebody has a horse for you, and who has rung before.
 call?:O.Call,calls?:O.Calls,
 // The last shows that were chosen for horses, see web/career/last.
 last?:Last[],
 // The first evening in Paris, if this career began after it.
 paris?:Paris,
 // What has come true and was shown on that evening, see career/way/rules.ts.
 ways?:string[],
 memory?:Memory,plan?:Plan,looked?:number[],heard?:string[],deals?:{h:number,price:number,to:Who}[]}
export type Career={season:number,cash:number,places:Record<string,number>,owned?:string[],state?:State}

const clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n)),whole=Math.round,tenth=(n:number)=>Math.round(n*10)/10
export const sexes=['mare','gelding','stallion']
export const plans=[tr`Rest`,tr`Flatwork and gallops`,tr`Jumping at home`]
export const buildOf=(h:{look:number})=>h.look%3
const named:[string,number][]=[['Thalia',0],['Orion',1],['Sienna',0],['Selene',0],['Mistral',1],['Vesper',1]]
export const federation=(team:string)=>say(nations[team].country)
export const start=12000
// Prize money of single rides from before there was a career. It helps the
// start along without buying the finished horse on the first day.
export const carried=(cash=0)=>clamp(Math.round(cash/10)*10,0,40000)
// Where the bank stops. A debt from before the table of content/money.ts is
// waited for until it is paid.
export const limitOf=(c:Career)=>Math.min(M.limit,c.state?.floor??(c.state?.table||c.cash>=M.limit?0:c.cash-1000))

export function newHorse(id:number,look:number,season:number,more:Partial<Horse>={}):Horse{
 return {id,name:named[look][0],look,sex:named[look][1],age:8,grade:125,scope:160,good:0,fresh:100,fit:62,plan:0,paid:0,form:'',rides:0,clear:0,wins:0,won:0,since:season,...more}
}
// Its character, genes and health. A horse from before there were records gets
// one made from what is known of it, always the same.
export const recordFor=(y:State,h:Horse):HorseRecord=>h.record??yard.record?.(y,h)??recordOf(h,y.seed)
// Whoever has come since the last look is written down as he stands there.
export const noted=(c:Career)=>remember(c.state!.horses,h=>recordFor(c.state!,h),now(c))
// The horse that a ride gets: its record, and what is wrong with it once it shows.
// The years are not in the record: they are taken off here.
export const bodyOf=(y:State,h:Horse):Mount=>{const m=aged(flawed(mountOf(recordFor(y,h)),h.flaw),h.age);return h.shaken?shaken(m):m}
// Can't start in this week: what the career knows of, and what the yard writes
// into the record.
export const absent=(y:State,h:Horse,at:number)=>!!(h.hurt&&h.hurt.until>at)||!!recordFor(y,h).health.hurts?.some(q=>q.until>at)
export type Setup={name:string,team:string,rider:number,look:number,horse:string,hard:number,level?:number,seed:number}
export function found(o:Setup,cash=0,owned?:string[],places:Record<string,number>={},paris?:Evening):Career{
 const world=people(o.seed,[o.name]),blank=()=>({bronze:{},silver:{},gold:{}})
 const y:State={v:1,seed:o.seed,name:o.name,team:o.team,rider:o.rider,hard:o.hard,...(o.level===undefined?{}:{level:levelOf(o)}),week:opening,horses:[newHorse(1,o.look,1,{name:o.horse,sex:Math.floor(dice(o.seed,'sex')()*2),age:8,grade:120,scope:150})],works:{},gone:[],nextHorse:2,market:[],world,p:[],tours:blank(),rep:0,licence:0,log:[],goals:[],sponsors:[],invites:[],books:[],duels:{},news:[],honours:{},finals:{},medals:[0,0,0],titles:[],sums:{},was:0,table:2,laid:laidNew(),started:Date.now()}
 // Ride the season before, so that the lists mean something on the first day.
 for(let week=opening;week<=closing;week++){finish(y,0,week,playWeek(y,0,week));weather(world,o.seed,0,week)}
 y.news=y.news.filter(q=>q.w===closing);y.books.push(book(y,0,0));y.tours=blank();y.finals={}
 for(const q of world.riders)q.m=[0,0,0]
 newYear(world,o.seed,0,[o.name])
 if(paris){const id=knownIn(world.riders,paris,o.name);y.paris={...paris,...(id?{id}:{})}}
 y.market=market(y,1);y.goals=goalsFor(y,1)
 const c:Career={season:1,cash:cash+start,places,...(owned?{owned}:{}),state:y}
 y.was=rankOf(c);y.open=c.cash;wanted(c);noted(c)
 return c
}

// --- The lists ------------------------------------------------------------
export const now=(c:Career)=>stamp(c.season,c.state!.week)
let memo:{key:string,y:State,list:Rank[]}|undefined
export function ranks(c:Career):Rank[]{
 const y=c.state!,key=now(c)+'/'+y.p.length+'/'+y.world.riders.length+'/'+(y.p.at(-1)??0)
 if(memo?.key!==key||memo.y!==y)memo={key,y,list:ranking(y.world,now(c),y.p)}
 return memo.list
}
export const rankOf=(c:Career)=>worth(c.state!.p,now(c))?ranks(c).find(q=>q.id===0)!.place:0
// THE LIST THAT HANGS OUT. The world ranking is new on Mondays. What was won this week is not in it
// yet, so everybody keeps their place for the whole weekend, on every page of it.
export function official(c:Career):Rank[]{
 const y=c.state!,at=now(c),p=y.p.filter(q=>Math.floor(q/10000)!==at)
 return p.length===y.p.length?ranks(c):ranking(y.world,at,p)
}
export const placeOf=(c:Career)=>{const you=official(c).find(q=>!q.id);return you?.points?you.place:0}
export type Seat={id:number,points:number,starts:number,place:number}
export function tourTable(y:State,t:Tour):Seat[]{
 const rows=Object.entries(y.tours[t]).map(([id,p])=>({id:+id,starts:p.length,points:[...p].sort((a,b)=>b-a).slice(0,series[t].best).reduce((n,v)=>n+v,0),place:0})).filter(q=>q.points)
 rows.sort((a,b)=>b.points-a.points||a.starts-b.starts||a.id-b.id);rows.forEach((q,i)=>{q.place=i&&rows[i-1].points===q.points?rows[i-1].place:i+1})
 return rows
}
// The same on a day at a show, with what was ridden there: the others count it on Monday.
export function tourToday(y:State,t:Tour):Seat[]{
 const v=y.visit,s=v&&showOf(v.season,v.show);if(!v||!s)return tourTable(y,t)
 const more:Record<number,number[]>={...y.tours[t]}
 classes(s).forEach((k,i)=>{const d=v.done[i];if(k.tour===t&&d)for(const b of standings(k,d.rows)){const n=tourPoints(b.place);if(n)more[b.row.id]=[...more[b.row.id]??[],n]}})
 return tourTable({...y,tours:{...y.tours,[t]:more}},t)
}
const quotaOf=(y:State,t:Tour)=>tourTable(y,t).slice(0,series[t].places).map(q=>q.id)
export const qualified=(y:State,t:Tour)=>quotaOf(y,t).includes(0)
export const riderOf=(y:State,id:number)=>id?y.world.riders.find(q=>q.id===id):undefined
export const nameOf=(y:State,id:number)=>id?riderOf(y,id)?.n??tr`Retired`:y.name
export const teamOf=(y:State,id:number)=>id?riderOf(y,id)?.t??'':y.team
// Place within the nation, which decides who rides for the team.
export function inNation(c:Career){
 const y=c.state!,list=ranks(c).filter(q=>teamOf(y,q.id)===y.team);return 1+list.findIndex(q=>!q.id)
}

// --- Who may ride where ----------------------------------------------------
export const gates=[0,0,190,120,70,35]
export const teamShow=(s:Show)=>s.legs.includes('nations')||s.legs.includes('nationsFinal')||s.legs.includes('championship')
export const licensed=(y:State)=>y.licence>=3
export const readyFor=(y:State,cm:number)=>y.horses.some(h=>h.grade>=cm)
export const called=(c:Career,s:Show)=>teamShow(s)&&licensed(c.state!)&&rankOf(c)>0&&inNation(c)<=4&&readyFor(c.state!,s.legs.includes('championship')?160:s.level===5?155:150)
export function admission(c:Career,s:Show):{open:boolean,why:string}{
 const y=c.state!,rank=rankOf(c),tie=y.invites.find(q=>q.show===s.id)
 if(y.hurt&&y.hurt.until>stamp(c.season,s.week))return {open:false,why:closed.rider(back(y.hurt.until))}
 if(s.legs.includes('ride')||s.legs.includes('combined'))return {open:true,why:tr`Open to every rider`}
 if(called(c,s))return {open:true,why:tr`Named in the team of ${federation(y.team)}`}
 if(tie)return {open:true,why:tie.why}
 if(asHolder(c,s.id))return {open:true,why:tr`You have won the last of the four`}
 if(s.legs.includes('championship'))return {open:false,why:tr`Best four riders of each nation, on a horse ready for 1.60 m`}
 for(const t of ['bronze','silver','gold'] as const)if(s.legs.includes(t==='gold'?'worldFinal':t+'Final' as 'silverFinal')&&qualified(y,t))return {open:true,why:tr`Qualified for the ${(t==='gold'?tr`World Final`:tr`${series[t].name} Final`)}`}
 if(s.legs.includes('worldFinal'))return {open:false,why:tr`First ${series.gold.places} of the Gold Tour`}
 if(!s.level)return {open:true,why:tr`Open to every rider`}
 if(!licensed(y))return {open:false,why:tr`International licence: ${counted(3-y.licence,'more good round')} at 1.30 m or higher`}
 if(s.level===1)return {open:true,why:tr`International licence`}
 const need=gates[s.level]
 return rank&&rank<=need?{open:true,why:tr`World ranking ${need} or better`}:{open:false,why:tr`World ranking ${need} or better`}
}
export const fits=(h:{grade:number},k:Class)=>h.grade>=k.need&&(!k.upto||h.grade<=k.upto)
// Finals are for those who qualified, even when the rest of the show is open.
export function classOpen(c:Career,s:Show,k:Class):string{
 const y=c.state!
 if(k.final&&!qualified(y,k.final))return tr`First ${series[k.final].places} of the ${series[k.final].name}`
 if((k.kind==='nations'||k.kind==='championship')&&!called(c,s))return tr`Team riders only`
 if(k.upto&&!y.horses.some(h=>h.grade<=k.upto!))return tr`For horses that are not ready for more than ${metres(k.upto)}`
 if(y.visit?.show===s.id&&y.visit.off!==undefined&&classes(s)[y.visit.off]?.name===k.name)return tr`Cancelled, the ring is under water.`
 const l=k.seats||k.back?sunday(c,s):undefined
 if(k.seats&&l?.over&&!l.in)return l.you?tr`${l.seats} ride on Sunday. You are ${l.you}.`:tr`${l.seats} ride on Sunday. You have no result here.`
 if(k.back&&!(l?.over&&!l.in))return tr`For riders who are not in the Grand Prix`
 return y.horses.some(h=>fits(h,k))?'':tr`No horse ready for ${metres(k.need)}`
}
// How it stands before Sunday at the show where you are: the list, how many of it
// start, your place, 0 without one, and whether the last class for it is over.
export type Sunday={list:Place[],seats:number,you:number,in:boolean,over:boolean,left:number}
export function sunday(c:Career,s=visiting(c)):Sunday|undefined{
 const y=c.state!,v=y.visit;if(!s||!v?.cut||v.show!==s.id||v.season!==c.season)return
 const list=classes(s),l=lineIn(list);if(!l)return
 const gone=l.from.filter(j=>v.next>j),rows=(j:number)=>gone.includes(j)&&v.off!==j?boardOf(c,s,list,j):undefined,all=seats(list,l,rows),you=all.findIndex(q=>!q.id)+1
 return {list:all,seats:l.seats,you,in:you>0&&you<=l.seats,over:gone.length===l.from.length,left:l.from.length-gone.length}
}
// The class as it was ridden, by you or without you.
let kept:{world:World,at:number,rows:Map<string,Row[]>}|undefined
export function boardOf(c:Career,s:Show,list:Class[],j:number):Row[]{
 const y=c.state!,v=y.visit!,had=v.done[j]?.rows;if(had)return had
 const key=[s.id,v.season,j,levelOf(y)].join('/');if(kept?.world!==y.world||kept.at!==stamp(v.season,y.week))kept={world:y.world,at:stamp(v.season,y.week),rows:new Map()}
 let rows=kept.rows.get(key);if(!rows)kept.rows.set(key,rows=settle(list[j],sheets(y.world,s,v.season,list[j],j,v.line,y.seed,0,levelOf(y)).rows))
 return rows
}
export const metres=(cm:number)=>(cm/100).toFixed(2)+'\u00a0m'

// --- Horses ----------------------------------------------------------------
// What a horse of this age may be asked to jump. The championships of young horses
// ask 1.20 to 1.25 m at five, 1.30 to 1.35 at six and 1.40 to 1.45 at seven, and only
// the best go there, so this is the lower figure of each. After that come two years
// in which it learns to do the same every week: with 1.50 m at eight the first horse
// of a career would pay for everything in its second year. Its own scope and the
// rounds it has gone well set a lower limit for nearly every horse.
export const ripe=(age:number)=>[120,130,140,140,145,155,165][clamp(age-5,0,6)]
export const roundsFor=(grade:number)=>grade<130?2:grade<145?3:grade<150?4:grade<155?5:6
const worths:Record<number,number>={110:6,115:8,120:11,125:15,130:21,135:30,140:44,145:68,150:125,155:260,160:520,165:900}
// What a character is worth: a careful, brave, quiet horse with stamina brings up
// to a third more than another that jumps as high, its opposite up to a quarter
// less. An older horse without a record is priced by its height alone.
export function characterOf(h:Pick<Horse,'record'>):number{
 const t=h.record?.traits;return t?clamp(1+(.38*(t.care-50)+.27*(t.courage-50)+.15*(50-t.temper)+.2*(t.stamina-50)-3.3)*.022,.75,1.33):1
}
export function valueOf(h:Horse){
 const age=[1,1,1,1,1,1,1,.86,.7,.55,.4,.28,.16,.1][clamp(h.age-5,0,13)],base=worths[clamp(h.grade,110,165)]+(h.age<11?.17*Math.max(0,worths[clamp(h.scope,110,165)]-worths[clamp(h.grade,110,165)]):0)
 return whole(base*age*characterOf(h)*pricedBy(h.hand)*(h.flaw?.known||h.flaw?.out?mask(h.flaw):1)*(h.hurt?{knock:.9,strain:.7,tendon:.35,rest:.9}[h.hurt.k]:1)*10)*100
}
export const saleOf=(h:Horse)=>whole(valueOf(h)*.82/100)*100
export const fatigueOf=(h:Horse,carry=0)=>Math.round(clamp((100-h.fresh)*.008+carry,0,.85)*100)/100
export function effortOf(c:Course,tall:number,h:Horse){
 if(c.mode===1)return 4
 const n=c.g.filter(g=>g.k&&!g.alt).length
 return tenth((c.len/(c.mode===2?125:90)+n*.42)*(1+Math.max(0,tall-125)*.006)*(1.32-.5*h.fit/100))
}
// Every four weeks. A rider with a name is also shown a finished horse, and one of the
// first seventy, more often than not, a horse that is ready for 1.60 m today and costs
// what that costs.
function market(y:State,season:number,rank=0):Horse[]{
 const r=dice(y.seed,'market',season,Math.floor(y.week/4)),used=new Set([...y.horses.map(h=>h.name),...y.gone.map(h=>h.name),...y.world.riders.flatMap(q=>q.h.map(h=>h[0]))]),list:Horse[]=[],spare=[0,1,2,3,4,5].filter(k=>!y.horses.some(h=>h.look===k))
 for(let i=0;i<(rank&&rank<=120?6:5);i++){
  const free=spare.filter(k=>!list.some(h=>h.look===k)),open=spare.filter(k=>!used.has(named[k][0])),star=i===4&&open.length&&r()<.55?pickOf(r,open):-1
  const ready=i===5,made=ready&&rank<=70&&r()<.6,age=made?11+Math.floor(r()*2):star>=0||ready?9+Math.floor(r()*3):[5,6,7,8,10][i]+Math.floor(r()*2),look=star>=0?star:free.length&&r()<.7?pickOf(r,free):Math.floor(r()*6),cap=ripe(age)
  const scope=made?165:star>=0?160:ready?r()<(rank<=40?.45:.2)?165:160:clamp(Math.round((141+bell(r)*10+i)/5)*5,125,160),grade=made?160:clamp(Math.min(cap,scope)-5*Math.floor(r()*3)-(ready?5:0),110,scope)
  let name=star>=0?named[star][0]:pickOf(r,horseNames);for(let k=0;star<0&&k<200&&used.has(name);k++)name=pickOf(r,horseNames)
  used.add(name)
  const h=newHorse(-1-i,look,season,{name,sex:star>=0?named[star][1]:Math.floor(r()*2.15),age,scope,grade,fit:48+Math.floor(r()*24),fresh:100})
  list.push(h)
 }
 // Two of them are the same age, go as high and cost the same, and are nothing
 // alike. Then everybody gets a character, somebody who sells it, and a price.
 const [a,b]=[list[1],list[2]];if(a&&b)Object.assign(b,{age:a.age,scope:a.scope,grade:a.grade})
 const number=(i:number,k=0)=>-(1000+(stamp(season,y.week)*8+i)*16+k),give=(h:Horse,i:number,k=0)=>marked(recordFor(y,{...h,record:undefined,id:number(i,k)}))
 for(const [i,h] of list.entries())h.record=give(h,i)
 if(a&&b)b.record=offers(a.record!,Array.from({length:12},(_,k)=>()=>give(b,2,k)),q=>characterOf({record:q}))
 for(const [i,h] of list.entries()){if(h.age>5)h.hand=before(y.seed,season,Math.floor(y.week/4),i);const star=named.some(([n])=>n===h.name);Object.assign(h,dealt(dice(y.seed,'seller',season,y.week,i),h,star));h.paid=whole(valueOf(h)*(.93+r()*.2)/100)*100}
 if(a&&b)b.paid=whole(a.paid*(.98+r()*.04)/100)*100
 return list
}
// A horse for sale has a stronger character than one drawn by chance, or it would
// hardly matter which of them you buy: what sets it apart from a plain horse counts
// for more than half as much again.
function marked(r:HorseRecord):HorseRecord{
 // With a life in it the yard has drawn the character, and draws it wide enough.
 if(r.life)return r
 for(const k of ['care','courage','temper','stamina','stride'] as const)r.traits[k]=clamp(Math.round(50+(r.traits[k]-50)*1.6),0,100);return r
}
// The trainer sees how far a horse can go once it is within reach of it.
export const outlook=(h:Horse)=>h.scope-h.grade<=5?metres(h.scope):metres(Math.max(h.grade,h.scope-5)).slice(0,-2)+'–'+metres(Math.min(165,h.scope+5))
// What can be built at home. Each step does one plain thing for the horses.
const wish=(id:string)=>M.wishes.find(w=>w.id===id)!.cost
export type Work={id:string,name:string,does:string[],cost:number[]}
export const works:Work[]=[
 {id:'boxes',name:tr`Boxes`,does:[tr`Room for 2 horses`,tr`Room for 3 horses`,tr`Room for 4 horses`,tr`Room for 5 horses`,tr`Room for 6 horses`],cost:[7000,22000,60000,140000]},
 {id:'gallop',name:tr`Gallop track`,does:[tr`Hacking on the lanes`,tr`Grass gallop: fitness grows a quarter faster`,tr`All-weather gallop: fitness grows by half more`],cost:[16000,85000]},
 {id:'care',name:tr`Horse care`,does:[tr`Vet on call`,tr`Physiotherapist: rest gives back a fifth more`,tr`Water treadmill: rest gives back two fifths more`],cost:[24000,120000]},
 {id:'lorry',name:tr`Transport`,does:[tr`Hired lorry`,tr`Own lorry: road travel costs a third less`,tr`Air-sprung lorry: half the price, and half as tiring`],cost:[32000,150000]},
 {id:'school',name:tr`Jumping arena`,does:[tr`Sand paddock: training up to 1.25 m`,tr`Sand arena: training up to 1.40 m`,tr`Full set of fences: training up to 1.50 m`],cost:[28000,140000]},
 {id:'indoor',name:tr`Indoor school`,does:[tr`Winter work outdoors, as the weather allows`,tr`Indoor school: no fitness is lost over the winter`],cost:[wish('indoor')]},
 {id:'groom',name:tr`A second groom`,does:[tr`Tomek travels with you and does everything`,tr`One more pair of hands on the road: a horse comes home from a show as fresh as from a week on the flat`],cost:[M.hire]},
 {id:'own',name:tr`The yard`,does:[tr`Leased`,tr`Yours: no lease to pay`],cost:[wish('own')]}]
export const step=(y:State,id:string)=>y.works[id]??0
export const boxes=(y:State)=>2+step(y,'boxes')
export function build(c:Career,id:string){
 const y=c.state!,w=works.find(q=>q.id===id),price=w?.cost[step(y,id)];if(!price||c.cash<price)return false
 c.cash-=price;tally(y,'works',-price);y.works[id]=step(y,id)+1;return true
}
export function buy(c:Career,i:number){
 const y=c.state!,h=y.market[i];if(!h||housed(y)>=boxes(y)||c.cash<h.paid||y.visit||y.talks?.[h.id]?.out)return false
 c.cash-=h.paid;tally(y,'horses',-h.paid);y.market.splice(i,1);y.horses.push(brought(y,h,c.season));noted(c);return true
}
// Half of it, for what half of it costs. 0 if nobody goes halves on this horse with you.
export function halfOf(c:Career,i:number):number{
 const y=c.state!,h=y.market[i],rank=rankOf(c);return h&&!y.half&&rank&&rank<=M.partner.rank&&h.paid>=M.partner.from?whole(h.paid/200)*100:0
}
export function share(c:Career,i:number){
 const y=c.state!,h=y.market[i],sum=halfOf(c,i);if(!sum||housed(y)>=boxes(y)||c.cash<sum||y.visit||y.talks?.[h.id]?.out)return false
 c.cash-=sum;tally(y,'horses',-sum);y.market.splice(i,1);const own=brought(y,h,c.season);y.horses.push(own);y.half={h:own.id,paid:sum,mine:1};noted(c);return true
}
// From the market into your yard. It stays the horse it was: the record comes
// along, under its new number.
function brought(y:State,h:Horse,season:number):Horse{
 const id=y.nextHorse++,{by,flaw,...rest}=h,found=y.talks?.[h.id]?.found;if(y.talks)delete y.talks[h.id]
 return {...rest,id,since:season,...(by?.k==='dealer'?{sold:h.grade,got:stamp(season,y.week)}:{}),record:{...recordFor(y,h),id,name:h.name},...(h.hand?{hand:{...h.hand,came:habits.map(k=>h.hand![k])}}:{}),...(flaw?{flaw:{...flaw,at:shown(flaw.k,stamp(season,y.week),dice(y.seed,'may',id)()),...(found?{known:1 as const}:{})}}:{})}
}
// `to` is somebody of the world list who has agreed already, and null somebody who does not ride.
export function sell(c:Career,id:number,to?:number|null){
 const y=c.state!,h=y.horses.find(q=>q.id===id);if(!h||h.owner||y.horses.length<2||y.visit)return false
 const v=worthTo(y,h);if(y.half?.h===id)delete y.half
 c.cash+=v;tally(y,'horses',v);sent(c,h,to);return true
}
function sent(c:Career,h:Horse,to?:number|null){
 const y=c.state!,q=to===undefined?buyer(y,h,now(c)):undefined,id=q?.id??to;if(q)joins(q,h)
 part(y,h,'Sold',id?{away:handed(h,recordFor(y,h),id,now(c))}:{})
}
// Once for each horse that came from a dealer: when it has learned something with you, or
// when it is out what he did not say. The offer stands until the market changes.
function ring(c:Career){
 const y=c.state!,at=now(c);delete y.again
 if(y.horses.length>1)for(const h of y.horses){
  if(h.sold===undefined||h.rang||h.owner||h.hurt||y.half?.h===h.id)continue
  const bad=!!h.flaw?.out&&!h.flaw.known,grown=h.grade>=h.sold+M.again.step&&at-(h.got??0)>=M.again.weeks;if(!bad&&!grown)continue
  h.rang=1;y.again={h:h.id,k:bad?'flaw':'grown',n:whole((bad?h.paid*M.again.flaw:valueOf(h)*M.again.grown)/100)*100};return
 }
 const q=yard.sought?.(c);if(q&&dice(y.seed,'breeder',c.season,y.week)()<.3)y.again={h:q.id,n:q.n,k:'young',name:q.name}
}
// Gives it back to him. false if it is not there any more, or if it is the only one.
export function giveBack(c:Career){
 const y=c.state!,q=y.again;if(q?.k==='young'){if(y.visit)return false;delete y.again;return yard.sold?.(c,q.h,q.n)??false}
 const h=y.horses.find(h=>h.id===q?.h);if(!q||!h||y.horses.length<2||y.visit)return false
 delete y.again;c.cash+=q.n;tally(y,'horses',q.n);part(y,h,'Sold');return true
}
// A horse that belongs to somebody else is not sold. It goes back, and no money moves.
export function handBack(c:Career,id:number){
 const y=c.state!,h=y.horses.find(q=>q.id===id);if(!h?.owner||y.horses.length<2||y.visit)return false
 part(y,h,'Returned');return true
}
// What a sale brings you: half of it if somebody else owns the other half.
export const worthTo=(y:State,h:Horse)=>whole(saleOf(h)*(y.half?.h===h.id?1-M.ways.half.share:1))
function part(y:State,h:Horse,why:string,more:Partial<State['gone'][number]>={}){if(y.again?.h===h.id)delete y.again;y.horses=y.horses.filter(q=>q!==h);y.gone.push({name:h.name,look:h.look,rides:h.rides,wins:h.wins,won:h.won,why,...(h.hand?{hand:h.hand}:{}),...more})}
// Sold at the show, see web/career/sudden.ts.
export const leaves=(c:Career,h:Horse,to:number)=>sent(c,h,to)
const tally=(y:State,k:Line|'wins'|'starts'|'top3'|'clear',n:number)=>{y.sums[k]=(y.sums[k]??0)+n}

// --- Travel ----------------------------------------------------------------
const land=(id:string)=>places[id].lon<-30?0:places[id].lon>60?2:places[id].lon>30?3:1
const homeLand=(y:State)=>nations[y.team].home[1]<-30?0:1
// `road` is the lorry or the plane, `stable` the boxes or the entry of the horses,
// `cost` both together.
export type Trip={from:string,km:number,air:boolean,each:number,cost:number,road:number,stable:number,free:boolean,lift:boolean,tired:number}
export function trip(c:Career,s:Show,horses:number):Trip{
 const y=c.state!,last=y.past&&y.past.season===c.season?showOf(c.season,y.past.show):undefined
 const tour=last&&s.week-last.week<=2&&land(last.place)===land(s.place)&&(land(s.place)!==homeLand(y)||distance(places[last.place],places[s.place])<travelled(nations[y.team].home,s.place))
 const km=tour?distance(places[last!.place],places[s.place]):travelled(nations[y.team].home,s.place)
 const air=tour?km>4200:land(s.place)!==homeLand(y)||km>4200
 const own=air?0:step(y,'lorry'),each=air?2400+km*.24:km*M.figures.more[0]
 // Five-star shows bring the horses in themselves, four-star shows pay half.
 // The federation pays half for riders who do not hold the licence yet, and for its
 // squad abroad.
 const share=(s.level===5||called(c,s)?0:s.level===4||!licensed(y)?.5:s.level&&inSquad(y,c.season)?M.asks.squad:1)
 // Nobody is left at home for want of money: a neighbour has room on the lorry.
 // Beyond a day's drive there is a share of the diesel to pay.
 const full=M.journey(km,horses,air,own,share),lift=!s.level&&!air&&c.cash<Math.min(full,M.ways.dealer.below),road=lift?Math.min(full,whole(Math.max(0,km-M.nearby)*M.figures.more[0]*horses/10)*10):full,stable=called(c,s)?0:stableOf(s)*horses
 return {from:tour?places[last!.place].city:nations[y.team].yard,km,air,each:whole(each),cost:road+stable,road,stable,lift,free:s.level===5||called(c,s),tired:air?9:Math.min(12,whole(km/(own>1?340:170)))}
}

// --- A week at a show ------------------------------------------------------
// The riders at a show of this week. The list is the same before and after the journey.
export function lineOf(c:Career,s:Show):Lineup{
 const y=c.state!,team=called(c,s),line=lineups(y.world,y.seed,c.season,y.week,ranks(c),team?y.team:undefined)[s.id]
 // You take the seat of the fourth rider of your team.
 if(team){const mates=line.riders.filter(q=>teamOf(y,q)===y.team);if(mates.length>3)line.riders=line.riders.filter(q=>q!==mates[3])}
 const all=brings(y,s,line,now(c),id=>ranks(c).find(q=>q.id===id)?.place),known=y.log.length?undefined:riderOf(y,y.paris?.id??0)
 // Whoever you know from Paris is at your first show.
 if(!known)return meets(y,s,all,c.season,now(c),id=>ranks(c).find(q=>q.id===id)?.place)
 return !newcomer(known,now(c))&&!injured(known,now(c))?{...all,riders:all.riders.includes(known.id)?all.riders:[...all.riders,known.id],known:known.id}:all
}
// Why a horse has to stay at home in a week of this season, such as a mare in foal, or nothing.
export const stays=(c:Career,h:Horse,week=c.state!.week)=>yard.barred?.(week===c.state!.week?c.state!:{...c.state!,week},h,c.season)??''
export function arrive(c:Career,id:string,horses:number[],much?:Much):string{
 const y=c.state!,s=showOf(c.season,id)
 if(!s||s.week!==y.week||y.visit)return tr`This show is not on this week.`
 const gate=admission(c,s);if(!gate.open)return gate.why
 const own=y.horses.filter(h=>horses.includes(h.id)),go=own.filter(h=>!absent(y,h,now(c)));if(!go.length)return own.length?closed.horse(own[0].name,back(own[0].hurt?.until??now(c)+1)):tr`Choose at least one horse.`
 for(const h of go){const no=stays(c,h);if(no)return no}
 const t=trip(c,s,go.length);if(t.cost&&c.cash-t.cost<limitOf(c))return tr`There is not enough money to get there.`
 c.cash-=t.cost;tally(y,'travel',-t.road);tally(y,'stable',-t.stable)
 for(const h of go)h.fresh=clamp(h.fresh-t.tired,0,100)
 const team=called(c,s),line=lineOf(c,s)
 y.visit={show:s.id,season:c.season,from:t.from,horses:go.map(h=>h.id),line,...(team?{called:1 as const}:{}),done:classes(s).map(()=>null),next:0,...(lineIn(classes(s))?{cut:1 as const}:{}),paid:t.cost,pay:2,was:stood(c),...(much&&much!=='all'?{much}:{}),...(y.log.length?{}:{first:1 as const})}
 y.invites=y.invites.filter(q=>q.show!==s.id)
 return ''
}
export const visiting=(c:Career)=>{const v=c.state?.visit;return v?showOf(v.season,v.show):undefined}
export const eligible=(y:State,k:Class)=>y.horses.filter(h=>y.visit!.horses.includes(h.id)&&!h.hurt&&fits(h,k))
// Days passed at the show freshen every horse a little.
function overnight(y:State,days:number){yard.night?.(y);for(const h of y.horses)if(y.visit!.horses.includes(h.id))h.fresh=clamp(h.fresh+(step(y,'groom')?5:3)*days,0,100)}
export function skip(c:Career){
 const y=c.state!,v=y.visit;if(!v||v.live)return
 const list=classes(visiting(c)!),day=list[v.next]?.day??0;v.next++
 if(list[v.next])overnight(y,list[v.next].day-day)
}
// Which classes of this show are ridden: those a horse here may start in, and
// of them as many as were chosen on arrival.
export function mayRide(c:Career,s:Show,list=classes(s)):(i:number)=>boolean{
 const y=c.state!,v=y.visit!,can=list.map(k=>!y.hurt&&v.fell!==k.day&&!classOpen(c,s,k)&&eligible(y,k).length>0);return i=>can[i]&&chosen(list,i,v.much,q=>can[q])
}
// The others are passed over, so that a show ends with the last one that was
// yours.
export function onward(c:Career){
 const y=c.state!,v=y.visit,s=visiting(c);if(!v||!s||v.live)return
 // With each class that is passed over it is settled again who rides on Sunday.
 const list=classes(s);while(list[v.next]&&!mayRide(c,s,list)(v.next))skip(c)
}
// The class of the visit that was ridden last. The next one is not always the one after
// it, because classes are passed over in between.
export const latest=(v:Visit)=>v.done.map(d=>!!d).lastIndexOf(true)
// A national show lets a rider start who has reached the end of the overdraft.
export const feeOf=(c:Career,s:Show,k:Class)=>s.level?k.fee:clamp(k.fee,0,Math.max(0,c.cash-limitOf(c)))
export function enter(c:Career,horse:number):string{
 const y=c.state!,v=y.visit!,s=visiting(c)!,i=v.next,k=classes(s)[i],h=y.horses.find(q=>q.id===horse)
 if(v.live)return ''
 if(!k||!h||!v.horses.includes(horse)||!fits(h,k))return tr`This horse is not ready for ${metres(k?.need??0)}.`
 if(y.hurt)return closed.rider(back(y.hurt.until));if(v.fell===k.day)return closed.today();if(h.hurt)return closed.horse(h.name,back(h.hurt.until))
 const shut=classOpen(c,s,k);if(shut)return shut
 const fee=feeOf(c,s,k);if(s.level>1&&c.cash<fee||c.cash-fee<limitOf(c))return tr`Your account does not cover the entry fee.`
 c.cash-=fee;tally(y,'fees',-fee);if(v.paid!==undefined)v.paid+=fee;if(h.fresh<M.trouble.below)(y.worn??=[]).push(h.id)
 const quota=k.final?quotaOf(y,k.final).filter(id=>id):v.cut?starts(classes(s),i,v.line.riders,j=>v.off===j?undefined:boardOf(c,s,classes(s),j)):undefined
 // Only the older riding gave each build a stride of its own.
 const riding=versionOf(Array.from({length:k.stages},(_,n)=>courseOf(s,c.season,k,n).mode))
 const {rows,falls}=sheets(y.world,s,c.season,k,i,v.line,y.seed,riding===older?buildOf(h):0,levelOf(y),quota)
 const list=classes(s),to=qualifierOf(list,i),before=to===v.off?-1:to,lot=dice(y.seed,'draw',c.season,s.id,i)()
 v.live={i,horse,at:Math.floor((.25+.6*lot)*rows.length),rows,me:[],carry:0,falls,fee,v:riding}
 // The qualifier decides the order of start. If you did not ride it, the others
 // still did.
 if(before>=0){
  const q=list[before],had=boardOf(c,s,list,before),o=lineUp(rows,had,q,lot)
  v.live.rows=o.rows;v.live.at=o.at;v.live.q=o.place
 }
 else{Object.assign(v.live,ahead(v.live.rows,v.live.at,v.line.foe,lot));Object.assign(v.live,ahead(v.live.rows,v.live.at,v.line.known,lot));Object.assign(v.live,ahead(v.live.rows,v.live.at,v.line.again?.id,lot))}
 if(v.turn){v.live.rows.reverse();v.live.at=v.live.rows.length-v.live.at}
 return ''
}
export type Ticket={show:Show,cls:Class,stage:number,course:Course,horse:Horse,fatigue:number}
export function ticket(c:Career):Ticket|undefined{
 const y=c.state,v=y?.visit,l=v?.live;if(!y||!v||!l)return
 const show=visiting(c)!,cls=classes(show)[l.i],stage=l.me.length
 if(stage>=cls.stages)return
 const horse=y.horses.find(h=>h.id===l.horse)!
 return {show,cls,stage,course:courseOf(show,v.season,cls,stage),horse,fatigue:fatigueOf(horse,l.carry)}
}
// The course of a ticket, with your own pair on the start list.
export function rideOf(c:Career,t:Ticket):Course{
 const y=c.state!,at=places[t.show.place],entry={mount:t.horse.look,rider:y.rider,name:y.name,team:y.team,horse:t.horse.name}
 // The strap and the results page name the class, not the track.
 const round=stageName(t.cls,t.stage),name=[at.city,t.cls.name+(round?', '+round.toLowerCase():'')].join(' · ')
 const course=at.land?t.course:visit(t.course,at.site!,t.horse.look,at.sand,at.site===0&&t.cls.kind==='grandprix'),conditions=skyOf(c,t.show,course)??(at.site===5?underGlass(t.cls.day,t.stage):undefined)
 return {...course,...(conditions?{conditions}:{}),entry,name}
}
// The weather of a show: one draw for all its classes, from the climate of the
// place in the month of the show, so that everyone rides in the same rain. It is
// drawn again from the save each time and kept nowhere but in the replay. The horse
// feels the wet ground (web/ride/ground.ts), and tools/career/country.ts rides in such weather.
export function skyOf(c:Career,s:Show,course:Course){
 const at=climateOf(course),y=c.state!
 return at&&!at.hall?forecast(course,Math.floor(dice(y.seed,'weather',y.visit?.season??c.season,s.id)()*2**32)):undefined
}
// The class as it stands, with your rounds among the others.
export function rowsOf(y:State,l:Live):Row[]{
 const h=y.horses.find(q=>q.id===l.horse),me:Row={id:0,h:h?.name??'',r:l.me}
 return l.me.length?[...l.rows.slice(0,l.at),me,...l.rows.slice(l.at)]:l.rows
}
// Starting order of a round. A jump-off keeps the draw, the later rounds of a
// final go in reverse order of standing.
export function order(y:State,k:Class,l:Live,stage:number):Row[]{
 if(!stage)return [...l.rows.slice(0,l.at),{id:0,h:y.horses.find(q=>q.id===l.horse)?.name??'',r:l.me},...l.rows.slice(l.at)]
 const all=rowsOf(y,l),on=all.filter(q=>through(k,all,stage-1,q.id))
 return k.kind==='grandprix'||k.kind==='jumpoff'||k.kind==='bars'?on:standings(k,on,stage-1).map(q=>q.row).reverse()
}
// Best time of those who have gone, once a time decides the round.
export function chase(y:State,k:Class,l:Live,stage:number):{id:number,time:number}|undefined{
 const all=order(y,k,l,stage),ran=all.slice(0,all.findIndex(q=>!q.id))
 if((k.kind==='grandprix'||k.kind==='jumpoff')&&!stage||['nations','bars','combined'].includes(k.kind)||k.kind==='final'&&!stage||k.kind==='championship'&&stage)return
 // Where the nearest to the time wins, nobody has set a time to beat: everybody rides against the clock.
 if(k.kind==='ride'&&all.some(q=>toTheTime(q)))return
 let best:{id:number,time:number}|undefined
 for(const q of ran){const r=q.r[stage];if(!r||r[2]||r[0])continue;const t=k.kind==='phases'?r[3]!:r[1];if(!best||t<best.time)best={id:q.id,time:t}}
 return best
}
export type Ridden={status:number,score:number,time:number,tired:number,part?:number,
 // He waited for the clock between the last fence and the finish, see `waited` in contest.ts.
 waited?:boolean}
export type Verdict={cls:Class,stage:number,rows:Row[],board:Standing[],place:number,prize:number,points:number,again:boolean,teams?:Team[],team?:number,notes:string[],
 // Those of the notes that are about a rule and not about what has opened.
 rules?:string[]}
// What a round of the career adds to the achievements of the player.
export function feats(v:Verdict){
 if(v.again)return []
 const mine=v.rows.find(r=>!r.id)?.r??[],grand=v.cls.kind==='grandprix'
 return [...(grand||v.cls.kind==='final')&&v.place===1?['grandprix' as const]:[],...grand&&mine.length>1&&mine.every(r=>!r[0]&&!r[2])?['jumpoff' as const]:[],...v.cls.kind==='championship'&&v.place>0&&v.place<4?['podium' as const]:[]]
}
// The arenas where a class was finished, in single rides and in every career.
export const arenasOf=(all:Career[])=>new Set(all.flatMap(c=>[...Object.keys(c.places).map(k=>Number(k.replace(/\D/g,''))),...(c.state?.log??[]).filter(q=>q.n).map(q=>places[q.p]?.site)]).filter(n=>n!==undefined))
export function ridden(c:Career,ride:Ridden):Verdict|undefined{
 const t=ticket(c),rules:string[]=[];if(!t)return
 // Times are taken to the hundredth, as those of the others are.
 const y=c.state!,v=y.visit!,l=v.live!,late=ride.waited&&ride.status===1&&t.course.mode===2&&(l.v??older)>=byTheClock
 const q={...ride,time:whole(ride.time*100)/100,score:ride.score+(late?waiting:0)}
 const {cls,stage,horse,show,course}=t,out=q.status===1?0:q.status===6?2:1,flatwork=course.mode===1
 // Across the country the time counts by how near it is to the one allowed, see `off` in contest.ts.
 const part=course.mode===2&&(l.v??older)>=byTheClock?off(q.time,course.limit):q.part
 l.me.push([flatwork?out?60:whole((100-q.score)*15)/10:q.score,q.time,out,...(part!==undefined?[part]:[])] as Sheet)
 horse.fresh=tenth(clamp(horse.fresh-effortOf(course,cls.tall,horse),0,100));l.carry=clamp((q.tired-t.fatigue)*.5,0,.2)
 horse.rides++
 if(!out&&!flatwork){worked(horse);if(q.score<=4)delete horse.shaken}
 if(q.status===8||q.status===5)down(c,horse,cls.day,q.status===5)
 const good=!out&&q.score<=4&&!flatwork,notes:string[]=[]
 if(late){rules.push(tr`${waiting} penalties for waiting between the last fence and the finish.`);notes.push(rules[0])}
 if(!flatwork&&course.mode!==2){
  if(good){
   if(!q.score)horse.clear++
   if(cls.tall>=130&&stage===0&&y.licence<3){y.licence++;if(y.licence===3)notes.push(tr`With the international licence you can enter one-star shows.`)}
   if(cls.tall>=horse.grade-10&&horse.grade<Math.min(horse.scope,ripe(horse.age))&&(!stage||cls.kind==='nations')){horse.good++;if(horse.good>=roundsFor(horse.grade)){horse.good=0;horse.grade+=5;notes.push(tr`${horse.name} is ready for ${metres(horse.grade)}.`)}}
  }else if(out||q.score>11)horse.good=Math.max(0,horse.good-1)
 }
 horse.form=(horse.form+' '+(out?out>1?'R':'E':flatwork?whole(q.score)+'%':q.score)).trim().split(' ').slice(-6).join(' ')
 const rows=rowsOf(y,l),again=!out&&through(cls,rows,stage,0)
 if(again){
  const board=standings(cls,rows,stage)
  return {cls,stage,rows,board,place:board.find(b=>!b.row.id)!.place,prize:0,points:0,again,notes,...(cls.kind==='nations'||cls.kind==='championship'?{teams:teams(cls,rows,id=>teamOf(y,id),stage)}:{})}
 }
 return {...close(c,notes,rules),notes,...(rules.length?{rules}:{})}
}
// The show that would hear of a win in this class: the nearest one a star higher in the
// weeks after, if its door is shut today. A national Grand Prix is no reason to ring.
export function invitation(c:Career,show:Show,cls:Class):Show|undefined{
 const y=c.state!;if(cls.kind!=='grandprix'&&cls.kind!=='final'||!show.level)return
 const to=calendar(c.season).filter(s=>s.week>show.week+1&&s.week<show.week+9&&s.level===show.level+1&&!s.legs.some(q=>['championship','worldFinal','nationsFinal','ride','combined'].includes(q))&&!y.invites.some(q=>q.show===s.id)).sort((a,b)=>distance(places[a.place],places[show.place])-distance(places[b.place],places[show.place]))[0]
 return to&&!admission(c,to).open?to:undefined
}
function close(c:Career,notes:string[],rules:string[]):Verdict{
 const y=c.state!,v=y.visit!,l=v.live!,show=visiting(c)!,list=classes(show),cls=list[l.i],horse=y.horses.find(h=>h.id===l.horse)!
 const rows=settle(cls,rowsOf(y,l)),board=standings(cls,rows),mine=board.find(b=>!b.row.id)!,place=mine.place
 const side=cls.kind==='nations'||cls.kind==='championship'?teams(cls,rows,id=>teamOf(y,id)):undefined,team=side?.find(q=>q.team===y.team)?.place
 // The owner of the horse, or of the other half of it, has a share.
 const won=cls.kind==='nations'?teamPrize(cls,team??0):prizeOf(cls,board,place),prize=whole(won*(horse.owner||horse.guest?horse.cut??M.owner.share:y.half?.h===horse.id?1-M.ways.half.share:1))
 const points=pointsOf(cls,place),of=rows.length,start=l.me[0]
 if(points)y.p.push(stamp(v.season,show.week)*10000+whole(points*10))
 y.p=y.p.filter(p=>Math.floor(p/10000)>stamp(v.season,show.week)-52)
 c.cash+=prize;tally(y,'prize',prize);horse.won+=prize;if(place===1){horse.wins++;tally(y,'wins',1)}
 tally(y,'starts',1);if(place&&place<4)tally(y,'top3',1);if(!start[2]&&!start[0])tally(y,'clear',1)
 y.rep=clamp(tenth(y.rep+(place?[2,3,4.5,6,8,11][show.level]*([1,.6,.45,.3,.24,.2,.16,.13,.1,.08][place-1]??.03):-.2)*(cls.kind==='grandprix'||cls.stages>1?1:.45)*(1-y.rep/125)*.62),0,100)
 const last=l.me.at(-1)!
 y.log.push({s:v.season,w:show.week,p:show.place,l:show.level,k:cls.kind,h:cls.tall,o:horse.name,n:place,of,f:mine.total,t:cls.kind==='phases'?last[3]??last[1]:last[1],e:prize,q:points,d:levelOf(y),...(cls.stages>1&&l.me.length>1?{j:1 as const}:{}),...(!start[2]&&!start[0]?{c:1 as const}:{}),...(cls.upto?{small:1 as const}:{})})
 if(y.log.length>2500)y.log.splice(0,y.log.length-2500)
 for(const b of board){
  if(!b.row.id)continue
  const d=y.duels[b.row.id]??=[0,0];if(place&&(!b.place||place<b.place))d[0]++;else if(b.place&&(!place||b.place<place))d[1]++
 }
 // Two, three and four of the great ones in a row are paid beside the prize.
 if(place===1&&cls.kind==='grandprix'&&isFour(show.id)){
  const n=run(c),sum=bonus(n);if(n>1){c.cash+=sum;tally(y,'prize',sum);const said=tr`${['','','Two','Three','Four'][n]} of the four in a row: €${sum.toLocaleString('en-US').replace(/,/g,'\u00a0')}.`;notes.push(said);rules.push(said)}
 }
 raced(y,board,{p:show.place,w:show.week,s:v.season})
 met(y,board,{p:show.place,w:show.week,s:v.season},!rows.some(toTheTime)||cls.kind==='phases')
 for(const s of y.sponsors){s.seen++;if(place&&place<4){c.cash+=s.podium;tally(y,'sponsors',s.podium)}}
 if(place===1||cls.kind==='championship'&&place<4||cls.kind==='nations'&&team===1){
  if(['grandprix','final','championship','derby','nations'].includes(cls.kind))y.titles.push({s:v.season,what:cls.kind==='grandprix'?(show.level?['','1*','2*','3*','4*','5*'][show.level]+' Grand Prix':'National Grand Prix'):cls.name,p:show.place,o:horse.name,n:cls.kind==='nations'?1:place})
 }
 if(cls.kind==='championship'){
  if(place&&place<4)y.medals[place-1]++
  if(team&&team<4){y.medals[team-1]++;y.titles.push({s:v.season,what:'The Championship, team',p:show.place,o:horse.name,n:team})}
 }
 // Win at one level and the next one hears of it.
 const to=place&&place<=(show.level?2:0)?invitation(c,show,cls):undefined
 if(to){y.invites.push({show:to.id,why:'Invited after '+(place===1?'your win':'second place')+' in '+places[show.place].city});notes.push(tr`Invitation: ${places[to.place].city}, ${[tr`national`,'1*','2*','3*','4*','5*'][to.level]}, in week ${to.week}.`)}
 v.done[l.i]={rows,horse:horse.id,place,prize,points,falls:l.falls,...(team?{team}:{})}
 v.live=undefined;delete v.live;v.next=l.i+1
 if(list[v.next])overnight(y,list[v.next].day-cls.day)
 return {cls,stage:l.me.length-1,rows,board,place,prize,points,again:false,notes,...(side?{teams:side,team}:{})}
}

// --- The week ends ---------------------------------------------------------
type Played={show:Show,cls:Class,rows:Row[]}
function playWeek(y:State,season:number,week:number,v?:Visit):Played[]{
 const list=ranking(y.world,stamp(season,week),season?y.p:undefined),lines=apart(lineups(y.world,y.seed,season,week,list,v?.called?y.team:undefined),v),out:Played[]=[]
 for(const show of inWeek(season,week)){
  const here=v?.show===show.id,list=classes(show),boards:Row[][]=[],line=here?v!.line:lines[show.id]
  list.forEach((cls,i)=>{
   if(here&&v!.off===i)return
   const done=here?v!.done[i]:undefined
   if(done){out.push({show,cls,rows:boards[i]=done.rows});return}
   const quota=cls.final?quotaOf(y,cls.final).filter(id=>id):starts(list,i,line.riders,j=>boards[j])
   // The consolation class brings nobody any points, and is only ridden where you are.
   if(quota&&!quota.length||cls.back&&!here)return
   out.push({show,cls,rows:boards[i]=settle(cls,sheets(y.world,show,season,cls,i,line,y.seed,0,real,quota).rows)})
  })
 }
 return out
}
function finish(y:State,season:number,week:number,played:Played[]){
 const by=new Map(y.world.riders.map(q=>[q.id,q])),at=stamp(season,week)
 y.news=[]
 for(const {show,cls,rows} of played){
  const board=standings(cls,rows),first=board[0]
  for(const b of board){
   const q=by.get(b.row.id),points=pointsOf(cls,b.place)
   if(q&&points)q.p.push(at*10000+whole(points*10))
   if(cls.tour){const n=tourPoints(b.place);if(n)(y.tours[cls.tour][b.row.id]??=[]).push(n)}
   if(q&&b.place===1&&(cls.kind==='grandprix'||cls.kind==='final'))q.w++
   if(q&&cls.kind==='championship'&&b.place&&b.place<4)q.m[b.place-1]++
  }
  if(first?.place&&['grandprix','final','championship','derby','ride','combined'].includes(cls.kind))y.news.push({w:week,p:show.place,l:show.level,c:cls.kind==='grandprix'?cls.tour==='gold'?'Gold Tour':'Grand Prix':cls.name,i:first.row.id,n:nameOf(y,first.row.id),t:teamOf(y,first.row.id),h:first.row.h})
  if(first?.place&&['grandprix','final','championship','ride','combined'].includes(cls.kind))y.honours[show.id]=[nameOf(y,first.row.id),teamOf(y,first.row.id),first.row.h,season]
  if(first?.place&&hasBoard(show)&&onBoard(cls))write(y,show,{s:season,n:nameOf(y,first.row.id),t:teamOf(y,first.row.id),h:first.row.h,...(first.row.id?{}:{you:1}),...(cls.upto?{small:1}:{})})
  const key=cls.final??(cls.kind==='championship'?'championship':show.legs.includes('nationsFinal')&&cls.kind==='nations'?'nations':'')
  if(key==='championship'||key==='nations'){
   const list=teams(cls,rows,id=>teamOf(y,id)).slice(0,3);y.finals[key==='nations'?'nations':'teams']=list.map(q=>[federation(q.team),q.team,String(q.total)])
   if(key==='championship')y.finals.championship=board.slice(0,3).map(b=>[nameOf(y,b.row.id),teamOf(y,b.row.id),b.row.h])
  }else if(key)y.finals[key]=board.slice(0,3).map(b=>[nameOf(y,b.row.id),teamOf(y,b.row.id),b.row.h])
 }
 for(const q of y.world.riders)if(q.p.length>12)q.p=q.p.filter(v=>Math.floor(v/10000)>at-52)
 // A rival who follows somebody to thirty shows has more results than are ever counted.
 for(const q of y.world.riders)while(q.p.length>60)q.p.splice(q.p.reduce((n,v,i)=>v%10000<q.p[n]%10000?i:n,0),1)
}
// What the steps of the yard have cost that were built so far.
// The yard itself is not among them: it does not wear out. Nor does a groom.
export const built=(y:State)=>works.filter(w=>w.id!=='own'&&w.id!=='groom').reduce((n,w)=>n+w.cost.slice(0,step(y,w.id)).reduce((a,b)=>a+b,0),0)
// The bills of this week, line by line, and their sum.
export const billsOf=(y:State,week=y.week)=>M.bills(week,y.horses.filter(h=>!h.owner).length,y.horses.length,built(y),step(y,'own')>0,step(y,'groom')>0,dearOf(y))
// What your horses are worth above the sum that every horse is insured for. One that is lame
// stays insured for what it was worth, and of half a horse half is yours to insure.
export const dearOf=(y:State)=>y.horses.reduce((n,h)=>n+(h.owner?0:Math.max(0,valueOf({...h,hurt:undefined})-M.covered)*(y.half?.h===h.id?1-M.ways.half.share:1)),0)
export const upkeep=(y:State)=>M.total(billsOf(y))
// A rider at home teaches, a known one is paid better, and with a show in the week
// there is time for half of it.
export const lessons=(y:State,away=false)=>M.lessons(y.rep,away)
// Where the money of this year came from and went. What was not booked by the
// career was spent in the stable.
export const ledger=lines
export function accounts(c:Career):Record<string,number>{
 const y=c.state!,out:Record<string,number>={};let rest=c.cash-(y.open??c.cash)
 for(const k of ledger){out[k]=y.sums[k]??0;rest-=out[k]}
 if(y.open!==undefined)out.tack=rest
 return out
}
// What a week does to a horse: in the lorry and at the show, or at home with one of the
// three plans. A page says it before, the end of the week does it.
export function weekFor(y:State,h:Horse,plan:number,away=false):{fresh:number,fit:number}{
 const old=h.age>15,slow=(old?.8:1)*(.82+.36*h.fit/100)
 return {fresh:tenth(clamp(h.fresh+(away?step(y,'groom')?20:10:[31,20,12][plan]*[1,1.2,1.4][step(y,'care')])*slow,0,100)),
  fit:tenth(clamp(h.fit+(away?1.4:plan===0?-1.8:plan===1?4.4*[1,1.25,1.5][step(y,'gallop')]*(1-h.fit/112):1.2),25,old?80:100))}
}
// Up to what height jumping at home counts, every second week, as a good round.
export const schools=(y:State,h:Horse)=>h.grade<Math.min([125,140,150][step(y,'school')],h.scope,ripe(h.age))
export function endWeek(c:Career){
 const y=c.state!,v=y.visit
 if(v?.live)return
 y.was=rankOf(c);handover(c);noted(c)
 const played=playWeek(y,c.season,y.week,v);finish(y,c.season,y.week,played)
 weather(y.world,y.seed,c.season,y.week)
 weekOf(c,played.flatMap(({cls,rows})=>rows.some(q=>q.id===y.foe?.id)?[standings(cls,rows).find(b=>b.row.id===y.foe!.id)!.place]:[]),v&&v.done.some(d=>d)?v.line.riders.includes(y.foe?.id??-1):undefined)
 for(const h of y.horses){
  const away=v?.horses.includes(h.id),plan=h.hurt||y.dealer&&!v?0:h.plan
  Object.assign(h,weekFor(y,h,plan,away))
  if(!away&&plan===2&&schools(y,h)&&dice(y.seed,'school',c.season,y.week,h.id)()<.5){h.good++;if(h.good>=roundsFor(h.grade)){h.good=0;h.grade+=5}}
 }
 yard.week?.(y,c.season,v?.horses??[])
 const paid:NonNullable<State['paid']>=[],pay=(what:Line,sum:number,h?:number)=>{c.cash+=sum;tally(y,what,sum);paid.push({what,sum,...(h?{h}:{})})}
 pay('lessons',lessons(y,!!v));if(y.dealer&&!v)pay('rides',M.ways.dealer.sum)
 if(y.school)pay('lessons',y.school*M.school.sum)
 for(const s of y.sponsors)pay('sponsors',s.week)
 // Every bill is paid, below nothing as well: a debt costs what it costs.
 for(const b of billsOf(y))if(b.sum)pay(b.what,-b.sum)
 const due=v?.pay?M.taxOf(v.done.reduce((n,d)=>n+(d?.prize??0),0)):0;if(due)pay('tax',-due)
 // And one that nobody planned. A horse that started tired needs the vet more often.
 for(const h of y.horses)if(!h.owner){const r=dice(y.seed,'vet',c.season,y.week,h.id),{week,tired,from,to}=M.trouble;if(r()<week*(y.worn?.includes(h.id)?tired:1))pay('vet',-whole((from+(to-from)*r()**2)/10)*10,h.id)}
 const ground=v&&places[showOf(v.season,v.show)!.place],sand=ground&&(ground.sand||ground.indoor)?'sand' as const:'grass' as const
 for(const h of y.horses){const q=strained(y,h,c.season,now(c),!!y.worn?.includes(h.id),v?.horses.includes(h.id)?sand:undefined);if(q){h.hurt=q;if(!h.owner)pay('vet',-bill[q.k],h.id)}}
 delete y.worn;delete y.dealer;if(y.floor!==undefined){if(c.cash>=M.limit)delete y.floor;else y.floor=clamp(whole(c.cash)-1000,y.floor,M.limit)}
 for(const g of y.goals)if(!g.done&&progress(c,g).at>=g.n){g.done=1;pay('federation',reward(y));y.rep=clamp(tenth(y.rep+2.5),0,100)}
 // Who asked for something this season gets it, or does not. A horse that goes home
 // goes when the week is over.
 const came=judge(c,more=>{const h=newHorse(y.nextHorse++,free(y),c.season,{fit:58,...more});h.record=marked(recordFor(y,h));return h});for(const q of came.pay)pay(q.what,q.sum)
 for(const q of O.judge(c,byOwner(c)))pay(q.what,q.sum)
 // A groom who isn't paid does not wait for better days.
 if(c.cash<0)delete y.works.groom
 y.paid=paid
 if(came.goes){const h=y.horses.find(h=>h.id===came.goes);if(h)part(y,h,'Returned')}
 for(const h of y.horses)surface(y,h,now(c))
 over(c)
 y.invites=y.invites.filter(q=>showOf(c.season,q.show)!.week>y.week)
 if(v){for(const h of y.horses)if(v.horses.includes(h.id))spent(h);y.past=v;y.visit=undefined;delete y.visit}
 if(y.week>=closing)winter(c)
 else{y.week++;if(y.week%4===0){y.market=market(y,c.season,rankOf(c));delete y.talks;ring(c)};if(!y.offer)y.offer=offerFor(c)}
 mend(c);wanted(c);returned(c);O.turn(c,byOwner(c));noted(c)
}
// What the owners of web/career/owners.ts have to know of the rules here.
const byOwner=(c:Career)=>{const y=c.state!;return {ripe,value:valueOf,part:(h:Horse,why:'Returned'|'Sold')=>part(y,h,why),make:(more:Partial<Horse>)=>{const h=newHorse(y.nextHorse++,free(y),c.season,{fit:66,...more});h.record=marked(recordFor(y,h));return h}}}
// Yes or no to the owner on the telephone. false if the money is not there.
export function reply(c:Career,yes:boolean){
 const y=c.state!,{ok,pay}=O.answer(c,yes,byOwner(c));for(const q of pay){c.cash+=q.sum;tally(y,q.what,q.sum)}
 noted(c)
 return ok
}
// Asks for this season, where somebody has not asked yet. A save from before there
// were wishes hears them when it is opened.
export function wanted(c:Career){const y=c.state!;if(gone(y,now(c))){y.foe=choose(c);if(!y.foe)delete y.foe}turn(c,{open:s=>admission(c,s).open,called:s=>called(c,s)})}
const free=(y:State)=>[4,2,3,5,1,0].find(k=>!y.horses.some(h=>h.look===k))??4
// What a horse has hidden comes out in its week. From then on it is that horse.
function surface(y:State,h:Horse,now:number){
 const f=h.flaw;if(!f||f.out||now<(f.at??0))return
 f.out=1
 if(f.k==='legs'&&!h.hurt)h.hurt={k:'strain',until:now+5+Math.floor(dice(y.seed,'lame',h.id)()*3)}
 if(f.k==='limit'){h.scope=Math.max(110,h.scope-10);h.grade=Math.min(h.grade,h.scope)}
 if(f.k==='old'){h.age=Math.min(25,h.age+2);if(h.record)h.record.age=h.age}
}
export const reward=(y:State)=>M.reward(y.rep)

// --- Falls and weeks without a horse ---------------------------------------------
// The rider on the ground. The day is over, the horse looks twice from now on, and
// sometimes one of the two needs weeks.
function down(c:Career,h:Horse,day:number,crash:boolean){
 const y=c.state!,v=y.visit!,q=fallen(y,h,c.season,now(c),y.log.length*4+v.live!.me.length,crash);v.fell=day;h.shaken=1
 if(q.rider)y.hurt=q.rider
 if(q.horse&&!h.hurt){h.hurt=q.horse;if(!h.owner&&!h.guest){c.cash-=bill[q.horse.k];tally(y,'vet',-bill[q.horse.k])}}
}
// A horse that won't jump again leaves the sport in the week in which that is known,
// and stays to teach. Who has no other gets one lent in the same week.
// So does one that was led out of the ring at the last show.
function over(c:Career){
 const y=c.state!,top=Math.max(120,...y.horses.map(h=>h.grade)),led=(h:Horse)=>y.last?.find(q=>q.h===h.id&&q.done)
 for(const h of y.horses.filter(h=>h.hurt?.over||led(h))){
  const at=led(h),show=at&&showOf(at.s!,at.show!);if(y.half?.h===h.id)delete y.half
  yard.field?.(y,h,c.season);part(y,h,'Retired to the field',show?{p:show.place,s:[h.since,c.season]}:{});if(!h.owner)y.school=Math.min(M.school.most,(y.school??0)+1)
 }
 if(!y.horses.length)borrow(c,top)
 // Whoever is gone needs no line, and a show that is over is no plan.
 if(y.last){y.last=y.last.filter(q=>y.horses.some(h=>h.id===q.h));for(const q of y.last)if(q.show&&(q.s!<c.season||q.s===c.season&&(showOf(q.s!,q.show)?.week??0)<=y.week)){delete q.show;delete q.s}if(!y.last.length)delete y.last}
}
// Who is well again starts with the new week. A horse on loan goes home then.
function mend(c:Career){
 const y=c.state!,at=now(c);if(y.hurt&&y.hurt.until<=at)delete y.hurt
 for(const h of y.horses)if(h.hurt&&h.hurt.until<=at)delete h.hurt
 if(y.horses.some(h=>!h.owner&&!h.hurt))for(const h of y.horses.filter(h=>h.lent))part(y,h,'Returned')
}
// Is there one that can start within three weeks?
const soon=(c:Career)=>c.state!.horses.some(h=>!h.hurt||h.hurt.until-now(c)<=3)
function borrow(c:Career,top=Math.max(120,...c.state!.horses.map(h=>h.grade))):Horse{
 const y=c.state!
 // One on loan that has gone lame goes home for the next one.
 for(const h of y.horses.filter(h=>h.lent))part(y,h,'Returned')
 const h=newHorse(y.nextHorse++,0,c.season,{...lent(y,c.season,top),fit:70,fresh:95,owner:'valentin',lent:1});h.record=marked(recordFor(y,h));y.horses.push(h);return h
}
// The boxes hold your own horses. One on loan stands at Valentin's.
// Whoever sends you one pays for a box next door as well.
export const housed=(y:State)=>y.horses.filter(h=>!h.lent&&!h.guest&&!h.call).length

// --- The way back from nothing ------------------------------------------------
// Each is something to ride or to decide, and only there when it is needed. `n` is
// the money, `h` the horse, `i` the one of the market it is given for.
export type Way={k:WayKind,n:number,h?:number,i?:number}
export function ways(c:Career):Way[]{
 const y=c.state!,x=M.ways,out:Way[]=[],mine=y.horses.filter(h=>!h.owner);if(y.visit)return out
 if(!soon(c)&&!y.hurt)out.push({k:'loan',n:0})
 if(c.cash<x.dealer.below&&!y.hurt)out.push({k:'dealer',n:x.dealer.sum})
 if(c.cash<x.sale.below&&y.horses.length>1)for(const h of mine)out.push({k:'sale',n:worthTo(y,h),h:h.id})
 if(y.half&&c.cash>=y.half.paid*(y.half.mine?1:x.half.back))out.push({k:y.half.mine?'rest':'back',n:whole(y.half.paid*(y.half.mine?1:x.half.back)/100)*100,h:y.half.h})
 if(!y.half&&c.cash<x.half.below&&mine.length===1)out.push({k:'half',n:whole(valueOf(mine[0])*x.half.share/100)*100,h:mine[0].id})
 // The only horse for a younger one that can go as far.
 if(c.season>=x.swap.season&&c.cash<x.swap.below&&y.horses.length===1&&mine.length)for(const [i,q] of y.market.entries()){const h=mine[0],n=worthTo(y,h)-q.paid;if(q.scope>=h.scope&&q.age<h.age&&n>=worthTo(y,h)*(1-x.swap.most))out.push({k:'swap',n,h:h.id,i})}
 return out
}
// Does one of them. false if it is not there any more.
export function take(c:Career,w:Way):boolean{
 const y=c.state!,q=ways(c).find(q=>q.k===w.k&&q.h===w.h&&q.i===w.i);if(!q)return false
 switch(q.k){
  case 'dealer':y.dealer=1;return true
  case 'loan':borrow(c);return true
  case 'sale':return sell(c,q.h!)
  case 'half':y.half={h:q.h!,paid:q.n};c.cash+=q.n;tally(y,'half',q.n);return true
  case 'back':case 'rest':c.cash-=q.n;tally(y,'half',-q.n);delete y.half;return true
  case 'swap':return swap(c,q.h!,q.i!)
 }
}
// One horse for one of the market, and the difference in money. That is the only
// way in which the last horse leaves.
export function swap(c:Career,id:number,i:number):boolean{
 const y=c.state!,h=y.horses.find(q=>q.id===id),q=y.market[i];if(!h||!q||h.owner||y.visit||y.talks?.[q.id]?.out)return false
 const v=worthTo(y,h);if(c.cash+v-q.paid<Math.min(0,c.cash))return false
 c.cash+=v-q.paid;tally(y,'horses',v-q.paid);if(y.half?.h===id)delete y.half
 y.market.splice(i,1);y.horses.push(brought(y,q,c.season));part(y,h,'Sold');noted(c);return true
}
// One sentence for a career that began with other prices. Nothing after the first
// time. What was signed with a supporter stays as it was signed.
export function newPrices(c:Career):string|undefined{
 const y=c.state!;if(y.table)return
 if(c.cash<M.limit)y.floor=whole(c.cash)-1000
 y.table=2;return turnover(c.cash<M.limit)
}

// --- Goals, sponsors, winter -------------------------------------------------
export type Progress={text:string,at:number,n:number}
const mine=(c:Career)=>c.state!.log.filter(q=>q.s===c.season)
export function progress(c:Career,g:Goal):Progress{
 const y=c.state!,log=mine(c),grand=(q:Rec)=>q.k==='grandprix'||q.k==='final',l=g.l??0,name=['national','1*','2*','3*','4*','5*'][l]
 switch(g.k){
  case 'licence':return {text:tr`Earn the international licence with three good rounds at 1.30 m`,at:y.licence,n:3}
  case 'rank':{const r=rankOf(c);return {text:tr`Reach place ${l} of the world ranking`,at:r&&r<=l?1:0,n:1}}
  case 'win':return {text:tr`Win a ${name} Grand Prix`,at:log.filter(q=>grand(q)&&q.l>=l&&q.n===1).length,n:g.n}
  case 'top':return {text:tr`Finish in the first five of a ${name} Grand Prix ${(g.n>1?tr`${words[g.n]} times`:'')}`,at:log.filter(q=>grand(q)&&q.l>=l&&q.n&&q.n<6).length,n:g.n}
  case 'height':return {text:tr`Bring a horse to ${metres(l)}`,at:readyFor(y,l)?1:0,n:1}
  case 'clear':return {text:tr`Ride ${g.n} clear first rounds`,at:log.filter(q=>q.c).length,n:g.n}
  case 'country':return {text:tr`Finish a cross-country weekend without a refusal`,at:log.filter(q=>(q.k==='ride'||q.k==='combined')&&q.n&&q.f<20+(q.k==='combined'?30:0)).length,n:1}
  case 'final':return {text:tr`Qualify for the ${(l===5?tr`World Final`:tr`${series[l===1?'bronze':'silver'].name} Final`)}`,at:Number(log.some(q=>q.k==='final'&&(l===5?q.l===5:l===1?q.l===1:q.l===3))||qualified(y,l===5?'gold':l===1?'bronze':'silver')&&y.week>=series[l===5?'gold':l===1?'bronze':'silver'].final),n:1}
  case 'nation':return {text:tr`Ride for ${federation(y.team)} in the Nations Trophy`,at:log.filter(q=>q.k==='nations').length,n:1}
  case 'medal':return {text:tr`Win a medal at The Championship`,at:log.filter(q=>q.k==='championship'&&q.n&&q.n<4).length,n:1}
  default:return {text:'',at:0,n:1}
 }
}
const words=['no','one','two','three','four','five','six']
export function goalsFor(y:State,season:number):Goal[]{
 const r=dice(y.seed,'goals',season),live=worth(y.p,stamp(season,opening)),place=live?1+y.world.riders.filter(q=>worth(q.p,stamp(season,opening))>live).length:0
 const top=Math.max(...y.horses.map(h=>h.grade)),next=Math.min(160,Math.max(...y.horses.map(h=>Math.min(h.scope,ripe(h.age)))))
 const grow:Goal[]=next>top?[{k:'height',n:1,l:Math.min(next,top+15)}]:[{k:'clear',n:20}]
 if(!licensed(y))return [{k:'licence',n:3},...grow,{k:'top',n:2,l:0},{k:'country',n:1}]
 if(!place||place>200)return [{k:'rank',n:1,l:200},{k:'final',n:1,l:1},...grow,{k:'win',n:1,l:1}]
 if(place>140)return [{k:'rank',n:1,l:140},{k:'top',n:3,l:2},...grow,r()<.5?{k:'final',n:1,l:3}:{k:'country',n:1}]
 if(place>80)return [{k:'rank',n:1,l:80},{k:'final',n:1,l:3},{k:'win',n:1,l:3},...(r()<.5?grow:[{k:'nation',n:1}])]
 if(place>40)return [{k:'rank',n:1,l:40},{k:'win',n:1,l:4},{k:'nation',n:1},...grow]
 if(place>12)return [{k:'rank',n:1,l:12},{k:'top',n:3,l:5},{k:'final',n:1,l:5},{k:'medal',n:1}]
 return [{k:'rank',n:1,l:place>3?3:1},{k:'win',n:2,l:5},{k:'medal',n:1},{k:'final',n:1,l:5}]
}
const firms:[string,string][]=[['Mill Lane Feeds','feed merchants'],['Hallam and Daughter','saddlers'],['Old Ferry Bakery','bakers'],['Brook Street Forge','farriers'],['Linden Tree Vets','veterinary surgeons'],['Copse Hill Nurseries','gardeners'],['Tanyard Leather','harness makers'],['Quayside Boats','boat builders'],['Upper Field Dairy','dairy farmers'],['Harbour Row Books','booksellers']]
export function offerFor(c:Career):Sponsor|undefined{
 const y=c.state!,rung=[7,20,38,58].filter(n=>y.rep>=n).length;if(!rung||y.sponsors.length>=Math.min(2,rung))return
 const r=dice(y.seed,'firm',c.season,y.week);if(r()>.34)return
 const free=firms.filter(([n])=>!y.sponsors.some(s=>s.name===n)),[name,trade]=pickOf(r,free),k=[0,110,220,420,700][rung]*(.85+r()*.35)*M.firms
 return {name,trade,week:whole(k/10)*10,podium:whole(k*(1.4+r())/50)*50,starts:14+Math.floor(r()*8),until:c.season+(r()<.4?1:0),seen:0}
}
export function answer(c:Career,yes:boolean){const y=c.state!;if(y.offer&&yes&&y.sponsors.length<2)y.sponsors.push(y.offer);y.offer=undefined;delete y.offer;wanted(c)}
function book(y:State,season:number,cash:number,rank=0,points=0):Season{
 const at=stamp(season,closing),name=(id:number,n:number):[string,string,number]=>[nameOf(y,id),teamOf(y,id),n],log=y.log.filter(q=>q.s===season),s=y.sums
 return {s:season,rank,points,starts:s.starts??0,wins:s.wins??0,top3:s.top3??0,clear:s.clear??0,prize:s.prize??0,cash,world:ranking(y.world,at,season?y.p:undefined).slice(0,10).map(q=>name(q.id,q.points)),
  tours:{bronze:tourTable(y,'bronze').slice(0,3).map(q=>name(q.id,q.points)),silver:tourTable(y,'silver').slice(0,3).map(q=>name(q.id,q.points)),gold:tourTable(y,'gold').slice(0,3).map(q=>name(q.id,q.points))},
  finals:y.finals,teams:(y.finals.nations??[]).map(q=>q[1]),goals:y.goals.filter(g=>g.done).length,...(log.length?{best:[...log].sort((a,b)=>b.q-a.q||b.e-a.e)[0]}:{})}
}
function winter(c:Career){
 const y=c.state!,rank=rankOf(c),points=worth(y.p,now(c))
 y.books.push({...book(y,c.season,c.cash,rank,points),acc:accounts(c)});y.open=c.cash;if(y.books.length>60)y.books.splice(0,1)
 newYear(y.world,y.seed,c.season,[y.name])
 y.tours={bronze:{},silver:{},gold:{}};y.finals={};y.sums={};y.invites=[];y.sponsors=y.sponsors.filter(s=>s.until>c.season&&s.seen>=s.starts*.6).map(s=>({...s,seen:0}))
 for(const h of [...y.horses]){
  h.age++;h.fresh=100;h.fit=tenth(clamp(h.fit-(step(y,'indoor')?0:12),25,h.age>15?80:100));h.good=0;h.grade=h.age>16?Math.min(h.grade,[150,140,130][Math.min(2,h.age-17)]):h.grade
  if(h.age>19)part(y,h,'Retired to the field')
 }
 // Nobody starts a season on foot.
 if(!y.horses.length)y.horses.push(newHorse(y.nextHorse++,Math.floor(dice(y.seed,'gift',c.season)()*6),c.season+1,{name:pickOf(dice(y.seed,'gift',c.season),horseNames),age:7,grade:120,scope:145}))
 // A contract offered for the year that is over is no use to anybody.
 if(y.offer&&y.offer.until<=c.season)delete y.offer
 c.season++;y.week=opening;y.past=undefined;delete y.past;y.market=market(y,c.season,rankOf(c));delete y.talks;delete y.again;y.goals=goalsFor(y,c.season);y.review=1
 const gone=new Set(y.world.riders.map(q=>q.id));for(const list of [y.duels,y.near??{}])for(const id of Object.keys(list))if(!gone.has(+id))delete list[+id]
}

// What the trainer would say now, most pressing first.
export function advice(c:Career):string{
 const y=c.state!,best=[...y.horses].sort((a,b)=>b.grade-a.grade)[0],tired=y.horses.find(h=>h.fresh<62)
 if(c.cash<0)return tr`The account is overdrawn. The national shows close to home cost little and pay twelve places.`
 if(tired&&y.horses.length===1)return tr`${tired.name} is at ${whole(tired.fresh)} per cent. A week at home will do more than another start.`
 const cap=Math.min(best.scope,ripe(best.age)),left=roundsFor(best.grade)-best.good
 if(!licensed(y)){
  if(best.grade<130)return tr`${best.name} needs ${count(left,'more good round').toLowerCase()} at ${metres(best.grade-10)} or higher to move up to ${metres(best.grade+5)}. Four faults at most.`
  return tr`Three good rounds at 1.30 m give you the international licence. You have ${y.licence}.`
 }
 const rank=rankOf(c),rung=[2,3,4,5].find(l=>!rank||rank>gates[l])
 if(best.grade<cap)return tr`${count(left,'good round')} at ${metres(best.grade-10)} or higher and ${best.name} moves up to ${metres(best.grade+5)}.`
 if(best.grade>=best.scope&&y.horses.every(h=>h.scope<=best.scope)&&best.scope<160)return tr`${best.name} has reached the height that suits this horse. For ${(best.scope<150?'1.50 m':tr`the largest classes at 1.60 m`)} you will need another one.`
 const next=best.scope<160&&best.grade>=best.scope?[...y.horses].sort((a,b)=>b.scope-a.scope||b.grade-a.grade)[0]:undefined
 if(next&&next.scope>best.scope)return tr`${next.name} can jump more than ${best.name}`+(next.grade>=ripe(next.age)?tr`, but not before next year.`:'. '+tr`${count(roundsFor(next.grade)-next.good,'good round')} at ${metres(next.grade-10)} or higher and ${next.name} moves up to ${metres(next.grade+5)}.`)
 if(rung)return tr`World ranking ${gates[rung]} opens the ${['','','2*','3*','4*','5*'][rung]} shows. The Grand Prix brings most of the points.`
 return tr`${best.name} may jump ${metres(cap)} this year. Choose the shows that count.`
}
const count=(n:number,one:string)=>counted(n,one,one+'s',words[n]&&say(words[n][0].toUpperCase()+words[n].slice(1)))

// --- The save --------------------------------------------------------------
const int=(n:unknown,a=0,b=1e12)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b,num=(n:unknown,a=-1e12,b=1e12)=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
const text=(s:unknown,max=60)=>typeof s==='string'&&s.length<=max&&!/[<>&"\0]/.test(s)
function must(ok:unknown,why:string):asserts ok{if(!ok)throw Error('Broken career: '+why)}
const cleanSheet=(r:Sheet)=>Array.isArray(r)&&r.length>2&&r.length<5&&r.every(n=>num(n,-1,1e5))
const cleanRows=(rows:Row[])=>Array.isArray(rows)&&rows.length<80&&rows.every(q=>int(q.id)&&text(q.h)&&Array.isArray(q.r)&&q.r.length<5&&q.r.every(cleanSheet))
export function checkedState(y:State):State{
 must(y&&y.v===1&&int(y.seed)&&text(y.name,30)&&nations[y.team]&&int(y.rider,0,2)&&int(y.hard,0,2)&&(y.level===undefined||int(y.level,0,strongest))&&(y.mute===undefined||int(y.mute))&&(y.table===undefined||y.table===2)&&(y.floor===undefined||num(y.floor,-1e6,0))&&(!y.half||int(y.half.h)&&num(y.half.paid,0)&&(y.half.mine===undefined||y.half.mine===1))&&(y.again===undefined||int(y.again.h)&&num(y.again.n,0)&&['grown','flaw','young'].includes(y.again.k)&&(y.again.name===undefined||text(y.again.name)))&&(y.worn===undefined||Array.isArray(y.worn)&&y.worn.every(n=>int(n)))&&(y.dealer===undefined||y.dealer===1)&&(y.talks===undefined||checkedTalks(y.talks))&&(y.hurt===undefined||checkedOff(y.hurt))&&(y.school===undefined||int(y.school,0,M.school.most))&&(y.paid===undefined||Array.isArray(y.paid)&&y.paid.every(q=>lines.includes(q.what)&&num(q.sum)&&(q.h===undefined||int(q.h))))&&int(y.week,opening,closing),'rider')
 const horse=(h:Horse)=>int(h.id,-9)&&text(h.name,40)&&int(h.look,0,5)&&int(h.sex,0,2)&&int(h.age,4,25)&&int(h.grade,100,165)&&int(h.scope,100,165)&&int(h.good,0,9)&&num(h.fresh,0,100)&&num(h.fit,0,100)&&int(h.plan,0,2)&&num(h.paid,0)&&text(h.form)&&int(h.rides)&&int(h.wins)&&int(h.clear)&&num(h.won)&&(h.owner===undefined||cast.includes(h.owner))&&(h.cut===undefined||num(h.cut,0,1))&&(h.by===undefined||checkedOffer(h.by))&&(h.flaw===undefined||checkedFlaw(h.flaw))&&(h.sold===undefined||int(h.sold,100,165))&&(h.got===undefined||int(h.got))&&(h.rang===undefined||h.rang===1)&&(h.hurt===undefined||checkedHurt(h.hurt))&&(h.shaken===undefined||h.shaken===1)&&(h.drill===undefined||checkedDrill(h.drill))&&(h.hand===undefined||checkedHand(h.hand))&&(h.recall===undefined||checkedRecall(h.recall))&&(h.guest===undefined||int(h.guest,1))&&(h.lent===undefined||h.lent===1)&&(h.call===undefined||O.checkedBond(h.call))
 must(Array.isArray(y.horses)&&y.horses.length>0&&y.horses.length<=7&&y.horses.every(horse)&&Array.isArray(y.market)&&y.market.every(horse)&&int(y.nextHorse),'horses')
 must(y.world&&Array.isArray(y.world.riders)&&y.world.riders.length>100&&y.world.riders.length<600&&y.world.riders.every(q=>int(q.id,1)&&text(q.n)&&nations[q.t]&&num(q.s,0,100)&&Array.isArray(q.h)&&q.h.length&&q.h.every(h=>text(h[0])&&num(h[1])&&num(h[2]))&&Array.isArray(q.p)&&q.p.every(p=>int(p))),'world list')
 must(Array.isArray(y.p)&&y.p.every(p=>int(p))&&y.tours&&['bronze','silver','gold'].every(t=>y.tours[t as Tour]&&Object.values(y.tours[t as Tour]).every(a=>Array.isArray(a)&&a.every(n=>num(n)))),'points')
 must(num(y.rep,0,100)&&int(y.licence,0,3)&&Array.isArray(y.log)&&y.log.every(q=>int(q.s)&&int(q.w)&&places[q.p]&&text(q.o)&&num(q.f)&&num(q.t)&&num(q.e)&&int(q.n)),'results')
 must(Array.isArray(y.goals)&&Array.isArray(y.sponsors)&&y.sponsors.every(s=>text(s.name)&&num(s.week))&&Array.isArray(y.invites)&&Array.isArray(y.books)&&y.duels&&Array.isArray(y.news)&&y.honours&&Array.isArray(y.titles)&&Array.isArray(y.medals)&&y.sums&&Array.isArray(y.gone)&&y.gone.every(g=>g.hand===undefined||checkedHand(g.hand))&&y.works&&works.every(w=>int(y.works[w.id]??0,0,w.cost.length)),'records')
 const visit=(v?:Visit)=>!v||!!showOf(v.season,v.show)&&Array.isArray(v.horses)&&(v.fell===undefined||int(v.fell,0,9))&&(v.cut===undefined||v.cut===1)&&(v.paid===undefined||num(v.paid,0))&&(v.pay===undefined||v.pay===2)&&checkedStood(v.was)&&(v.odd===undefined||checkedHappened(v.odd))&&(v.off===undefined||int(v.off,0,9))&&(v.turn===undefined||v.turn===1)&&(v.bare===undefined||int(v.bare))&&(v.sale===undefined||int(v.sale.h)&&int(v.sale.to)&&num(v.sale.n,0))&&v.line&&Array.isArray(v.line.riders)&&int(v.next,0,9)&&Array.isArray(v.done)&&v.done.every(d=>!d||cleanRows(d.rows))&&(v.first===undefined||v.first===1)&&(v.struck===undefined||v.struck===1)&&(v.much===undefined||muches.includes(v.much))&&(v.warm===undefined||Array.isArray(v.warm)&&v.warm.length<40&&v.warm.every(q=>int(q?.day,0,6)&&int(q.h)&&int(q.of,0,9)&&int(q.n,0,q.of)))&&(!v.live||int(v.live.i,0,9)&&int(v.live.at,0,99)&&(v.live.q===undefined||int(v.live.q,0,99))&&(v.live.v===undefined||int(v.live.v,older,99))&&cleanRows(v.live.rows)&&v.live.me.every(cleanSheet)&&y.horses.some(h=>h.id===v.live!.horse))
 // A later version may move a show to another week. The rider is then at home
 // in that week, with everything won so far.
 const {visit:v,past:p,invites,yard,horses,market,memory,plan,looked,heard,deals,asks,foe,foes,near,odd,later,forks,told:heardOf,call,calls,guess,walls,last:lastOnes,paris,ways:trueOnes,...rest}=y,wasTrue=checkedWays(trueOnes),evening=checkedParis(paris),ends=checkedLast(lastOnes),board=checkedWalls(walls),rung=O.checkedCalls(calls),rings=O.checkedCall(call,horse),want=checkedAsks(asks),other=checkedFoe(foe),odds=checkedOdds(odd),due=checkedLater(later),asked=checkedForks(forks),news=checkedTold(heardOf),shelf=checkedSlot(yard),told=checkedMemory(memory),year=checkedPlan(plan,(plan as Plan|undefined)?.season??0),own=({record,came,...h}:Horse):Horse=>{const kept=checkedRecord(record),day=checkedCame(came);return {...h,...(kept?{record:kept}:{}),...(day?{came:day}:{})}},on=(q?:Visit)=>q&&!!showOf(q.season,q.show),seat=(q:Visit):Visit=>{
  // National shows had three classes once. The fourth came in as the third. Star
  // shows got their last one later.
  const list=classes(showOf(q.season,q.show)!),at=list.findIndex(k=>k.upto||k.back);if(at<0||!Array.isArray(q.done)||q.done.length!==list.length-1)return q
  return {...q,done:[...q.done.slice(0,at),null,...q.done.slice(at)],next:q.next>at?q.next+1:q.next,...(q.live&&q.live.i>=at?{live:{...q.live,i:q.live.i+1}}:{})}
 },kept={...rest,gone:rest.gone.map(({away,...g})=>{const w=checkedAway(away,checkedRecord);return {...g,...(w?{away:w}:{})}}),horses:horses.map(own),market:market.map(own),...(shelf?{yard:shelf}:{}),...(told?{memory:told}:{}),...(evening?{paris:evening}:{}),...(board?{walls:board}:{}),...(year?{plan:year}:{}),...(want?{asks:want}:{}),...(Array.isArray(guess)&&guess.length===3&&guess.every(n=>num(n,0,999))?{guess}:{}),...(rung?{calls:rung}:{}),...(rings?{call:'h' in rings?{...rings,h:own(rings.h)}:rings}:{}),...(other?{foe:other}:{}),...(odds?{odd:odds}:{}),...(due?{later:due}:{}),...(asked?{forks:asked}:{}),...(ends?{last:ends}:{}),...(wasTrue?{ways:wasTrue}:{}),...(news?{told:news}:{}),...(Array.isArray(foes)&&foes.every(n=>int(n,1))?{foes}:{}),...(near&&Object.values(near).every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>num(n,0,99)))?{near}:{}),...(Array.isArray(looked)?{looked:looked.filter(n=>int(n,0,9))}:{}),...(Array.isArray(heard)?{heard:heard.filter(t=>text(t,40)).slice(-160)}:{}),...(Array.isArray(deals)&&deals.every(d=>int(d?.h)&&num(d.price,0)&&cast.includes(d.to))?{deals}:{}),invites:invites.filter(q=>calendar(1).some(s=>s.id===q.show)),...(on(v)?{visit:seat(v!)}:{}),...(on(p)?{past:seat(p!)}:{})} as State
 must(visit(kept.visit)&&visit(kept.past),'show')
 return kept
}
export {classes,phaseEnd}
export type {Class,Tour,Show}
