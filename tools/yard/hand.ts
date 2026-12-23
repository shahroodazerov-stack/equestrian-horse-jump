// A rider by script for the real simulation: steers along the line of the
// course, asks at every fence, and is late or early by a little, always the
// same in the same round. Only the horse makes the difference then.
import {readFileSync} from 'node:fs'
import type {Course} from '../../content/courses'
import {bell,dice} from '../../content/people'
import {Run} from '../../web/run'
import {empty,followLine,nearest} from '../../web/sim'
export const core=new WebAssembly.Module(readFileSync('public/ride.wasm'))
export type Hand={
 seed:number,error?:number        // metres that the aid is off, one standard deviation
 stops?:(index:number)=>boolean   // here the rider sits still the first time, and the horse stops
 help?:number
}
export function round(c:Course,build:number,fatigue:number,h:Hand){
 const run=new Run(core,c,build,h.help??1,fatigue),s=run.s,off=c.g.map((_,i)=>bell(dice(h.seed,'aid',i))*(h.error??.6));let j=0,asked=-1,stops=0,again=0,since=0
 while(!run.finished&&s[0]<c.limit*3*120){
  const cmd=empty(),i=s[20];cmd[6]=h.help??1
  if(s[0]<3)cmd[5]=1
  if(s[28]>stops){stops=s[28];again=1}
  // After a stop: wait until it stands, back until there is room, and at it again.
  if(again){
   if(again===1&&s[4]<.05){again=2;since=s[0]}
   if(again===2){cmd[5]=64;if(Math.hypot(s[1]-c.g[s[24]].p[0],s[2]-c.g[s[24]].p[1])>17||s[0]-since>2600)again=3}
   else if(again>2){cmd[5]=1;again=again>4?0:again+1;asked=-1}
  }
  j=nearest(run.path,s[1],s[2],j,again?600:54);cmd[0]=again===2?0:Math.round(1000*followLine(s,run.path,j))/1000
  if(!again&&i>=0&&i===s[24]&&i!==asked&&s[21]<Math.max(2.6,4.4+off[i])&&(stops||!h.stops?.(i))){asked=i;cmd[5]|=8}
  run.step(cmd)
 }
 return run.finish(s[29]?0:6)
}
