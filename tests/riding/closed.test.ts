// The judge ends the round, and in the same step the horse slips or the rider loses a
// stirrup. The sheet ends with the judge's word, and the ride can be kept and read again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schooling} from '../../content/courses'
import {Happens as H,packAssists,presets} from '../../content/ride-events'
import {traitsOf} from '../../content/horses'
import {Rider,skills} from '../../tools/riding/players'
import {Run} from '../../web/run'
import type {RideEvent} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride26.wasm')),day={version:26,mount:{...neutral,...traitsOf(4)!},ground:{grip:1,deep:0,seed:9}}
function ride(skill:typeof skills.good,late:number[]){
 const run=new Run(wasm,schooling,4,packAssists(skill.help,26),0,0,undefined,day),rider=new Rider(schooling,skill,5),sim=run.sim as {step(c:unknown,on:(e:RideEvent)=>void):void},step=sim.step.bind(sim),heard:number[]=[]
 // What the horse does behind the decision, one after the other in the same step.
 sim.step=(c,on)=>{const before=run.finished;step(c,on);if(run.finished&&!before)for(const type of late)on({type,index:-1,limb:1,plane:-1,u:run.s[1],v:run.s[2],tick:run.s[0],value:.4,cause:0,side:1} as RideEvent)}
 while(!run.finished&&run.s[0]<120*240)run.step(rider.ride(run.s),e=>heard.push(e.type))
 assert.ok(run.finished);return {done:run.finish(),heard}
}
for(const [name,skill,end] of [['home',skills.pace,H.Finish],['out',{...skills.pace,help:presets.expert},H.Eliminated]] as const){
 const {done,heard}=ride(skill,[H.Slip,H.StirrupLost]),plain=ride(skill,[]).done
 assert.equal(done.events.at(-1)!.type,end,name);assert.deepEqual(done.result,plain.result);assert.equal(done.events.length,plain.events.length)
 // It has happened all the same: whoever watches hears the slip.
 assert.deepEqual(heard.slice(-2),[H.Slip,H.StirrupLost])
}
console.log('Whatever happens in the step of the last word stays out of the sheet')
