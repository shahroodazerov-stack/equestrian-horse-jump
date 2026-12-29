// A turn inside the marked line says once what it has won; a round along the line says nothing.
import {sampleGround} from '../../tools/riding/sample'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {Happens,packAssists,presets,unpackAssists} from '../../content/ride-events'
import type {P} from '../../content/courses'
import {InsideLine,worth} from '../../web/interface/inside-line'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import {Beginner} from '../interface/beginner'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),help=packAssists({...presets.club,eye:2},version)
// The marked line with its corners cut: away from the fences each point is the middle of `wide` metres of it.
function cut(path:readonly P[],gates:readonly {p:P}[],wide:number):P[]{
 const n=Math.max(1,Math.round(wide/2/Math.hypot(path[5]![0]-path[4]![0],path[5]![1]-path[4]![1])))
 return path.map((p,i)=>{
  const near=Math.min(...gates.map(g=>Math.hypot(g.p[0]-p[0],g.p[1]-p[1]))),k=Math.max(0,Math.min(1,(near-9)/9)),l=path.slice(Math.max(0,i-n),i+n+1),m=[0,1].map(q=>l.reduce((s,v)=>s+v[q as 0|1],0)/l.length)
  return [p[0]+k*(m[0]!-p[0]),p[1]+k*(m[1]!-p[1])]
 })
}
function ride(site:number,seed:number,wide:number){
 const course=raised(coursesAt(site)[2]!,110),run=new Run(wasm,course,0,help,0,0,undefined,{version,ground:sampleGround(course)}),s=run.s,b=new Beginner(seed,.3,true),inside=new InsideLine,own=wide?cut(run.path,course.g,wide):run.path
 let seen=0;const said:number[]=[],all:number[]=[]
 b.input.ups=()=>Math.max(1,3-s[5]!);b.input.halted=()=>s[4]!<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5]!,air:s[19]!>=0,country:false,own:true})
 while(!run.finished&&s[0]!<120*200){
  b.look(s[0]!/120,{line:'',near:approach(course,s),target:s[25]!<0?0:s[24]!,path:run.round?run.path:own,j:run.j},course,s)
  const m=b.input.read(0);m[6]=help;if(s[0]!%120===60&&s[5]!<3)m[5]=1;run.step(m)
  if(s[0]!%15===0)inside.look(s[1]!,s[2]!,run.j,run.path,!run.round&&s[19]!<0&&s[25]!>=0)
  for(;seen<run.rec.events.length;seen++){const e=run.rec.events[seen]!
   if(e.type===Happens.TakeOff)all.push(inside.off(15/120));else if(e.type===Happens.Landing){const by=inside.landed();if(by)said.push(by)}}
 }
 return {said,all,time:s[26]!,home:s[29]===1}
}
const rides=(wide:number)=>[1,5,9].flatMap(site=>[2,3,4].map(seed=>ride(site,seed,wide))),on=rides(0),own=rides(28),said=own.flatMap(r=>r.said)
for(const r of on)assert.deepEqual(r.said,[],'Along the line nothing is said')
// Who cuts every corner comes to a fence at an angle now and then: one round of the nine may end there.
assert.ok(own.filter(r=>r.home).length>=own.length-1)
for(const r of own)assert.ok(r.said.length<=3)
assert.ok(said.length>=3&&said.every(by=>by>=worth&&by<2),String(said))
console.log('Along the line silence, inside it '+said.map(by=>by.toFixed(2)+' s').join(', '))
