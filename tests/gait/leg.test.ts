// A leg on the beat has to be seen from behind, where the player is. He turned an ear and rounded his back for it, both of them hidden by the rider,
// and the croup moved by three millimetres: in a first lesson nobody found out that his horse had heard him (answer in web/horse/aids.ts).
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pointAt} from '../../web/horse/rig-points'
import {styles} from '../../web/horse/style-table'
import {St} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')

const run=ridden({rider:'good',site:5,seed:21,horse:1,tall:160}),actor=pair(await mare(true),0,run.course.mode,true,run.course);actor.way.manner=styles[0]
// The same second of a canter with one leg at its beginning, or without. beat is how well it met the stride.
function second(learns:number,beat?:number){
 const from=160,was=[0,0,0,0,0,0,0,0,0,0],now=[...was];now[5]=8;actor.way.learns=learns;actor.way.loud=undefined
 const steps=[{tick:0,input:was},...(beat===undefined?[]:[{tick:from,input:now},{tick:from+1,input:was}])] as unknown as typeof run.rec.steps,out:number[]=[]
 for(let t=from-6;t<from+96;t++){
  run.seek(t);const s=run.s.slice();s[St.Leg]=beat!==undefined&&t>=from?Math.max(0,1-(t-from)/60):0;s[St.Beat]=beat??0
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps,start:run.rec.start},s,t/120,run.leanAt())
  actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  out.push(100*pointAt(actor.horse.skeleton,'croup',new Vector3()).y)
 }
 return out
}
const none=second(0),said:string[]=[]
const lift=(learns:number,beat:number)=>{const l=second(learns,beat).map((y,i)=>y-none[i]),most=Math.max(...l),jerk=Math.max(...l.map((y,i)=>i>1?Math.abs(y-2*l[i-1]+l[i-2]):0))
 said.push(`${most.toFixed(1)} cm`);assert(jerk<.25,`the croup jerks by ${(10*jerk).toFixed(1)} mm in a tick`);assert(Math.abs(l[90])<.3,'the answer to a leg goes on for longer than a stride');return {most,soon:l[6+14]}}
const met=lift(0,1),shown=lift(1,1),missed=lift(1,.06)
console.log(`A leg at the canter lifts the croup by ${said[0]}, by ${said[1]} for somebody who learns it, and off the beat by ${said[2]}`)
assert(met.most>2&&met.most<4.5,'a leg on the beat is not seen from behind');assert(met.soon>.6,'the answer comes later than a tenth of a second');assert(shown.most>1.5*met.most&&shown.most<7.5);assert(missed.most<.3*shown.most,'off the beat it pushes as well')
