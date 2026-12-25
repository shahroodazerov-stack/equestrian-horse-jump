// From one gait into the other nothing in him makes a step. The riding core changes the gait, the wish for one and, at a
// halt, the last half metre a second from one tick to the next. On riding 26 the croup went down by 4 cm in the tick in
// which he stopped, and the neck by 2 degrees in the one in which the canter became a trot, and no picture shows that:
// one has to count how much faster each point goes from one tick to the next.
import assert from 'node:assert/strict'
import {seen,type Line} from '../../tools/gait/body'
import {ridden} from '../../tools/gait/flat'

const run=ridden({version:26}),at=await seen(run,{style:0}),s=run.s,changes:[number,string][]=[],names=['halt','walk','trot','canter']
let was=-1,lead=0;for(let t=2;t<Math.min(4100,run.rec.ticks);t++){run.seek(t);const g=Math.min(3,s[6]);if(was>=0&&(g!==was||g===3&&s[8]!==lead))changes.push([t,g===was?'change of lead':names[was]+' to '+names[g]]);was=g;lead=s[8]}
for(const need of ['halt to walk','walk to trot','trot to canter','change of lead','canter to trot','trot to walk','walk to halt'])assert(changes.some(([,n])=>n===need),'nowhere in this ride: '+need)
// Centimetres and degrees a tick, and how much that may change from one tick to the next. At a steady canter it is a third of it.
const points:Record<string,[number,(q:Line)=>number]>={croup:[.55,q=>q.croup],withers:[.55,q=>q.withers],dock:[.7,q=>100*q.points.dock.y],poll:[.8,q=>q.poll],nose:[.9,q=>100*q.points.nose.x],'nose to the side':[1.4,q=>100*q.points.nose.z],trunk:[.35,q=>q.trunk],neck:[.6,q=>q.neck]}
let worst=0,where=''
for(const [tick,name] of changes){
 const l:Line[]=[];for(let t=tick-6;t<tick+8;t++)l.push(at(t))
 for(const [k,[most,f]] of Object.entries(points))for(let i=1;i<l.length-1;i++){
  const jolt=Math.abs(f(l[i+1])-2*f(l[i])+f(l[i-1]));if(jolt/most>worst){worst=jolt/most;where=`${k}, ${name}`}
  assert(jolt<most,`${name} at ${tick}: ${k} makes a step of ${jolt.toFixed(2)} at tick ${l[i].tick}`)
 }
}
console.log(`${changes.length} changes of gait and lead without a step; nearest to one: ${where}, ${(100*worst).toFixed(0)} %`)
