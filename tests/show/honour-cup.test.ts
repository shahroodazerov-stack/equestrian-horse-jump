// The winner lifts the cup: for all six riders it stays in both hands from the saddle to over the head,
// goes through nobody's helmet or face, stands on the saddle and not in it, and it is up when the stand answers.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stage} from '../people/jolt-kit'
import {ear,lasts,moment} from '../../web/people/ride-moments'
import {loadRider} from '../../web/rider'
import {cup,grip} from '../../web/show/honour/cup'
import {cupped,hymn,lapping,lasts as long,lift,lifts} from '../../web/show/honour/cuts'

assert.ok(cupped(lift.shot)&&hymn.every(c=>cupped(c.shot))&&!lapping(lift.shot)&&long([...hymn,lift])<lasts.cup)
const v=new T.Vector3(),hand=1.2,seen:string[]=[]
for(const who of [0,1,2,3,4,5]){
 if(who>2)await loadRider(who)
 const {actor,show}=await stage(true,who,0,true),own=cup(actor),still={type:99,still:true} as never
 const at=(o:T.Object3D,x=0,y=0,z=0)=>{o.updateWorldMatrix(true,false);return actor.root.worldToLocal(v.set(x,y,z).applyMatrix4(o.matrixWorld)).clone()}
 show(still,0);let jerk=0,when=0,old:T.Vector3[]|undefined,step:T.Vector3[]|undefined,worst=0,top=0,close=9,low=9,was:T.Vector3|undefined,fast=0
 for(let t=0;t<=hand+3.7;t+=1/30){
  moment(actor,'cup',t,{hand});show(still,t);actor.root.updateMatrixWorld(true)
  // Each ear is where the fist is round it.
  for(const [j,l] of actor.limbs.entries())worst=Math.max(worst,at(l.hand).distanceTo(at(own.root,(j?1:-1)*ear,grip,0)))
  const foot=at(own.root),face=at(actor.face),up=at(own.root,0,.30,0)
  // The skull is a ball with the shell of the helmet on it, and the cup a line of balls.
  for(const [y,r] of [[.01,.06],[.05,.03],[.10,.09],[.16,.115],[.24,.115],[.30,.12]])close=Math.min(close,at(own.root,0,y,0).distanceTo(face.clone().add(new T.Vector3(-.005,.045,0)))-r-.135)
  low=Math.min(low,foot.y);top=Math.max(top,up.y-face.y)
  if(was)fast=Math.max(fast,was.distanceTo(foot)*30);was=foot
 }
 // No elbow and no wrist leaps on the way, in millimetres from one sixtieth of a second to the next.
 for(let t=.1;t<hand+3.7;t+=1/60){
  moment(actor,'cup',t,{hand});show(still,t)
  const now=actor.limbs.flatMap(l=>[l.sleeve.position.clone(),l.wrist.clone()]),go=old&&now.map((v,i)=>v.clone().sub(old![i]))
  if(go&&step)go.forEach((v,i)=>{const d=1000*v.distanceTo(step![i]);if(d>jerk){jerk=d;when=t}})
  old=now;step=go
 }
 assert.ok(jerk<22,`${who}: a leap of ${jerk.toFixed(0)} mm at ${(when-hand).toFixed(2)} s`)
 assert.ok(worst<.02,`${who}: a hand is ${(worst*100).toFixed(1)} cm from its ear`)
 assert.ok(close>0,`${who}: the cup goes ${(-close*100).toFixed(1)} cm into the helmet`)
 assert.ok(low>1.69,`${who}: it stands in the saddle at ${low.toFixed(2)} m`)
 assert.ok(top>.28,`${who}: it only comes ${top.toFixed(2)} m over his eyes`)
 assert.ok(fast>1.5&&fast<5,`${who}: ${fast.toFixed(1)} m a second`)
 seen.push(`${who}: hands ${(worst*1000).toFixed(0)} mm, helmet ${(close*100).toFixed(0)} cm, foot ${low.toFixed(2)} m, lip ${top.toFixed(2)} m over the eyes, ${fast.toFixed(1)} m/s, ${jerk.toFixed(0)} mm of jerk`);own.drop()
}
assert.ok(lifts>.5&&lifts<1);console.log('ok  the cup\n    '+seen.join('\n    '))
