// The cross-country courses of the main menu, ridden by the scripted riders on the horse and
// the riding that a player has there, and the board of each (web/interface/wild.ts).
//
//   npx tsx tools/career/trails.ts ride [part/of] [n=3] [who=flat 8+good]   rides, kept in /tmp/trails
//   npx tsx tools/career/trails.ts                                          reads them against the board
import {pathToFileURL} from 'node:url'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Happens,presets} from '../../content/ride-events'
import {newest} from '../../web/riding-core'
import {groundOf} from '../../web/ride/ground'
import {board,markOf,placeIn} from '../../web/interface/wild'
import type {Course} from '../../content/courses'
import type {Ride} from '../../web/vault'
import {longer} from '../riding/designs'
import {clocked,flatOut} from './country'
import {ridden} from './saddle'
export const riders=['flat 4','flat 6','flat 8','flat 10','flat 12','own legs 8','pace','beginner','beginner, long','prompted','keyboard','good','near','good, clock','near, clock','near, on the second','flat, waits'] as const
export type Who=typeof riders[number]
export const dayAt=(c:Course,seed:number)=>({version:newest(2),mount:{...neutral,...traitsOf((seed-1)%3)},fatigue:0,ground:groundOf(c,newest(2))})
export function rideOn(c:Course,who:Who,seed:number):Ride{
 const day=dayAt(c,seed)
 if(who==='flat, waits')return flatOut(c,day,8,presets.guided,true)
 if(who==='near, on the second')return clocked(c,day,'near',seed,.4)
 if(who.startsWith('flat'))return flatOut(c,day,+who.split(' ')[1])
 if(who==='own legs 8')return flatOut(c,day,8,presets.club)
 if(who==='good, clock'||who==='near, clock')return clocked(c,day,who.slice(0,4) as 'good',seed)
 return who==='beginner, long'?ridden(longer(c),day,'beginner',{seed}):ridden(c,day,who as 'good',{seed})
}
export type Kept={land:string,who:Who,seed:number,status:number,faults:number,time:number,stops:number,fence:number}
const dir=process.env.KEEP??'/tmp/trails',args=process.argv.slice(2),here=!!process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href
if(here&&args[0]==='ride'){
 const [part,of]=(args.find(a=>/^\d+\/\d+$/.test(a))??'1/1').split('/').map(Number),n=+(args.find(a=>a.startsWith('n='))?.slice(2)??3),only=args.find(a=>a.startsWith('who='))?.slice(4).split('+')
 const jobs=Array.from({length:n},(_,i)=>i+1).flatMap(seed=>trails.flatMap(c=>riders.filter(w=>!only||only.includes(w)).map(who=>({c,who,seed})))).filter((_,i)=>i%of===part-1),out:Kept[]=[]
 mkdirSync(dir,{recursive:true})
 for(const {c,who,seed} of jobs){
  const r=rideOn(c,who,seed),last=r.events.filter(e=>e.type===Happens.Cleared).at(-1)
  out.push({land:c.land!,who,seed,status:r.result.status,faults:markOf(r)?.[0]??0,time:+r.result.time.toFixed(2),stops:r.events.filter(e=>e.type===Happens.Refusal).length,fence:last?r.c.g[last.index]?.num??0:0})
  writeFileSync(`${dir}/${only?.join('+')??'all'}-${part}.json`,JSON.stringify(out))
 }
 console.log(jobs.length,'rides')
}else if(here){
 const all=readdirSync(dir).flatMap(f=>JSON.parse(readFileSync(dir+'/'+f,'utf8')) as Kept[])
 for(const c of trails){
  const rows=board(c)
  console.log(`\n${c.land}, ${Math.round(c.len)} m, allowed ${c.limit.toFixed(0)} s. The board: `+rows.map(q=>q.out?'out':q.faults+'/'+(c.limit-q.time).toFixed(1)).join(' '))
  for(const who of riders){const own=all.filter(q=>q.land===c.land&&q.who===who).sort((a,b)=>a.seed-b.seed);if(own.length)console.log('  '+who.padEnd(15)+own.map(q=>(q.status===1?`${q.faults} / ${q.time.toFixed(1)} (${(c.limit-q.time).toFixed(1)}) ${placeIn(c,rows,[q.faults,q.time])}.`:`out ${q.status} after ${q.fence}`).padEnd(28)).join(''))}
 }
}
