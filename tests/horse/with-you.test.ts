// A horse that is with whoever rides him, in rounds as they are ridden: the last fence is not the first one (web/horse/weary.ts), twice
// in a round he says thanks for a big fence, Selene looks round at her rider and nobody else does, who is held for three strides
// says so (web/horse/thanks.ts), and at the finish his flanks pump so far that one sees it from behind, slower with every breath.
import '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {gasps} from '../../web/horse/afterwards'
import {follow} from '../../web/horse/life'
import {blank,type Way} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {heldFor,thanks} from '../../web/horse/thanks'
import {wearies,wearyOf} from '../../web/horse/weary'
import {Happens as H,St} from '../../content/ride-events'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair'),deg=180/Math.PI

// ---- Tired ----
for(const [name,o] of [['a small round',{rider:'good',seed:1}],['Paris',{rider:'good',site:5,seed:1,tall:140}]] as const){
 const run=ridden(o),at=run.rec.events.filter(e=>e.type===H.TakeOff).map(e=>{run.seek(e.tick-2);return wearyOf(run.rec.events as never,run.s,run.course)}),m=blank(),mid=at[at.length>>1],end=at.at(-1)!;wearies(m,end,1,0)
 console.log(`${name}: weary ${at.map(x=>x.toFixed(2)).join(' ')}; at the last fence the neck ${(-m.neck*deg).toFixed(1)}° lower, the nose ${(m.head*deg).toFixed(1)}° out`)
 assert(at[0]<.02&&at[1]<.10,'tired at the first fence');assert(mid>.15&&mid<.75,'one notices nothing half way');assert(end>.5&&end>mid+.2);at.forEach((x,i)=>assert(!i||x>=at[i-1]-1e-6,'he gets fresh again'))
 if(name==='Paris')assert(-m.neck*deg>5&&-m.neck*deg<8)
}

// ---- The moments ----
const seen=styles.map((manner,h)=>{
 const run=ridden({rider:'good',site:5,seed:1,horse:h,tall:140}),n={thanks:0,asks:0,hung:0,patted:0},was={...n};let last:number[]|undefined,before:number[]|undefined
 run.seek(0)
 for(let t=1;t<run.rec.ticks;t++){
  run.step(empty());const m=blank(),q=thanks(m,run.s,{c:run.course,version:33,steps:run.rec.steps,events:run.rec.events as never,manner,free:run.s[19]<0?1:0,clock:t/120})
  for(const k in n){const key=k as keyof typeof n;if(q[key]>.5&&was[key]<=.5)n[key]++;was[key]=q[key]}
  const now=[m.neck,m.head,m.bend,m.face,m.tilt];if(last&&before)now.forEach((x,i)=>assert(Math.abs(x-2*last![i]+before![i])<.02,`${h}: ${['neck','head','bend','face','tilt'][i]} makes a step at ${t}`));before=last;last=now
 }
 return n
})
console.log('In Paris: '+seen.map((n,i)=>['Thalia','Orion','Sienna','Selene','Mistral','Vesper'][i]+' '+JSON.stringify(n)).join('  '))
assert(seen.filter(n=>n.thanks>=1).length>=4&&seen.every(n=>n.thanks<=5),'thanks');assert(seen[3].asks>=2&&seen.every((n,i)=>i===3||!n.asks),'Selene is not known by it')
assert(seen.every(n=>!n.hung),'a half halt is no hanging')
// Held: nothing in the first second, plain after two, over a fifth of a second after the hand opens, and not in one tick.
{const run=ridden({rider:'good',seed:1,most:500});run.seek(300);const tight=[0,0,0,1,0,0,0,0,0,0],loose=[0,0,0,.4,0,0,0,0,0,0],steps=[{tick:0,input:loose},{tick:1000,input:tight},{tick:1300,input:loose}]
 const at=(t:number,to=1)=>{const s=run.s.slice();s[0]=t;s[St.ReinL]=s[St.ReinR]=t>1000&&t<1300?.9:t<1300?.4:Math.max(.4,.9-.05*(t-1299));const m=blank();thanks(m,s,{c:run.course,version:33,steps,events:[],manner:styles[0],free:to,clock:t/120});return {m,held:heldFor(steps,s)}}
 assert.equal(at(1100).m.jaw,0);const a=at(1250);assert(a.held>2&&a.m.jaw>.2&&a.m.ears[1]<-.8,'he does not say that it is too much');let far=0;for(let t=1130;t<1290;t++)far=Math.max(far,at(t).m.head);assert(far>.1);for(let t=1299;t<1326;t++){const a=at(t),b=at(t+1);assert(Math.abs(a.m.jaw-b.m.jaw)<.08&&Math.abs(a.m.ears[1]-b.m.ears[1])<.16,`he lets go of it at once, ${t}`)}assert.deepEqual(at(1326).m,blank());assert.deepEqual(at(1250,0).m,blank())}
// The hand on his neck.
{const run=ridden({rider:'good',seed:1}),end=run.rec.events.find(e=>e.type===H.Finish)!.tick;run.seek(run.rec.ticks);const at=(t:number)=>{const s=run.s.slice();s[0]=end+t;s[4]=5;s[19]=-1;const m=blank(),q=thanks(m,s,{c:run.course,version:33,steps:[],events:run.rec.events as never,manner:styles[0],free:1,clock:9});return {m,q}}
 assert(at(100).q.patted>.8&&at(100).m.ears[1]<-.7&&at(100).m.neck<-.05,'he does not notice the hand');assert.equal(at(500).q.patted,0)}

// ---- Breath ----
{const rate=(t:number)=>60*(gasps(t+.5)-gasps(t-.5));assert(rate(5)>70&&rate(5)<110&&rate(60)<.62*rate(5)&&rate(60)>2*60/3.47,`${rate(5).toFixed(0)} and ${rate(60).toFixed(0)} breaths a minute`)
 const run=ridden({rider:'good',seed:1}),actor=pair(await mare(true),0,run.course.mode,true,run.course),way=actor.way as Way;way.manner=styles[0];way.seed=0;way.follow=undefined
 const mesh=actor.horse as T.SkinnedMesh,p=mesh.geometry.attributes.position,spine=mesh.skeleton.getBoneByName('Spine')!,v=new T.Vector3(),inv=new T.Matrix4()
 const skin=(x:number,y:number)=>{let b=0,d=9;for(let i=0;i<p.count;i++)if(p.getZ(i)>.18){const e=Math.hypot(p.getX(i)-x,p.getY(i)-y);if(e<d){d=e;b=i}}return b},spots=[skin(-.22,1.22),skin(-.36,1.22),skin(.02,1.20)]
 const span=(s0:Float32Array,sec:number,speed:number,gait:number)=>{
  const lo=[9,9,9],hi=[-9,-9,-9]
  for(let q=0;q<40;q++){const s=s0.slice(),t=sec+q/20;s[4]=speed;s[5]=s[6]=gait;s[19]=-1;s[21]=999;s[36]=0;s[10]=speed?1.7:0;s[0]=Math.round(t*120);s[7]=t*s[10]%1
   follow(way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps} as never,s,t,0);actor.pose(s,t,0,9,false,0,0,undefined,run.rec.version);actor.root.updateMatrixWorld(true);inv.copy(spine.matrixWorld).invert()
   spots.forEach((i,k)=>{mesh.getVertexPosition(i,v);const z=v.applyMatrix4(mesh.matrixWorld).applyMatrix4(inv).z;lo[k]=Math.min(lo[k],z);hi[k]=Math.max(hi[k],z)})}
  return hi.map((x,k)=>100*(x-lo[k]))
 }
 const end=run.rec.events.find(e=>e.type===H.Finish)!.tick/120;run.seek(300);const start=span(run.s.slice(),2.5,5.8,3);run.seek(run.rec.ticks);const e=run.s.slice(),after=span(e,end+13,0,0),later=span(e,end+75,0,0)
 console.log(`the flank, each side, behind the last rib / before the stifle / under the leg: canter ${start.map(x=>x.toFixed(1)).join(' ')} cm, a quarter of a minute after the finish ${after.map(x=>x.toFixed(1)).join(' ')}, after 75 s ${later.map(x=>x.toFixed(1)).join(' ')}`)
 assert(start[0]>2.5&&start[0]<5.5,'at the canter');assert(after[0]>5&&after[0]<8.5,`at the finish it moves by ${after[0].toFixed(1)} cm`);assert(later[0]<.8*after[0]);assert(after[2]<.6*after[0],'it is not the girth that breathes')
}
