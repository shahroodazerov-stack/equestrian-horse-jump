// After the fall he gets up: from the hand he sits on over one knee onto both feet. Bones keep their length, nothing sinks into the
// ground, no joint leaps, the foot that carries him does not slide, he stands before the round is over, and one tick shows one body.
import assert from 'node:assert/strict'
import type {Vector3} from 'three'
import {Happens as H} from '../../content/ride-events'
import {rises} from '../../web/people/ride-rise'
import {stage,type Scene} from './jolt-kit'
const names=['hip','head',...[0,1].flatMap(i=>['shoulder','elbow','wrist','thigh','knee','ankle'].map(n=>n+i))]
const scenes:Record<string,Scene>={
 'over the shoulder after a stop':{type:H.RiderFall,side:1,still:true,speed:0,also:[{type:H.Refusal,value:4,approach:[5,0,0,0,0,0,0]}]},
 'after a stumble in the canter':{type:H.RiderFall,side:-1,speed:6,also:[{type:H.Stumble,value:.9,limb:1}]},
 'off the side in the canter':{type:H.RiderFall,side:1,speed:6.2,also:[{type:H.Spook,value:.7,side:-1}]}
}
let hardest=0,where='',slides=0
for(const who of [0,1,2]){
 const {actor,show}=await stage(true,who),f=actor.person.fit
 const joints=()=>[actor.torso.position,actor.face.position,...actor.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.thigh.position,l.shin.position,l.shoe.position])].map(v=>v.clone().applyMatrix4(actor.rider.matrixWorld))
 for(const [name,scene] of Object.entries(scenes)){
  const from=Math.round(rises*120)-12,seen:Vector3[][]=[],first=scene.side===1?7:13
  for(let i=from;i<=from+390;i++){
   show(scene,i/120);const now=joints();seen.push(now)
   now.forEach((p,k)=>{assert(Number.isFinite(p.x+p.y+p.z));assert(p.y>.035,`${who} ${name}: ${names[k]} is at ${(p.y*100).toFixed(0)} cm at ${(i/120).toFixed(2)} s`)})
   for(const l of actor.limbs)for(const [a,b,n] of [[l.thigh.position,l.shin.position,f.thigh],[l.shin.position,l.shoe.position,f.shin],[l.arm.position,l.sleeve.position,f.upper],[l.sleeve.position,l.wrist,f.fore]] as const)assert(Math.abs(a.distanceTo(b)-n)<.004,`${who} ${name}: a bone of ${n.toFixed(3)} is ${a.distanceTo(b).toFixed(3)} at ${(i/120).toFixed(2)} s`)
  }
  for(let i=2;i<seen.length;i++)seen[i].forEach((p,k)=>{
   const d=p.clone().sub(seen[i-1][k]).sub(seen[i-1][k].clone().sub(seen[i-2][k])).length()*1000;if(d>hardest){hardest=d;where=`${who} ${name}: ${names[k]} at ${((from+i)/120).toFixed(2)} s`}
  })
  for(let i=70;i<seen.length;i++)slides=Math.max(slides,seen[i][first].distanceTo(seen[70][first]))
  const end=seen.at(-1)!;assert(end[1].y>1.5&&end[0].y>.8&&Math.max(end[7].y,end[13].y)<.10,`${who} ${name}: he does not stand, head at ${end[1].y.toFixed(2)}`)
  show(scene,1);show(scene,(from+200)/120);assert(joints().every((p,k)=>p.distanceTo(seen[200][k])<1e-6),`${who} ${name}: another body at the same tick`)
 }
}
console.log('hardest',hardest.toFixed(1),'mm',where,'slides',(slides*1000).toFixed(1),'mm')
assert(hardest<12,`${where} leaps ${hardest.toFixed(1)} mm`);assert(slides<.003,'the foot he stands on slides')
