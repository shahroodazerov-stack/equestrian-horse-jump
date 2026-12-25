// The day something comes true that a rider has ridden for: the first class won, and each
// thing that was promised to the trainer when she asked what it is all for. Until now the
// line on the calendar changed that evening and nothing else happened.
//
//   ways(memory)          everything that has come true, the oldest first
//   due(state,memory)     the one that nobody has shown yet, on the evening it happened
//   shown(state,memory)   from now on it only comes when somebody asks for it
//   leaves(memory,way,prints)   the days on the way there, each with its picture
//   wanted(memory,prints,now)   the prints that such a film needs, of what came true and of what
//                         may still come: these stay in the drawer when a year is over
//   count(memory,way)     what it took, in numbers
//
// Everything is read from the memory. The save keeps only which of them were shown.
import type * as K from '../../career'
import {all,clear,earnest,firstStart,firstWin,horse,resultOf,results,rounds,settled,trades,vows} from '../memory'
import {dreams,type Dream,type Memory,type Result,type Round,type Said,type Vow} from '../facts'
import type {Print} from '../photos/store'
import {read} from '../story'
import {between,type Leaf} from '../album/choose'

export type Way={id:string,k:'win'|Dream,from:number,to:number,h?:number,place?:string,round?:Round,result?:Result,vow?:Vow,said?:Said,
 // How far in front of Halvard, where the clock decided it.
 near?:NonNullable<Leaf['gap']>,
 // The horse that was promised, where another one did it in the end.
 instead?:number}
// A win at one of the first shows has no way behind it.
const least=3,isDream=(w:string):w is Dream=>(dreams as readonly string[]).includes(w)
const showsOf=(l:readonly Round[])=>new Set(l.map(r=>r.at+r.place)).size

// The round that did it. A place in the world is nobody's round, and then it is the best
// result of the weeks before.
function deed(m:Memory,v:Vow,at:number):Pick<Way,'round'|'result'|'near'>{
 const own=rounds(m,{from:at,to:at}).filter(r=>r.h>0&&!!horse(m,r.h)),of=(q?:Result)=>q?{result:q,...(own.filter(r=>resultOf(m,r)===q).at(-1)?{round:own.filter(r=>resultOf(m,r)===q).at(-1)!}:{})}:{},by=(r?:Round)=>r?{round:r,...(resultOf(m,r)?{result:resultOf(m,r)!}:{})}:{}
 const there=results(m,{from:at,to:at})
 switch(v.what){
  case 'aachen':return by(own.find(r=>r.place==='aachen'))
  case 'own':return by(own.find(r=>r.tall>=150&&!r.stage&&clear(r)&&rounds(m,{h:r.h})[0].tall<=130))
  case 'best':{const q=earnest(m,at,at).filter(q=>q.ahead>0).at(-1);return {...of(q?.fact),...(q&&q.s!==undefined&&!q.f?{near:{who:q.who,s:q.s,you:q.you,they:q.they}}:{})}}
  case 'win':return of(there.find(q=>q.pos===1&&q.cls==='grandprix'&&q.place==='aachen'))
  case 'medal':return of(there.find(q=>q.cls==='championship'&&q.pos>0&&q.pos<4))
  default:return of(results(m,{from:at-9,to:at}).filter(q=>q.h>0&&q.pos>0).sort((a,b)=>b.points-a.points||a.pos-b.pos)[0])
 }
}
export function ways(m:Memory):Way[]{
 const out:Way[]=[],start=firstStart(m),won=firstWin(m)
 if(start&&won&&won.h>0&&horse(m,won.h)&&showsOf(rounds(m,{to:won.at-1}))>=least){const round=rounds(m,{from:won.at,to:won.at}).filter(r=>resultOf(m,r)===won).at(-1);out.push({id:'win',k:'win',from:start.at,to:won.at,h:won.h,place:won.place,result:won,...(round?{round}:{})})}
 for(const v of vows(m,'hanneke')){
  const end=isDream(v.what)?settled(m,v):undefined;if(!end||end.k!=='kept')continue
  const d=deed(m,v,end.at),c=d.round??d.result,said=all(m,'said').filter(s=>s.at===v.at&&(s.scene==='dream'||s.scene==='dreamnext')&&s.answer!==undefined).at(-1)
  // The first time she asked is after the first show. The way began on that one.
  const from=said?.scene==='dream'&&start?start.at:v.at;if(end.at<=from)continue
  out.push({id:'vow'+v.id,k:v.what as Dream,from,to:end.at,vow:v,...(said?{said}:{}),...(c?{h:c.h,place:c.place}:{}),...d,...(v.what==='own'&&said?.h&&c&&c.h!==said.h&&horse(m,said.h)?{instead:said.h}:{})})
 }
 return out.sort((a,b)=>a.to-b.to||+(b.k==='win'&&b.id==='win')-+(a.k==='win'&&a.id==='win'))
}
// Of two in one week the later one is shown, which is the bigger one. What came true long ago
// in an old save stays in the list of the calendar and does not jump out.
export function due(y:K.State,m:Memory,now:number):Way|undefined{return ways(m).filter(w=>w.to>=now-1&&w.to<=now&&!y.ways?.includes(w.id)).at(-1)}
export function shown(y:K.State,m:Memory):void{const l=ways(m).map(w=>w.id);if(l.length)y.ways=l}

export const leaves=(m:Memory,w:Way,prints:readonly Print[]):Leaf[]=>between(m,w.from,w.to,{key:w.k==='aachen'?'aachen':w.k==='own'?'height':w.near?'close':'ride',...(w.h!==undefined?{h:w.h}:{}),...(w.place?{place:w.place}:{}),...(w.round?{round:w.round}:{}),...(w.result?{result:w.result}:{}),...(w.near?{gap:w.near}:{})},prints)
export function wanted(m:Memory,prints:readonly Print[],now:number):string[]{
 const start=firstStart(m);if(!start)return []
 const films=[...ways(m).map(w=>leaves(m,w,prints)),between(m,start.at,now+1,{key:'ride'},prints)]
 return [...new Set(films.flatMap(l=>l.flatMap(d=>d.print?[d.print.id]:[])))]
}
// What became of the horse that was promised: where it went, or how high it got.
export function fate(m:Memory,w:Way){
 const h=w.instead;if(h===undefined)return
 const gone=trades(m,h).filter(t=>t.at<=w.to&&(t.what==='sold'||t.what==='retired'||t.what==='returned')).at(-1),best=rounds(m,{h,to:w.to}).filter(r=>!r.stage&&clear(r)).sort((a,b)=>b.tall-a.tall||a.at-b.at)[0]
 return {h,gone,best}
}
// What somebody said in the week of one of these days, if it is short enough to stand under a
// picture and stands by itself. Not twice the same person, as long as another one spoke.
// Whoever is angry has another day in mind than the good one in the picture.
const short=96,cross=['thenumber','polite']
export function voices(m:Memory,l:readonly Leaf[],most=3):Map<Leaf,{who:Said['who'],say:string}>{
 const out=new Map<Leaf,{who:Said['who'],say:string}>(),heard=new Set<string>()
 for(const again of [false,true])for(const d of l.slice(0,-1)){
  if(out.size>=most||out.has(d))continue
  for(const s of all(m,'said')){
   if(s.at!==d.at||s.take===undefined||cross.includes(s.scene)&&!['cost','out','fell','hurt','sold'].includes(d.key)||s.answer!==undefined||heard.has(s.who)&&!again||s.h!==undefined&&d.h!==undefined&&s.h!==d.h)continue
   let say='';try{say=read(m,{scene:s.scene,who:s.who,take:s.take,weight:0,found:{facts:[],...(s.h!==undefined?{h:s.h}:{})},moment:{where:'morning',at:s.at,seed:0,horses:[]}}).lines.map(q=>typeof q==='string'?q:'{').join(' ')}catch{continue}
   if(say.length<14||say.length>short||/[{}]|undefined|NaN/.test(say))continue
   out.set(d,{who:s.who,say});heard.add(s.who);break
  }
 }
 return out
}
export function count(m:Memory,w:Way){
 const l=rounds(m,{from:w.from,to:w.to}).filter(r=>r.h>0&&horse(m,r.h)&&(r.at<w.to||!w.round||(r.day??0)<=(w.round.day??9)))
 return {weeks:w.to-w.from,shows:showsOf(l),rounds:l.length,rails:l.reduce((n,r)=>n+(r.rails?.length??0),0),stops:l.reduce((n,r)=>n+(r.stops?.length??0),0),falls:l.filter(r=>r.fell).length,horses:[...new Set(l.map(r=>r.h))].map(h=>horse(m,h)!.name)}
}
