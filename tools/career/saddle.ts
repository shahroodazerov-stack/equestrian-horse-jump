// Real rides of the simulation without a screen, both through web/run.ts.
// `ridden` is a round of the career as the game rides it today, with one of the
// scripted riders of tools/riding/players.ts. `saddle` is the riding up to
// revision 21, for the country and for classes that were started before: a script
// that follows the line and keeps a pace. `press` is how well it jumps, in seconds
// of error.
import {readFileSync} from 'node:fs'
import type {Course} from '../../content/courses'
import {bell,dice} from '../../content/people'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
import {approach} from '../../web/stride'
import {coreVersion} from '../../web/ride/core'
import {coreFile} from '../../web/riding-core'
import {packAssists} from '../../content/ride-events'
import type {Today} from '../../web/career/showday'
import type {Ride} from '../../web/vault'
import {skills,type Skill} from '../riding/players'
import {aboard,sheeted} from '../../web/career/watch/aboard'

const cores=new Map<string,WebAssembly.Module>()
// CORE=/tmp/x.wasm tries a build that is not in the game yet.
export const coreAt=(version:number)=>{
 const file=version>=coreVersion&&process.env.CORE||new URL('../../public/'+coreFile(version),import.meta.url);let w=cores.get(String(file))
 if(!w)cores.set(String(file),w=new WebAssembly.Module(readFileSync(file)));return w
}
// `fast` is how many metres a second more than a quiet round, for a class against
// the clock.
export function ridden(c:Course,day:Today,who:Skill|keyof typeof skills='good',o:{seed?:number|string,fast?:number}={}):Ride{
 if(day.version<coreVersion)return saddle(c,{aids:true,fatigue:day.fatigue})
 const skill=typeof who==='string'?skills[who]:who,run=new Run(coreAt(day.version),c,c.entry?c.entry.mount%3:0,packAssists(skill.help,day.version),day.fatigue,0,undefined,day),rider=aboard(c,skill,o.seed??1,o.fast)
 while(!run.finished&&run.s[0]<120*c.limit*2.2)run.step(rider.ride(run.s))
 return sheeted(run,run.finished?0:6)
}
export type Saddle={pace?:number,press?:number,aids?:boolean,seed?:number,fatigue?:number,until?:number}
export function saddle(c:Course,o:Saddle={}){
 const help=o.aids?0:1,run=new Run(coreAt(21),c,0,help,o.fatigue??0),big=c.mode===2?4:3,r=dice('saddle',o.seed??1);let aimed=-1,late=0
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
