// Everybody of the yard who is not in a box of the career: mares in foal,
// youngsters up to four, and those who have retired to the field. With them the
// laboratory, the register of names, and what the board in the tack room says.
// It is kept in the career's `yard` as {v:1,...}. The career owns its horses,
// its money and its calendar. This file only asks for them.
import {bell,dice,horseNames,pickOf} from '../../content/people'
import {barredFrom,most,prices,reason} from '../../content/yard/breeding'
import {stallions,type Stallion} from '../../content/yard/stallions'
import {fillies} from '../../content/yard/names'
import {recordOf} from '../../content/horse'
import {checkedLooks} from '../../content/wardrobe'
import type {Career,Horse,State} from '../career'
import {clamp,moment,seasonOf,sound,temper,tenth,weekOf,write,type Life,type Moment,ageOf} from './life'
import {anyGenes,carries,coatOf,lociOf,oddsOf,read,sheetOf,write as writeGenes} from './genes'
import {birth,bookAt,chanceOf,cover,indexOf,inSeason,nightOf,outcome,papersOf,parentOf,portrait,riskOf,sexOf,shown,sireIn,twins,twoOf,waysOf,type Book,type Carrying,type News,type Night,type Parent,type Way} from './foal'
import {heredity} from '../../content/yard/stallions'
import {ageAt,heightOf,learned,matured,open,ripeAt,teach} from './growth'
import {inbreeding,keyOf,mareKey,markOf,nameOf,parentsOf,type Register} from './pedigree'
import {keep,lifeOf} from './record'
import {ill} from './health'
import {observe} from './week'

// `miss`: nobody was there when it was born. 1 because you left them to it, 2
// because you were at a show, 3 because you had gone for coffee.
export type Young={id:number,name:string,life:Life,since:Moment,paid:number,lent?:1,miss?:1|2|3}
// One that was sold and whose people write. What is needed for a letter and no
// more: `of` is how high it will go and its five tempers.
export type Sold={id:number,name:string,sex:number,born:Moment,at:Moment,seed:number,of:number[],sent:number}
export type Letter=[at:Moment,kind:string,name:string,sold:number,read:0|1]
// `end` is known from the first day and told when its time has come. `seen`
// means that the vet has seen a heartbeat. `lent`: another mare carries it.
// `two`: there were two of them, and you wanted to wait. `saw` are the hours of
// these eleven months that you have had, by bits, see web/yard/waiting.ts.
// `sex`: you asked. `by`: who is there at night.
export type Due={mare:number,c:Carrying,way:Way,end:[news:News,at:Moment,why:string],seen?:1,lent?:1,two?:1,saw?:number,sex?:1,by?:Watch}
export type Watch='you'|'camera'|'alone'
export type Old={id:number,name:string,life:Life,since:Moment,of:[rides:number,wins:number,won:number]}
export type Told=[at:Moment,what:string,name:string,...more:(string|number)[]]
export type Shelf={v:1,young:Young[],due:Due[],old:Old[],lab:Record<string,Moment>,names:Register,news:Told[],owe:number,cam?:Moment,sold?:Sold[],post?:Letter[]}

// --- The save --------------------------------------------------------------------------
export const empty=():Shelf=>({v:1,young:[],due:[],old:[],lab:{},names:{},news:[],owe:0})
const num=(n:unknown,a:number,b:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=a&&n<=b
const word=(s:unknown,max=48):s is string=>typeof s==='string'&&s.length<=max&&!/[<>&"\0]/.test(s)
const list=<T>(v:unknown,ok:(q:T)=>boolean,max:number):T[]=>Array.isArray(v)?(v as T[]).filter(q=>{try{return ok(q)}catch{return false}}).slice(-max):[]
const table=<T>(v:unknown,ok:(q:T,k:string)=>boolean):Record<string,T>=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v as Record<string,T>).filter(([k,q])=>{try{return word(k)&&ok(q,k)}catch{return false}})):{}
const time=(n:unknown)=>num(n,-52*40,52*400)
// A broken part costs that part and nothing else.
export function checkedShelf(v:unknown):Shelf{
 const q=(v&&typeof v==='object'?v:{}) as Partial<Shelf>
 return {v:1,
  young:list<Young>(q.young,y=>num(y.id,1,1e9)&&word(y.name,40)&&sound(y.life)&&time(y.since)&&num(y.paid,0,1e8),most.young+4),
  due:list<Due>(q.due,d=>num(d.mare,1,1e9)&&word(d.c.sire)&&time(d.c.at)&&num(d.c.seed,-1e12,1e12)&&!!read(d.c.genes)&&num(d.c.frame,0,5)&&['natural','chilled','frozen'].includes(d.way)&&['empty','lost','foal'].includes(d.end[0])&&time(d.end[1])&&word(d.end[2]),most.due),
  old:list<Old>(q.old,o=>num(o.id,1,1e9)&&word(o.name,40)&&sound(o.life)&&time(o.since)&&Array.isArray(o.of)&&o.of.length===3&&o.of.every(n=>num(n,0,1e12)),most.old),
  lab:table<Moment>(q.lab,time),
  names:table<Register[string]>(q.names,r=>Array.isArray(r)&&r.length===3&&r.every(s=>word(s))),
  news:list<Told>(q.news,n=>Array.isArray(n)&&time(n[0])&&word(n[1])&&word(n[2])&&n.slice(3).every(a=>typeof a==='number'?Number.isFinite(a):word(a)),40),
  owe:num(q.owe,0,1e7)?q.owe:0,
  ...(time(q.cam)?{cam:q.cam}:{}),
  ...(q.sold?{sold:list<Sold>(q.sold,o=>num(o.id,1,1e9)&&word(o.name,40)&&num(o.sex,0,2)&&time(o.born)&&time(o.at)&&num(o.seed,-1e12,1e12)&&num(o.sent,0,3)&&Array.isArray(o.of)&&o.of.length===6&&o.of.every(n=>num(n,0,200)),24)}:{}),
  ...(q.post?{post:list<Letter>(q.post,o=>Array.isArray(o)&&o.length===5&&time(o[0])&&word(o[1])&&word(o[2],40)&&num(o[3],1,1e9)&&num(o[4],0,1),24)}:{})}
}
// What came later than the first version costs only itself when it is broken.
function mended<T extends Due|Young>(q:T):T{
 const d=q as Partial<Due&Young>
 if(d.saw!==undefined&&!num(d.saw,0,63))delete d.saw
 if(d.by!==undefined&&!['you','camera','alone'].includes(d.by))delete d.by
 if(d.miss!==undefined&&![1,2,3].includes(d.miss))delete d.miss
 return q
}
const good=new WeakSet<object>()
export function shelfOf(y:Pick<State,'yard'>):Shelf{
 const had=y.yard;if(had&&good.has(had))return had as unknown as Shelf
 const s=checkedShelf(had);s.due.forEach(mended);s.young.forEach(mended);good.add(s);y.yard=s as unknown as State['yard'];return s
}

// --- Who is who ----------------------------------------------------------------------------
type Y=State
export const now=(c:Career):Moment=>moment(c.season,c.state!.week)
const tell=(s:Shelf,at:Moment,what:string,name:string,...more:(string|number)[])=>{s.news.push([at,what,name,...more]);if(s.news.length>40)s.news.shift()}
export type Anyone={id:number,name:string,life:Life,where:'box'|'field'|'young'}
export function find(y:Y,id:number,at:Moment):Anyone|undefined{
 const h=y.horses.find(q=>q.id===id);if(h)return {id,name:h.name,life:lifeOf(y,h,at),where:'box'}
 const s=shelfOf(y),o=s.old.find(q=>q.id===id);if(o)return {id,name:o.name,life:o.life,where:'field'}
 const f=s.young.find(q=>q.id===id);return f&&{id,name:f.name,life:f.life,where:'young'}
}
export const everybody=(y:Y,at:Moment):Anyone[]=>[...y.horses.map(h=>h.id),...shelfOf(y).old.map(q=>q.id),...shelfOf(y).young.map(q=>q.id)].map(id=>find(y,id,at)!)
// The life of a horse in a box is stored in its record. Elsewhere it is stored here.
export function store(y:Y,id:number,l:Life,at:Moment){
 const h=y.horses.find(q=>q.id===id);if(h){keep(y,h,l,at);return}
 const s=shelfOf(y),q=s.old.find(q=>q.id===id)??s.young.find(q=>q.id===id);if(q)q.life=l
}
// Everybody who stands here has papers, whether or not a foal has asked for them
// yet. Without the mare's own nobody would be warned of a relative.
export const papers=(y:Y,season:number):Register=>{
 const s=shelfOf(y),own:Register={},at=moment(season,y.week);for(const h of y.horses){const l=lifeOf(y,h,at);own[keyOf(h.id)]=[h.name,l.sire,l.dam]}for(const q of [...s.old,...s.young])own[keyOf(q.id)]=[q.name,q.life.sire,q.life.dam]
 return papersOf(y.seed,season,{...own,...s.names})
}
const enrol=(s:Shelf,q:{id:number,name:string,life:Life})=>{s.names[keyOf(q.id)]=[q.name,q.life.sire,q.life.dam]}
const tally=(y:Y,k:string,n:number)=>{y.sums[k]=(y.sums[k]??0)+n}
const pay=(c:Career,n:number,k='horses')=>{c.cash-=n;tally(c.state!,k,-n)}
// The weeks of the field are paid when the career hands its account over.
export function settleUp(c:Career):number{const s=shelfOf(c.state!),n=Math.round(s.owe);if(n){pay(c,n,'keep');s.owe=0}return n}

// --- Mares ------------------------------------------------------------------------------------
export const dueOf=(y:Y,id:number)=>shelfOf(y).due.find(d=>d.mare===id)
const footOf=(y:Y,id:number,at:Moment)=>shelfOf(y).young.find(q=>q.life.dam===keyOf(id)&&!q.lent&&at-q.life.born<26&&!q.life.diary.some(e=>e[2]==='wean'))
// Whether a mare may go to a show. The FEI says no after the fourth month and
// with a foal at foot.
export function barred(y:Y,id:number,at:Moment):''|'infoal'|'foal'{
 const d=dueOf(y,id);if(d&&!d.lent&&d.seen&&at-d.c.at>=barredFrom)return 'infoal'
 return footOf(y,id,at)?'foal':''
}
export function mayCover(c:Career,id:number):string{
 const y=c.state!,at=now(c),q=find(y,id,at);if(!q)return 'mare'
 const a=ageOf(q.life,at),foot=footOf(y,id,at)
 return q.life.sex!==0?'mare':a<4?'young':a>22?'old':dueOf(y,id)?'full':!inSeason(at)?'season':foot&&at-foot.life.born<2?'soon':ill(q.life,at)?'ill':shelfOf(y).due.length>=most.due||shelfOf(y).young.length+shelfOf(y).due.length>=most.young?'room':''
}
// The stallions of this year, and the player's own.
export type Suitor={key:string,name:string,fee:number,ways:Way[],stallion?:Book['list'][number],own?:number}
export function suitors(c:Career):Suitor[]{
 const y=c.state!,at=now(c),book=bookAt(y.seed,c.season).list.map(s=>({key:s.key,name:s.name,fee:s.fee,ways:waysOf(s,c.season),stallion:s}))
 return [...everybody(y,at).filter(q=>q.life.sex===2&&ageOf(q.life,at)>=3).map(q=>({key:keyOf(q.id),name:q.name,fee:0,ways:['natural'] as Way[],own:q.id})),...book]
}
const sireFor=(c:Career,s:Suitor):Parent=>s.own?parentOf(find(c.state!,s.own,now(c))!.life,s.key,now(c)):sireIn(c.state!.seed,s.stallion!)
// What can be known before: relatives, the chance of a foal, the colours if she
// has been tested, and what the book thinks of him.
export function outlook(c:Career,id:number,s:Suitor,way:Way=s.ways[0]){
 const y=c.state!,at=now(c),l=find(y,id,at)!.life,dam=parentOf(l,keyOf(id),at),sire=sireFor(c,s),own=papers(y,c.season),risk=riskOf(sire,dam,own),tested=!!shelfOf(y).lab[keyOf(id)]
 const asks=(k:'wffs'|'frame')=>carries(sire.genes,k)&&!tested
 return {risk:tested?risk:{...risk,wffs:0,frame:0},ask:asks('wffs')||asks('frame'),chance:chanceOf(sire,dam,at,way,own),tested,...(tested?{odds:oddsOf(sire.genes,dam.genes)}:{}),...(s.stallion?{index:indexOf(sire,c.season-s.stallion.born)}:{})}
}
const paid=(c:Career,id:number,key:string)=>find(c.state!,id,now(c))!.life.diary.some(e=>e[1]==='covered'&&e[2]===key&&seasonOf(e[0])===c.season)
export const costOf=(c:Career,id:number,s:Suitor,way:Way,lent=false)=>prices.scan+(s.own?0:prices[way])+(paid(c,id,s.key)?0:s.fee)+(lent?prices.lent:0)
// Returns why not, or nothing. The fee is for the season: a second try with the
// same stallion costs only the vet and the parcel.
export function coverMare(c:Career,id:number,key:string,way?:Way,lent=false):string{
 const y=c.state!,at=now(c),no=mayCover(c,id);if(no)return no
 const s=suitors(c).find(q=>q.key===key);if(!s)return 'stud'
 const by=way??s.ways[0];if(!s.ways.includes(by))return 'way'
 const price=costOf(c,id,s,by,lent);if(c.cash<price)return 'money'
 const q=find(y,id,at)!,shelf=shelfOf(y),sire=sireFor(c,s),dam=parentOf(q.life,keyOf(id),at),g=cover(sire,at,Math.floor(dice(y.seed,'covering',c.season,y.week,id)()*1e9))
 enrol(shelf,q);if(s.own)enrol(shelf,find(y,s.own,at)!)
 const end=outcome(g,dam,papers(y,c.season),by,sire.fertile)
 pay(c,price);shelf.due.push({mare:id,c:g,way:by,end:[end.news,end.at,end.why??''],...(lent?{lent:1 as const}:{})})
 store(y,id,write(structuredClone(q.life),at,'covered',s.key,s.name),at);return ''
}
export function test(c:Career,id:number):string{
 const y=c.state!,s=shelfOf(y);if(s.lab[keyOf(id)])return ''
 if(c.cash<prices.lab)return 'money'
 pay(c,prices.lab);s.lab[keyOf(id)]=now(c);return ''
}
export const sheet=(y:Y,id:number,at:Moment)=>shelfOf(y).lab[keyOf(id)]!==undefined?sheetOf(find(y,id,at)!.life.genes):undefined

// --- Youngsters --------------------------------------------------------------------------------------
// The night can be watched again as long as the foal is there.
export const night=(q:Young):Night=>nightOf(q.life.seed)
export function story(y:Y,q:Young,season:number,at:Moment):string[]{
 const own=papers(y,season),dam=[...y.horses.map(h=>h.id),...shelfOf(y).old.map(o=>o.id)].find(id=>keyOf(id)===q.life.dam),book=bookAt(y.seed,season).list.find(s=>s.key===q.life.sire),mare=dam===undefined?undefined:find(y,dam,at)
 return portrait({life:q.life,night:night(q),f:inbreeding(q.life.sire,q.life.dam,own)},own,book&&mare?[[...book.can,...book.nature,book.stride,book.size-100],shown(mare.life)]:undefined)
}
export function nameFoal(c:Career,id:number,name:string):boolean{
 const y=c.state!,s=shelfOf(y),q=s.young.find(q=>q.id===id),n=name.trim();if(!q||!n||!word(n,30))return false
 const had=q.name;q.name=n;enrol(s,q);if(!had)q.life=write(structuredClone(q.life),now(c),'named',n);return true
}
// A name for whoever has none on the day it needs one.
export const freeName=(y:Y,id:number)=>{const used=new Set([...y.horses.map(h=>h.name),...y.gone.map(h=>h.name),...Object.values(shelfOf(y).names).map(r=>r[0])]),r=dice(y.seed,'name',id);let n=pickOf(r,horseNames);for(let i=0;i<60&&used.has(n);i++)n=pickOf(r,horseNames);return n}
export const lessonsFor=(q:Young,at:Moment)=>q.life.diary.some(e=>e[0]===at&&['learned','balked','backed'].includes(e[1]))?[]:open(q.life,at)
export function lesson(c:Career,id:number,what:string,kind:number):{went:'well'|'so'|'badly'}|{no:string}{
 const at=now(c),q=shelfOf(c.state!).young.find(q=>q.id===id);if(!q||!open(q.life,at).some(l=>l.id===what))return {no:'taught'}
 if(!lessonsFor(q,at).length)return {no:'taught'}
 const t=teach(q.life,what,kind,at);q.life=t.life;return {went:t.went}
}
// What a youngster is worth: what the trainer sees in it, which is less than the
// truth, its papers, and what it has learned. Beside the prices of the career,
// where a five-year-old with scope for 1.50 m costs about 28,000.
const worths:[number,number][]=[[120,2200],[130,3200],[135,4300],[140,6000],[145,8500],[150,12500],[155,19000],[160,30000],[165,44000]]
export function valueOf(y:Y,l:Life,season:number,at:Moment):number{
 const w=at-l.born,see=clamp(.35+w/52*.12,.35,.85),r=dice(l.seed,'eye'),guess=heightOf(l.cap)*see+142*(1-see)+bell(r)*8*(1-see),k=Math.max(1,worths.findIndex(q=>q[0]>=guess)),[a,b]=[worths[k-1],worths[k]],base=guess>=165?44000:a[1]+(b[1]-a[1])*clamp((guess-a[0])/(b[0]-a[0]),0,1)
 const sire=bookAt(y.seed,season).list.find(s=>s.key===l.sire),name=sire?clamp(.85+sire.fee/14000,.85,1.4):.85,years=w/52,grown=years<.5?.55:.6+.13*Math.min(4,years),kind=clamp(.8+l.trust/250,.8,1.2)*(l.diary.some(e=>e[1]==='backed')?1.3:1)
 return Math.round(base*name*grown*kind/100)*100
}
// The one that somebody who has heard of your yard would ask for, at the full value:
// a year old at least, with a name, and no longer beside its dam.
export function sought(c:Career):{id:number,name:string,n:number}|undefined{
 const y=c.state!,at=now(c);return shelfOf(y).young.filter(q=>q.name&&!q.lent&&ageOf(q.life,at)>=1&&footOf(y,Number(q.life.dam.slice(3)),at)!==q).map(q=>({id:q.id,name:q.name,n:valueOf(y,q.life,c.season,at)})).sort((a,b)=>b.n-a.n||a.id-b.id)[0]
}
// `asked` is what somebody has offered. Without it you look for a buyer yourself.
export function sellYoung(c:Career,id:number,asked?:number):string{
 const y=c.state!,s=shelfOf(y),q=s.young.find(q=>q.id===id);if(!q)return 'mare'
 if(!q.lent&&footOf(y,Number(q.life.dam.slice(3)),now(c))===q)return 'early'
 const v=asked??Math.round(valueOf(y,q.life,c.season,now(c))*.85/100)*100;c.cash+=v;tally(y,'horses',v);s.young=s.young.filter(o=>o!==q);tell(s,now(c),'sold',q.name||nameOf(q.life.dam,papers(y,c.season)))
 const l=q.life;(s.sold??=[]).push({id:q.id,name:q.name||freeName(y,q.id),sex:l.sex,born:l.born,at:now(c),seed:l.seed,of:[heightOf(l.cap),...(['calm','bold','careful','friendly','quick'] as const).map(k=>Math.round(temper(l,k)))],sent:0});if(s.sold.length>24)s.sold.shift();return ''
}
// Four youngsters from other people's fields, new every quarter of a year.
export type Offer={name:string,life:Life,price:number}
const fields=new Map<string,Offer[]>()
export function pasture(c:Career):Offer[]{
 const y=c.state!,at=now(c),quarter=Math.floor(y.week/13),key=[y.seed,c.season,quarter].join('/'),bought=shelfOf(y).young.concat().map(q=>q.life.seed);let had=fields.get(key)
 if(!had){
  had=[];const r=dice(y.seed,'pasture',c.season,quarter)
  for(let i=0;i<4;i++){
   const year=[0,1,2,3][i],born=c.season-year,list=bookAt(y.seed,Math.max(1,born-1)).list.filter(s=>born-1-s.born>=3&&born-s.born<=22),s=pickOf(r,list),day=moment(born-1,12+Math.floor(r()*14)),key=mareKey(pickOf(r,fillies),[pickOf(r,list).key,pickOf(r,stallions).by],markOf(r))
   const better=8+r()*8,blood=heredity.map(q=>Math.round(clamp(q.mean+(['strength','supple','technique','courage','stamina','rideable'].includes(q.key)?better:0)+bell(r)*Math.sqrt(q.herits)*q.spread*.8,1,99))),dam:Parent={key,frame:Math.floor(r()*6),genes:writeGenes({...read(anyGenes(r))!,blood})}
   const sire=sireIn(y.seed,s as Stallion),b=birth(cover(sire,day,Math.floor(r()*1e9)),dam,papersOf(y.seed,c.season));if(b.life.born>at)continue
   had.push({name:pickOf(r,horseNames),life:b.life,price:0})
  }
  if(fields.size>40)fields.clear();fields.set(key,had)
 }
 return had.filter(o=>!bought.includes(o.life.seed)).map(o=>({...o,price:Math.round(valueOf(y,o.life,c.season,at)*(1+.12*dice(o.life.seed,'asks')())/100)*100})).sort((a,b)=>a.price-b.price)
}
export function buyYoung(c:Career,i:number):string{
 const y=c.state!,s=shelfOf(y),o=pasture(c)[i];if(!o)return 'mare'
 if(s.young.length+s.due.length>=most.young)return 'room'
 if(c.cash<o.price)return 'money'
 pay(c,o.price);const q:Young={id:y.nextHorse++,name:o.name,life:write(structuredClone(o.life),now(c),'bought',o.price),since:now(c),paid:o.price};s.young.push(q);enrol(s,q);return ''
}
// A youngster as the rest of the game knows a horse: with a record, a body and a height it
// can jump. It stays where it is. The first ride asks for it, and so does the move.
export function asHorse(y:State,q:Young,at:Moment):Horse{
 const l=q.life,age=ageOf(l,at),scope=heightOf(l.cap),h:Horse={id:q.id,name:q.name,look:l.frame,sex:l.sex,age,grade:clamp(heightOf(l.skill),100,Math.min(scope,Math.max(100,ripeAt(Math.max(5,age))))),scope,good:0,fresh:100,fit:clamp(Math.round(38+l.skill[1]*.4),25,80),plan:1,paid:q.paid,form:'',rides:0,clear:0,wins:0,won:0,since:seasonOf(at)}
 h.record={...recordOf(h,y.seed),genes:lociOf(l.genes),looks:checkedLooks({coat:coatOf(l.genes,(at-l.born)/52),face:l.face,legs:l.legs},l.frame)};delete (h.record as {life?:unknown}).life
 keep(y,h,l,at);return h
}
// From the field into a box, with everything it is and everything it has been.
export function mayMove(c:Career,id:number):string{
 const y=c.state!,at=now(c),q=shelfOf(y).young.find(q=>q.id===id);if(!q)return 'mare'
 return y.visit?'away':ageOf(q.life,at)<4?'early':!learned(q.life,'back')?'raw':y.horses.length>=Math.min(6,2+(y.works.boxes??0))?'boxes':''
}
export function moveIn(c:Career,id:number):string{
 const y=c.state!,at=now(c),no=mayMove(c,id);if(no)return no
 const s=shelfOf(y),q=s.young.find(q=>q.id===id)!,l=write(structuredClone(q.life),at,'moved');if(!q.name)nameFoal(c,id,freeName(y,id))
 l.plan=[0,2,8,0,4,2,0];l.feed=[3,1,1];l.own=1;l.field=1
 const h=asHorse(y,{...q,life:l},at);y.horses.push(h);s.young=s.young.filter(o=>o!==q);enrol(s,{id,name:q.name,life:l});return ''
}

// --- The field for good -------------------------------------------------------------------------------
export function toField(y:Y,h:Horse,l:Life,at:Moment){
 const s=shelfOf(y);if(s.old.some(o=>o.id===h.id))return
 const life=write(structuredClone(l),at,'retired');life.field=2;life.plan=[0,0,0,0,0,0,0];life.feed=[2,0,1];life.body.shod=at;delete life.own;delete life.signs
 s.old.push({id:h.id,name:h.name,life,since:at,of:[h.rides,h.wins,h.won]});enrol(s,{id:h.id,name:h.name,life});tell(s,at,'field',h.name)
 // There is always somebody with a pony that needs company.
 // One that had its farewell in the ring stays as long as there is another.
 const free=(o:Old)=>!s.due.some(d=>d.mare===o.id),led=(o:Old)=>o.id===h.id||y.gone.some(g=>g.p&&g.name===o.name)
 while(s.old.length>most.old){const other=s.old.findIndex(o=>free(o)&&!led(o)),i=other<0?s.old.findIndex(free):other,o=s.old.splice(Math.max(0,i),1)[0];tell(s,at,'friend',o.name)}
}
export function retire(c:Career,id:number):string{
 const y=c.state!,h=y.horses.find(q=>q.id===id);if(!h)return 'mare'
 if(y.visit)return 'away'
 if(y.horses.length<2)return 'last'
 toField(y,h,lifeOf(y,h,now(c)),now(c));y.horses=y.horses.filter(q=>q!==h);y.gone.push({name:h.name,look:h.look,rides:h.rides,wins:h.wins,won:h.won,why:'Retired to the field'});return ''
}

// --- A week for everybody out there ----------------------------------------------------------------------
// The groom has taught it what it has to know, a little late and in his way.
const patience=.52
export function grown(was:Life,at:Moment):Life{
 let l=structuredClone(matured(was,at));const b=l.body,w=at-l.born
 for(const q of open(l,at)){
  const last=q.to??{halter:30,follow:34,lorry:150,lunge:176,saddle:184,back:196,poles:222,field:224,course:236}[q.id]??q.from+30
  if(w>=Math.min(last-2,q.from+(q.id==='wean'?6:26))&&q.id!=='show'&&q.id!=='loose'){l=teach(l,q.id,patience,at).life;break}
 }
 b.weight=tenth(b.weight+(51-b.weight)*.1);b.dirt=tenth(clamp(b.dirt+9,0,46));b.shine=tenth(b.shine+(50-b.shine)*.1);b.legs=tenth(clamp(b.legs+2))
 l.sour=tenth(clamp(l.sour-6));if(at-b.shod>=8)b.shod=at;if(at-b.teeth>=52)b.teeth=at;if(at-b.jab>=26)b.jab=at
 if(!l.did||l.did[0]!==at)l.trust=tenth(l.trust+(52-l.trust)*.006)
 observe(l,at);return l
}
// The vet has looked. False if there is nothing to wait for any more.
export function looked(s:Shelf,d:Due,name:string,at:Moment):boolean{
 if(d.end[0]==='empty'){s.due=s.due.filter(o=>o!==d);tell(s,at,'empty',name);return false}
 d.seen=1;tell(s,at,'infoal',name);return true
}
// Both are gone. The fee was for the season, so she may go again.
export function lostBoth(s:Shelf,d:Due,name:string,at:Moment){s.due=s.due.filter(o=>o!==d);tell(s,at,'both',name)}
export const proud=(l:Life)=>temper(l,'friendly')<42
// A mare can wait with it for hours, until the yard is quiet. A proud one waits
// until whoever sits there has gone to fetch coffee.
export function missed(d:Due,l:Life,away:boolean):0|1|2|3{
 if(d.by==='alone')return 1
 if(d.by==='camera')return 0
 return away?2:d.by==='you'&&proud(l)&&dice(d.c.seed,'coffee')()<.7?3:0
}
export function passShelf(y:Y,season:number){
 const s=shelfOf(y),at=moment(season,y.week),next=y.week>=49?moment(season+1,3):at+1
 for(const d of [...s.due]){
  const q=find(y,d.mare,at);if(!q){s.due=s.due.filter(o=>o!==d);continue}   // sold in foal, and the foal is somebody else's
  // Whoever was not there when the vet came hears of it. He has done what had to
  // be done, and it went well.
  if(!d.seen&&at-d.c.at>=2&&!looked(s,d,q.name,at))continue
  if(d.two&&at-d.c.at>=8)delete d.two
  if(d.end[0]==='lost'&&next>d.end[1]){s.due=s.due.filter(o=>o!==d);tell(s,at,'lost',q.name,d.end[2]);continue}
  if(d.end[0]==='foal'){
   const left=d.end[1]-at;if(left>0&&left<=2&&!s.news.some(n=>n[1]==='soon'&&n[2]===q.name&&at-n[0]<8))tell(s,at,'soon',q.name,left)
   if(next>d.end[1]){
    // Who was there finds two of them in the box. Who was not, finds them too.
    const own=papers(y,season),b=birth(d.c,parentOf(q.life,keyOf(d.mare),d.c.at),own),id=y.nextHorse++,f:Young={id,name:'',life:b.life,since:b.life.born,paid:0,...(d.lent?{lent:1 as const}:{})},miss=missed(d,q.life,!!y.visit);if(miss)f.miss=miss
    // She has thought about who was there, and who was not.
    if(!d.lent&&d.by&&!y.visit)q.life={...q.life,trust:tenth(clamp(q.life.trust+(proud(q.life)?{you:-1,camera:0,alone:3}:{you:4,camera:0,alone:-1})[d.by]))}
    s.due=s.due.filter(o=>o!==d);s.young.push(f);s.names[keyOf(id)]=['',b.life.sire,b.life.dam];tell(s,b.life.born,'born',q.name,id,b.night.hour,b.night.minute)
    store(y,d.mare,write(structuredClone(q.life),b.life.born,'foaled',keyOf(id),b.life.sex),at)
   }
  }
 }
 for(const q of s.young){
  const age=ageOf(q.life,at),had=q.life.diary.length,backed=q.life.diary.some(e=>e[1]==='backed');q.life=grown(q.life,at);s.owe+=prices.young
  if(!backed&&q.life.diary.slice(had-1).some(e=>e[1]==='backed'))tell(s,at,'backed',q.name)
  if(age===3&&y.week>=49)tell(s,next,'four',q.name)
 }
 for(const o of s.old){
  const l=o.life,b=l.body;l.sour=tenth(clamp(l.sour-8));b.weight=tenth(b.weight+(52-b.weight)*.1);b.dirt=tenth(clamp(b.dirt+9,0,46));b.legs=tenth(clamp(b.legs+1.5,0,90));if(b.hurt&&b.hurt[1]<=at)delete b.hurt;if(at-b.shod>=8)b.shod=at
  observe(l,at);s.owe+=prices.old
 }
 post(s,at)
 // At nineteen the career sends a horse to the field in the winter. It arrives here.
 if(y.week>=49)for(const h of y.horses)if(h.age>=19)toField(y,h,lifeOf(y,h,at),at)
}
// --- Letters ---------------------------------------------------------------------------------------------
// One after a year, one when it is grown. They come in ordinary weeks, never two
// at once, and what stands in them was settled on the day it was sold.
export function post(s:Shelf,at:Moment){
 for(const q of s.sold??[]){
  const r=dice(q.seed,'letter'),first=q.at+52+Math.floor(r()*9),grown=Math.max(q.at+80,moment(seasonOf(q.born)+7,22)+Math.floor(r()*18)),kind=!(q.sent&1)&&at>=first?'year':!(q.sent&2)&&at>=grown?'grown':'';if(!kind)continue
  // Somebody who bought a grown one has only one letter to write.
  q.sent|=kind==='grown'?3:grown-first<30?3:1;(s.post??=[]).push([at,kind,q.name,q.id,0]);if(s.post.length>24)s.post.shift();tell(s,at,'letter',q.name);return
 }
}
export {reason,ageAt,parentsOf,sexOf,twins,twoOf}
