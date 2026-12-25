// The back of the horse bends in one curve, on the flat and over a fence. Seen from the side the skin over the last rib,
// the loin and the croup is a bow or a hollow and never a step: the loin once hung half way between croup and ribs, and
// at every stride of the canter a corner of 23 to 34 degrees stood behind the saddle.
//   npx tsx tests/gait/back.test.ts
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {follow} from '../../web/horse/life'
import {ridden} from '../../tools/shoot/scripted'
import {ridden as onTheFlat} from '../../tools/gait/flat'
import {mare} from '../rig-canvas'
const {pair}=await import('../../web/pair')
const model=await mare(true),said:string[]=[]
for(const [name,run,from,to,most] of [['on the flat',onTheFlat(),130,4180,18],['in a round',ridden({rider:'good',ring:1,seed:1,version:26}),600,3400,20]] as const){
 const actor=pair(model,0,run.course.mode,true,run.course),horse=actor.horse as SkinnedMesh,g=horse.geometry,at=g.attributes.rest??g.attributes.position,s=run.s
 // Points on the middle line, a hand's breadth apart, from the croup to under the saddle.
 const line=Array.from({length:11},(_,i)=>{const x=-.70+.08*i;let top=-1;for(let k=0;k<at.count;k++)if(Math.abs(at.getX(k)-x)<.02&&Math.abs(at.getZ(k))<.03&&(top<0||at.getY(k)>at.getY(top)))top=k;return top})
 const slopes=(l:Vector3[])=>l.slice(1).map((b,i)=>Math.atan2(b.y-l[i].y,b.x-l[i].x)*180/Math.PI),still=slopes(line.map(k=>new Vector3().fromBufferAttribute(at,k)))
 let worst=0,when=0
 for(let t=from;t<to;t+=10){
  run.seek(t);follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
  actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true)
  // What the movement adds to the back of the standing horse.
  const bent=slopes(line.map(k=>horse.getVertexPosition(k,new Vector3()))).map((v,i)=>v-still[i])
  for(let i=1;i<bent.length;i++)if(Math.abs(bent[i]-bent[i-1])>worst){worst=Math.abs(bent[i]-bent[i-1]);when=t}
 }
 said.push(`${name} ${worst.toFixed(1)}`)
 assert(worst<most,`${name}: a corner of ${worst.toFixed(1)}° in the back at tick ${when}, at most ${most}`)
}
console.log('Sharpest bend of the back within a hand\'s breadth, degrees:',said.join(', '))
