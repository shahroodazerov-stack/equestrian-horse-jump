// Rides whole rounds in the real simulation for the tests of the interface:
// well, or with one mistake that the report then has to find.
import {readFileSync} from 'node:fs'
import type {Course} from '../../content/courses'
import {Run} from '../../web/run'
import {empty,followLine,nearest,type Controls} from '../../web/sim'
import {carried,takeOff} from '../../web/stride'
export const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
export type Style={help?:number,fatigue?:number,early?:number|((fence:number)=>number),steer?:(v:number,s:Float32Array,run:Run)=>number,aids?:(cmd:Controls,s:Float32Array,run:Run)=>void,stop?:number}
export function ride(c:Course,horse=0,o:Style={}){
 const help=o.help??1,run=new Run(wasm,c,horse,help,o.fatigue??0),s=run.s,keep=carried()
 let j=0,asked=0,back=0,held=false
 while(!run.finished&&s[0]<c.limit*300&&!(o.stop&&s[0]>=o.stop)){
  const cmd=empty();cmd[6]=help
  if(s[0]<4)cmd[5]=1
  // After a stop: a few metres back, then at it again.
  if(s[28]&&!held)back=440
  held=!!s[28]
  if(back>0&&s[5]===0)back--
  if(back>0){cmd[5]=s[5]?s[0]%24?0:2:64;asked=0;run.step(cmd);continue}
  if(s[28]&&s[5]<3&&s[0]%24===0)cmd[5]=1
  j=nearest(c.route,s[1],s[2],j)
  cmd[0]=Math.round(1000*followLine(s,c.route,j))/1000
  if(o.steer)cmd[0]=o.steer(cmd[0],s,run)
  o.aids?.(cmd,s,run)
  const g=c.g[s[20]]
  if(g&&s[20]===s[24]&&s[20]>asked&&g.part<2){
   const early=typeof o.early==='function'?o.early(s[20]):o.early??.25
   if(s[21]<takeOff(g,s[4])+early*s[4]){asked=s[20];cmd[5]|=8}
  }
  if(help===1)cmd[5]=keep(c,s,cmd[5])
  run.step(cmd)
 }
 return run.finish()
}
