// A real ride of the simulation without a screen: a script that follows the
// line and keeps a pace. `press` is how well it jumps, in seconds of error.
import {readFileSync} from 'node:fs'
import type {Course} from '../../content/courses'
import {bell,dice} from '../../content/people'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
import {approach} from '../../web/stride'

let wasm:WebAssembly.Module|undefined
export type Saddle={pace?:number,press?:number,aids?:boolean,seed?:number,fatigue?:number,until?:number}
export function saddle(c:Course,o:Saddle={}){
 wasm??=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
 const help=o.aids?0:1,run=new Run(wasm,c,0,help,o.fatigue??0),big=c.mode===2?4:3,r=dice('saddle',o.seed??1);let aimed=-1,late=0
 while(!run.finished&&run.s[0]<120*(o.until??c.limit*2.2)){
  const m=empty(),s=run.s;m[6]=help;if(s[5]<big&&s[0]%8===0)m[5]=1
  m[1]=o.pace??.15
  if(help){
   m[0]=followLine(s,run.path,run.j);const a=approach(c,s)
   if(a&&s[19]<0){if(a.index!==aimed){aimed=a.index;late=(o.press??0)*bell(r)}if(a.left/Math.max(1,s[4])<.18+late&&s[23]<=0)m[5]|=8}
  }
  run.step(m)
 }
 return run.finish(run.finished?0:6)
}
