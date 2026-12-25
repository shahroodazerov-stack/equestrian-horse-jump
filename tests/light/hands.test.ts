// The shade of his own hands on the coat, seen from the saddle: where the fists are in a canter, how far they stand off
// the neck, and how much light is left below them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {schooling} from '../../content/courses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {Rider,skills} from '../../tools/riding/players'
import {armsOf,grasp,grips,hands,underHand} from '../../web/light/contact'
const {pair}=await import('../../web/pair')
const course=schooling,version=newest(course.mode),run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skills.near.help),0,3,undefined,{version,mount:neutral}),rider=new Rider(course,skills.near,2)
const actor=pair(await mare(true),0,course.mode,true,course),suit=actor.root.getObjectByName('Rider suit') as T.SkinnedMesh,horse=actor.root.getObjectByName('Thalia') as T.SkinnedMesh
const arms=armsOf(suit),{position}=horse.geometry.attributes,p=new T.Vector3(),q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
assert.equal(arms.length,4,'two fists and two forearms');
actor.root.userData.eyes=1;let darkest=1,free=1,seen=0
const tri=horse.geometry.index!.array
while(run.s[0]<1200){
 run.step(rider.ride(run.s));const s=run.s;if(s[0]<400||s[0]%80)continue
 actor.pose(s,s[0]/120,0,run.sinceTouchdown(),false,run.prepared,run.leanAt(s),run.lookAt(s),version,run.shoesAt(s));actor.root.updateMatrixWorld(true);suit.skeleton.update();horse.skeleton.update()
 grasp(arms,true)
 // Each fist sits where the hand is.
 actor.limbs.forEach((l,j)=>{const at=l.hand.getWorldPosition(p),A=grips.handA.value[j],B=grips.handB.value[j];new T.Line3(a.set(A.x,A.y,A.z),b.set(B.x,B.y,B.z)).closestPointToPoint(at,true,q);if(s[0]===400)console.log('hand',j,'in the frame of the hand from',l.hand.worldToLocal(a.clone()).toArray().map(v=>v.toFixed(3)).join(' '),'to',l.hand.worldToLocal(b.clone()).toArray().map(v=>v.toFixed(3)).join(' '));assert(q.distanceTo(at)<.09,`fist ${j} is ${(100*q.distanceTo(at)).toFixed(0)} cm from the hand`)})
 let least=1,far=1
 for(let i=0;i<tri.length;i+=3*7){
  if(position.getX(tri[i])<.3||position.getX(tri[i])>1.1||position.getY(tri[i])<1.5)continue
  for(const [k,v] of [a,b,c].entries()){horse.getVertexPosition(tri[i+k],v);horse.localToWorld(v)}
  q.copy(b).sub(a).cross(p.copy(c).sub(a)).normalize();p.copy(a).add(b).add(c).divideScalar(3)
  let open=1,near=9;for(let j=0;j<4;j++){const A=grips.handA.value[j],B=grips.handB.value[j],d=new T.Line3(new T.Vector3(A.x,A.y,A.z),new T.Vector3(B.x,B.y,B.z)).closestPointToPoint(p,true,new T.Vector3()).distanceTo(p)-A.w;near=Math.min(near,d);open*=underHand(p.toArray(),q.toArray(),A.toArray(),B.toArray(),A.w)}
  least=Math.min(least,open);if(near>hands.to)far=Math.min(far,open)
 }
 darkest=Math.min(darkest,least);free=Math.min(free,far);seen+=least<.75?1:0
 console.log('tick',s[0],'the coat keeps',(100*least).toFixed(0)+'% of the light below his hands')
}
assert(darkest<.6&&darkest>.05,'dark where a fist lies on the neck, but never a hole');assert(free===1,'nothing a hand away from it')
grasp(arms,false);assert(grips.handA.value.every(v=>v.w===0),'in no other picture')
console.log('hands: ok')
