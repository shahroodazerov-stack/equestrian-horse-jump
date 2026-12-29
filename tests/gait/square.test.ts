// After a no he steps his feet together and stands up (web/horse/feet-square.ts). The core leaves all four where they stopped, two under
// his belly and two a metre in front of him, and he stayed like that, crouched, for as long as the rider thought it over. The
// rider goes on in the middle of a step here as well, and no hoof may slide or leap for it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {groundsAt} from '../../content/circuit'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pointAt,type PointName} from '../../web/horse/rig-points'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {sampleGround} from '../../tools/riding/sample'
// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
const {pair}=await import('../../web/pair'),version=34,wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
// Through the ring in every gait, and then in the canter askew at a fence, where he says no at 4.3 m/s. From second, bend, asks for a gait.
const c=groundsAt(5)[0][0],help=packAssists(presets.guided,version),plan=[[0,0,0],[1.5,0,1],[7,.9,0],[10,-.9,0],[13,0,1],[17,.9,0],[20,0,4],[24,0,1],[25,0,1],[26,0,1]] as const
const horse=await mare(true),hooves:PointName[]=['hindHoofL','foreHoofL','hindHoofR','foreHoofR']
type Seen={tick:number,feet:Vector3[],own:Vector3[],high:number[],croup:number,v:number}
// waits: seconds from the no until he is sent on. later: the picture begins only then, as after a seek.
function ridden(waits:number,later=0){
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:neutral,ground:sampleGround(c)}),s=run.s,actor=pair(horse,0,0,true,run.course),out:Seen[]=[];let no=0
 while(!run.finished&&s[0]<9000&&(!no||s[0]<no+120*(waits+3))){
  const m=empty(),t=s[0]/120;m[6]=help;if(!no){const q=plan.filter(p=>p[0]<=t).at(-1)!;m[0]=q[1];m[5]=Math.abs(t-q[0])<.004?q[2]:0}else if(s[0]>=no+120*waits)m[5]=(s[0]-no-120*waits)%60===0&&s[5]<2?1:0
  run.step(m,e=>{if(e.type===7)no||=e.tick});if(!no||s[0]<no+120*later)continue
  follow(actor.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
  actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());actor.root.updateMatrixWorld(true)
  const at=(n:PointName)=>pointAt(actor.horse.skeleton,n,new Vector3()),feet=hooves.map(at),dx=Math.sin(s[3]),dv=Math.cos(s[3])
  out.push({tick:s[0]-no,feet,own:feet.map(f=>{const x=f.x-s[1],v=-f.z-s[2];return new Vector3(x*dx+v*dv,f.y-s[33],x*dv-v*dx)}),high:feet.map(f=>f.y-s[33]),croup:at('croup').y-s[33],v:s[4]})
 }
 assert(no,'he never says no');return out
}
const long=ridden(8),at=(l:Seen[],t:number)=>l.find(q=>q.tick>=120*t)!
const before=at(long,1.2),stands=at(long,7),ahead=(q:Seen)=>q.own.map(p=>p.x)
const [a,b]=[ahead(before),ahead(stands)];assert(Math.min(a[1],a[3])>.8||Math.max(a[0],a[2])>-.5,'here his feet stand square by themselves')
for(const k of [0,2])assert(b[k]>-.90&&b[k]<-.64,`the hind foot stands ${b[k].toFixed(2)} m from the middle of him`)
for(const k of [1,3])assert(b[k]>.58&&b[k]<.82,`the forefoot stands ${b[k].toFixed(2)} m in front of the middle of him`)
assert(stands.croup>1.57,`his croup is at ${stands.croup.toFixed(2)} m while he stands`)
let slides=0,leaps=0
for(const [name,l,goes] of [['stands',long,8],['is sent on in the middle of a step',ridden(1.9),1.9],['is sent on in the middle of the third',ridden(3.0),3]] as const){
 for(let i=1;i<l.length;i++){
  const p=l[i-1],q=l[i];if(q.tick<150||q.v>1.6)continue
  const up=q.high.filter(h=>h>.03).length;if(q.tick<120*goes)assert(up<=1,`${up} feet in the air while he ${name}, tick ${q.tick}`)
  for(let k=0;k<4;k++){
   const far=100*Math.hypot(q.feet[k].x-p.feet[k].x,q.feet[k].z-p.feet[k].z);leaps=Math.max(leaps,far)
   // In the first ticks after it touches a hoof still settles into its print (web/plant.ts).
   if(l.slice(Math.max(0,i-11),i+1).every(o=>o.high[k]<.004)){slides=Math.max(slides,far);assert(far<.12,`hoof ${k} slides ${(10*far).toFixed(1)} mm in a tick on the ground while he ${name}, tick ${q.tick}`)}
   assert(far<4.5,`hoof ${k} leaps ${far.toFixed(1)} cm in a tick while he ${name}, tick ${q.tick}`)
  }
 }
}
// Whoever only looks in now sees the same horse.
const late=ridden(8,6.5),there=at(late,7);there.feet.forEach((f,k)=>assert(f.distanceTo(stands.feet[k])<.03,`after a seek hoof ${k} is ${(100*f.distanceTo(stands.feet[k])).toFixed(0)} cm from where it was`))
console.log(`After a no: hind feet ${a[0].toFixed(2)} and ${a[2].toFixed(2)}, forefeet ${a[1].toFixed(2)} and ${a[3].toFixed(2)} m from the middle of him, then ${b[0].toFixed(2)}, ${b[2].toFixed(2)}, ${b[1].toFixed(2)} and ${b[3].toFixed(2)}, croup from ${(100*before.croup).toFixed(0)} to ${(100*stands.croup).toFixed(0)} cm; on the ground at most ${(10*slides).toFixed(1)} mm in a tick, in the air ${leaps.toFixed(1)} cm`)
