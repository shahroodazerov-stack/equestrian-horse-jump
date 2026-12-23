// The table that says how hard the game is. Each cell rides the same rounds.
// npx tsx tools/riding/table.ts "what changed" [n=264] [tall=110,140,160]
//   [who=pace,beginner,good,near] [tune=name:value,name:value] [horse=Vesper] [help=expert] [quiet]
import {fork} from 'node:child_process'
import {appendFileSync,existsSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {presets,type Cause} from '../../content/ride-events'
import {horseNamed} from '../../content/horses'
import {skills} from './players'
import {clear,entitled,round,rounds,topHorse,type Round} from './round'

export type Who=keyof typeof skills
export type Job={who:Who,tall:number,n:number,tune?:Record<string,number>,horse?:string,help?:string,fast?:number,pace?:number,hold?:number}
export type Cell={n:number,clear:number,rails:number,stops:number,runouts:number,falls:number,late:number,out:number,fences:number,time:number,faults:number,why:Record<string,number>,call:Record<string,number>,four:number,few:number}
export const target:Record<string,number[]>={pace:[30,5,0],good:[75,45,20],near:[95,80,55]}
export const talls=[110,140,160]
const blank=():Cell=>({n:0,clear:0,rails:0,stops:0,runouts:0,falls:0,late:0,out:0,fences:0,time:0,faults:0,why:{},call:{},four:0,few:0})
const run=(who:Who,tall:number,job:Job)=>{
 const traits=job.horse?horseNamed(job.horse)?.traits??(job.horse==='plain'?undefined:topHorse):who==='near'?topHorse:entitled(tall)
 return (e:ReturnType<typeof rounds>[number])=>round(e.course,job.pace===undefined?skills[who]:{...skills[who],pace:job.pace,hold:job.hold},{seed:e.seed,traits,tune:job.tune,fast:job.fast,help:job.help?presets[job.help as 'guided']:undefined})
}
function add(c:Cell,r:Round){
 c.n++;c.clear+=+clear(r);c.rails+=r.rails;c.stops+=r.stops;c.runouts+=r.runouts;c.falls+=r.falls;c.late+=+(r.clock>0);c.out+=+(r.status!==1)
 c.fences+=r.efforts;c.time+=r.status===1?r.time/r.limit:0;c.faults+=r.faults;c.four+=+(r.status===1&&r.faults>0&&r.faults<=4);c.few+=+(r.status===1&&r.rails>0&&r.rails<3)
 for(const f of r.fences){
  if(f.rail||f.wet){const k=f.jump?.cause??'none';c.why[k]=(c.why[k]??0)+1}
  if(f.stop){const k='stop '+f.stop;c.why[k]=(c.why[k]??0)+1}
  if(f.jump)c.call[f.jump.call]=(c.call[f.jump.call]??0)+1
 }
}
const join=(a:Cell,b:Cell)=>{for(const k in b){const v=b[k as 'n'],t=a as any;if(typeof v==='number')t[k]+=v;else for(const q in v as any)t[k][q]=(t[k][q]??0)+v[q]}return a}
const self=fileURLToPath(import.meta.url)
if(process.send)process.once('message',({jobs,part,of}:{jobs:Job[],part:number,of:number})=>{
 const out=jobs.map(job=>{const c=blank(),go=run(job.who,job.tall,job);rounds(job.tall,job.n).forEach((e,i)=>{if(i%of===part)add(c,go(e))});return c})
 process.send!(out,()=>process.exit())
})
// Rides all jobs, spread over some processes. Four cores, and other people's work on them.
export async function ride(jobs:Job[],of=Number(process.env.JOBS??3)):Promise<Cell[]>{
 const parts=await Promise.all(Array.from({length:of},(_,part)=>new Promise<Cell[]>((ok,no)=>{
  const p=fork(self,[],{execArgv:process.execArgv.length?process.execArgv:['--import','tsx'],env:process.env})
  p.once('message',m=>ok(m as Cell[]));p.once('error',no);p.once('exit',n=>n&&no(Error('Worker ended with '+n)))
  p.send({jobs,part,of})
 })))
 return jobs.map((_,i)=>parts.reduce((a,b)=>join(a,b[i]),blank()))
}
const per=(x:number,c:Cell)=>(100*x/Math.max(1,c.fences)).toFixed(1)
export const reasons=(c:Cell,k=5)=>Object.entries(c.why).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([w,n])=>w+' '+per(n,c)).join(', ')
export function lines(jobs:Job[],cells:Cell[]){
 const out=['| rider | height | clear | target | 4 faults or less | rails | stops | falls | late | out | time used | deep / right / long | what cost it, per 100 fences |','| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |']
 jobs.forEach((j,i)=>{
  const c=cells[i],home=Math.max(1,c.n-c.out),goal=target[j.who]?.[talls.indexOf(j.tall)],all=Object.values(c.call).reduce((a,b)=>a+b,0)||1
  out.push(['',skills[j.who].name,(j.tall/100).toFixed(2),'**'+(100*c.clear/c.n).toFixed(0)+' %**',goal===undefined?'':goal+' %',(100*(c.four+c.clear)/c.n).toFixed(0)+' %',per(c.rails,c),per(c.stops,c),per(c.falls,c),(100*c.late/c.n).toFixed(0)+' %',(100*c.out/c.n).toFixed(0)+' %',(c.time/home).toFixed(2),['deep','right','long'].map(k=>(100*(c.call[k]??0)/all).toFixed(0)).join(' / '),reasons(c),''].join(' | ').trim())
 })
 return out.join('\n')
}
if(!process.send&&process.argv[1]===self){
 const [note='',...rest]=process.argv.slice(2),o:Record<string,string>=Object.fromEntries(rest.map(a=>{const i=a.indexOf('=');return i<0?[a,'1']:[a.slice(0,i),a.slice(i+1)]}))
 const tune=o.tune?Object.fromEntries(o.tune.split(',').map(a=>{const [k,v]=a.split(':');return [k,Number(v)]})):undefined
 const n=Number(o.n??264),who=(o.who??'pace,beginner,good,near').split(',') as Who[],tall=(o.tall??'110,140,160').split(',').map(Number)
 const jobs:Job[]=who.flatMap(w=>tall.map(t=>({who:w,tall:t,n,tune,horse:o.horse,help:o.help,fast:o.fast?Number(o.fast):undefined})))
 const t=Date.now(),cells=await ride(jobs),text=lines(jobs,cells)
 console.log(text+'\n'+((Date.now()-t)/1000).toFixed(0)+' s')
 const file='/mnt/project-files/riding/runs.md'
 if(!o.quiet){
  if(!existsSync(file))writeFileSync(file,'# Runs\n\nEvery row is '+n+' rounds over real courses of the game, built to the height. One change at a time, oldest first.\nRails, stops, falls and causes are counted per 100 fences. "Out" is eliminated or fallen.\n')
  appendFileSync(file,'\n## '+note+'\n\n'+new Date().toISOString().slice(11,16)+' UTC, '+n+' rounds a row'+(o.tune?', with '+o.tune.replaceAll(':',' = '):'')+(o.horse?', on '+o.horse:'')+(o.help?', help '+o.help:'')+'\n\n'+text+'\n')
 }
}
