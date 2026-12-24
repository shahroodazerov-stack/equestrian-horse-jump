// The first page at home after a show knows how it went. What is said there is about that
// show, or nothing is said: by Hanneke or Tomek, who saw it, by one of the three who rode
// the same class, or by somebody who wasn't there and has read the results. Always after
// a fall or a win in the highest class you rode, else three times out of four, and never
// in words that were used a few weeks ago. And each horse stands there with the best it
// did at the weekend.
//
//   sunday(c,m)        what stands under the names of the horses, by horse
//   monday(c,m)        who says what, or nothing. `must`: even if somebody else is talking
import {dice} from '../../content/people'
import {places} from '../../content/season-plan'
import {Ends} from '../../content/ride-events'
import {beside,promised,sunday as lines,there as saw,type Seen,type Sunday} from '../../content/story/en/monday'
import {fence} from '../../content/story/en/words'
import {stamp} from '../rivals'
import {nameOf} from '../career'
import type * as K from '../career'
import {riders,type Memory,type Result,type Rider,type Round,type Who} from './facts'
import {all,clear,firstClear,results,rounds,vows} from './memory'
import type {Plan} from './plan'
import {known,trim} from './meet'
import {sulks} from './rail'

const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
const said=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve']
// The show that ended yesterday, if this is the Monday after one.
export function weekend(c:K.Career):number|undefined{
 const y=c.state!,p=y.past;return p&&!y.visit&&p.season===c.season?(w=>w===y.week-1?stamp(c.season,w):undefined)(weekOf(p)):undefined
}
const weekOf=(p:NonNullable<K.State['past']>)=>Number(/^\d+/.exec(p.show)?.[0]??-9)
export type Shown={place:string,pos:number,of:number,how?:string}
const ended=(r:Round)=>r.fell||r.end===Ends.Fell?'fell':r.end===Ends.Retired?'retired':r.end!==Ends.Complete&&r.end!==Ends.Withdrawn&&r.end?'eliminated':undefined
// The best place of the weekend counts, and in the highest class if there are two.
export function sunday(c:K.Career,m:Memory):Map<number,Shown>{
 const at=weekend(c),out=new Map<number,Shown>();if(at===undefined)return out
 for(const h of c.state!.horses){
  const own=results(m,{h:h.id,from:at,to:at}),top=own.filter(q=>q.pos).sort((a,b)=>a.pos-b.pos||b.tall-a.tall)[0]
  if(top)out.set(h.id,{place:top.place,pos:top.pos,of:top.of})
  else{const r=rounds(m,{h:h.id,from:at,to:at}).filter(ended).at(-1);if(r)out.set(h.id,{place:r.place,pos:0,of:0,how:ended(r)})}
 }
 return out
}
export type Word={who:Who,text:string,must:boolean}
// A fall, or a win in the highest class you rode. That goes before everything else.
export function loud(c:K.Career,m:Memory):boolean{
 const at=weekend(c);if(at===undefined)return false
 const own=rounds(m,{from:at,to:at});return own.some(r=>ended(r)==='fell')||results(m,{from:at,to:at}).some(q=>q.pos===1&&q.tall===Math.max(...own.map(r=>r.tall)))
}
// An owner who rings on that Monday rings again a week later, if there is a week at home
// before his offer ends.
export function waits(c:K.Career,p?:Plan):boolean{
 const y=c.state!,next=p?.stops.find(q=>q.week>y.week);return weekend(c)!==undefined&&!!y.call&&y.call.until-stamp(c.season,y.week)>1&&(!next||stamp(c.season,next.week)>y.call.until-1)
}
export function monday(c:K.Career,m:Memory):Word|undefined{
 const at=weekend(c),y=c.state!,heard=y.heard??=[];if(at===undefined)return
 const own=rounds(m,{from:at,to:at}),res=results(m,{from:at,to:at});if(!own.length)return
 const at_=(key:string,list:string[],slots:Record<string,string|undefined>)=>{
  // The one that was said the longest time ago, and never one with a hole in it.
  const r=dice(y.seed,'monday',at,key),fits=list.map((text,i)=>({text,i,z:r()})).filter(q=>[...q.text.matchAll(/\{(\w+)\}/g)].every(([,k])=>slots[k.toLowerCase()]))
  // The game may have been closed on that page. Then the same is said again.
  const mark='monday.'+at,before=heard.indexOf(mark);if(before>=0&&!heard[before+1]?.startsWith('mon/'+key+'/'))return
  const same=before<0?undefined:fits.find(q=>heard[before+1]==='mon/'+key+'/'+q.i)
  const t=same??fits.sort((a,b)=>heard.lastIndexOf('mon/'+key+'/'+a.i)-heard.lastIndexOf('mon/'+key+'/'+b.i)||a.z-b.z)[0]
  // Words that are still in the ear are worse than none.
  if(!t||!same&&heard.filter(k=>k.startsWith('mon/')).slice(-10).includes('mon/'+key+'/'+t.i))return
  if(!same){const old=heard.findIndex(k=>k.startsWith('monday.'));if(old>=0)heard.splice(old,1);heard.push(mark,'mon/'+key+'/'+t.i);trim(heard)}
  return t.text.replace(/\{(\w+)\}/g,(_,k:string)=>{const v=slots[k.toLowerCase()]!;return k[0]===k[0].toUpperCase()?v[0].toUpperCase()+v.slice(1):v})
 }
 const name=(h:number|undefined)=>h===undefined?undefined:y.horses.find(q=>q.id===h)?.name,city=places[own[0].place].city
 // The round that people talk about: a fall, a win, one that ended early, else the best class.
 const fell=own.find(r=>ended(r)==='fell'),won=res.filter(q=>q.pos===1).sort((a,b)=>b.tall-a.tall)[0]
 const best=[...res].filter(q=>q.pos).sort((a,b)=>b.tall-a.tall||a.pos-b.pos)[0],out=own.filter(ended).sort((a,b)=>b.tall-a.tall)[0]
 const mine=(q:Result)=>own.filter(r=>r.h===q.h&&r.tall===q.tall&&r.cls===q.cls&&!r.stage).at(-1)
 let key:Sunday,h:number,q:Result|undefined,r:Round|undefined
 if(fell){key='fell';h=fell.h;r=fell}
 else if(won){key='win';h=won.h;q=won}
 else if(best){q=best;h=best.h;r=mine(best);key=best.pos<=5?'placed':r?.rails?.length?'rails':r&&!r.faults?'clear':'placed'}
 else if(out){key='out';h=out.h;r=out}
 else return
 // Every fifth place is a good one, twentieth is no news.
 if(key==='placed'&&q!.pos>8)return
 // What those know who stood at the ring. The round that decided the place is the last one.
 const last=q&&own.filter(r=>r.h===h&&r.tall===q!.tall&&r.cls===q!.cls).at(-1),one=q&&mine(q)||r,by=q?.with&&!q.with.f&&q.with.s?Math.abs(q.with.s):undefined
 const before=rounds(m,{h,to:at-1}).filter(clear),new_=own.find(r=>r.h===h&&!r.stage&&clear(r)&&before.length>1&&firstClear(m,r.tall,h)===r)
 const seen:Seen=key!=='fell'&&key!=='win'&&key!=='out'?one?.stops?.length?'stop':q&&q.pos>1&&last?.stage&&last.rails?.length===1&&q.with?.f?'off':new_?'first':q&&q.pos>1&&by&&by<1?'near':one&&!one.rails?.length&&one.late?'late':key:key
 const spot=seen==='stop'||seen==='out'?one?.stops?.at(-1):seen==='fell'?one?.fell:seen==='off'?last?.rails?.[0]:one?.rails?.[0],horse_=y.horses.find(q=>q.id===h),[he,him,his]=[['she','her','her'],['he','him','his'],['he','him','his']][horse_?.sex??1]
 const slots:Record<string,string|undefined>={city,horse:name(h),nth:q&&nth(q.pos),of:q&&String(q.of),faults:r&&r.faults>1?said[r.faults]??String(r.faults):undefined,n:r?.rails?.length?String(r.rails[0].n):undefined,out:r&&ended(r),
  he,him,his,fence:spot&&fence(spot)+(spot.last?' fence':''),who:q?.with?nameOf(y,q.with.id):undefined,gap:by&&by<8?tenths(by):undefined,late:one?.late?one.late===1?'a fault':(said[one.late]??one.late)+' faults':undefined,tall:new_&&(new_.tall/100).toFixed(2),prize:q&&q.prize>99?'€'+q.prize.toLocaleString('en-GB'):undefined}
 // A word that was given to somebody at home goes first.
 for(const k of all(m,'kept','broke').filter(k=>k.at>=at)){
  const v=vows(m).find(v=>v.id===k.vow),key=v&&`${v.to}.${v.what}.${k.k}`;if(!v||!key||!promised[key])continue
  const text=at_(key,promised[key],{...slots,horse:name(v.h)??name(h)});if(text)return {who:v.to,text,must:true}
 }
 // Who has read it: the owner of the horse, or one of the three who had the weekend off.
 const top=Math.max(...own.map(r=>r.tall)),must=key==='fell'||key==='win'&&q!.tall===top,there=y.past!.line.riders,met=riders.filter((w):w is Rider=>m.ids[w]!==undefined&&!there.includes(m.ids[w]!)&&known(m,w,heard)&&!(w==='luana'&&sulks(m,at)))
 const list:(keyof typeof lines)[]=m.horses[h]?.owner==='philippa'?['philippa']:met,r2=dice(y.seed,'monday',at)
 if(!must&&r2()<.25)return
 // One of the three who rode the same class, if it was near enough to talk about.
 const rode=(q?.cast??[]).filter(c=>c.pos&&known(m,c.who,heard)&&!(c.who==='luana'&&sulks(m,at))&&Math.abs(c.pos-q!.pos)<=6&&c.pos!==q!.pos),met_=rode[Math.floor(r2()*rode.length)]
 if(met_&&key!=='fell'&&r2()<.5){const {who,pos}=met_,side=pos>q!.pos?'you':'they',text=at_(who+'.'+side,beside[who][side],{...slots,they:nth(pos)});if(text)return {who,text,must}}
 const from=[...(list.length&&r2()<.5?[list[Math.floor(r2()*list.length)]]:[]),...(r2()<.6?['hanneke','tomek'] as const:['tomek','hanneke'] as const)]
 for(const who of from){
  if(who==='tomek'&&horse_?.hurt)continue
  const near=who==='hanneke'||who==='tomek',text=at_(who+'.'+(near?seen:key),near?saw[who][seen]:lines[who][key],slots);if(text)return {who,text,must}
 }
}
const few=(n:number,what:string)=>(said[n]??n)+' '+what+(n===1?'':'s')
const tenths=(s:number)=>s<.095?few(Math.max(1,Math.round(s*100)),'hundredth'):s<.95?few(Math.round(s*10),'tenth'):s<1.05?'a second':s.toFixed(1)+' seconds'
