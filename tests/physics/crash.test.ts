// A rider who comes off as his horse stops goes over the neck and into the fence, web/ride/crash.ts. The poles bear his weight or
// fall under it, he is never inside of a wall, a log or a pole, he sits up in the end, and the ride knows nothing of all this.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Quaternion,Vector3} from 'three'
import {coursesAt} from '../../content/circuit'
import {trails} from '../../content/country'
import {terrain,type Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import {carelessly} from '../../tools/riding/loose'
import {Engine,setEngine} from '../../web/engine/engine'
import {fallOf,into,planOf,type Body} from '../../web/people/ride-fall'
import {fallsBy,heavyOf} from '../../web/people/ride-fall-weight'
import {coreFile} from '../../web/riding-core'
import {engineFences} from '../../web/ride/core'
import {empty} from '../../web/sim'
import {stage} from '../people/jolt-kit'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(engineFences))),{actor}=await stage(true,0,0,false,34),{person}=actor,f=person.fit
const frame={thigh:f.thigh,shin:f.shin,upper:f.upper,fore:f.fore,hip:f.hip,shoulder:person.shoulder,nape:person.nape,face:person.face}
const heavy=heavyOf(frame)!,seconds=4,V=(a:readonly number[])=>new Vector3(...a as [number,number,number])
// How deep a point lies in a pole or a box.
type Bar=ReturnType<NonNullable<NonNullable<ReturnType<typeof carelessly>>['run']['crash']>['around']>[number]
function depth(o:Bar,p:Vector3){
 if(!o.half){const a=V(o.from),d=V(o.to).sub(a),k=Math.max(0,Math.min(1,p.clone().sub(a).dot(d)/d.lengthSq()));return o.r-p.distanceTo(a.addScaledVector(d,k))}
 const a=p.clone().sub(V(o.from)).applyQuaternion(new Quaternion(...o.turn as [number,number,number,number]).invert());return Math.min(o.half[0]-Math.abs(a.x),o.half[1]-Math.abs(a.y),o.half[2]-Math.abs(a.z))
}
// draws: every so many ticks he is drawn, or at which ones.
function falls(c:Course,seed:number,draws:number|readonly number[]){
 const q=carelessly(wasm,c,seed,engineFences,70);assert(q,`Seed ${seed} no longer comes off at ${c.id}`)
 const {run,stop}=q,s=run.s,at=s[0],ground=c.mode===2?(x:number,z:number)=>terrain(x,-z):()=>0
 let by:ReturnType<typeof fallsBy>|undefined,body:Body|undefined,deepest=0;const seen:Vector3[]=[]
 while(!run.finished&&s[0]<at+seconds*120){
  run.step(empty());const n=s[0]-at;if(typeof draws==='number'?!draws||n<31||n%draws||n>398:!draws.includes(n))continue
  const fall=fallOf(run.rec.events,s[0],s,s[St.Down],s[St.DownSide])!,start=into(fall.start)
  by??=fallsBy(heavy,frame,planOf(frame,start),ground,c.mode===2?.6:1,start.speed,start.yaw,run.crash)
  body=by.at(fall.t,new Vector3(s[1],1.7+ground(s[1],-s[2]),-s[2]));seen.push(body.hip)
 }
 return {run,stop,body,seen,deepest,at,by,ground}
}
let taken=0,rested=0
for(const [c,seeds] of [[coursesAt(1)[0],[1,2,3]],[coursesAt(3)[0],[1,4]],[trails[0],[1,3]],[trails[1],[2]]] as [Course,number[]][])for(const seed of seeds){
 const say=`${c.id} ${seed}`,plain=falls(c,seed,0),own=falls(c,seed,2),{run,stop,body,ground}=own,g=c.g[stop.index]
 // The ride is the same whether somebody looks or not.
 assert.deepEqual([...run.s],[...plain.run.s],say+': the ride is another one when he is drawn');assert.deepEqual(run.rec.events,plain.run.rec.events)
 // He is in the fence or behind it and no longer before it on his horse, and he sits on the ground or on what lies there.
 const along=(body!.hip.x-g.p[0])*g.d[0]+(-body!.hip.z-g.p[1])*g.d[1],high=body!.hip.y-ground(body!.hip.x,body!.hip.z)
 assert(along>-1.2&&along<2.6,`${say}: he lies ${along.toFixed(1)} m behind the front of the fence`);assert(high>.03&&high<1.2&&body!.head.y>body!.hip.y+.3,`${say}: hip ${high.toFixed(2)} m high at the end`)
 // Nothing of hip and head has gone into anything. What he lies on gives way by the thickness of his flesh.
 for(const [name,p] of [['hip',body!.hip],['head',body!.head]] as const)for(const o of run.crash!.around(run.s[0]-1,body!.hip))assert(depth(o,p)<.03,`${say}: his ${name} is ${(depth(o,p)*100).toFixed(0)} cm inside of ${o.what}`)
 if(run.crash!.leads){rested++;const {rails}=run;if(c.mode!==2&&rails.poles(stop.index).some((_,i)=>rails.fallen(stop.index,i,run.s[0])))taken++}
 // Who looks a second time, and with fewer pictures, sees the same fall.
 const again=falls(c,seed,5);assert(again.body!.hip.distanceTo(body!.hip)<.02,`${say}: another fall with fewer pictures, ${again.body!.hip.distanceTo(body!.hip).toFixed(2)} m`)
 // The same if the film jumps on while he falls, or comes to him only when he lies there already.
 for(const only of [[50,398],[398]]){
  const late=falls(c,seed,only),poles=(q:typeof late)=>c.mode===2?[]:q.run.rails.poles(stop.index).map((_,i)=>q.run.rails.at(stop.index,i,q.run.s[0]-30)!)
  assert(late.body!.hip.distanceTo(body!.hip)<.02,`${say}: drawn only at ${only} he lies ${late.body!.hip.distanceTo(body!.hip).toFixed(2)} m elsewhere`)
  const was=poles(own);poles(late).forEach((p,i)=>assert(Math.hypot(p.x-was[i].x,p.y-was[i].y,p.z-was[i].z)<.02,`${say}: drawn only at ${only}, pole ${i} lies elsewhere`))
 }
}
assert(rested>=4&&taken>=3,`He lay on the poles in ${rested} falls and took them down in ${taken}`)
console.log(`Eight falls into fences: he moved the poles in ${rested} and took one down in ${taken}. The ride is the same to the bit with him and without`)
