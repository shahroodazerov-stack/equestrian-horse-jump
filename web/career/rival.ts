// One rival at a time: the rider of the world list whose results are closest to
// yours. The rules. Only web/career.ts changes anything here, the pages ask
//
//   rival(c)     who it is, how it stands between you, and what they did lately
//
// They ride like everybody else, with dice of their own and the same strength as
// the others. What is different is where they are: at the shows you go to, as far as
// their ranking lets them in, and in every class that you ride there. So the only
// thing that is arranged is that you meet.
import {dice,horseNames,nations,pickOf} from '../../content/people'
import {places,type Show} from '../../content/season-plan'
import {field,levelOf} from '../../content/strength'
import {cityName} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import {ability,castOf,doors,green,injured,newcomer,railOf,ranking,stamp,travelled,type Lineup,type Mount,type Rival as Rider} from '../rivals'
import type {Row,Standing} from '../contest'
import type * as K from '../career'

// `lot` are the last meetings, 1 for each that you won. `form` are their places at
// every show they rode, with you or without. `apart` counts your shows that they could
// not enter.
export type Foe={id:number,since:number,lot:number[],form:number[],apart?:number,last?:Met}
type Met={p:string,w:number,s:number,won:boolean,gap?:number,faults?:[number,number]}
export type Rival={id:number,name:string,team:string,horse:string,you:number,they:number,last?:{place:string,week:number,won:boolean,gap?:number,faults?:[number,number]},form:number[],
 // The week in which they are back, if they are hurt.
 back?:number}
// Meetings that are looked at, and how many of them one has to win to have left the
// other behind.
const looks=8,far=7,least=6
const riderOf=(y:K.State,id:number)=>y.world.riders.find(q=>q.id===id)
// The three save their good horses for the big shows.
const mountOf=(q:Rider,level:number):Mount=>q.cast&&q.cast!=='luana'&&level<2?green(q):q.h[0]
export function rival(c:K.Career,l:Lang=tongue()):Rival|undefined{
 const y=c.state!,f=y.foe,q=f&&riderOf(y,f.id);if(!f||!q)return
 const [you,they]=y.duels[q.id]??[0,0],now=stamp(c.season,y.week),level=y.log.at(-1)?.l??0,b=f.last
 return {id:q.id,name:q.n,team:q.t,horse:mountOf(q,level)[0],you,they,form:[...f.form],...(b?{last:{place:cityName(places[b.p].city,l),week:b.w,won:b.won,...(b.gap!==undefined?{gap:b.gap}:{}),...(b.faults?{faults:b.faults}:{})}}:{}),...(injured(q,now)?{back:q.o!%52||52}:{})}
}

// --- Who it is ----------------------------------------------------------------------
// How often you would be in front of a rider in the classes you have ridden lately,
// from the rule that gives them their rails. Your round is what it was.
const counts=['speed','clock','phases','jumpoff','grandprix','final','derby']
function share(q:Rider,log:readonly K.Rec[],level:number):number{
 let sum=0
 for(const e of log){
  if(!e.n)continue
  const race=['speed','clock','phases','derby'].includes(e.k)?.7:0,at=places[e.p],a=ability(q,mountOf(q,e.l),!at.sand&&!at.indoor,e.k==='grandprix'&&e.l===5),rails=field(level).rails
  const mean=12.5*railOf(a,e.h,race)*rails,less=(m:number,k:number)=>{let p=Math.exp(-m),n=0;for(let i=0;i<k;i++){n+=p;p*=m/(i+1)}return {below:n,same:p}},mine=Math.round(e.f/4)
  if(e.j){const off=less(6.5*railOf(a,e.h,1)*rails,mine),clear=Math.exp(-mean);sum+=1-clear*(off.below+off.same/2)}
  else{const o=less(mean,mine);sum+=1-o.below-o.same/2}
 }
 return sum/log.length
}
const odds=(p:number)=>{const q=Math.min(.98,Math.max(.02,p));return Math.log(q/(1-q))},back=(z:number)=>1/(1+Math.exp(-z))
// The share for everybody who may come into question. What really happened between
// you corrects it twice: once for all of them, because a slow rider loses more of the
// even ones than the rule knows, and once for each of them.
export function chances(y:K.State):Map<number,number>{
 const log=y.log.filter(e=>counts.includes(e.k)).slice(-14),out=new Map<number,number>();if(!log.length)return out
 const level=levelOf(y);let said=0,did=0,n=0
 for(const q of y.world.riders){const p=share(q,log,level),v=y.near?.[q.id];out.set(q.id,p);if(v&&v[0]+v[1]>1){const w=v[0]+v[1];said+=w*p;did+=v[0];n+=w}}
 const move=n>5?odds(did/n)-odds(said/n):0
 for(const [id,p] of out){const v=y.near?.[id]??[0,0],q=back(odds(p)+move);out.set(id,(6*q+v[0])/(6+v[0]+v[1]))}
 return out
}
const home=(t:string)=>nations[t].home,land=(t:string)=>home(t)[1]<-30?0:home(t)[1]>60?2:1
export function choose(c:K.Career):Foe|undefined{
 const y=c.state!,now=stamp(c.season,y.week),had=y.foes??[],free=y.world.riders.filter(q=>!newcomer(q,now)&&!injured(q,now)&&!had.includes(q.id)&&q.n!==y.name)
 const make=(q:Rider):Foe=>({id:q.id,since:now,lot:[],form:[]}),known=chances(y)
 // Nobody has seen you ride yet. The one from the yard next door is on the same lists.
 if(!known.size){const lu=castOf(y.world,'luana');return lu&&free.includes(lu)?make(lu):undefined}
 const rank=new Map(ranking(y.world,now,y.p).map(q=>[q.id,q.place])),mine=rank.get(0)??300,level=Math.max(0,...y.log.slice(-6).map(e=>e.l)),off=(q:Rider)=>Math.abs(known.get(q.id)!-.5)
 const may=free.filter(q=>rank.get(q.id)!<=doors[level]),cast=may.filter(q=>q.cast&&off(q)<=.15).sort((a,b)=>off(a)-off(b))[0];if(cast)return make(cast)
 const z=(q:Rider)=>off(q)*7+Math.abs(rank.get(q.id)!-mine)/300+(land(q.t)===land(y.team)?0:.6)+travelled(home(q.t),y.log.at(-1)!.p)/9000
 const best=may.sort((a,b)=>z(a)-z(b)||a.id-b.id)[0];return best&&make(best)
}

// Nobody yet, or somebody who has stopped over the winter.
export const gone=(y:K.State,now:number)=>{const q=y.foe&&riderOf(y,y.foe.id);return !q||newcomer(q,now)}

// --- Where they are -------------------------------------------------------------------
// Puts them on the list of your show. Not into the country, not into a team, and not
// where their ranking doesn't open the door.
export function brings(y:K.State,s:Show,line:Lineup,now:number,place:(id:number)=>number|undefined):Lineup{
 const q=y.foe&&riderOf(y,y.foe.id);if(!q||newcomer(q,now)||injured(q,now)||places[s.place].land)return line
 if(!line.riders.includes(q.id)){if(line.teams||(place(q.id)??400)>doors[s.level])return line;return {...line,riders:[...line.riders,q.id],foe:q.id}}
 return {...line,foe:q.id}
}
// Nobody is at two shows in one week.
export function apart(lines:Record<string,Lineup>,here?:{show:string,line:Lineup}):Record<string,Lineup>{
 const f=here?.line.foe;if(!f)return lines
 return Object.fromEntries(Object.entries(lines).map(([id,l])=>[id,id!==here!.show&&l.riders.includes(f)?{...l,riders:l.riders.filter(q=>q!==f)}:l]))
}
// They start before you where nothing but the lot decides, so that there is something
// to beat. Their round is the same wherever they start.
export function ahead(rows:readonly Row[],at:number,foe:number|undefined,lot:number):{rows:Row[],at:number}{
 const i=rows.findIndex(q=>q.id===foe);if(i<at||i<0||!at)return {rows:[...rows],at}
 const out=[...rows],[row]=out.splice(i,1);out.splice(at-Math.floor(lot*Math.min(3,at)),0,row);return {rows:out,at:at+1}
}

// --- What comes of it ------------------------------------------------------------------
// After a class of yours. Everybody you met is counted a little, the rival by numbers.
export function met(y:K.State,board:readonly Standing[],w:{p:string,w:number,s:number}):void{
 const mine=board.find(b=>!b.row.id)!,near=y.near??={},front=(b:Standing)=>mine.place===b.place?.5:!b.place||mine.place&&mine.place<b.place?1:0
 for(const b of board)if(b.row.id){const v=near[b.row.id]??[0,0],x=front(b);near[b.row.id]=[v[0]*.85+x,v[1]*.85+1-x].map(n=>Math.round(n*100)/100) as [number,number]}
 const f=y.foe,b=f&&board.find(b=>b.row.id===f.id);if(!f||!b)return
 const x=front(b);if(x===.5)return
 const a=mine.row.r,r=b.row.r,same=mine.place&&b.place&&a.length===r.length&&mine.total===b.total,s=(q:Row['r'])=>q.at(-1)![3]??q.at(-1)![1],gap=same?Math.round((s(r)-s(a))*100)/100:undefined
 f.lot=[...f.lot,x].slice(-looks);f.last={...w,won:x>0,...(gap?{gap}:!same&&mine.place&&b.place&&a.length===r.length?{faults:[mine.total,b.total] as [number,number]}:{})}
}
// The end of a week: their places, their luck, and whether they are still the one.
export function week(c:K.Career,placed:readonly number[],there:boolean|undefined):void{
 const y=c.state!,f=y.foe,q=f&&riderOf(y,f.id),now=stamp(c.season,y.week)
 if(f&&q){
  f.form=[...f.form,...placed].slice(-6)
  // The three have lives of their own, see live() in web/rivals.ts.
  if(!q.cast&&!injured(q,now)){
   const r=dice(y.seed,'rival',c.season,y.week,q.id)
   if(r()<.018)q.o=now+4+Math.floor(r()*4)
   else if(r()<.02)newcome(q,r,y)
  }
  if(there===false&&!injured(q,now))f.apart=(f.apart??0)+1;else if(there)delete f.apart
  const won=f.lot.reduce((a,b)=>a+b,0),left=f.lot.length>=least&&(won>=Math.min(far,f.lot.length)||won<=Math.max(0,f.lot.length-far))
  if(!left&&(f.apart??0)<3)return
  y.foes=[...y.foes??[],f.id].slice(-5)
 }
 y.foe=choose(c);if(!y.foe)delete y.foe
}
// A horse from somewhere, a little better than their best or a little worse.
function newcome(q:Rider,r:()=>number,y:K.State){
 const used=new Set([...y.horses,...y.market].map(h=>h.name));for(const p of y.world.riders)for(const h of p.h)used.add(h[0])
 const name=pick(r,used);q.h=[...q.h,[name,8+Math.floor(r()*4),Math.round(Math.min(99,q.h[0][2]-4+r()*9))] as Mount].sort((a,b)=>b[2]-a[2]).slice(0,4)
}
const pick=(r:()=>number,used:Set<string>)=>{let n=pickOf(r,horseNames);for(let i=0;i<200&&used.has(n);i++)n=pickOf(r,horseNames);return n}

// --- The save ----------------------------------------------------------------------------
const int=(n:unknown,a=0,b=1e6)=>Number.isInteger(n)&&(n as number)>=a&&(n as number)<=b
// What can't be read is left out, and the next week finds somebody.
export const checkedFoe=(f:unknown):Foe|undefined=>{const q=f as Foe|undefined;return q&&int(q.id,1)&&int(q.since)&&Array.isArray(q.lot)&&q.lot.every(n=>n===0||n===1)&&Array.isArray(q.form)&&q.form.every(n=>int(n,0,99))&&(q.apart===undefined||int(q.apart))&&(!q.last||!!places[q.last.p]&&int(q.last.w)&&int(q.last.s)&&typeof q.last.won==='boolean')?q:undefined}
