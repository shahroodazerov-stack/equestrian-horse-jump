// What the two say in the championships of the main menu, to be read as a listener would.
//   npx tsx tools/show/program.ts jump|short|team|event keyboard 3     the third argument is a die
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../riding/players'
import {advance,create,pairs,stagesOf,type Session} from '../../web/competition'
import {comment,nextClass,seconds,type Memory,type Said,type Tongue} from '../../web/show/commentary'
import {fromProgram} from '../../web/show/from-program'
import {Reader} from '../../web/show/moments'
import type {Course} from '../../content/courses'
import {en} from '../../web/show/lines/en'
const tongue={...en,spoken:(_:unknown,p:readonly string[])=>seconds(p.join(' '),en.pace)} as Tongue
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
export type Told={c:Course,s:Session,said:readonly Said[],reader:Reader,seconds:number,status:number,score:number}
export function ridden(c:Course,horse:number,who:keyof typeof skills,dice:number){
 const run=new Run(wasm,c,horse,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:dice+1}}),rider=new Rider(c,skills[who],dice),reader=new Reader(c)
 while(!run.finished&&run.s[0]<120*(c.mode===2?1200:300)){run.step(rider.ride(run.s),e=>reader.event(e,run.s));reader.step(run.s)}
 return {run,reader}
}
export function* evening(id:string,who:keyof typeof skills,dice:number):Generator<Told>{
 const horse=dice%3,s=create(id,horse,20482+dice),you=pairs[horse];let memory:Memory|undefined
 while(!s.ended){
  const c=stagesOf(s)[s.stage];if(c.mode===1){advance(s,{score:68,time:106,status:1},0);continue}
  const {run,reader}=ridden(c,horse,who,dice*10+s.stage),sit=fromProgram(c,horse,{name:you.name,team:you.team,horse:you.horse},[],s)!,r={status:run.s[29],score:run.score,time:run.s[26]};memory=nextClass(memory)
  yield {c,s:structuredClone(s),said:comment(tongue,c,sit,dice*100+s.stage,reader.moments,memory,9,8).said,reader,seconds:run.s[0]/120,status:r.status,score:r.score}
  // Whoever is out is ridden on, for the tool wants to read all rounds.
  advance(s,{score:r.status===1?r.score:12,time:r.time||80,status:1},0)
 }
}
if(process.argv[1]?.endsWith('program.ts')){
 const [id='jump',who='keyboard',dice='0']=process.argv.slice(2)
 for(const t of evening(id,who as keyof typeof skills,+dice)){
  console.log(`\n== ${id} ${t.s.stage}, ${t.c.name}, ${t.status} with ${t.score} in ${t.seconds.toFixed(0)} s`)
  for(const q of t.said)console.log((q.at/120).toFixed(1).padStart(7),q.voice==='caller'?'F':'  I',q.text+(q.cut?' ...':''),` [${q.id}]`)
 }
}
