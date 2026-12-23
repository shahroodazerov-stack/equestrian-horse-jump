// At the gate, before a round that is ridden for the first time: the three
// fences that will decide it, and why. All of it is read off the course: its
// heights, its turns and the metres between two fences.
import {tr} from '../../content/text'
import type {Course} from '../../content/courses'
import {nameOf} from './account'
export type Reason='double'|'water'|'turn'|'distance'|'height'|'wide'
export type Decider={index:number,name:string,reason:Reason,why:string,weight:number}
const {hypot,atan2,abs,min,max,sin,cos}=Math
const bend=(a:number)=>abs(atan2(sin(a),cos(a)))
// Metres straight ahead of a fence, and how far round the turn before it goes.
function comingTo(c:Course,i:number,from:number){
 const r=c.route,near=(p:readonly number[],a=0)=>{let j=a,d=Infinity;for(let k=a;k<r.length;k++){const q=hypot(r[k][0]-p[0],r[k][1]-p[1]);if(q<d-.01){d=q;j=k}}return j}
 const g=c.g[i],start=near(c.g[from].p),end=near(g.p,start),want=atan2(g.d[0],g.d[1])
 let straight=0,round=0,before=want
 for(let k=end;k>start+1;k--){
  const dx=r[k][0]-r[k-1][0],dy=r[k][1]-r[k-1][1],step=hypot(dx,dy);if(step<.02)continue
  const way=atan2(dx,dy);if(!round&&bend(way-want)<.14)straight+=step;else round+=bend(way-before)
  before=way
 }
 return {straight,round:round*180/Math.PI}
}
export function deciders(c:Course,stride:number,most=3):Decider[]{
 const jumps=c.g.map((g,i)=>({g,i})).filter(({g})=>g.k&&!g.alt),high=max(...jumps.map(q=>q.g.h)),wide=max(...jumps.map(q=>q.g.k===2?0:q.g.l))
 const seen:Record<string,number>={},all:Decider[]=[]
 for(const {g,i} of jumps){
  if(g.part>1)continue
  const say=(reason:Reason,weight:number,why:string)=>all.push({index:i,name:g.part?String(g.num):nameOf(c,i),reason,why,weight})
  const prev=c.g[i-1],parts=c.g.filter(q=>q.num===g.num&&q.k&&!q.alt)
  if(g.k===2)say('water',1.25,tr`Open water, ${g.l.toFixed(2)} metres wide.`)
  if(parts.length>1){
   const gap=(k:number)=>max(1,Math.round((hypot(parts[k+1].p[0]-parts[k].p[0],parts[k+1].p[1]-parts[k].p[1])-parts[k].l-3.6)/stride)),n=gap(0)
   say('double',1.2+.25*(parts.length-2),parts.length>2?tr`Three jumps in a row. No time to repair anything.`:n===1?tr`Two jumps with one stride between them.`:tr`Two jumps with ${n} strides between them.`)
  }
  if(i&&prev){
   const {straight,round}=comingTo(c,i,i-1)
   if(round>70&&straight<17)say('turn',.75+(17-straight)/17*.7,tr`Only ${Math.round(straight)} metres straight after the turn.`)
   const d=hypot(g.p[0]-prev.p[0],g.p[1]-prev.p[1]),count=(d-prev.l-3.6)/stride,off=.5-abs(count-Math.floor(count)-.5)
   if(prev.k&&round<25&&count>2&&count<9)say('distance',.6+off*1.5,off>.22?tr`${Math.round(d)} metres after the last one. ${Math.floor(count)} strides are long, ${Math.floor(count)+1} are short.`:tr`${Math.round(d)} metres after the last one. ${Math.round(count)} strides fit.`)
  }
  if(g.h>=high-.005&&g.k!==2)say('height',.8,tr`${g.h.toFixed(2)} metres. Nothing is higher here.`)
  if(g.l>=wide-.005&&g.l>1&&g.k!==2)say('wide',.7,tr`${g.l.toFixed(2)} metres wide. It asks for canter.`)
 }
 // One reason for each fence, and rather three different ones than three turns.
 const taken:Decider[]=[]
 while(taken.length<most){
  const best=all.filter(q=>!taken.some(t=>t.index===q.index)).map(q=>({q,w:q.weight*.62**(seen[q.reason]??0)+q.index*.001})).sort((a,b)=>b.w-a.w)[0]
  if(!best)break
  taken.push(best.q);seen[best.q.reason]=(seen[best.q.reason]??0)+1
 }
 return taken.sort((a,b)=>a.index-b.index)
}
// What she says at the gate: about the one that weighs most.
export function advice(list:readonly Decider[],horse:string):string{
 const q=[...list].sort((a,b)=>b.weight-a.weight)[0];if(!q)return tr`Ride ${horse} forward and stay in the middle.`
 return ({
  double:()=>tr`Come to number ${q.name} in balance, and the rest jumps itself.`,
  water:()=>tr`At the water look at the far edge, and keep riding.`,
  turn:()=>tr`Look for number ${q.name} while you are still in the air before it.`,
  distance:()=>tr`Decide in front of number ${q.name} when you land, not in the middle.`,
  height:()=>tr`Bring ${horse} to number ${q.name} on the last good stride and sit still.`,
  wide:()=>tr`Ride to number ${q.name} as if you were late for it.`
 })[q.reason]()
}
