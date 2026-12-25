// The numbers of a finished round, all from its own events and its own line:
// one row for each jump, the time from fence to fence, and what the course
// asked for. Nothing here draws, and nothing is guessed: what a ride does not
// hold is left out.
import {length,type Course,type P} from '../../content/courses'
import {challenge,goldTime} from '../../content/pace'
import {Happens} from '../../content/ride-events'
import type {Ride} from '../vault'
import type {Legs} from './legs'
import {trace,type Point} from './trace'
import {round,type Judged} from './verdict'
export type Jump=Judged&{
 metres?:number     // ridden since the start line, at the take-off
 straight?:number   // metres in line with the fence before the take-off
 since?:number      // seconds since the landing before
 strides?:number    // canter strides between that landing and this take-off
 out?:number        // metres before the take-off at which the rider asked
 before?:string     // the fence before
 turn:boolean       // there was a turn on the way
}
// From one fence number to the next. S is the start and F the finish.
export type Section={from:string,to:string,at:number,seconds:number,ridden:number,planned:number,allowed:number,best?:number}
export type Ink='slower'|'steady'|'faster'
export type Account={
 jumps:Jump[],line:Point[],asked:number,sections:Section[],extra:number
 clear:boolean,done:boolean,seconds:number,timeFaults:number,better?:{score:number,time:number}
 order?:{jumped:string,due:string,cost:number} // the first fence that was not the next one, from riding 30 on
 legs?:Legs         // what his legs did in the strides of the round, where they were his own
}
// Metres a second the course wants. A class for gold wants the pace of gold.
// Lessons have time to spare, so they ask what the lowest class would: 325 m/min.
export const askedOf=(c:Course,horse:number)=>Math.max(c.len/(challenge(c)?goldTime(c,horse):c.limit),c.mode===2?0:325/60)
export const inkOf=(speed:number,asked:number):Ink=>speed<asked*.99?'slower':speed>asked*1.22?'faster':'steady'
const metresOf=(c:Course,p:P[])=>length(p,c.mode===2)
// Where each gate stands on the planned line, in metres from its beginning.
export function stations(c:Course){
 const at:number[]=[0]
 for(let i=1;i<c.route.length;i++)at.push(at[i-1]+metresOf(c,[c.route[i-1],c.route[i]]))
 let from=0
 return c.g.map(g=>{
  let best=Infinity,index=from
  for(let i=from;i<c.route.length;i++){const d=Math.hypot(c.route[i][0]-g.p[0],c.route[i][1]-g.p[1]);if(d<best-1e-6){best=d;index=i}}
  if(!g.alt)from=index
  return at[index]
 })
}
const startOf=(r:Ride)=>r.events.find(e=>e.type===Happens.Start)
const lifts=(r:Ride)=>{const m=new Map<number,number>();for(const e of r.events)if(e.type===Happens.TakeOff)m.set(e.index,e.tick);return m}
// The first gate of each fence number that this ride took.
function posts(r:Ride,c:Course){
 const up=lifts(r),list:{num:number,index:number,tick:number,name:string}[]=[],start=startOf(r)
 if(!start)return list
 list.push({num:0,index:0,tick:start.tick,name:'S'})
 c.g.forEach((g,i)=>{if(g.k&&up.has(i)&&list.at(-1)!.num!==g.num)list.push({num:g.num,index:i,tick:up.get(i)!,name:String(g.num)})})
 const end=r.events.find(e=>e.type===Happens.Finish)
 if(end)list.push({num:Infinity,index:c.g.length-1,tick:end.tick,name:'F'})
 return list
}
// A round of the same course to hold this one against: your best one before it.
export function betterOf(r:Ride,rides:readonly Ride[]){
 return rides.filter(q=>q!==r&&q.c.id===r.c.id&&q.c.circuit?.site===r.c.circuit?.site&&q.start===r.start&&q.result.status===1&&startOf(q))
  .sort((a,b)=>a.result.score-b.result.score||a.result.time-b.result.time)[0]
}
export function account(r:Ride,rides:readonly Ride[]=[],core?:WebAssembly.Module):Account{
 const c=r.c,{line,room,legs}=core?trace(r,c,core):trace(r,c),asked=askedOf(c,r.horse),start=startOf(r)
 const near=(tick:number)=>{let a=0,b=line.length-1;while(b-a>1){const m=(a+b)>>1;if(line[m].tick<tick)a=m;else b=m}const p=line[a],q=line[b]??p,k=q.tick>p.tick?(tick-p.tick)/(q.tick-p.tick):0;return p.metres+(q.metres-p.metres)*Math.max(0,Math.min(1,k))}
 const zero=start?near(start.tick):0
 let landed:{tick:number,index:number}|undefined,at=0
 const downs=r.events.filter(e=>e.type===Happens.Landing)
 const jumps=round(r,c).map((j):Jump=>{
  const out:Jump={...j,turn:false},g=c.g[j.index],told=r.events.find(e=>e.type===Happens.Jumped&&e.index===j.index&&e.tick>=j.tick&&e.tick<j.tick+200)?.jump
  while(at<downs.length&&downs[at].tick<j.tick)landed=downs[at++]
  // Between two steps of the line lie six ticks, about 30 cm.
  if(line.length)out.metres=near(j.tick)-zero
  if(j.lift){
   const feet=room.get(j.tick)
   if(out.fore===undefined&&feet?.fore!==undefined)out.fore=feet.fore
   if(out.hind===undefined&&feet?.hind!==undefined)out.hind=feet.hind
   // The simulation judges a foot by its first touch, so where one touched its
   // own word counts and not the line of the feet.
   const hit=r.events.filter(e=>e.type===Happens.Rattle&&e.index===j.index&&e.tick>=j.tick&&e.tick<j.tick+200)
   for(const k of ['hind','fore'] as const){const l=hit.filter(e=>e.limb%2===Number(k==='fore'));if(l.length)out[k]=-Math.max(...l.map(e=>e.value))}
  }
  if(landed&&landed.index>=0){
   out.since=(j.tick-landed.tick)/120;out.before=nameOf(c,landed.index)
   const long=j.lift?.approach?.[6]
   out.strides=told?.strides||(long&&long>1?Math.round((near(j.tick)-near(landed.tick))/long):undefined)
  }
  if(j.early!==undefined&&j.pace&&!told)out.out=j.pace*(.5+j.early)
  else if(told?.aid!=null&&j.pace)out.out=j.pace*(.5+told.aid)
  // How long the horse had been going straight at the fence.
  let straight=0
  for(let i=line.length-1;i>1;i--){
   const p=line[i],q=line[i-1]
   if(p.tick>j.tick)continue
   const d=Math.hypot(p.x-q.x,p.y-q.y)
   if(d<1e-3)continue
   if(((p.x-q.x)*g.d[0]+(p.y-q.y)*g.d[1])/d<.985){out.turn=true;break}
   if(landed&&q.tick<landed.tick)break
   straight+=d
  }
  out.straight=straight
  return out
 })
 const better=betterOf(r,rides),plan=stations(c),mine=posts(r,c),other=new Map((better?posts(better,better.c):[]).map((q,i,all)=>[q.num,i?(q.tick-all[i-1].tick)/120:0]))
 const sections=mine.slice(1).map((q,i):Section=>{
  const p=mine[i],seconds=(q.tick-p.tick)/120,planned=plan[q.index]-plan[p.index],best=other.get(q.num)
  return {from:p.name,to:q.name,at:p.tick,seconds,ridden:near(q.tick)-near(p.tick),planned,allowed:planned/asked,...(best?{best}:{})}
 })
 const res=r.result,over=r.events.filter(e=>e.type===Happens.TimeFaults).reduce((n,e)=>n+e.value,0)
 const astray=r.events.find(e=>e.type===Happens.WrongWay&&e.value),before=astray&&r.events.filter(e=>e.type===Happens.Cleared&&e.tick<astray.tick).at(-1)
 const order=astray&&{jumped:nameOf(c,astray.index),due:nameOf(c,(before?.index??0)+1),cost:r.events.reduce((n,e)=>e.type===Happens.WrongWay?n+e.value:n,0)}
 return {jumps,line,asked,sections,...(order?{order}:{}),extra:sections.reduce((n,q)=>n+q.ridden-q.planned,0),clear:res.status===1&&!res.score,done:res.status===1,seconds:res.time,timeFaults:over,...(legs?{legs}:{}),...(better?{better:{score:better.result.score,time:better.result.time}}:{})}
}
export const nameOf=(c:Course,i:number)=>{const g=c.g[i];return g?g.k?g.num+(['','A','B','C'][g.part]||''):g.num?'finish':'start':''}
// Where a ride is taken up for one fence: about eight seconds before it, but
// not in the air over the fence before, and with three seconds in hand before
// that one. So a double is ridden from its first part, and a line from its start.
type Leap={tick:number,lift?:{tick:number}}
const second=120
export function runUp(jumps:Leap[],at:Leap){
 const up=(j:Leap)=>j.lift?.tick??j.tick,goal=up(at),before=jumps.map(up).filter(t=>t<goal-10)
 const cost=(t:number)=>Math.abs(goal-t-8*second)+before.reduce((n,b)=>n+(t>b-3*second&&t<b+.9*second?12*second+(t-b):0),0)
 let best=goal-8*second
 for(let t=goal-15*second;t<=goal-5*second;t+=15)if(cost(t)<cost(best))best=t
 return Math.max(1,best)
}
