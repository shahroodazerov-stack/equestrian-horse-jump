// The first class after the lessons: small enough that a beginner gets round it,
// with a real chance of a rosette, and with the line on the ground until three
// courses are clear. The course of an old save says the same.
import assert from 'node:assert/strict'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {coursesAt,visit} from '../../content/circuit'
import {lessons} from '../../content/lessons'
import {clears,firstClass,isFirstClass,lineLies,neverAtShow,starters} from '../../web/interface/first-class'
import {placed} from '../../web/interface/rosette-won'
import {readFileSync} from 'node:fs'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {field} from '../../web/show.ts'
import {approach} from '../../web/stride'
import {checked,fresh} from '../../web/vault'
import type {Course} from '../../content/courses'
import {Beginner} from './beginner'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
const c=firstClass(),jumps=c.g.filter(g=>g.k)
assert.ok(jumps.length===11&&jumps.every(g=>g.k===1&&g.h<=1.1),'Eleven efforts, no water, nothing over 1.10 m');assert.ok(isFirstClass(c)&&!isFirstClass(visit(coursesAt(9)[2],9,0,true)))
// Which rounds take the line out of the ring.
const club={cues:true,help:1},best=(...k:[string,number][])=>({best:Object.fromEntries(k)})
assert.equal(clears(best(['course-a1-0',41],['gp9mh100-1-0',62.1],['gp9mh100-a1-0',61],['gp5sh110-1-0',40055])),1,'One course once, no lesson, and nothing with a fault')
assert.ok(lineLies(c,best(),club)&&!lineLies(c,best(['gp1m-1-0',60],['gp2m-1-0',60],['masters3h120-1-0',60]),club));assert.ok(!lineLies(c,best(),{cues:true,help:2})&&!lineLies(c,best(),{cues:false,help:1})&&!lineLies(lessons[7],best(),club))
assert.ok(neverAtShow(fresh())&&!neverAtShow({rides:[],best:{'gp9mh100-1-0':40061}}))
assert.equal(starters(50).length,11)
// Beginners straight from the lessons, on the help that the lessons propose.
function rides(c:Course,line:boolean,n:number){
 const version=newest(c.mode),help=packAssists(presets.club,version),out:{done:boolean,score:number,time:number,place:number}[]=[]
 for(let k=0;k<n;k++){
  const b=new Beginner(100+k,1,true),run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:groundOf(c,version)}),s=run.s
  b.input.ups=()=>Math.max(1,3-s[5]);b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:presets.club,target:s[5],air:s[19]>=0,country:false,own:true})
  while(!run.finished&&s[0]<120*240){
   const near=approach(c,s)
   b.look(s[0]/120,{line:'',near,target:s[25]<0?0:s[24],...(line?{path:run.path,j:run.j}:{})},c,s)
   const cmd=b.input.read(0);cmd[6]=help;if(s[0]%120===60&&s[5]<3)cmd[5]=1;run.step(cmd)
  }
  const ride=run.finished?run.finish():undefined,q=ride?.result
  if(ride&&!k)assert.equal(checked({...fresh(),rides:[JSON.parse(JSON.stringify(ride))]}).rides[0].c.id,c.id,'The save takes the ride back')
  out.push({done:q?.status===1,score:q?.score??99,time:q?.time??0,place:q?.status===1?1+(isFirstClass(c)?starters(50):field(c,0,k,undefined,50)).filter(o=>!o.out&&(o.faults<q.score||o.faults===q.score&&o.time<q.time)).length:0})
 }
 return out
}
const say=(what:string,all:ReturnType<typeof rides>)=>console.log(what.padEnd(34)+`${all.filter(q=>q.done).length} of ${all.length} get round, ${all.filter(q=>q.done&&!q.score).length} clear, ${all.filter(q=>placed(q.place,isFirstClass(c)?12:24)).length} with a rosette`)
const first=rides(c,true,24),bare=rides(c,false,12),before=rides(visit(coursesAt(0)[0],0,0,false),false,12)
if(process.env.LIST)console.log(first.map(q=>q.score+'/'+q.place).join(' '),'the others',starters(50).map(q=>q.out?'E':q.faults).join(' '))
say('London, small, with the line',first);say('the same without it',bare);say('the Grand Prix that came before',before)
assert.ok(first.filter(q=>q.done).length>=20&&first.filter(q=>placed(q.place,12)).length>=6)
