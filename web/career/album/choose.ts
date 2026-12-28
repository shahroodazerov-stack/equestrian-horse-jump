// The year of one rider as a book: which days have a page, and which print lies on it. Plain
// values in, plain values out, and nothing is written down: the same memory and the same
// drawer give the same book.
//
//   yearLeaves(memory,season,prints)   the cover, five to seven days in the order in which
//                                      they came, the last fence, and the year in numbers
//   farewell(memory,horse,prints)      the four pages of a horse on the day it leaves
//   between(memory,from,to,end,prints) the days on the way to one that came true (../way/rules.ts)
//
// The days are those of the list in the winter (../year.ts), and beside them the rail that
// cost a class, the closest day against one of the three, and the last round of the year.
import {all,clear,closest,done,horse,meetings,railed,resultOf,results,rounds,roundsOf,seasonOf,trades} from '../memory'
import {daysOf} from '../year'
import {value} from '../photos/moments'
import type {Memory,Result,Rider,Round,Trade} from '../facts'
import type {Print} from '../photos/store'

export type Leaf={k:'cover'|'day'|'sum'|'horse'|'count',key:string,at:number,h?:number,place?:string,round?:Round,result?:Result,trade?:Trade,
 gap?:{who:Rider,s:number,you:number,they:number},weeks?:number,print?:Print}
type Day=Leaf&{z:number}
// So many days have a page, and not more than this of one kind: five wins are a table.
const fewest=4,most=6,few:Record<string,number>={win:2,placed:1,height:2,cost:1,close:1,out:1,fell:1,bought:1,came:1,hurt:1,ride:2}
// A day below this comes only where the book would be too thin without it.
const worth=52
const last=<X>(l:readonly X[])=>l[l.length-1]
const roundFor=(m:Memory,q:Result)=>last(roundsOf(m,q))

function days(m:Memory,from:number,to:number,h?:number):Day[]{
 const out:Day[]=[],own=(q:{h:number})=>q.h>0&&!!horse(m,q.h)&&(h===undefined||q.h===h)
 for(const d of daysOf(m,from,to)){
  const f=d.f.facts[0],about=d.f.h;if(!about||h!==undefined&&about!==h)continue
  // Money is no picture, and the close days are looked for below, by the hundredth.
  if(d.key==='owing'||d.key==='refused'||d.key==='dublin.broke'||d.key.startsWith('close'))continue
  const key=d.key==='win.gp'?'win':d.key.replace(/\.out$/,''),base={k:'day' as const,key,at:d.at,z:d.z,h:about,...(d.f.then?.place?{place:d.f.then.place}:{})}
  if(f.k==='round')out.push({...base,round:f,...(resultOf(m,f)?{result:resultOf(m,f)}:{})})
  else if(f.k==='result')out.push({...base,result:f,...(roundFor(m,f)?{round:roundFor(m,f)}:{})})
  else if(f.k==='trade'){const r=last(rounds(m,{h:about}));out.push({...base,trade:f,...(r?{place:r.place}:{})})}
  else if(f.k==='body')out.push({...base,z:54,weeks:f.weeks??1})
  else if(d.key==='dublin'){const r=rounds(m,{h:about,from:d.at,to:d.at}).filter(clear).at(-1);if(r)out.push({...base,round:r,place:r.place})}
 }
 // One rail in the deciding round, and the class was gone.
 for(const {round,result,spot} of railed(m,{from,to}))if(own(round)&&result.pos<9)out.push({k:'day',key:'cost',at:round.at,z:64+2*round.level+(spot.last?8:0)+(result.led?5:0)-Math.min(8,result.pos),h:round.h,place:round.place,round,result})
 const near=closest(meetings(m,undefined,from,to).filter(q=>own(q.fact)&&q.ahead&&q.s!==undefined&&Math.abs(q.s)<1))
 if(near){const r=roundFor(m,near.fact);out.push({k:'day',key:'close',at:near.fact.at,z:55+18*(1-Math.abs(near.s!)),h:near.fact.h,place:near.fact.place,result:near.fact,gap:{who:near.who,s:near.s!,you:near.you,they:near.they},...(r?{round:r}:{})})}
 // Whatever else was ridden, the higher and the better the sooner.
 for(const q of results(m,{from,to}))if(own(q)&&q.pos){const r=roundFor(m,q);out.push({k:'day',key:'ride',at:q.at,z:12+3*q.level+24*(1-q.pos/Math.max(2,q.of)),h:q.h,place:q.place,result:q,...(r?{round:r}:{})})}
 return out
}
function chosen(list:Day[],taken:readonly Day[]):Day[]{
 const out=[...taken],n=new Map<string,number>()
 for(const d of [...list].sort((a,b)=>b.z-a.z||a.at-b.at)){
  if(out.length>=most+taken.length||d.z<worth&&out.length>=fewest+taken.length)break
  // One week has one page, and a horse that leaves is not in the same week as its last start.
  if((n.get(d.key)??0)>=(few[d.key]??1)||out.some(q=>q.at===d.at&&(q.h===d.h||!q.trade&&!d.trade)))continue
  n.set(d.key,(n.get(d.key)??0)+1);out.push(d)
 }
 return out.sort((a,b)=>a.at-b.at||+(a.key==='last')-+(b.key==='last')||b.z-a.z)
}
// How well a print fits a day. One that he paid for goes before one from the drawer, and a
// rail that cost the class is shown by the rail.
const wish:Record<string,string>={cost:'rail',out:'stop',fell:'fall',last:'last'}
// Nobody hangs these on a front page.
const wrong=(p:Print)=>p.shot.kind==='rail'||p.shot.kind==='stop'||p.shot.kind==='fall'
function fits(p:Print,d:Leaf):number{
 const c=d.round??d.result
 return (p.kept?6:0)+(c&&p.cls===c.cls&&p.tall===c.tall?4:0)+(d.round&&p.stage===d.round.stage?1:0)+(wish[d.key]===p.shot.kind?7:0)+(d.key==='win'&&wrong(p)?-3:0)+(d.key==='fell'&&p.shot.kind==='stop'?5:0)+value(p.shot,p.pos)/9
}
const best=(l:readonly Print[],n:(p:Print)=>number)=>[...l].sort((a,b)=>n(b)-n(a)||a.at-b.at||a.shot.tick-b.shot.tick)[0]
function laid(leaves:Leaf[],prints:readonly Print[]):Leaf[]{
 // Two pages side by side are not taken from the same place, if there is another print.
 const beside=(d:Leaf,p:Print)=>{const i=leaves.indexOf(d);return p.shot.style&&[leaves[i-1],leaves[i+1]].some(q=>q?.print?.shot.style===p.shot.style)?-.9:0}
 const used=new Set<string>(),take=(d:Leaf,of:readonly Print[],n:(p:Print)=>number)=>{const p=best(of.filter(p=>!used.has(p.id)),p=>n(p)+beside(d,p));if(p){used.add(p.id);d.print=p}}
 for(const d of leaves)if(d.place&&!d.trade)take(d,prints.filter(p=>p.at===d.at&&(d.h===undefined||p.h===d.h)),p=>fits(p,d))
 // A horse that came or went is seen where it was at its best.
 for(const d of leaves)if((d.trade||d.key==='hurt')&&!d.print)take(d,prints.filter(p=>p.h===d.h),p=>(p.kept?3:0)+value(p.shot,p.pos)+(wrong(p)?-4:0))
 return leaves
}
// The best one that lies on none of the other pages, and none where something went wrong.
const front=(prints:readonly Print[],used:readonly Leaf[])=>best(prints.filter(p=>!used.some(d=>d.print===p)&&!wrong(p)),p=>(p.kept?3:0)+value(p.shot,p.pos)+(used.some(d=>d.at===p.at)?-1:0))

export function yearLeaves(m:Memory,season:number,prints:readonly Print[]):Leaf[]{
 const from=season*52,to=from+51,rode=rounds(m,{from,to}).filter(r=>r.h>0&&horse(m,r.h));if(!rode.length)return []
 const end=last(rode),fin=resultOf(m,end),lastOne:Day={k:'day',key:'last',at:end.at,z:99,h:end.h,place:end.place,round:end,...(fin?{result:fin}:{})}
 // A horse that came or was lame has a page only if there is a picture of it, and the year ends with its last fence.
 const mine=prints.filter(p=>p.season===season),seen=(d:Day)=>!['bought','came','hurt'].includes(d.key)||mine.some(p=>p.h===d.h)
 const list=laid(chosen(days(m,from,to).filter(d=>seen(d)&&d.at<=end.at&&(d.key!=='first'||seasonOf(rounds(m)[0].at)===season)),[lastOne]).map(({z,...d})=>d),mine),cover=front(mine,list),where=cover?.place??rode.find(r=>!list.some(d=>d.place===r.place))?.place??rode[0].place
 // Without a print the front shows a place that no other page shows.
 return [{k:'cover',key:'cover',at:from,place:where,...(cover?{print:cover}:{})},...list,{k:'sum',key:'sum',at:to}]
}

// Four pages: the horse, its best day, a day on which it went wrong or was close, and the
// sum. One that has hardly been ridden goes without.
const known=6
export function farewell(m:Memory,h:number,prints:readonly Print[]):Leaf[]{
 const rode=rounds(m,{h}),gone=last(trades(m,h).filter(t=>t.what==='sold'||t.what==='retired'));if(!horse(m,h)||!gone||rode.length<known)return []
 const mine=prints.filter(p=>p.h===h),list=days(m,0,gone.at,h).filter(d=>!d.trade&&d.key!=='first'&&d.key!=='hurt').sort((a,b)=>b.z-a.z||a.at-b.at)
 const good=list.find(d=>['win','final','team','aachen','dublin','height','placed'].includes(d.key))??list[0],bad=list.find(d=>d!==good&&d.at!==good?.at&&['cost','fell','out','close'].includes(d.key))??list.find(d=>d.at!==good?.at)
 const came=all(m,'trade').find(t=>t.h===h&&t.what==='bought'),pages:Leaf[]=[{k:'horse',key:'horse',at:came?.at??rode[0].at,h,place:rode[0].place,...(came?{trade:came}:{})},...[good,bad].flatMap(d=>d?[{...d}]:[]).sort((a,b)=>a.at-b.at).map(({z,...d}:Day)=>d),{k:'count',key:'count',at:gone.at,h,place:last(rode).place,trade:gone}]
 const middle=laid(pages.slice(1,-1),mine),free=()=>mine.filter(p=>!pages.some(d=>d.print===p)&&!middle.some(d=>d.print===p))
 // The front takes the best that is left, and the last page the latest of the others.
 const whole=[pages[0],...middle,pages[pages.length-1]],face=best(free().filter(p=>!wrong(p)),p=>(p.kept?3:0)+value(p.shot,p.pos));if(face)whole[0].print=face
 const end=best(free().filter(p=>p!==face&&p.shot.kind!=='stop'&&p.shot.kind!=='fall'),p=>p.at);if(end)last(whole).print=end
 return whole
}
// The way to a day that somebody has ridden for: how it began, what counted most between, and
// the day itself. One thing that went wrong is always among them, if anything did.
// Of two days the one that he has a picture of.
const steps=5,pictured=24,wrongs=['cost','out','fell','hurt','sold']
export function between(m:Memory,from:number,to:number,end:Omit<Leaf,'k'|'at'>,prints:readonly Print[]):Leaf[]{
 const start=rounds(m,{from,to}).find(r=>r.h>0&&horse(m,r.h)&&r.at<to);if(!start)return []
 const list=days(m,start.at,to-1).filter(d=>!['first','bought','came'].includes(d.key)&&!(d.at===start.at&&d.h===start.h)).map(d=>({...d,z:d.z+(prints.some(p=>p.at===d.at&&p.h===d.h)?pictured:0)})).sort((a,b)=>b.z-a.z||a.at-b.at),out:Day[]=[]
 const free=(d:Day)=>!out.some(q=>q.at===d.at)&&out.filter(q=>q.key===d.key).length<(few[d.key]??1)
 const bad=list.find(d=>wrongs.includes(d.key));if(bad)out.push(bad)
 for(const d of list)if(out.length<steps&&free(d))out.push(d)
 const {z:_,...first}={k:'day' as const,key:'first',at:start.at,z:0,h:start.h,place:start.place,round:start,...(resultOf(m,start)?{result:resultOf(m,start)}:{})}
 const way=laid([first,...out.sort((a,b)=>a.at-b.at).map(({z,...d})=>d),{k:'day',at:to,...end}],prints)
 // A picture on which every rail lies in its cups says nothing about the one that fell. Better none.
 for(const d of way)if(wish[d.key]&&d.print&&!wrong(d.print))delete d.print
 return way
}
// What the page of the numbers says about a horse, and about a year.
export const tally=(m:Memory,q:{h?:number,from?:number,to?:number})=>{
 const rode=rounds(m,q).filter(r=>r.h>0&&horse(m,r.h)),first=rode.filter(r=>!r.stage),fine=first.filter(clear),won=results(m,q).filter(r=>r.h>0&&horse(m,r.h))
 return {starts:first.length,clear:fine.length,home:rode.filter(done).length,wins:won.filter(r=>r.pos===1&&r.cls!=='nations').length,placed:won.filter(r=>r.pos>0&&r.pos<4).length,tall:Math.max(0,...fine.map(r=>r.tall)),prize:won.reduce((n,r)=>n+r.prize,0),shows:new Set(rode.map(r=>r.at+r.place)).size,horses:[...new Set(rode.map(r=>r.h))]}
}
