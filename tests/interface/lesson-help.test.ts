// The help that is chosen in the first minute counts in the lesson that is
// being ridden: from this stride on, and the recording repeats it.
import assert from 'node:assert/strict'
import {lessons} from '../../content/lessons'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {defaults} from '../../web/controls'
import {easeOf,presetAids,setAids} from '../../web/interface/aids'
import {helpOf,honest,Lesson,type Ease} from '../../web/interface/lesson'
import {schoolVersion} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty,type RideEvent} from '../../web/sim'
import {wasm} from './school'
for(const [name,ease] of [['guided','all'],['club','some'],['expert','none']] as const){const cfg={...defaults};setAids(cfg,presetAids[name]);assert.equal(easeOf(cfg),ease)}
// A thumb that gives the gaits and nothing else. `then` changes the help at a tick.
function go(n:number,ease:Ease,then?:{at:number,ease:Ease}){
 const run=new Run(wasm,lessons[n],0,helpOf(n,false),0,0,undefined,{version:schoolVersion,mount:{...neutral,...schoolmaster}});let help=run.rec.help,asked=0
 const l=new Lesson(run,lessons[n],n,'Orion',()=>'',(a,b)=>{help=helpOf(n,a,b)},ease),listen=(e:RideEvent)=>l.event(e)
 while(!run.finished&&run.s[0]<9000&&l.back<6){
  const m=empty();m[6]=help
  if(then&&run.s[0]===then.at){assert.match(l.help(then.ease),/^(Orion|You)/);assert.ok(l.say().length>10,'She says what is different')}
  if([4,300,600,900].includes(run.s[0]))m[5]=1
  run.step(m,listen);l.frame()
  if(![helpOf(n,false),helpOf(n,false,true)].includes(help)||run.follow)asked++
 }
 return {run,l,helped:asked}
}
for(const n of lessons.keys()){const {run,l}=go(n,'all');assert.deepEqual([run.s[29],run.s[27]],[1,0],`Lesson ${n+1} with a horse that does everything but the pace, ${l.mistakes.map(m=>m.said)}`)}
const alone=go(1,'none');assert.equal(alone.helped,0,'Nobody helps who was not asked');assert.ok(alone.l.back>=3,'It comes again all the same')
const some=go(1,'some');assert.ok(some.helped>0,'After the second mistake he helps')
const turned=go(0,'none',{at:500,ease:'all'});assert.deepEqual([turned.run.s[29],turned.run.s[27]],[1,0]);assert.ok(turned.run.follow)
const rec=turned.run.finish(),again=new Run(wasm,rec.c,rec.horse,rec.help,rec.fatigue,rec.start,structuredClone(rec))
while(!again.finished&&again.s[0]<rec.ticks+9)again.step(empty())
assert.deepEqual([again.s[0],again.s[27]],[rec.ticks,rec.result.score],'The recording repeats it')
console.log('The help of the first minute counts at once, in every one of '+lessons.length+' lessons')
