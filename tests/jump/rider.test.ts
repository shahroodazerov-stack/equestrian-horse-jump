// The rider over a fence from riding 26 on, where the state says how far he is from his balance and
// no longer how far he is folded. Whoever rides it right folds with the horse and opens up for the
// landing, a hand's breadth too late is no mistake and doesn't look like one, and only he whom the
// game calls left behind sits up there with long arms. Paris at 1.50 m.
//   npx tsx tests/jump/rider.test.ts
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {poseOf} from '../people/behind-kit'
import {Happens,St} from '../../content/ride-events'
import {kept} from '../../tools/jump/rides'
import {pair} from '../../web/pair'
const model=await mare(true),wrong:string[]=[],counted=[0,0,0]
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(1)}, wanted ${lo} to ${hi}`)}
for(const rider of ['near','keyboard']){
 // The rounds are those of riding 32. On 33 the one left behind is still 7 degrees farther back as the first hoof comes down.
 const run=kept({site:5,tall:150,rider,version:32}),a=pair(model,0,0,true,run.course),events=run.rec.events
 const shoulders=()=>a.limbs[0].arm.position.clone().add(a.limbs[1].arm.position).multiplyScalar(.5)
 const trunk=(t:number)=>{poseOf(a,run,t);const m=shoulders();return Math.atan2(m.x-a.torso.position.x,m.y-a.torso.position.y)*180/Math.PI}
 const lands=events.filter(e=>e.type===Happens.Landing)
 events.filter(e=>e.type===Happens.TakeOff).slice(0,9).forEach((off,i)=>{
  const land=lands[i],top=off.tick+(land.tick-off.tick>>1);run.seek(top);const w=run.s[St.Weight],of=(what:string)=>`${rider}, jump ${i+1}, ${w.toFixed(2)} from his balance: ${what}`
  // Left behind he stops half way in the fold and falls on the cantle. He does not sit up as if he wanted to, and he gets hold of the horse again before it lands.
  if(w<=-.99){counted[2]++;hold(of('trunk on the top, left behind'),trunk(top),-5,22);hold(of('trunk as the first hoof comes down, left behind'),trunk(land.tick),12,45);return}
  if(w<-.80){counted[1]++;hold(of('trunk on the top, late'),trunk(top),0,55);return}
  counted[0]++;hold(of('trunk on the top'),trunk(top),45,68);hold(of('trunk as the first hoof comes down'),trunk(land.tick),26,54)
  // Half a second later is a whole stride and not one tick of it: a horse on the forehand tugs him forward once in every one, and with a
  // single tick it hung on the round whether the tug fell into it. In a double only up to the next take-off, where he folds again.
  const next=events.find(e=>e.type===Happens.TakeOff&&e.tick>land.tick)?.tick??Infinity
  const later=()=>{const ticks=[32,38,44,50,56,62,68,74].map(i=>land.tick+i).filter(t=>t<next);return ticks.reduce((sum,t)=>sum+trunk(t),0)/ticks.length}
  // Whoever is unseated by a horse that stumbles, or thrown well ahead of his balance by a rail, may still lie on his neck then.
  run.seek(land.tick+44);const flung=run.s[St.Weight]>.6||events.some(e=>e.type===Happens.Unseated&&e.tick===land.tick);hold(of('trunk half a second later'),later(),2,flung?80:35)
 })
 // Nobody is thrown about: no part of him goes faster than a body does, and none gets there with a jerk. A hand that
 // the rein catches may stop as short as in people/aids.test.ts, the trunk never does, and the head nods at the blow
 // of the landing. What the saddle does under him is not his (tests/jump/takeoff has that).
 const {tick}=events.filter(e=>e.type===Happens.TakeOff)[3];let last:Vector3[]|undefined,step:Vector3[]|undefined
 for(let t=tick-30;t<tick+190;t++){
  poseOf(a,run,t);const now=[new Vector3(-.034,1.733,0).applyMatrix4(a.bones[0].matrix),a.torso.position,a.face.position,...a.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist])].map(v=>v.clone())
  if(last){const go=now.map((v,i)=>v.clone().sub(last![i]));const own=step?go[0].clone().sub(step[0]).length():0;go.forEach((d,i)=>{if(!i)return;hold(`${rider}: part ${i}, millimetres in the tick ${t-tick}`,d.length()*1000,0,75);if(step)hold(`${rider}: part ${i}, change of that in the tick ${t-tick}`,(d.clone().sub(step[i]).length()-own)*1000,-99,i>2?22:i>1?14:5)});step=go}
  last=now
 }
}
assert(counted[0]>8&&counted[2]>0,'These rides no longer show both, one who goes with him and one left behind: '+counted)
assert(!wrong.length,'\n'+wrong.slice(0,40).join('\n')+(wrong.length>40?`\n... ${wrong.length} in all`:''))
console.log(`Over ${counted.reduce((a,b)=>a+b)} fences the rider folds with the horse, and only who is left behind looks it`)
