// Where the joints of the horse are over a jump, tick by tick, in numbers. A sheet of
// pictures shows whether a pose is right, this shows whether the way from one to the next is.
//   npx tsx tools/jump/joints.ts '{"n":7}'                     the eighth jump of the Grand Prix of Paris
//   npx tsx tools/jump/joints.ts '{"n":0,"tall":130,"horse":2,"from":-0.2,"to":0.3,"every":2,"on":"landing"}'
// Times count from the take-off, or with "on":"landing" from the first forefoot on the ground.
// Angles in degrees, 180 is a straight joint. leg is how long each foreleg is from the point of the
// shoulder to the fetlock, as a share of its straight length. A standing horse is printed first.
import {Vector3} from 'three'
import {mare} from '../../tests/rig-canvas'
import {follow} from '../../web/horse/life'
import {landmarks} from '../../web/anatomy'
import {pair} from '../../web/pair'
import {Happens} from '../../content/ride-events'
import {stateSize} from '../../content/ride-events'
import type {Run} from '../../web/run'
import {kept} from './rides'

export type Joints={t:number,air:boolean,mask:number,speed:number,up:number,legs:Vector3[][],withers:Vector3,croup:Vector3,poll:Vector3,nose:Vector3,seat:Vector3,eyes:Vector3}
const names=['LH','LF','RH','RF']
export async function skeleton(run:Run,horse=0){
 const actor=pair(await mare(false),horse,run.course.mode,true,run.course),{bones,boneInverses}=actor.horse.skeleton
 const at=(name:string,p:Vector3)=>{const i=bones.findIndex(b=>b.name===name);return p.clone().applyMatrix4(boneInverses[i]).applyMatrix4(bones[i].matrixWorld)}
 const read=(t:number,s:Float32Array):Joints=>{
  actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  const v=(x:number,y:number)=>new Vector3(x,y,0)
  return {t,air:s[19]>=0,mask:s[15],speed:s[4],up:s[16],
   legs:names.map((l,i)=>{const [H,A,B,C]=landmarks(i),fore=i%2;return [at(l+'Upper',H),at(l+'Upper',A),at(l+'Lower',B),at(l+'Cannon',C),at(l+'Foot',new Vector3(fore?.669:-.739,.078,C.z)),at(l+'Foot',new Vector3(fore?.699:-.71,0,C.z))]}),
   withers:at('Spine',v(.36,1.66)),croup:at('Pelvis',v(-.55,1.62)),poll:at('Neck',v(1.05,2)),nose:at('Poll',v(1.45,1.55)),seat:actor.torso.position.clone(),eyes:actor.face.position.clone()}
 }
 return {actor,read,stand(){const s=new Float32Array(stateSize);s.set(run.s);run.seek(0);s.set(run.s);actor.pose(s,.5);return read(0,s)},
  at(tick:number,t=0){
   run.seek(tick);const s=run.s
   follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps},s,undefined,undefined,run.lookAt().rider.head)
   actor.pose(s,s[0]/120,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());return read(t,s)
  }}
}
export const angle=(a:Vector3,b:Vector3,c:Vector3)=>a.clone().sub(b).angleTo(c.clone().sub(b))*180/Math.PI
const long=(i:number)=>{const [H,A,B,C]=landmarks(i);return H.distanceTo(A)+A.distanceTo(B)+B.distanceTo(C)}
export const share=(j:Joints,i:number)=>j.legs[i][0].distanceTo(j.legs[i][3])/long(i)
if(process.argv[1]?.endsWith('joints.ts')){
 const o={n:7,from:-.6,to:1.6,every:5,on:'takeoff',horse:0,...JSON.parse(process.argv[2]??'{}')}
 const run=kept({rider:'near',seed:1,site:5,tall:150,...o}),k=await skeleton(run,o.horse)
 const zero=run.rec.events.filter(e=>e.type===(o.on==='landing'?Happens.Landing:Happens.TakeOff))[o.n].tick
 const f=(x:number,n=2,w=5)=>x.toFixed(n).padStart(w)
 console.log('    t  arc   up | withers croup  poll  nose  seat  eyes pitch | fore: x y knee elbow fetlock leg  (left, right) | hind: x y hock stifle (left, right) | on the ground')
 const row=(j:Joints)=>console.log(f(j.t),j.air?'air ':'    ',f(j.up),'|',...[j.withers,j.croup,j.poll,j.nose,j.seat,j.eyes].map(v=>f(v.y)),f(Math.atan2(j.withers.y-j.croup.y-.04,j.withers.x-j.croup.x)*57.3,0,3),'|',
  ...[1,3].flatMap(i=>{const l=j.legs[i];return [f(l[5].x),f(l[5].y),f(angle(l[1],l[2],l[3]),0,3),f(angle(l[0],l[1],l[2]),0,3),f(angle(l[2],l[3],l[4]),0,3),f(share(j,i)),i===1?'/':'|']}),
  ...[0,2].flatMap(i=>{const l=j.legs[i];return [f(l[5].x),f(l[5].y),f(angle(l[1],l[2],l[3]),0,3),f(angle(l[0],l[1],l[2]),0,3),i?'|':'/']}),names.map((n,i)=>j.mask>>i&1?n:'  ').join(' '))
 row(k.stand())
 for(let i=Math.round(o.from*120);i<=o.to*120;i+=o.every)row(k.at(zero+i,i/120))
}
