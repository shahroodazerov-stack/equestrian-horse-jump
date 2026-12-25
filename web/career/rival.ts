// One rival at a time: the rider of the world list whose results are closest to
// yours. The rules. Only web/career.ts changes anything here, the pages ask
//
//   rival(c)     who it is, how it stands between you, and what they did lately
//
// They ride like everybody else, with dice of their own and the same strength as
// the others. What is different is where they are: at the shows you go to, as far as
// their ranking lets them in, and in every class that you ride there. So the only
// thing that is arranged is that you meet.
import {dice,horseNames,nations,pickOf,type Dice} from '../../content/people'
import {places,showOf,type Show} from '../../content/season-plan'
import {levelOf} from '../../content/strength'
import {cityName} from '../../content/season-wishes'
import {tongue,type Lang} from '../../content/season-weekend'
import {castOf,doors,green,injured,keen,newcomer,ranking,round,stamp,travelled,type Lineup,type Mount,type Rival as Rider,type Task} from '../rivals'
import {along,classes,courseOf,phaseEnd,type Class,type Row,type Standing} from '../contest'
import type * as K from '../career'

// `lot` are the last meetings, 1 for each that you won. `form` are their places at
// every show they rode, with you or without. `apart` counts your shows that they could
// not enter.
export type Foe={id:number,since:number,lot:number[],form:number[],apart?:number,last?:Met,
 // And the last time at another show, which is what they still think of in the warm-up.
 before?:Met,
 // How often you were to be in front of them, as it was reckoned when they were chosen.
 p?:number}
type Met={p:string,w:number,s:number,won:boolean,gap?:number,faults?:[number,number]}
export type Rival={id:number,name:string,team:string,horse:string,you:number,they:number,last?:{place:string,week:number,won:boolean,gap?:number,faults?:[number,number]},form:number[],
 // The week in which they are back, if they are hurt.
 back?:number}
// Meetings that are looked at, how many of them you have to win to have left the other
// behind, and how many you have to lose until it is somebody nearer to you. Whoever is
// beaten seven times in eight stays away by himself, a player who is only gives up.
const looks=8,far=7,lost=6,least=6
// How often you are to be in front of the next one, as far as anybody can know it.
const even=.55
// What was reckoned about the ones before and what came of it, the later ones more. A
// rider who loses more often than the reckoning says is better met by somebody weaker the
// next time, and the other way round. It changes who comes, never how they ride.
export type Guess=[said:number,did:number,n:number]
const odds=(p:number)=>{const q=Math.min(.97,Math.max(.03,p));return Math.log(q/(1-q))}
const taught=(p:number,g?:Guess)=>g&&g[2]>6?1/(1+Math.exp(-odds(p)-Math.min(1,Math.max(-1,(odds(g[1]/g[2])-odds(g[0]/g[2]))*g[2]/(g[2]+10))))):p
const riderOf=(y:K.State,id:number)=>y.world.riders.find(q=>q.id===id)
// The three save their good horses for the big shows.
const mountOf=(q:Rider,level:number):Mount=>q.cast&&q.cast!=='luana'&&level<2?green(q):q.h[0]
export function rival(c:K.Career,l:Lang=tongue()):Rival|undefined{
 const y=c.state!,f=y.foe,q=f&&riderOf(y,f.id);if(!f||!q)return
 const [you,they]=y.duels[q.id]??[0,0],now=stamp(c.season,y.week),level=y.log.at(-1)?.l??0,b=f.last
 return {id:q.id,name:q.n,team:q.t,horse:mountOf(q,level)[0],you,they,form:[...f.form],...(b?{last:{place:cityName(places[b.p].city,l),week:b.w,won:b.won,...(b.gap!==undefined?{gap:b.gap}:{}),...(b.faults?{faults:b.faults}:{})}}:{}),...(injured(q,now)?{back:q.o!%52||52}:{})}
}

// --- Who it is ----------------------------------------------------------------------
// How often you would be in front of a rider, found out by letting that rider go the
// courses of your last classes, a few times each, by the same rules as at a show and
// with dice of its own. Your round is what it was. Form is left out: it is another one
// next month. What comes out is only used to say who is about as good as you are. From
// then on both of you ride, and nobody adds or takes anything.
const counts=['speed','clock','phases','jumpoff','grandprix','final','derby'],back=26,times=5
type Gone={k:Class,e:K.Rec,at:readonly Task[],z:number}
function courses(y:K.State):Gone[]{
 const level=levelOf(y)
 return y.log.filter(e=>counts.includes(e.k)).slice(-back).reverse().flatMap((e,i)=>{
  const s=showOf(e.s,e.w+e.p),k=s&&classes(s).find(k=>k.kind===e.k&&k.tall===e.h);if(!s||!k||places[s.place].land)return []
  const at=places[s.place],grass=!at.sand&&!at.indoor,big=s.level===5&&k.kind==='grandprix'||k.kind==='final',race=['speed','clock','derby','phases'].includes(k.kind)
  const task=(stage:number):Task=>{const course=courseOf(s,e.s,k,stage);return {course,tall:k.kind==='derby'?146:k.tall,way:race?'clock':stage?k.kind==='final'?'clock':'jumpoff':'allowed',big,grass,build:0,level,...(k.kind==='phases'?{split:1-(course.g[phaseEnd(course)]?along(course,phaseEnd(course)):.5)}:{}),wear:k.kind==='final'?stage:0,keen:keen(k.kind)}}
  return [{k,e,at:[task(0),...(k.stages>1?[task(1)]:[])],z:.94**i}]
 })
}
// 1 if you are in front, 0 if they are.
function duel(q:Rider,h:Mount,{k,e,at}:Gone,r:Dice):number{
 const a=round(q,h,at[0],r),better=(f:number,t:number)=>e.f<f||e.f===f&&e.t<t?1:e.f===f&&e.t===t?.5:0
 if(!e.n)return a[2]?.5:0
 if(a[2])return 1
 if(at.length<2)return better(a[0],k.kind==='phases'?a[3]!:a[1])
 if(k.kind==='final'){const b=round(q,h,at[1],r);return b[2]?1:better(a[0]+b[0],b[1])}
 // In a jump-off or not: that comes before everything else.
 if(!e.j)return a[0]?better(a[0],a[1]):0
 if(a[0])return 1
 const b=round(q,h,at[1],r);return b[2]?1:better(b[0],b[1])
}
// The share for everybody who may come into question, corrected by what really
// happened between you.
export function chances(y:K.State,who:(q:Rider)=>boolean=()=>true):Map<number,number>{
 const list=courses(y),out=new Map<number,number>(),sum=list.reduce((n,g)=>n+g.z,0);if(!list.length)return out
 for(const q of y.world.riders)if(who(q)){
  const r=dice(y.seed,'even',q.id),v=y.near?.[q.id]??[0,0];let n=0
  for(const g of list){const h=mountOf(q,g.e.l);for(let i=0;i<times;i++)n+=g.z*duel({...q,f:0},h,g,r)/times}
  out.set(q.id,(12*n/sum+v[0])/(12+v[0]+v[1]))
 }
 return out
}
const home=(t:string)=>nations[t].home,land=(t:string)=>home(t)[1]<-30?0:home(t)[1]>60?2:1
export function choose(c:K.Career):Foe|undefined{
 const y=c.state!,now=stamp(c.season,y.week),had=y.foes??[],free=y.world.riders.filter(q=>!newcomer(q,now)&&!injured(q,now)&&!had.includes(q.id)&&q.n!==y.name)
 const known=chances(y,q=>free.includes(q)),make=(q:Rider):Foe=>({id:q.id,since:now,lot:[],form:[],...(known.has(q.id)?{p:Math.round(known.get(q.id)!*100)/100}:{})})
 // Nobody has seen you ride yet. The one from the yard next door is on the same lists.
 if(!known.size){const lu=castOf(y.world,'luana');return lu&&free.includes(lu)?make(lu):undefined}
 const rank=new Map(ranking(y.world,now,y.p).map(q=>[q.id,q.place])),mine=rank.get(0)??300,level=Math.max(0,...y.log.slice(-6).map(e=>e.l)),off=(q:Rider)=>Math.abs(taught(known.get(q.id)!,y.guess)-even)
 const may=free.filter(q=>rank.get(q.id)!<=doors[level]),cast=may.filter(q=>q.cast&&off(q)<=.08).sort((a,b)=>off(a)-off(b))[0];if(cast)return make(cast)
 const z=(q:Rider)=>off(q)*12+Math.abs(rank.get(q.id)!-mine)/300+(land(q.t)===land(y.team)?0:.6)+travelled(home(q.t),y.log.at(-1)!.p)/9000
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
 const all=[here?.line.foe,here?.line.known,here?.line.again?.id].filter(q=>q);if(!all.length)return lines
 return Object.fromEntries(Object.entries(lines).map(([id,l])=>[id,id!==here!.show&&l.riders.some(q=>all.includes(q))?{...l,riders:l.riders.filter(q=>!all.includes(q))}:l]))
}
// They start before you where nothing but the lot decides, so that there is something
// to beat. Their round is the same wherever they start.
export function ahead(rows:readonly Row[],at:number,foe:number|undefined,lot:number):{rows:Row[],at:number}{
 const i=rows.findIndex(q=>q.id===foe);if(i<at||i<0||!at)return {rows:[...rows],at}
 const out=[...rows],[row]=out.splice(i,1);out.splice(at-Math.floor(lot*Math.min(3,at)),0,row);return {rows:out,at:at+1}
}

// --- What comes of it ------------------------------------------------------------------
// After a class of yours. Everybody you met is counted a little, the rival by numbers. `faster` is
// false where the seconds between two do not say who was quicker.
export function met(y:K.State,board:readonly Standing[],w:{p:string,w:number,s:number},faster=true):void{
 const mine=board.find(b=>!b.row.id)!,near=y.near??={},front=(b:Standing)=>mine.place===b.place?.5:!b.place||mine.place&&mine.place<b.place?1:0
 for(const b of board)if(b.row.id){const v=near[b.row.id]??[0,0],x=front(b);near[b.row.id]=[v[0]*.85+x,v[1]*.85+1-x].map(n=>Math.round(n*100)/100) as [number,number]}
 const f=y.foe,b=f&&board.find(b=>b.row.id===f.id);if(!f||!b)return
 const x=front(b);if(x===.5)return
 if(f.p!==undefined){const g=y.guess??[0,0,0];y.guess=[g[0]+f.p,g[1]+x,g[2]+1].map(n=>Math.round(n*970)/1000) as Guess}
 const a=mine.row.r,r=b.row.r,level=mine.place&&b.place&&a.length===r.length&&mine.total===b.total,same=level&&faster,s=(q:Row['r'])=>q.at(-1)![3]??q.at(-1)![1],gap=same?Math.round((s(r)-s(a))*100)/100:undefined
 if(f.last&&(f.last.w!==w.w||f.last.s!==w.s))f.before=f.last
 f.lot=[...f.lot,x].slice(-looks);f.last={...w,won:x>0,...(gap?{gap}:!level&&mine.place&&b.place&&a.length===r.length?{faults:[mine.total,b.total] as [number,number]}:{})}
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
  const won=f.lot.reduce((a,b)=>a+b,0),left=f.lot.length>=least&&(won>=Math.min(far,f.lot.length)||won<=Math.max(0,f.lot.length-lost))
  if(!left&&(f.apart??0)<3)return
  y.foes=[...y.foes??[],f.id].slice(-2)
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
export const checkedFoe=(f:unknown):Foe|undefined=>{const q=f as Foe|undefined;return q&&int(q.id,1)&&int(q.since)&&Array.isArray(q.lot)&&q.lot.every(n=>n===0||n===1)&&Array.isArray(q.form)&&q.form.every(n=>int(n,0,99))&&(q.apart===undefined||int(q.apart))&&(q.p===undefined||q.p>=0&&q.p<=1)&&(!q.last||!!places[q.last.p]&&int(q.last.w)&&int(q.last.s)&&typeof q.last.won==='boolean')?q.before&&!(places[q.before.p]&&int(q.before.w)&&int(q.before.s)&&typeof q.before.won==='boolean')?(({before:_,...rest})=>rest)(q):q:undefined}
