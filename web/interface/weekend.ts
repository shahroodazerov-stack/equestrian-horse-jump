// The show as one page needs it: what is ridden and when, who starts before you,
// how it stands, and what you still need. Plain data, worked out from the career
// and changed by nothing here. Every rule is asked for in web/career.ts and
// web/contest.ts: who is through, who leads, who may start. Results of riders
// who have not started yet are never in it.
import {places,showOf,type Show} from '../../content/season-plan'
import * as K from '../career'
import {asBegun,classes,courseOf,stageName,standings,through,type Class,type Row,toTheTime} from '../contest'
import type {Career,Done,Live,State} from '../career'

export type Pair={id:number,name:string,team:string,horse:string,rank?:number,me?:true}
// One round of one rider. `out` in place of faults and time.
export type Round={faults:number,time:number,out?:'retired'|'eliminated'}
export type Standing=Pair&{place:number,total:number,rounds:Round[]}
// done: ridden. now: you are entered, or can enter. later: still to come. left:
// not ridden. shut: not open to you, with the reason. missed: you are not in it.
export type Condition='done'|'now'|'later'|'left'|'shut'|'missed'
export type Part={day:number,at:number,stage:number,name:string,round:string,big:boolean,tall:number,purse:number,points:number,state:Condition,why:string,mine?:Round&{place:number,of:number},prize?:number}
export type Turn=Pair&{number:number,gone?:Round&{place:number}}
// What a rider can still do about it, with the numbers that decide.
export type Need=
 |{what:'fit',horse:string,rounds:number,tall:number}   // good rounds until the next class of this show is open to a horse of yours
 |{what:'money',short:number}
 |{what:'through',faults:number,time?:number,so:number}  // to ride the next round. so: how many are through
 |{what:'lead',faults:number,time?:number,by?:Pair}      // to stand first
 |{what:'licence',rounds:number}
export type Weekend={
 show:Show,city:string,name:string,season:number,over:boolean,entered:boolean
 parts:Part[],now:number                       // the line of the programme that is next, -1 when the show is over
 horse?:{id:number,name:string,look:number,fatigue:number}
 order:Turn[],drawn:boolean,at:number          // your place in the order, -1 before it is drawn
 table:{part:number,rows:Standing[]}|undefined  // the class as it stands, or the last one
 needs:Need[],won:number,points:number}

const outs=[undefined,'eliminated','retired'] as const
const roundOf=(k:Class,q:Row,stage:number):Round|undefined=>{
 const r=q.r[stage];if(!r)return
 return {faults:r[0],time:k.kind==='phases'?r[3]??r[1]:r[1],...(r[2]?{out:outs[r[2]]}:{})}
}
const pairOf=(y:State,q:Row,rank?:Map<number,number>):Pair=>({id:q.id,name:K.nameOf(y,q.id),team:K.teamOf(y,q.id),horse:q.h,...(rank?.get(q.id)?{rank:rank.get(q.id)}:{}),...(q.id?{}:{me:true as const})})
const tableOf=(y:State,k:Class,rows:readonly Row[],stage:number):Standing[]=>standings(k,rows,stage).map(q=>({...pairOf(y,q.row),place:q.place,total:q.total,rounds:q.row.r.slice(0,stage+1).map((_,i)=>roundOf(k,q.row,i)!)}))
// The class as the riders at the gate know it: rounds that are still to come
// are taken out, also those that the career has already worked out.
export function known(y:State,k:Class,l:Live):Row[]{
 const stage=l.me.length,order=K.order(y,k,l,stage),me=order.findIndex(q=>!q.id),wait=new Set(order.slice(me).map(q=>q.id))
 const cut=(q:Row,n:number)=>q.r.length>n?{...q,r:q.r.slice(0,n)}:q
 return K.rowsOf(y,l).map(q=>cut(q,wait.has(q.id)?stage:stage+1)).filter(q=>q.r.length)
}
// The least that is good enough, asked of the rules themselves: how many faults
// there may be, and for those the slowest time. `slow` is a time nobody waits for.
export function least(enough:(faults:number,time:number)=>boolean,most=12,slow=240):{faults:number,time?:number}|undefined{
 for(let faults=most;faults>=0;faults-=4){
  if(enough(faults,slow))return {faults}
  if(!enough(faults,1))continue
  let a=100,b=slow*100
  while(b-a>1){const m=(a+b)>>1;if(enough(faults,m/100))a=m;else b=m}
  return {faults,time:a/100}
 }
}
// First, and alone there: a shared lead is not taken.
export const leads=(k:Class,rows:readonly Row[],stage:number)=>{const [a,b]=standings(k,rows,stage);return !a.row.id&&a.place===1&&b?.place!==1}
function needsOf(c:Career,k:Class,l:Live,rows:readonly Row[]):Need[]{
 const y=c.state!,stage=l.me.length,list:Need[]=[]
 // Penalties of a dressage test are no rails.
 if(k.kind==='combined'&&!stage)return list
 const mine=(faults:number,time:number)=>({id:0,h:'',r:[...l.me,[faults,time,0]]}) as Row,others=rows.filter(q=>q.id)
 if(stage+1<k.stages){
  const q=least((f,t)=>through(k,[...others,mine(f,t)],stage,0))
  // Where everybody comes back there is nothing to need.
  if(q&&(q.faults<12||q.time!==undefined))list.push({what:'through',...q,so:others.filter(o=>o.r[stage]&&through(k,others,stage,o.id)).length})
 }
 // Nearest to the time leads: no faster time would do, so none is named.
 if(others.some(toTheTime)&&(k.kind==='ride'||k.kind==='combined'))return list
 // The lead counts among those who have ridden this round.
 const gone=others.filter(q=>q.r[stage]),clear=k.kind==='grandprix'||k.kind==='jumpoff'||k.kind==='bars'
 if(gone.length&&!(clear&&!stage)&&k.kind!=='nations'&&k.kind!=='bars'){
  const q=least((f,t)=>leads(k,[...gone,mine(f,t)],stage)),first=standings(k,gone,stage)[0]
  // Behind somebody with three rails and more nobody counts any further.
  if(q&&(q.faults<12||q.time!==undefined))list.push({what:'lead',...q,...(first?.place?{by:pairOf(y,first.row)}:{})})
 }
 return list
}
// The lowest class of this show that no horse of yours can start in yet, and the
// good rounds that are missing, where age and talent allow it at all.
function growing(y:State,ahead:readonly Class[]):Need[]{
 const best=Math.max(0,...y.horses.map(h=>h.grade)),k=[...ahead].filter(k=>k.need>best&&!k.final).sort((a,b)=>a.need-b.need)[0];if(!k)return []
 const way=y.horses.filter(h=>k.need<=Math.min(h.scope,K.ripe(h.age))).map(h=>{let n=-h.good;for(let g=h.grade;g<k.need;g+=5)n+=K.roundsFor(g);return {h,n:Math.max(1,n)}}).sort((a,b)=>a.n-b.n)[0]
 return way?[{what:'fit',horse:way.h.name,rounds:way.n,tall:k.need}]:[]
}
export function weekend(c:Career):Weekend|undefined{
 const y=c.state,v=y?.visit??y?.past,s=v&&asBegun(showOf(v.season,v.show),v.drawn);if(!y||!v||!s)return
 const here=v===y.visit,at=places[s.place],list=classes(s),l=here?v.live:undefined,t=l?K.ticket(c):undefined,parts:Part[]=[]
 let now=-1
 for(const [i,k] of list.entries())for(let stage=0;stage<k.stages;stage++){
  const d=v.done[i] as Done|null,live=l?.i===i,shut=K.classOpen(c,s,k),course=courseOf(s,v.season,k,stage)
  const part:Part={day:k.day,at:i,stage,name:k.name,round:stageName(k,stage),big:k.tall===Math.max(...list.map(q=>q.tall)),tall:course.mode===1?0:k.kind==='bars'?k.tall+stage*10:Math.round(Math.max(...course.g.filter(g=>g.k&&!g.alt).map(g=>g.h))*100),purse:k.purse,points:k.points,state:'later',why:''}
  const rows=d?.rows??(live?K.rowsOf(y,l!):undefined),me=rows?.find(q=>!q.id),mine=me&&roundOf(k,me,stage)
  if(mine){
   const board=standings(k,rows!,stage);part.state='done';part.mine={...mine,place:board.find(q=>!q.row.id)!.place,of:board.length}
   if(d&&stage===k.stages-1||d&&!me!.r[stage+1])part.prize=d.prize
  }else if(d||live&&stage<l!.me.length)part.state='missed'
  else if(live&&stage===l!.me.length)part.state='now'
  else if(!live&&i<v.next||!here)part.state=shut?'shut':'left'
  else if(shut)part.state='shut'
  else if(!live&&i===v.next&&!stage)part.state='now'
  if(part.state==='shut')part.why=shut
  if(part.state==='now')now=parts.length
  parts.push(part)
 }
 const next=now<0?undefined:list[parts[now].at],horse=t?.horse??(next&&[...K.eligible(y,next)].sort((a,b)=>b.fresh-a.fresh)[0])
 const rank=new Map(K.ranks(c).filter(q=>q.points).map(q=>[q.id,q.place]))
 let order:Turn[]=[],needs:Need[]=[],table:Weekend['table']
 if(l&&t){
  const list=K.order(y,t.cls,l,t.stage),me=list.findIndex(q=>!q.id),rows=known(y,t.cls,l),board=new Map(standings(t.cls,rows,t.stage).map(q=>[q.row.id,q.place]))
  order=list.map((q,i)=>{const r=i<me?roundOf(t.cls,q,t.stage):undefined;return {...pairOf(y,q,rank),number:i+1,...(r?{gone:{...r,place:board.get(q.id)??0}}:{})}})
  if(rows.length)table={part:now,rows:tableOf(y,t.cls,rows,t.stage)}
  needs=needsOf(c,t.cls,l,rows)
 }else{
  // The order is drawn with the entry. Until then the page has the riders who
  // are here, best first.
  order=v.line.riders.map(id=>K.riderOf(y,id)).filter(q=>!!q).map(q=>pairOf(y,{id:q!.id,h:q!.h[0][0],r:[]},rank)).sort((a,b)=>(a.rank??1e4)-(b.rank??1e4)).map((q,i)=>({...q,number:i+1}))
  const last=v.done.map((d,i)=>({d,i})).filter(q=>q.d).at(-1)
  if(last){const k=list[last.i],stage=k.stages-1,line=parts.reduce((n,p,i)=>p.at===last.i&&p.mine?i:n,-1);table={part:line,rows:tableOf(y,k,last.d!.rows,stage)}}
  if(here&&next){
   const fee=K.feeOf(c,s,next)
   if(horse&&s.level>1&&c.cash<fee)needs.push({what:'money',short:fee-c.cash})
  }
 }
 if(here)needs.push(...growing(y,parts.filter(p=>p.state==='shut'||p.state==='later'||p.state==='now').map(p=>list[p.at])))
 if(here&&next&&!K.licensed(y)&&next.tall>=130&&(t?.stage??0)===0)needs.push({what:'licence',rounds:3-y.licence})
 return {show:s,city:at.city,name:at.name,season:v.season,over:now<0,entered:!!t,parts,now,...(horse?{horse:{id:horse.id,name:horse.name,look:horse.look,fatigue:t?.fatigue??K.fatigueOf(horse)}}:{}),
  order,drawn:!!t,at:order.findIndex(q=>q.me),table,needs,won:v.done.reduce((n,d)=>n+(d?.prize??0),0),points:v.done.reduce((n,d)=>n+(d?.points??0),0)}
}
