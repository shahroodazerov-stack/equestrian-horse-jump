// The year of the rider, for the page of the winter: a list of dates. What
// counted most is on it, in the order in which it happened, and the last line
// adds the year up.
//
// `year(memory,season,lang)` looks only at what was known that winter. Nothing
// is stored: the same facts give the same list years later. The words are in
// content/story/*/year.ts.
import {people} from '../../content/story/people'
import {classesOf,wentOf,wordsOf,yearOf} from '../../content/story/language'
import type {Lang} from '../../content/story/text'
import {all,clear,closest,done,horse,meetings,results,rounds,score,seasonOf,settled,trades,vows} from './memory'
import type {Fact,Memory,Result,Rider,Round} from './facts'
import type {Found,Moment} from './story'

export type YearLine={at:number,key:string,line:string,facts:Fact[]}
// `about` is what the page can draw: the horse, the rider, the place.
export type YearPage={season:number,head:string,about:{h?:number,who?:Rider,place?:string},lines:YearLine[]}
// `z` says how much a day counted. The page has room for eight. The album of the year
// (album/choose.ts) reads the same days and has a page for each of the few it takes.
export type Day={at:number,key:string,z:number,f:Found,round?:Round,cls?:string}

const room=8,names:Record<Rider,string>={luana:'Luana',halvard:'Halvard',valentin:'Valentin'}
// More than this of one kind is a table and no year.
const few:Record<string,number>={win:3,'win.gp':3,placed:2,out:2,fell:2,height:2,close:1,'close.behind':1,refused:1,hurt:2}
const top=(l:readonly Round[])=>[...l].sort((a,b)=>b.tall-a.tall||a.at-b.at)[0]

export function daysOf(m:Memory,from:number,to:number):Day[]{
 const out:Day[]=[],mine=rounds(m,{from,to}).filter(r=>r.h>0&&horse(m,r.h)),res=results(m,{from,to}).filter(q=>q.h>0&&horse(m,q.h)),first=mine.find(r=>!r.stage)
 const put=(at:number,key:string,z:number,facts:Fact[],f:Omit<Found,'facts'>={},more:Partial<Day>={})=>out.push({at,key,z,f:{facts,then:{at},...f},...more})
 const there=(r:Round|Result)=>({h:r.h,tall:r.tall,then:{at:r.at,place:r.place}})
 if(first)put(first.at,'first',61,[first],there(first),{round:first})
 for(const q of res){
  const r=rounds(m,{h:q.h,from:q.at,to:q.at}).filter(r=>r.cls===q.cls&&r.tall===q.tall).at(-1),big=q.cls==='grandprix',num={num:{pos:q.pos,of:q.of}},cls={cls:q.cls}
  if(q.cls==='nations'||q.cls==='championship'){put(q.at,q.team?'team':'team.out',86,[q],{...there(q),num:{pos:q.team??0}});continue}
  if(q.cls==='final'&&r){put(q.at,q.pos?'final':'final.out',87,[q,r],{...there(q),...num},{round:r});continue}
  if(q.pos===1)put(q.at,big?'win.gp':'win',(big?88:74)+q.level*2,[q],there(q),cls)
  else if(big&&q.place==='aachen'&&q.level>2&&r)put(q.at,'aachen',89,[q,r],there(q),{round:r})
  else if(q.pos>1&&q.pos<4)put(q.at,'placed',(big?58:48)+q.level*3-q.pos,[q],{...there(q),...num},cls)
 }
 for(const r of mine){
  if(r.fell)put(r.at,'fell',73,[r],{...there(r),spot:r.fell},{round:r})
  else if(!done(r))put(r.at,'out',52+(r.stops?.length??0),[r],there(r),{round:r})
 }
 // The first clear round at a height, for each horse, and not the small ones.
 const best=new Map<number,number>();for(const r of rounds(m,{to}).filter(r=>r.h>0&&!r.stage&&clear(r)&&horse(m,r.h))){const step=Math.floor(r.tall/10)*10;if(step<=(best.get(r.h)??110))continue;best.set(r.h,step);if(r.at>=from)put(r.at,'height',60+(step-120)/2,[r],there(r))}
 for(const t of trades(m).filter(t=>t.at>=from&&t.at<=to&&t.h>0&&m.horses[t.h])){
  const key={bought:'bought',sold:'sold',retired:'retired',refused:'refused'}[t.what as 'bought'],z={bought:84,sold:90,retired:91,refused:50}[t.what as 'bought'];if(key&&(t.price||t.what!=='refused')){
   // A horse that belongs to somebody else comes and goes and is not paid for.
   const own=m.horses[t.h].owner,k=t.what==='sold'&&!t.price?'left':t.what==='bought'&&own?'came':key
   put(t.at,k,z,[t],{h:t.h,...(t.price?{money:t.price}:{}),...(own?{name:{owner:people[own].name}}:{})})
  }
 }
 for(const b of all(m,'body'))if(b.at>=from&&b.at<=to&&b.what==='hurt'&&(b.weeks??0)>1&&b.h>0&&m.horses[b.h])put(b.at,'hurt',72,[b],{h:b.h,num:{off:b.weeks!}})
 for(const v of vows(m,'philippa','clear')){const s=settled(m,v);if(s&&s.at>=from&&s.at<=to&&v.h!==undefined&&m.horses[v.h])put(s.at,s.k==='kept'?'dublin':'dublin.broke',93,[v,s],{h:v.h,then:{at:s.at,place:v.place}})}
 {const owe=all(m,'money').find(f=>f.what==='owing'&&f.at>=from&&f.at<=to);if(owe)put(owe.at,'owing',66,[owe],{money:Math.abs(owe.n)})}
 for(const who of ['luana','valentin','halvard'] as const){const near=closest(meetings(m,who,from,to).filter(q=>q.ahead&&q.s!==undefined&&Math.abs(q.s)<.2));if(near)put(near.fact.at,near.ahead>0?'close':'close.behind',63,[near.fact],{h:near.fact.h,then:{at:near.fact.at,place:near.fact.place},gap:{s:near.s},name:{who:names[who]}})}
 return out
}
// What counted most, one line for a week and horse, and not too much of one kind.
function chosen(list:Day[]):Day[]{
 const out:Day[]=[],n=new Map<string,number>()
 for(const d of [...list].sort((a,b)=>b.z-a.z||a.at-b.at)){
  if(out.length>=room)break
  if((n.get(d.key)??0)>=(few[d.key]??9)||out.some(q=>q.at===d.at&&q.f.h===d.f.h))continue
  n.set(d.key,(n.get(d.key)??0)+1);out.push(d)
 }
 return out.sort((a,b)=>a.at-b.at||b.z-a.z)
}
const books=new WeakMap<Fact[],{n:number,last?:Fact,by:Map<string,YearPage|undefined>}>()
export function year(m:Memory,season:number,lang:Lang='en'):YearPage|undefined{
 let b=books.get(m.facts);if(!b||b.n!==m.facts.length||b.last!==m.facts.at(-1))books.set(m.facts,b={n:m.facts.length,last:m.facts.at(-1),by:new Map()})
 const id=lang+season;if(b.by.has(id))return b.by.get(id)
 const out=written(m,season,lang);b.by.set(id,out);return out
}
const moment=(at:number):Moment=>({where:'winter',at,seed:0,horses:[]})
function written(m:Memory,season:number,lang:Lang):YearPage|undefined{
 const from=season*52,to=from+51,open=rounds(m,{from,to}).filter(r=>!r.stage&&r.h>0&&horse(m,r.h));if(!open.length)return
 const text=yearOf(lang),fine=open.filter(clear),high=top(fine),wins=results(m,{from,to}).filter(q=>q.pos===1&&q.cls!=='nations'&&q.h>0),list=chosen(daysOf(m,from,to))
 const fill=(key:string,d:Pick<Day,'at'|'f'|'round'|'cls'>)=>{
  const slots:Record<string,string>={...wordsOf(lang)(m,d.f,moment(d.at)),...(d.round?{went:wentOf(lang)(d.round)}:{}),...(d.cls?{cls:classesOf(lang)[d.cls]??'a class'}:{}),starts:String(open.length),won:String(wins.length),clear:String(fine.length)}
  return text[key].replace(/\{(\w+)\}/g,(whole,k:string)=>{const small=k[0].toLowerCase()+k.slice(1),v=slots[k]??slots[small];return v===undefined?whole:slots[k]===undefined?v[0].toUpperCase()+v.slice(1):v})
 }
 // Two falls at the same fence of the same town in one month read alike. The first is enough.
 const lines:YearLine[]=list.map(d=>({at:d.at,key:d.key,line:fill(d.key,d),facts:d.f.facts})).filter((l,i,all)=>all.findIndex(q=>q.line===l.line)===i)
 // The rival you met most, and then the sum.
 const rival=(['luana','valentin','halvard'] as const).map(who=>({who,l:meetings(m,who,from,to).filter(q=>q.ahead)})).sort((a,b)=>b.l.length-a.l.length)[0]
 if(rival.l.length>2){const s=score(rival.l),facts=rival.l.map(q=>q.fact);lines.push({at:to,key:'score',facts,line:fill('score',{at:to,f:{facts,score:[s.you,s.they],name:{who:names[rival.who]}}})})}
 const key=high?'sum':'sum.none',f:Found=high?{facts:[high],tall:high.tall,then:{at:high.at,place:high.place}}:{facts:open.slice(-1)};lines.push({at:to,key,facts:f.facts,line:fill(key,{at:to,f})})
 const main=[...list].sort((a,b)=>b.z-a.z)[0]
 return {season,head:fill('head',{at:to,f:{facts:[]}}),about:{...(main?.f.h!==undefined?{h:main.f.h}:{}),...(main?.f.then?.place?{place:main.f.then.place}:{place:open[0].place})},lines}
}
