// The marks tell the truth: the horse leaves the ground where they say, an aid
// on the mark gets full marks, and an early one costs a rail, not a refusal.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {intro} from '../content/courses'
import {lessons} from '../content/lessons'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {approach,carried,inTime,takeOff} from '../web/stride'
import {judgeJump} from '../web/show'
const wasm=await WebAssembly.compile(readFileSync('public/ride.wasm'))
type Out={label:string,error:number,rail:boolean,refused:boolean}
function ride(horse:number,early:number,help:boolean):Out{
 const r=new Run(wasm,intro,horse,1),keep=carried(),out={label:'',error:0,rail:false,refused:false}
 let asked=false
 for(let t=0;t<2600&&!r.finished&&!out.refused;t++){
  const c=empty();c[6]=1;if(t<3)c[5]=1
  const a=approach(intro,r.s)
  if(!asked&&a&&a.left<=early*r.s[4]){c[5]|=8;asked=true}
  if(help)c[5]=keep(intro,r.s,c[5])
  r.step(c,e=>{
   if(e.type===3){out.label=judgeJump(e.approach,4).label;out.error=Math.abs(e.value-takeOff(intro.g[1],r.s[4]))}
   if(e.type===6)out.rail=true
   if(e.type===7)out.refused=true
  })
 }
 return out
}
for(const horse of [0,1,2]){
 for(const early of [.05,.2,.4,inTime-.02]){
  const q=ride(horse,early,true)
  assert.equal(q.label,'Perfect','Horse '+horse+', '+early+' s');assert.ok(q.error<.15,'Take-off '+q.error.toFixed(2)+' m from the mark');assert.ok(!q.rail)
 }
 assert.equal(ride(horse,.8,true).label,'Early')
 // One stride too soon. Alone it lapses and the horse stops. Kept for him, he jumps.
 assert.ok(ride(horse,1.25,false).refused);assert.ok(!ride(horse,1.25,true).refused);assert.notEqual(ride(horse,1.25,true).label,'Perfect')
}
// Each course of the lesson can be ridden clear on the marks alone.
for(const course of lessons){
 const r=new Run(wasm,course,0,1);r.follow=true
 let refused=0
 for(let t=0;t<14000&&!r.finished;t++){
  const c=empty();c[6]=1;if(t<3)c[5]=1
  const a=approach(course,r.s)
  if(a?.ready&&a.last)c[5]|=8
  r.step(c,e=>{if(e.type===7)refused++})
 }
 assert.equal(r.s[29],1,course.id);assert.equal(r.s[27],0,course.id);assert.equal(refused,0)
 assert.ok(r.s[26]<course.limit,course.id+' leaves time');console.log(course.name+' clear in '+r.s[26].toFixed(2)+' s of '+course.limit)
}
console.log('Take-off marks, early aids and the four lessons passed')
