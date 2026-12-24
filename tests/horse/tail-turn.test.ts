// A tail that is carried high goes on hanging by its weight in a turn: outwards, about as far as
// he leans in, and not out sideways like a flag. On the straight it stays as high as he likes.
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {Aid} from '../../web/horse/aids'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')
const run=ridden({rider:'paces',version:25}),actor=pair(await mare(true),0,run.course.mode,true,run.course),pelvis=actor.horse.skeleton.bones.find(b=>b.name==='Pelvis')!
const dock=new Vector3(),end=new Vector3(),p=new Vector3(),m=new Matrix4(),e=actor.root.matrixWorld.elements
// How far out the ends hang, in degrees, and how far below the dock, in centimetres: the middle of a second and a half.
const hangs=(from:number,round:number)=>{
 const out:number[]=[],low:number[]=[]
 for(let t=from;t<from+180;t+=3){
  run.seek(t);const s=run.s.slice();s[Aid.Frame]=.95;s[Aid.ReinL]=s[Aid.ReinR]=.5;s[32]=round*9.81/s[4]
  follow(actor.way,{events:run.rec.events,c:run.course,version:25,start:run.rec.start},s)
  actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,s[32],run.lookAt(),25,run.shoesAt());actor.root.updateMatrixWorld(true)
  dock.set(-.7988,1.5679,0).applyMatrix4(m.multiplyMatrices(actor.root.matrixWorld,pelvis.matrix));end.set(0,0,0)
  for(const q of actor.tail.ends)end.add(p.copy(q).applyMatrix4(actor.tail.mesh.matrixWorld));end.divideScalar(actor.tail.ends.length).sub(dock)
  out.push(Math.atan2(end.dot(p.set(e[8],e[9],e[10]).normalize()),-end.y)*180/Math.PI);low.push(-100*end.y)
 }
 const middle=(l:number[])=>l.sort((a,b)=>a-b)[l.length>>1];return {out:middle(out),low:middle(low)}
}
const straight=hangs(830,0),left=hangs(830,-.35),right=hangs(830,.35)
console.log('A high tail',JSON.stringify({straight,left,right},(_,x)=>typeof x==='number'?+x.toFixed(1):x))
assert(Math.abs(straight.out)<20,'on the straight it hangs to one side')
for(const [name,q,side] of [['left',left,1],['right',right,-1]] as const){assert(side*q.out>4&&side*q.out<48,`in a turn to the ${name} it stands out by ${q.out} degrees`);assert(q.low>35,`in a turn to the ${name} its ends are ${q.low} cm below the dock`)}
