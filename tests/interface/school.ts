// The way of a beginner through the nine lessons, from the first line on the
// screen to the first clear course. Seconds are those of a stopwatch beside
// the player: the pages between two rides and the waiting count as well.
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {lessons} from '../../content/lessons'
import {Happens,unpackAssists} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import {Lesson,helpOf,honest} from '../../web/interface/lesson'
import {coreFile,schoolVersion} from '../../web/riding-core'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import type {Ride} from '../../web/vault'
import {Beginner} from './beginner'
// The lessons as the game starts them: schoolVersion in web/riding-core.ts, on the schoolmaster.
export const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(schoolVersion)))
const riding={version:schoolVersion,mount:{...neutral,...schoolmaster}}
export type Told={t:number,text:string}
export type Diary={first:Record<string,number>,done:number[],rides:number[],back:number[],told:Told[],mistakes:Record<string,number>,end:number,kept:Ride[]}
export const page=6      // seconds somebody spends on the page after a ride
export function school(seed:number,o:{until?:number,from?:number,limit?:number,log?:boolean}={}):Diary{
 const b=new Beginner(seed),d:Diary={first:{},done:[],rides:[],back:[],told:[],mistakes:{},end:0,kept:[]},mark=(k:string,t:number)=>{d.first[k]??=t}
 let t=2,n=o.from??0
 while(n<(o.until??lessons.length)&&t<(o.limit??2400)){
  const c=lessons[n],run=new Run(wasm,c,0,helpOf(n,false),0,0,undefined,riding),s=run.s;let help=run.rec.help,wait=t,said=''
  const l=new Lesson(run,c,n,'Orion',()=>'Drag with the mouse to look around.',(ask,turning)=>{help=helpOf(n,ask,turning)})
  d.rides[n]=(d.rides[n]??0)+1;b.again();b.input.clear();b.input.ups=()=>n===0?1:Math.max(1,3-s[5]);b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5],air:s[19]>=0,country:false,own:true})
  while(!run.finished&&s[0]<120*300&&t<(o.limit??2400)){
   t=wait+s[0]/120
   if(l.frame()){
    // The clock beside the player goes on while the ride goes back and waits.
    wait+=l.hold+(t-wait)-s[0]/120;t=wait+s[0]/120;b.again();b.input.steps.length=0;b.input.queue=0;continue
   }
   const line=l.say(),near=approach(c,s)
   if(line!==said){said=line;if(line){d.told.push({t,text:line});if(o.log)console.log((t/60|0)+':'+(t%60).toFixed(1).padStart(4,'0'),'L'+(n+1),line)}}
   b.look(t,{line,near,eased:unpackAssists(help).takeOff,target:s[25]<0?0:s[24],alone:l.alone,path:run.path,j:run.j},c,s)
   const cmd=b.input.read(0);cmd[6]=help
   run.step(cmd,e=>{l.event(e);if(e.type===Happens.TakeOff){mark('first jump',t);if(o.log)console.log('      jump',e.index,'balance',s[11].toFixed(2),'speed',s[4].toFixed(1))}})
   if(s[6]>=3)mark('first canter',t)
   if(l.mistakes.length){mark('mistake explained',t)}
  }
  if(o.log&&l.mistakes.some(m=>m.why==='lost'))console.log('LOST')
  for(const m of l.mistakes)d.mistakes[(n+1)+' '+m.why]=(d.mistakes[(n+1)+' '+m.why]??0)+1
  if(o.log)console.log('--- lesson',n+1,'status',s[29],'faults',s[27],'back',l.back,'goal',l.goal().done+'/'+l.goal().of,'at',(t/60).toFixed(1))
  d.back[n]=(d.back[n]??0)+l.back
  if(run.finished)d.kept.push(run.finish())
  if(l.done){mark('first clear',t);if(n===honest)mark('clear course',t);d.done[n]=t;n++}
  t+=page
 }
 d.end=t;return d
}
