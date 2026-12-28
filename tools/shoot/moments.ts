// Seven moments in which one feels a horse of 600 kilos: he halts, he refuses, he turns back
// short, he canters over a pole on the ground, 'no': he refuses out of a full canter, 'out': he ducks out beside the fence, and 'rail': a pole comes down. A scripted rider rides them on the newest
// riding. strip-page.ts films them, tests/light/moments.test.ts measures the lens in them.
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {newest} from '../../web/riding-core'
import {arc,gate,len,line,schooling,type Course,type P} from '../../content/courses'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {lessons} from '../../content/lessons'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../riding/players'
import {sampleGround} from '../riding/sample'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {knock,refusal,swerve} from '../jump/refusals'
export type Moment='halt'|'refuse'|'inside'|'short'|'pole'|'no'|'out'|'rail'
// Two fences 13 metres apart, jumped in opposite ways, with half a circle between them.
function short():Course{
 const up:P=[0,1],down:P=[0,-1],route:P[]=[[-6.5,-47]]
 line(route,[-6.5,9]);arc(route,0,9,6.5,Math.PI,0);line(route,[6.5,-40])
 return {...schooling,id:'short',g:[gate([-6.5,-47],up),gate([-6.5,-6],up,1,.9,0,2),gate([6.5,-3],down,2,.95,0,3),gate([6.5,-30],down,3)],route,spawn:[-6.5,-54],len:route.slice(1).reduce((d,p,i)=>d+len(route[i],p),0)}
}
export const courseOf=(m:Moment):Course=>m==='pole'?lessons[0]:m==='short'||m==='halt'?short():schooling
// Answers with the ride and the tick at which it gets interesting.
export function act(wasm:WebAssembly.Module,m:Moment,place=courseOf(m),version=newest(0)):{run:Run,at:number}{
 if(m==='no')return refusal(wasm)
 if(m==='out')return swerve(wasm)
 if(m==='rail')return knock(wasm)
 const stop=m==='refuse'?3:m==='inside'?7:-1,skill=skills.near
 const help=packAssists(skill.help),mount=stop>0?{...neutral,courage:5,trust:15}:{...neutral,...traitsOf(0)},r=new Run(wasm,place,0,help,0,m==='pole'?0:3,undefined,{version,mount,ground:sampleGround(place)}),man=new Rider(place,skill,'1')
 let at=0,till=1e9
 while(!r.finished&&r.s[0]<Math.min(till,120*place.limit*1.8)){
  const s=r.s,k=man.ride(s),before=s[28]
  if(m==='halt'){
   // Out of the canter on a long straight line, with both hands and his weight behind it.
   if(!at&&s[4]>5.4&&s[21]<27){at=s[0];till=at+520}
   if(at){k.fill(0);k[6]=help;k[5]=s[0]-at<1?4:0;if(s[4]>.4){k[3]=.95;k[4]=-1}}
  }
  if(stop>0&&s[24]===stop&&s[21]<13&&s[19]<0&&!at){k[2]=k[8]=k[9]=0;k[3]=.95}
  // He sits still for two and a half seconds and then lets him step back.
  if(stop>0&&at){k.fill(0);k[6]=help;k[5]=s[0]-at>300&&s[0]-at<620?64:0}
  r.step(k)
  if(stop>0&&!at&&r.s[28]>before){at=r.s[0];till=at+700}
  if(m==='short'&&!at&&r.s[24]===2){at=r.s[0];till=at+700}
  if(m==='pole'&&!at&&r.s[24]===2){at=r.s[0];till=at+400}
 }
 const d=structuredClone(r.finish(r.finished?0:6));d.c=place
 return {run:new Run(wasm,place,0,d.help,0,m==='pole'?0:3,d),at}
}
// A whole round of a class: the plan of a venue built to this height, under a good horse. The
// same seed gives the same round, and with it the same fences that he touches.
export function round(wasm:WebAssembly.Module,site:number,track:number,tall:number,seed=7):Run{
 const c=visit(raised(coursesAt(site)[track],tall),site,0,stops[site].sand,false,false),skill=skills.near,help=packAssists(skill.help),set={version:newest(0),mount:{...neutral,power:90,scope:90,care:85},ground:sampleGround(c)}
 const r=new Run(wasm,c,0,help,0,3,undefined,set),man=new Rider(c,skill,seed)
 while(!r.finished&&r.s[0]<120*c.limit*1.8)r.step(man.ride(r.s))
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c
 return new Run(wasm,c,0,help,0,3,d)
}
