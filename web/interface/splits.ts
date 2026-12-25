// The times of a round at each fence, out of its final time. A rival has only
// a final time and faults, so his way there is worked out: how scripted riders
// spent their time on this course in the real simulation, and a little of his
// own that is the same every time he rides here. A course that nobody has ridden
// yet is worked out from its line. The last time is exactly his final time.
// The table is content/splits.json, made by tools/interface/splits.mts.
// The display while riding, the round report and the standings all read this.
import {terrain,type Course,type P} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import type {Ride} from '../vault'
import ridden from '../../content/splits.json'

// Seconds since the start line at the take-off of gate `gate`, and since the
// post before. The finish has num Infinity.
export type Post={gate:number,num:number,at:number,section:number}
export type Rival={name:string,time:number}

const cents=(t:number)=>Math.round(t*100)/100
// The first gate of each fence number, then the finish.
export function gatesOf(c:Course){
 const list:{gate:number,num:number}[]=[]
 c.g.forEach((g,i)=>{if(g.k&&!g.alt&&list.at(-1)?.num!==g.num)list.push({gate:i,num:g.num})})
 const end=c.g.length-1
 if(!c.g[end].k)list.push({gate:end,num:Infinity})
 return list
}
// Seconds that a good round would need on each section, before it is stretched
// to a final time. A canter gives way in a bend and gathers at a fence.
const worked=new WeakMap<P[],number[]>()
export function asked(c:Course){
 const old=worked.get(c.route);if(old)return old
 const r=c.route,hill=c.mode===2,base=hill?9.2:6.6,at=[0],turn=[0]
 // The bend over eight metres. A single corner of the line says nothing.
 const span=hill?6:9
 for(let i=1;i<r.length;i++){
  const a=r[Math.max(0,i-span)],b=r[i],d=r[Math.min(r.length-1,i+span)]
  const u=Math.hypot(b[0]-a[0],b[1]-a[1]),v=Math.hypot(d[0]-b[0],d[1]-b[1])
  const bend=u>.5&&v>.5?Math.abs(Math.atan2((b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]),(b[0]-a[0])*(d[0]-b[0])+(b[1]-a[1])*(d[1]-b[1])))/((u+v)/2):0
  turn.push(bend)
  const rise=hill?terrain(...b)-terrain(...r[i-1]):0,step=Math.hypot(b[0]-r[i-1][0],b[1]-r[i-1][1],rise)
  // Sideways a horse holds about 3.4 m/s² in a ring, a bit more on grass.
  const speed=Math.min(base,Math.sqrt((hill?5.2:3.9)/Math.max(bend,.01)))
  at.push(at[i-1]+step/speed*(1+Math.max(0,rise/Math.max(step,.01))*1.4))
 }
 let from=0,last=0
 const out=gatesOf(c).map(({gate})=>{
  const [x,y]=c.g[gate].p;let best=Infinity,k=from
  for(let i=from;i<r.length;i++){const d=Math.hypot(r[i][0]-x,r[i][1]-y);if(d<best-1e-6){best=d;k=i}}
  from=k
  // Each jump on the way costs a moment of canter.
  const t=at[k]-last;last=at[k]
  return Math.max(.4,t+.14)
 })
 worked.set(c.route,out);return out
}
// The same as parts of the whole, 1 at the finish.
export const modelled=(c:Course)=>{const w=asked(c),all=w.reduce((a,b)=>a+b,0);let sum=0;return w.map(t=>(sum+=t)/all)}
// Two letters for each fence: the part of the time that is gone there.
export const sharesOf=(text:string)=>[...(text.match(/../g)??[]).map(t=>parseInt(t,36)/1296),1]
// A class rides the tracks of the tour at other heights and mirrored, and calls
// them gp5mh120x. The time goes to the same places.
const table=ridden.courses as unknown as Record<string,[string,string]|undefined>
export const known=(c:Course)=>c.mode===2?undefined:table[c.id.replace(/h\d{3}x?$/,'')]
function shares(c:Course,posts:number){
 const row=known(c),out=row&&sharesOf(row[0])
 return out?.length===posts?out:modelled(c)
}
const noise=(text:string)=>{
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}
}
export function splitsOf(c:Course,rival:Rival):Post[]{
 const gates=gatesOf(c),part=shares(c,gates.length),want=part.map((q,i)=>q-(part[i-1]??0))
 if(!(rival.time>0)||!gates.length)return []
 const next=noise(rival.name+'/'+c.id+'/'+(c.circuit?.site??c.land??'')+'/'+rival.time.toFixed(2))
 // One rider is quick early, another late, and nobody is even from fence to
 // fence. As much as the riders of the table differ from each other: a tenth of
 // a second at a fence, on average.
 const late=(next()-.5)*.022,n=gates.length
 const raw=want.map((t,i)=>t*(1+late*(2*(i+.5)/n-1)+(next()-.5)*.034))
 const scale=rival.time/raw.reduce((a,b)=>a+b,0)
 let sum=0,before=0
 return gates.map((g,i)=>{
  sum+=raw[i]*scale
  const at=i===n-1?rival.time:cents(sum),section=at-before
  before=at
  return {...g,at,section}
 })
}
// The same out of a ride that was really ridden.
export function splitsIn(r:Ride):Post[]{
 const start=r.events.find(e=>e.type===Happens.Start)
 if(!start)return []
 const out:Post[]=[];let before=0
 for(const g of gatesOf(r.c)){
  const e=g.num===Infinity?r.events.find(e=>e.type===Happens.Finish):r.events.filter(e=>e.type===Happens.TakeOff&&r.c.g[e.index]?.num===g.num&&r.c.g[e.index].part<2).at(-1)
  if(!e)continue
  const at=g.num===Infinity&&r.result.status===1?r.result.time:(e.tick-start.tick)/120
  out.push({...g,at,section:at-before});before=at
 }
 return out
}
// The same of a ride that was looked for to a time on a sheet: its clock is taken times `stretch`,
// and it ends on that time.
export function splitsTo(r:Ride,stretch:number,time:number):Post[]{
 let before=0;return splitsIn(r).map((p,i,all)=>{const at=i===all.length-1?time:cents(p.at*stretch),section=at-before;before=at;return {...p,at,section}})
}
// The three or four fences at which the clock is compared: spread evenly over
// the time of the round, never the first fence and never the last two.
export function points(c:Course):number[]{
 const gates=gatesOf(c),want=asked(c),total=want.reduce((a,b)=>a+b,0),fences=gates.length-1
 if(fences<4)return []
 const n=fences<8?2:fences<11?3:4,at:number[]=[];let sum=0
 for(const t of want)at.push(sum+=t)
 const out:number[]=[]
 for(let k=1;k<=n;k++){
  const goal=total*k/(n+1)
  let best=-1,least=Infinity
  for(let i=1;i<fences-1;i++)if(!out.includes(gates[i].gate)&&Math.abs(at[i]-goal)<least){least=Math.abs(at[i]-goal);best=i}
  if(best>=0)out.push(gates[best].gate)
 }
 return [...new Set(out)].sort((a,b)=>a-b)
}
