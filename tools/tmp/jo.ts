import {courseAt,coursesAt,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {sunday} from '../../content/sunday'
import {build,groups} from '../../content/jumpoff'
import {round,topHorse} from '../riding/round'
import {skills} from '../riding/players'
const [site,...ids]=process.argv.slice(2)
const rides=(c:Course,n=3)=>{let ok=0,time=0,f='';for(let s=1;s<=n;s++){const r=round(c,skills.good,{seed:s,traits:topHorse});ok+=Number(r.status===1&&!r.faults);time+=r.time/n;f+=` ${r.status}/${r.faults}/${r.time.toFixed(1)}`}return {ok,time,f}}
for(const id of ids){const at={site:+site,mount:1,sand:true},q=courseAt(+site,id)??sunday(coursesAt(+site)[0]),c={...q,circuit:at} as Course
 console.log(id,Math.round(c.len)+' m',c.limit+' s',JSON.stringify(rides(c)))
 if(!/masters|m$/.test(id))continue
 const all=groups(c),n=all.length,list:{z:number,keep:number[]}[]=[]
 const look=(keep:number[],efforts:number)=>{
  if(efforts>=6&&keep.length>4){const gates=keep.flatMap(i=>all[i].g),turns=keep.filter((k,i)=>i&&k>keep[i-1]+1).length,linked=gates.filter(g=>g.part===1).length,last=gates.at(-1)!
   list.push({keep,z:-Math.abs(efforts-7)*1.1+Math.min(turns,3)*1.6+(linked===1?2.2:linked===2?.6:0)+(keep.at(-1)===n-1?1:0)+(last.l&&last.k===1?.7:0)-(gates.some(g=>g.k===2)?.8:0)})}
  if(efforts<8)for(let j=keep.at(-1)!+1;j<n&&j<keep.at(-1)!+5;j++)if(efforts+all[j].g.length<10)look([...keep,j],efforts+all[j].g.length)}
 look([0],all[0].g.length)
 const built=list.flatMap(q=>{const j=build(c,q.keep,all);return j?[{keep:q.keep,j,z:q.z-Math.abs(j.len/c.len-.63)*14}]:[]}).sort((a,b)=>b.z-a.z)
 console.log(' lists',list.length,'built',built.length,'groups',n,built.slice(0,3).map(q=>q.keep+' '+Math.round(q.j.len)).join(' | '));let left=4;for(const q of built.slice(+(process.env.FROM??0),+(process.env.FROM??0)+12)){const r=rides(q.j);if(r.ok<3&&process.env.WHY)console.log('  x',JSON.stringify(q.keep),Math.round(q.j.len),r.f);if(r.ok===3){console.log(' ',JSON.stringify(q.keep),q.z.toFixed(1),Math.round(q.j.len)+' m',r.f);if(!--left)break}}}
