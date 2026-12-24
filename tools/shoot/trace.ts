// Numbers to a pose, tick by tick, for the before and after of a change (no browser):
//   npx tsx tools/shoot/trace.ts '{"rider":"paces","from":2040,"to":2280,"step":20}'
// Heights in centimetres, angles in degrees: withers, croup, neck, head, pelvis against
// the trunk. slide is how far a hoof on the ground is from where the core has it, socket how
// far the top of a leg is pulled out of the body, turn the fastest joint in one tick.
// every line comes twice, first as it is, then without pace-change.ts.
import {Matrix4,Quaternion,Vector3} from 'three'
import {mare} from '../../tests/rig-canvas'
import {landmarks} from '../../web/anatomy'
import {foreCarry} from '../../web/pose'
import {follow} from '../../web/horse/life'
import {pointAt} from '../../web/horse/rig-points'
import {study} from '../../web/horse/pace-change'
import {ridden,moment} from './scripted'
import type {Run} from '../../web/run'

const {pair}=await import('../../web/pair'),deg=180/Math.PI
export async function tracer(run:Run){
 const actor=pair(await mare(true),0,run.course.mode,true,run.course),bones=actor.horse.skeleton.bones,bone=(n:string)=>bones.find(b=>b.name===n)!
 const legs=['LH','LF','RH','RF'],joints=bones.filter(b=>!/Ear|Lid|Nostril|Jaw|Ribs/.test(b.name)),v=new Vector3(),w=new Vector3(),m=new Matrix4()
 const pitch=(a:Matrix4)=>Math.atan2(a.elements[1],a.elements[0])*deg
 let last:Quaternion[]|undefined,at=-9
 return (tick:number)=>{
  run.seek(tick);const s=run.s
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s)
  actor.pose(s,tick/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt())
  actor.root.updateMatrixWorld(true)
  const high=(n:'withers'|'croup'|'poll')=>pointAt(actor.horse.skeleton,n,v).y*100-s[33]*100,spine=bone('Spine').matrix
  let slide=0,socket=0,turn=0,where=''
  legs.forEach((l,i)=>{
   const e=48+4*i,H=landmarks(i)[0]
   socket=Math.max(socket,v.copy(H).applyMatrix4(bone(l+'Upper').matrix).distanceTo(w.copy(H).applyMatrix4(bone(i%2?'Chest':'Pelvis').matrix)))
   if(s[15]&1<<i){v.setFromMatrixPosition(actor.feet[i].matrix);slide=Math.max(slide,Math.hypot(v.x-s[e]-(i%2?foreCarry(s):0),v.y-s[e+1],v.z-s[e+2]))}
  })
  m.copy(spine).invert();const now=joints.map(b=>{const q=new Quaternion();new Matrix4().multiplyMatrices(m,b.matrix).decompose(v,q,w.clone());return q})
  if(last&&at===tick-1)last.forEach((q,i)=>{const a=q.angleTo(now[i])*deg;if(a>turn){turn=a;where=joints[i].name}})
  last=now;at=tick
  return {v:s[4],withers:high('withers'),croup:high('croup'),poll:high('poll'),trunk:pitch(spine),neck:pitch(bone('Neck').matrix),head:pitch(bone('Poll').matrix),pelvis:pitch(m.multiply(bone('Pelvis').matrix)),slide:slide*100,socket:socket*100,turn,where}
 }
}
if(process.argv[1]?.endsWith('trace.ts')){
 const o=JSON.parse(process.argv[2]??'{}'),run=ridden(o),from=(o.at?moment(run,o.at):0)+(o.from??0),to=(o.at?moment(run,o.at):0)+(o.to??240)
 const rows=[];for(const off of [false,true]){study.off=off;const f=await tracer(run),r=[];for(let t=from;t<=to;t++)r.push(f(t));rows.push(r)}
 const [a,b]=rows
 for(let i=0;i<a.length;i+=o.step??12)console.log(from+i,Object.entries(a[i]).map(([k,x])=>typeof x==='number'?`${k} ${x.toFixed(1)}/${(b[i][k as 'v'] as number).toFixed(1)}`:'').join('  '))
 for(const [n,r] of [['after',a],['before',b]] as const){const top=(k:'slide'|'socket'|'turn')=>r.reduce((m,x,i)=>x[k]>m[0]?[x[k],from+i,x.where]:m,[0,0,''] as [number,number,string]);console.log(n,'slide',top('slide'),'socket',top('socket'),'turn',top('turn'))}
}
