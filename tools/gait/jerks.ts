// Where a part of horse or rider changes its speed from one tick to the next more than a body can, over
// many rides and not over the one that a test has picked. Millimetres of change in one tick (120 a
// second): a landing makes 5 to 8, the eye sees a jerk from about 12 on.
//   npx tsx tools/gait/jerks.ts '{"rides":["near:1","good:2","keyboard:3"],"site":5,"tall":150,"over":10}'
//   npx tsx tools/gait/jerks.ts '{"rides":["near:1"],"at":2550,"part":"kneeL"}'   the ticks round one of them
// Other riders and seeds: see tools/riding/players.ts. "land":202 rides across country.
import {Vector3} from 'three'
import {mare} from '../../tests/rig-canvas'
import {Happens} from '../../content/ride-events'
import {landmarks} from '../../web/anatomy'
import {follow} from '../../web/horse/life'
import {pointAt,type PointName} from '../../web/horse/rig-points'
import {pair} from '../../web/pair'
import type {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {ridden} from '../shoot/scripted'
export type Jerk={part:string,tick:number,mm:number,what:string}
const legs=['LH','LF','RH','RF']
const names=Object.fromEntries(Object.entries(Happens).map(([k,v])=>[v,k]))
// What happened last before the tick, and how long ago: "Landing+3".
const context=(run:Run,tick:number)=>{const e=run.rec.events.filter(e=>e.type!==Happens.Footfall&&e.tick<=tick+1&&e.tick>tick-90).at(-1),s=run.s;return `${e?names[e.type]+'+'+(tick-e.tick):'going'} gait ${s[6]}${s[19]>=0?' air '+s[19].toFixed(2):''} v ${s[4].toFixed(1)}`}
export async function parts(run:Run,horse=0){
 const actor=pair(await mare(true),horse,run.course.mode,true,run.course),{bones,boneInverses}=actor.horse.skeleton
 const joint=(name:string,p:Vector3)=>{const i=bones.findIndex(b=>b.name===name);return p.clone().applyMatrix4(boneInverses[i]).applyMatrix4(bones[i].matrixWorld)}
 return (tick:number)=>{
  const on=tick-run.s[0];if(on>=0&&on<=8)for(let i=0;i<on;i++)run.step(empty());if(run.s[0]!==tick)run.seek(tick)
  const s=run.s
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt(),run.lookAt().rider.head)
  actor.pose(s,tick/120,0,run.sinceTouchdown(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  const out:Record<string,Vector3>={};for(const n of ['withers','croup','poll','nose'] as PointName[])out[n]=pointAt(actor.horse.skeleton,n,new Vector3())
  // The joints of the legs: knee or hock, and the fetlock under it.
  legs.forEach((l,i)=>{const [,,B,C]=landmarks(i);out['knee'+l]=joint(l+'Lower',B);out['fetlock'+l]=joint(l+'Cannon',C)})
  out.seat=actor.torso.position.clone();out.helmet=actor.face.position.clone()
  actor.limbs.forEach((l,i)=>{const side=i?'R':'L';out['shoulder'+side]=l.arm.position.clone();out['elbow'+side]=l.sleeve.position.clone();out['hand'+side]=l.wrist.clone()})
  return out
 }
}
// The worst tick of every jerk above `over`: ticks that lie closer together than a tenth of a second are one.
export async function jerks(run:Run,{over=10,horse=0,from=2,to=1e9}={}):Promise<Jerk[]>{
 const at=await parts(run,horse),found:Jerk[]=[],end=Math.min(run.rec.ticks,to);let a:Record<string,Vector3>|undefined,b:typeof a
 for(let t=from;t<end;t++){
  const c=at(t)
  if(a&&b)for(const k in c){
   const mm=1000*c[k].clone().addScaledVector(b[k],-2).add(a[k]).length();if(mm<over)continue
   const old=found.findLast(q=>q.part===k);if(old&&t-1-old.tick<12){if(mm>old.mm){old.mm=mm;old.tick=t-1;old.what=context(run,t-1)}}else found.push({part:k,tick:t-1,mm,what:context(run,t-1)})
  }
  a=b;b=c
 }
 return found
}
if(process.argv[1]?.endsWith('jerks.ts')){
 const o={rides:['near:1'],site:5,tall:150,over:12,horse:0,...JSON.parse(process.argv[2]??'{}')}
 for(const ride of o.rides as string[]){
  const [rider,seed]=ride.split(':'),ask=o.land?{rider,seed,land:o.land}:{rider,seed,site:o.site,tall:o.tall},run=ridden({...ask,horse:o.horse,most:o.most??1e9})
  if(o.at!==undefined){const at=await parts(run,o.horse);let last:Vector3|undefined,step=new Vector3();for(let t=o.at-(o.round??12);t<=o.at+(o.round??12);t++){const p=at(t)[o.part],d=last?p.clone().sub(last):new Vector3();console.log(t,p.toArray().map(x=>(1000*x).toFixed(0).padStart(6)).join(' '),'step',(1000*d.length()).toFixed(1).padStart(6),'change',(1000*d.clone().sub(step).length()).toFixed(1).padStart(6),context(run,t));last=p;step=d}continue}
  const all=await jerks(run,o);console.log(JSON.stringify({ride,ticks:run.rec.ticks,all}))
 }
}
