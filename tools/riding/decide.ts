// What a decision is worth with every assist off. One rider rides a course, and then the same round again with one thing
// done otherwise at one fence. The difference at that fence is what the decision was worth. A decision that changes
// nothing is a key that lies. And the same faultless rider on many days: what still differs is luck.
//   npx tsx tools/riding/decide.ts [n=100] [part=0/1] [height=140] [what=worth|luck] [only=a word of the decision]
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {presets,St} from '../../content/ride-events'
import {round,topHorse,type Round} from './round'
import {skills,type Skill} from './players'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=+(o.n??100),tall=+(o.height??140),[part,of]=(o.part??'0/1').split('/').map(Number)
export const master:Skill={...skills.near,name:'master',react:.08,half:0,see:0,clock:0,wander:0,feel:0,forget:0,body:{beat:0,fold:0}}
type Hand=(x:number[],s:Float32Array,near:boolean,at:{far:number,air:boolean,after:number})=>void
// near: in the last 20 m before the fence in question. after: seconds since he landed behind it, below nought before.
export const otherwise:Record<string,Hand>={
 'no leg in the last strides':(x,_s,near)=>{if(near)x[8]=x[9]=0},
 'no leg in the very last one':(x,_s,near,{far})=>{if(near&&far<4.5)x[8]=x[9]=0},
 'the leg on the wrong beat':(x,s,near)=>{if(near){const k=Math.max(x[8]??0,x[9]??0,.5);x[8]=x[9]=s[7]>.96||s[7]<.16?k:0}},
 'a leg that stays on':(x,_s,near)=>{if(near)x[8]=x[9]=.6},
 'no hand':(x,_s,near)=>{if(near)x[2]=x[3]=0},
 'a hard hand':(x,_s,near)=>{if(near){x[2]=0;x[3]=.85}},
 'a pull in the last stride':(x,_s,near,{far})=>{if(near&&far<4.5){x[2]=0;x[3]=.85}},
 'up two strides early':(x,_s,near,{far})=>{if(near&&far<7.5)x[4]=.8},
 'stays sitting over it':(x,_s,near,{far,air})=>{if(air||near&&far<3)x[4]=0},
 'leans back over it':(x,_s,_n,{air})=>{if(air)x[4]=-.7},
 'holds on over it':(x,_s,_n,{air})=>{if(air){x[2]=0;x[3]=.7}},
 'faster by leg':(x,s,near)=>{if(near&&s[7]>.44&&s[7]<.68)x[8]=x[9]=.9;if(near)x[2]=x[3]=0},
 'half a metre to the side':(x,_s,near,{far})=>{if(near&&far>9)x[0]=Math.max(-1,Math.min(1,x[0]+.16))},
 'nothing for a second after':(x,_s,_n,{after})=>{if(after>=0&&after<1)for(const k of [0,2,3,4,8,9])x[k]=0},
 'on his back as he lands':(x,_s,_n,{after})=>{if(after>=0&&after<.6)x[4]=-1},
 'still up a second after':(x,_s,_n,{after})=>{if(after>=0&&after<1)x[4]=.7}
}
const rider=o.who==='master'?master:skills.near
export function ride(k:number,seed:number,hand?:Hand,fence=0){
 const c=visit(raised(coursesAt(5)[k],tall),5,0,stops[5].sand);let landed=-1,flew=false,there=false
 return round(c,rider,{seed,traits:topHorse,help:presets.expert,act:(s,x)=>{
  if(!hand)return
  // The next fence is counted up in mid-air, so he has to have stood on the ground before this one first.
  if(s[19]<0&&s[24]===fence&&s[21]<12)there=true
  const air=there&&landed<0&&s[19]>=0;if(flew&&!air)landed=s[0];flew=air
  hand(x,s,!air&&s[24]===fence&&s[St.Left]>=0&&s[21]>0&&s[21]<20,{far:s[21],air,after:landed<0?-1:(s[0]-landed)/120})
 }})
}
const jumps=(r:Round)=>r.fences.map(f=>f.first as {off:number,fore:number,hind:number,landed:number,mouth?:number,fold?:number}|undefined)
if(process.argv[1]?.endsWith('decide.ts')&&o.what!=='luck'){
 const said=Object.keys(otherwise).filter(k=>!o.only||k.includes(o.only))
 const rows:Record<string,number[][]>=Object.fromEntries(said.map(k=>[k,[]]))
 for(let i=part;i<n;i+=of){
  const k=i%3,was=ride(k,i+1),a=jumps(was),list=was.fences.map((f,j)=>j).filter(j=>a[j]&&a[j+1]),j=list[(i*7)%list.length],fence=was.fences[j].i
  for(const name of said){
   const hand=otherwise[name]
   const r=ride(k,i+1,hand,fence),b=jumps(r)[j],p=a[j]!,q=r.fences[j]
   const next=jumps(r)[j+1],then=a[j+1]!
   rows[name].push([b?100*(Math.min(b.fore,b.hind)-Math.min(p.fore,p.hind)):NaN,b?100*(b.off-p.off):NaN,b?b.landed-p.landed:NaN,+(q.rail||!!q.stop)-+(was.fences[j].rail||!!was.fences[j].stop),next?100*(Math.min(next.fore,next.hind)-Math.min(then.fore,then.hind)):NaN,r.faults-was.faults,r.time-was.time,+(r.status!==1)])
  }
 }
 console.log(JSON.stringify(rows))
}
if(process.argv[1]?.endsWith('decide.ts')&&o.what==='luck'){
 const all:number[][]=[]
 for(let i=part;i<n;i+=of){const k=(o.course?+o.course:0),r=ride(k,i+1);r.fences.forEach(f=>{const j=f.first as {off:number,fore:number,hind:number,landed:number}|undefined;all.push([i,f.i,j?100*Math.min(j.fore,j.hind):NaN,j?100*j.off:NaN,j?.landed??NaN,+f.rail,+!!f.stop,r.time,r.status,f.speed,f.heat])})}
 console.log(JSON.stringify(all))
}
