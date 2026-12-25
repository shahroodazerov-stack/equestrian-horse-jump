// What stands on a page of the album: a date, a place, one figure and one or two facts, as
// in the annual of a federation. If the figure says it, nothing else does.
import {counted,say,tr} from '../../../content/text'
import {dateOf,places} from '../../../content/season-plan'
import {people} from '../../../content/story/people'
import * as K from '../../career'
import {courseOf,kinds} from '../../contest'
import {money} from '../../show'
import {label} from '../../../content/courses'
import {seasonOf,weekOf,classOf,showOf,results,rounds} from '../memory'
import {Ends} from '../../../content/ride-events'
import type {Memory,Round,Spot} from '../facts'
import {caption} from '../photos/words'
import {tally,type Leaf} from './choose'

// `big` is the figure and `unit` what it counts. `rows` stand only on the page of the
// numbers: what is counted, this year, and the year before.
export type Words={when:string,where:string,big:string,unit:string,lines:string[],credit:string,
 // Under the number of the print: which fence it is.
 fence?:string,rows?:[what:string,now:string,then:string][],before?:string,
 // On the cover: where he rode that year, with the days.
 list?:[when:string,where:string][]}
// `horse` is the name on the front of the four pages of one that leaves: its days are of
// several years, so each of them says which.
export type Book={memory:Memory,name:string,season:number,horse?:string,nameOf(id:number):string,
 // The rank and the prize money of a year, as the federation wrote them down.
 book(season:number):{rank:number,prize:number}|undefined,
 rival?:{name:string,you:number,they:number}}
const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
const month=[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`]
const sharp=(s:number)=>Math.abs(s).toFixed(2)+'\u00a0s'
// The classes begin on Wednesday, and Monday is the first day of a week.
export const dayOf=(at:number,day?:number)=>{const d=dateOf(weekOf(at),day===undefined?6:2+day);return tr`${d.day} ${month[d.month]}`}
const monthOf=(at:number)=>month[dateOf(weekOf(at),3).month]
const spotOf=(s:Spot)=>s.n+(s.part?' ABC'[s.part]:'')
// What stands on the last fence of the course that this round was ridden over.
function lastFence(r:Round):string{
 try{const s=showOf(r),c=s&&classOf(s,r.cls,r.tall),g=s&&c&&courseOf(s,seasonOf(r.at),c,r.stage).g.filter(g=>g.k&&!g.alt).at(-1);return g?label(g):''}catch{return ''}
}
const faults=(n:number)=>n===1?tr`1 fault`:tr`${n} faults`
const went=(r:Round)=>r.fell||r.end===Ends.Fell?tr`Fall`:r.end===Ends.Retired?tr`Retired`:r.end!==Ends.Complete?tr`Eliminated`:r.faults?faults(r.faults):tr`Clear`
const age=(at:number,born:number)=>seasonOf(at)-born

export function wordsOf(d:Leaf,o:Book):Words{
 const m=o.memory,horse=d.h===undefined?undefined:m.horses[d.h],name=horse?.name??'',c=d.result??d.round,q=d.result,r=d.round,place=d.place?places[d.place]:undefined
 const cls=c?say(kinds[c.cls])+(place?.land?'':' '+K.metres(c.tall)):'',ride=[name,cls].filter(Boolean).join(', '),of=q?.pos?tr`${nth(q.pos)} of ${q.of}`:r?went(r):''
 // Whoever has left the sport since then has no name in the list any more, and the page goes without.
 const them=q?.with?o.nameOf(q.with.id):'',by=q?.with&&them!==tr`Retired`?q.with.s!==undefined&&!q.with.f?q.with.s>0?tr`${sharp(q.with.s)} ahead of ${them}`:q.with.s<0?tr`${sharp(q.with.s)} behind ${them}`:'':'':''
 const w:Words={when:o.horse?tr`${dayOf(d.at,(r??q)?.day)}, season ${seasonOf(d.at)}`:dayOf(d.at,(r??q)?.day),where:place?.city??'',big:'',unit:'',lines:[],credit:d.print?.nr??(place&&d.k!=='sum'?place.land?tr`The country at ${place.city}`:tr`The ring in ${place.city}`:'')},is=(big:string,unit:string,...lines:string[])=>Object.assign(w,{big,unit,lines:lines.filter(Boolean)})
 // A print of another day tells its own place and date, or the caption would be wrong.
 if(d.print&&(d.trade||d.weeks||d.k==='cover'||d.k==='horse'))w.credit+=', '+places[d.print.place].city+(d.print.season===o.season?'':', '+tr`season ${d.print.season}`)
 // The rail that is told in large figures is not told twice.
 if(d.print&&d.k==='day'&&!(d.key==='cost'&&d.print.shot.kind==='rail'))w.fence=caption(d.print.shot)
 // The drawer has one print of a horse and a show. If it is of another class than the page, it
 // says so, or a clear jump would stand under a refusal without a word.
 if(d.print&&w.fence&&c&&(d.print.cls!==c.cls||d.print.tall!==c.tall))w.credit+=', '+say(kinds[d.print.cls])+(place?.land?'':' '+K.metres(d.print.tall))
 switch(d.key){
  case 'cover':{
   const t=tally(m,{from:d.at,to:d.at+51}),names=t.horses.map(h=>m.horses[h].name)
   w.when='';w.where='';is(o.name,tr`Season ${o.season}`,names.slice(0,4).join(', '),tr`${counted(t.shows,'show','shows')}, ${counted(t.starts,'start','starts')}`)
   const rode=rounds(m,{from:d.at,to:d.at+51}).filter(r=>r.h>0&&m.horses[r.h]);w.list=[...new Map(rode.map(r=>[r.at+r.place,r])).values()].map(r=>[dayOf(r.at),places[r.place].city]);break
  }
  case 'win':case 'placed':case 'ride':case 'first':is(q?.pos?nth(q.pos):r?went(r):'',q?.pos?tr`of ${q.of}`:'',ride,by);break
  case 'final':case 'aachen':is(q?.pos?nth(q.pos):r?went(r):'',q?.pos?tr`of ${q.of}`:'',ride,by);break
  case 'team':is(q?.team?nth(q.team):r?went(r):tr`Team`,q?.team?tr`with the team`:'',ride,r&&q?.team?went(r):'');break
  case 'height':is(K.metres(c!.tall),tr`first clear round at this height`,name+', '+say(kinds[c!.cls]),q?.pos?of:'');break
  case 'dublin':is('0',tr`faults`,ride,tr`As agreed with Philippa Adeyemi`);break
  case 'cost':{const s=r!.rails![0];is(spotOf(s),s.last?tr`the last fence, rail down`:tr`rail down in the jump-off`,ride,of+(q?.with?.f===-4?tr`. The winner was clear`:''));break}
  case 'out':{const s=r!.stops?.at(-1);is(s?spotOf(s):went(r!),s?tr`refusal at this fence`:'',ride,s?went(r!):'');break}
  case 'fell':is(r!.fell?spotOf(r!.fell):went(r!),r!.fell?tr`fall at this fence`:'',ride);break
  case 'close':{const g=d.gap!;is(sharp(g.s),g.s>0?tr`ahead of ${people[g.who].name}`:tr`behind ${people[g.who].name}`,ride,g.you&&g.they?tr`${nth(g.you)} and ${nth(g.they)} of ${q!.of}`:'');break}
  case 'last':{
   if(q?.pos===1){is(nth(1),tr`of ${q.of}, the last class of the season`,ride,by);break}
   const n=lastFence(r!);is(n||went(r!),n?tr`the last fence of the season`:'',ride,n?[went(r!),q?.pos?of:''].filter(Boolean).join(', '):'');break}
  case 'bought':w.where=name;is(money(d.trade!.price??0),tr`bought`,horse?tr`${age(d.at,horse.born)} years old`:'');break
  case 'came':w.where=name;is(horse?String(age(d.at,horse.born)):'',tr`years old`,horse?.owner?tr`Owner ${people[horse.owner].name}`:'');break
  case 'sold':case 'left':case 'retired':{const t=tally(m,{h:d.h});w.where=name;is(d.key==='sold'?money(d.trade!.price??0):String(t.starts),d.key==='sold'?d.trade!.to?tr`sold to ${people[d.trade!.to].name}`:tr`sold`:tr`rounds with you`,d.key==='retired'?tr`Retired`:d.key==='left'?tr`Back to the owner`:'',d.key==='sold'?tr`${counted(t.starts,'round','rounds')}, ${t.clear} clear`:tr`${t.clear} clear, ${counted(t.wins,'win','wins')}`);break}
  case 'hurt':w.where=name;is(String(d.weeks),d.weeks===1?tr`week lame`:tr`weeks lame`);break
  case 'horse':{const won=results(m,{h:d.h}).filter(r=>r.pos===1&&r.cls!=='nations');w.when=tr`${monthOf(d.at)}, season ${seasonOf(d.at)}`;w.where='';is(name,d.trade?.price?tr`Bought for ${money(d.trade.price)}`:horse?.owner?tr`Owner ${people[horse.owner].name}`:'',horse?tr`${age(d.at,horse.born)} years old`:'',won.length?counted(won.length,'win','wins'):'');w.list=won.map(r=>[tr`${dayOf(r.at,r.day)}, season ${seasonOf(r.at)}`,places[r.place].city]);break}
  case 'sum':{
   const from=o.season*52,t=tally(m,{from,to:from+51}),u=o.season>1?tally(m,{from:from-52,to:from-1}):undefined,b=o.book(o.season),p=u&&u.starts?o.book(o.season-1):undefined
   w.when='';is('',tr`Season ${o.season}`,o.rival&&o.rival.you+o.rival.they?tr`Ahead of ${o.rival.name} ${o.rival.you} times so far, behind ${o.rival.they} times`:'')
   w.before=p?tr`Season ${o.season-1}`:''
   w.rows=[[tr`World ranking`,b?.rank?nth(b.rank):tr`None`,p?p.rank?nth(p.rank):tr`None`:''],[tr`Clear first rounds`,tr`${t.clear} of ${t.starts}`,p?tr`${u!.clear} of ${u!.starts}`:''],[tr`Wins`,String(t.wins),p?String(u!.wins):''],[tr`Highest clear`,t.tall?K.metres(t.tall):tr`None`,p?u!.tall?K.metres(u!.tall):tr`None`:''],[tr`Prize money`,money(b?.prize??t.prize),p?money(p.prize):'']];break
  }
  case 'count':{
   const t=tally(m,{h:d.h}),g=d.trade!;w.when=tr`${monthOf(d.at)}, season ${seasonOf(d.at)}`;w.where='';is('',name,g.what==='retired'?tr`Retired`:g.price?g.to?tr`Sold to ${people[g.to].name}, ${money(g.price)}`:tr`Sold for ${money(g.price)}`:tr`Back to the owner`)
   w.rows=[[tr`Shows`,String(t.shows),''],[tr`Clear first rounds`,tr`${t.clear} of ${t.starts}`,''],[tr`Wins`,String(t.wins),''],[tr`Highest clear`,t.tall?K.metres(t.tall):tr`None`,''],[tr`Prize money`,money(t.prize),'']];break
  }
 }
 return w
}
// The page as one sentence, for whoever has it read out.
export const aloud=(w:Words)=>[w.when,w.where,w.big,w.unit,...w.lines,...(w.rows??[]).map(([a,b])=>a+' '+b)].filter(Boolean).join('. ')
