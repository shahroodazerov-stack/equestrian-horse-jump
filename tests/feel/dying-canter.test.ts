// The words for a horse that loses the canter before a fence: early enough for a leg, and not for whoever rides.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {DyingCanter} from '../../web/interface/dying-canter'
import {Core} from '../../web/ride/core'
import {coreFile,newest} from '../../web/riding-core'
import {Rider,skills} from '../../tools/riding/players'
import {entitled} from '../../tools/riding/round'
import {coursesAt} from '../../content/circuit'
import {drawnBefore} from '../../content/drawn-before'
import {raised} from '../../content/classes'
const core=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),height=110
// On the plans of before: there he comes to the first fence in a dying canter. On those of today he gets
// over it and falls into a trot in the first bend, which is another matter.
const rides=[1,2,3].flatMap(seed=>[0,1,2,3,4,5].map(i=>({course:raised(drawnBefore(i)[0]??coursesAt(i)[0],height),seed})))
function ride(who:'beginner'|'good',help:'club'|'expert',heeds:boolean){
 let words=0,fences=0,home=0,stops=0,ahead=0
 for(const e of rides){
  const run=new Core(core,e.course,{traits:{...neutral,...entitled(height)},fatigue:0,start:3,ground:{grip:1,deep:0},seed:e.seed,nature:1}),s=run.state
  const rider=new Rider(e.course,{...skills[who],help:presets[help]},e.seed),canter=new DyingCanter;let on=false,since=0
  for(let t=0;!s[29]&&t<120*150;t++){
   const m=rider.ride(s)
   if(t%15===0){const now=canter.look(s);if(now&&!on){words++;since=t}on=now}
   // He needs a third of a second to read it, and then gives a leg in each stride.
   if(heeds&&since&&t-since>40&&t-since<300&&s[6]===3){const p=s[7]%1;m[8]=m[9]=p>.45&&p<.62?1:0}
   run.step(m,q=>{if(q.type===3)fences++;if(q.type===7){stops++;if(since&&t-since<600)ahead=Math.max(ahead,(t-since)/120)}})
  }
  if(s[29]===1)home++
 }
 return {words,fences,home,stops,ahead}
}
const good=ride('good','expert',false),before=ride('beginner','club',false),after=ride('beginner','club',true)
console.log('good',good,'\nbeginner',before,'\nwith a leg at the words',after)
assert(good.fences>60&&good.words<=rides.length/3,'whoever rides him is left alone')
assert(before.words>=3&&before.ahead>2,'the words come more than two seconds before a stop')
assert(after.fences>2*before.fences,'and a leg then takes him on')
console.log('A dying canter is said in time.')
