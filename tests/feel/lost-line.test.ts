// The day after the first one of a career, and later without the line on the sand. Somebody who
// steers for the first time and only does what stands on the page gets home along the line. Once it
// is gone he gets lost. Then it lies there again to the end of the round, and after a first stop the
// horse keeps to it until the fence that stopped him is jumped. Twelve rounds are too few to tell 28 of 30 from chance.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Happens,packAssists,unpackAssists} from '../../content/ride-events'
import {calendar} from '../../content/season-plan'
import * as K from '../../web/career'
import {classes,courseOf} from '../../web/contest'
import {presetAids} from '../../web/interface/aids'
import {Astray,type Asks} from '../../web/interface/astray'
import {LostLine} from '../../web/interface/lost-line'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {approach} from '../../web/stride'
import {Beginner} from '../interface/beginner'
const v=newest(0),core=new WebAssembly.Module(readFileSync('public/'+coreFile(v))),help=packAssists(presetAids.novice,v)
const shows=calendar(1).filter(s=>s.week<8&&!s.level&&!s.land),n=+(process.env.ROUNDS??30)
function home(line:'always'|'never'|'lost'){
 let good=0
 for(let seed=1;seed<=n;seed++){
  const show=shows[seed%shows.length]!,list=classes(show),second=list.find(k=>k.day!==list[0]!.day)!,c=courseOf(show,1,second,0)
  const y=K.found({name:'Robin Sample',team:'BEL',rider:0,look:1,horse:'Paperboat',hard:1,seed}).state!
  const run=new Run(core,c,0,help,0,0,undefined,{version:v,mount:K.bodyOf(y,y.horses[0]!)}),s=run.s,b=new Beginner(seed,1,true),eye=new Astray(line==='always'),found=new LostLine
  run.steadies=true // comes with the help for turns, web/interface/aids.ts
  b.input.clear();b.input.saddle=()=>({help:unpackAssists(help),target:s[5]!,air:s[19]!>=0,country:false,own:true})
  let asks:Asks|undefined,words=''
  while(!run.finished&&s[0]!<300*120){
   const next=s[25]!<0?0:s[24]!,g=c.g[next]!
   if(s[0]!%15===0){
    asks=eye.look(s,run.hand,run.path,run.j,g,false);if(found.look(asks,!!run.round,{tick:s[0]!,stops:s[28]!,follows:run.follow,novice:line==='lost'}))run.follow=true
    const key=asks?.turn?asks.turn<0?'{left} ':'{right} ':''
    words=asks?.back?`${key}Past fence ${g.num}. Ride back and jump it.`:asks?.turn?`${key}Turn to fence ${g.num}`:s[6]!<3&&s[0]!>120?'{jump} Canter':''
   }
   const lies=line==='always'||line==='lost'&&found.on
   b.look(s[0]!/120,{line:words,near:approach(c,s),target:next,...(lies?{path:run.path,j:run.j}:{})},c,s)
   const m=b.input.read(0);m[6]=help;if(s[5]!<1&&s[0]!%120===5)m[5]!|=1
   run.step(m,e=>{
    if(e.type===Happens.Refusal&&e.side&&e.index===s[24])eye.ranOut(e.side)
    else if(e.type===Happens.TakeOff||e.type===Happens.Landing){eye.jumped();if(e.type===Happens.Landing&&found.landed(!!run.round))run.follow=false}
   })
  }
  if(s[29]===1)good++
 }
 return good
}
const [always,never,lost]=[home('always'),home('never'),home('lost')]
console.log(`Home of ${n}: with the line ${always}, without it ${never}, with the line when he is lost ${lost}`)
assert.ok(always>=n*.8,'Along the line he gets home')
// Of 48 it is 43 with the line and 42 with the one that comes back, and any twelve of them can hold three that
// do not get home, so twice as many are ridden.
// Of 30 it was 25 against 4. With the line for one fence only it was ten more, not enough for this.
assert.ok(lost>=never+n*.4,'The line that comes back helps')
