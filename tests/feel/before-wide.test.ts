// Before a wide fence a Novice takes his horse back with each squeeze: said where it helps, not to
// everybody and not without end, and scripted beginners who do it are clear more often.
import {sampleGround} from '../../tools/riding/sample'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {calendar,opening} from '../../content/season-plan'
import {raised} from '../../content/classes'
import {drawnBefore} from '../../content/drawn-before'
import {packAssists,unpackAssists} from '../../content/ride-events'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {presetAids} from '../../web/interface/aids'
import {BeforeWide,takeBack,tooNear,wideStep} from '../../web/interface/before-wide'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import {Beginner} from '../interface/beginner'
assert.match(takeBack(),/\{collect\}/);for(const w of tooNear)assert.match(wideStep(w),/\{collect\}/)
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),help=packAssists(presetAids.novice,version)
const c=K.found({name:'Robin Sample',team:'GRE',rider:1,look:2,horse:'Paperboat',hard:1,seed:3});K.arrive(c,calendar(1).find(s=>s.week===opening&&!s.level)!.id,[1])
// The first class of the second day, the first one on his own reins.
const list=classes(K.visiting(c)!);let horse
for(;;){const k=list[c.state!.visit!.next]!;horse=K.eligible(c.state!,k)[0]!;const no=K.enter(c,horse.id);if(!no&&k.day!==list[0]!.day)break;if(no)K.skip(c);else K.ridden(c,{status:1,score:4,time:K.ticket(c)!.course.limit-5,tired:.05})}
// It is ridden as it was laid out when the words were written, with three times five strides between wide
// fences. The kinder one of today asks less: there 29 of 96 are clear without the words and 30 with them.
const today=K.ticket(c)!.course,course={...raised({...drawnBefore(30).find(q=>today.id.replace(/^gp3/,'gp1').startsWith(q.id+'h'))!,id:'before130'},120),circuit:today.circuit}
function ride(seed:number,told:boolean,young=true,fell=false){
 const run=new Run(wasm,course,0,help,0,0,undefined,{version,ground:sampleGround(course),mount:K.bodyOf(c.state!,horse)}),s=run.s,b=new Beginner(seed,1,true),wide=new BeforeWide,at=new Set<number>()
 run.steadies=true;if(fell)wide.fell();wide.begin()
 b.input.ups=()=>Math.max(1,3-s[5]!);b.input.halted=()=>s[4]!<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:unpackAssists(help),target:s[5]!,air:s[19]!>=0,country:false,own:true})
 while(!run.finished&&s[0]!<120*200){
  const near=approach(course,s),says=wide.look(course,s,young);if(says)at.add(near!.index)
  b.look(s[0]!/120,{line:told&&says?takeBack():'',near,target:s[25]!<0?0:s[24]!,path:run.path,j:run.j},course,s)
  const m=b.input.read(0);m[6]=help;if(s[0]!%120===60&&s[5]!<3)m[5]=1;run.step(m)
 }
 const q=run.finish(run.finished?0:6).result;return {clear:q.status===1&&!q.score,home:q.status===1,at:[...at]}
}
const many=24,ridden=[false,true].map(told=>Array.from({length:many},(_,i)=>ride(101+i,told))),clear=ridden.map(l=>l.filter(r=>r.clear).length)
for(const r of ridden[1]!){assert.ok(r.home);assert.ok(r.at.length>0&&r.at.length<=4);for(const i of r.at){const g=course.g[i]!;assert.ok(g.l>0||g.part>1,'Only where it helps')}}
assert.ok(clear[1]!>clear[0]!,`Clear with it ${clear[1]}, without ${clear[0]}`)
// Later only somebody hears it whom such a fence has cost a rail.
assert.deepEqual(ride(101,true,false).at,[]);assert.ok(ride(101,true,false,true).at.length)
console.log(`Of ${many} first Saturdays ${clear[0]} are clear without the word before a wide fence and ${clear[1]} with it`)
