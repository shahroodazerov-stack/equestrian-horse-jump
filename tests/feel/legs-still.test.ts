// "Legs still" before a low wide fence has to be true. A beginner who puts his leg on the beat,
// not quite exactly, rides the short courses against the clock: once with the leg up to the
// take-off, once with quiet legs where the page asks for them. ROUNDS=40 for a real count.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Beat} from '../../web/interface/beat'
import {clockCourse,places} from '../../web/interface/clock'
import {nightAids} from '../../web/interface/first-class'
import {restful} from '../../web/interface/verdict'
import {Body,noPad} from '../../web/ride/body'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const v=newest(0),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(v),import.meta.url))),help=packAssists(nightAids,v)
let seed=1;const dice=()=>{seed=seed*16807%2147483647;return seed/2147483647}
function rails(site:number,still:boolean,n:number){
 const c=clockCourse(0,site),run=new Run(core,c,0,help,0,0,undefined,{version:v,mount:{...neutral,...traitsOf(0)}}),beat=new Beat(v,true),body=new Body()
 run.follow=true;seed=n*7919+13
 let since:number|undefined,off=0,was=0,hit=0
 while(!run.finished&&run.s[0]<120*120){
  const s=run.s,t=s[0]*1000/120,apart=beat.look(s)?.apart??1,g=c.g[s[24]]
  if(s[7]%1<was)off=(dice()+dice()+dice()-1.5)*.2
  was=s[7]%1
  if(apart<Math.max(0,.12+off*1.4)&&apart>-.6)hit||=t;else if(apart>.3)hit=0
  let leg=s[6]<1?t%2500<120:s[6]<3?t%540<170:!!hit&&t-hit<110
  if(still&&g&&restful(g)&&s[19]<0&&s[6]>=3&&s[20]===s[24]&&s[21]<13)leg=false
  since=leg?since??t:undefined
  const m=body.read({help:nightAids,target:s[5],air:s[19]>=0,country:false,own:true},k=>k==='jump'&&since!==undefined?t-since:undefined,0,noPad())
  m[6]=help;if(s[5]<1&&s[0]%120===5)m[5]|=1
  run.step(m)
 }
 return run.s[29]===1?run.s[27]/4:5
}
const rounds=Number(process.env.ROUNDS??14),count=(still:boolean)=>places.reduce((a,p)=>a+Array.from({length:rounds},(_,n)=>rails(p.site,still,n)).reduce((x,y)=>x+y,0),0)/rounds/places.length
const leg=count(false),quiet=count(true)
console.log(`Rails a round: ${leg.toFixed(2)} with the leg up to the take-off, ${quiet.toFixed(2)} with legs still`)
assert.ok(quiet<leg*.75,'the page may not ask for something that does not help')
