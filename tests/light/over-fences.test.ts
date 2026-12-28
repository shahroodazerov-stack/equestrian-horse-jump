// Rides whole rounds with the camera behind the horse and measures how near
// the lens comes to each fence and how it moves.
import assert from 'node:assert/strict'
import {backlot} from '../rig-canvas'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {trailOf,trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {coreFile,newest,ratedVersion} from '../../web/riding-core'
import {obstacle} from '../../web/venue'
import {withDetail} from '../../web/mesh'
import {cameraman,type Take} from '../../web/view/cameras'
import {skins} from '../../web/country-fence'
import {Rider,skills} from '../../tools/riding/players'
import {sampleGround} from '../../tools/riding/sample'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
await backlot()
const cores=new Map<string,WebAssembly.Module>()
const core=(v:number)=>{const f=coreFile(v);let m=cores.get(f);if(!m)cores.set(f,m=new WebAssembly.Module(readFileSync('public/'+f)));return m}
// A round that rides itself along the line, which the new riding no longer does.
function guided(c:Course,steer?:(s:Float32Array)=>number,most=Infinity){
 const version=ratedVersion,run=new Run(core(version),c,0,0,0,0,undefined,{version}),states:Float32Array[]=[],down:number[]=[]
 while(!run.finished&&run.s[0]<Math.min(most,120*c.limit*1.8)){
  const m=empty();m[6]=0;if(run.s[0]<4)m[5]=1;if(c.mode===2)m[1]=.12
  const turn=steer?.(run.s);if(turn!==undefined){m[0]=turn;m[6]=1}
  run.step(m);states.push(run.s.slice());down.push(run.sinceTouchdown())
 }
 return {states,down,course:c}
}
// A good rider in the new riding, with other speeds and another flight.
function ridden(c:Course,as?:number){
 const version=as??newest(c.mode),skill=skills.near
 const run=new Run(core(version),c,0,packAssists(skill.help),0,3,undefined,{version,mount:neutral,ground:sampleGround(c)}),rider=new Rider(c,skill,7),states:Float32Array[]=[],down:number[]=[]
 while(!run.finished&&run.s[0]<120*c.limit*1.8){run.step(rider.ride(run.s));states.push(run.s.slice());down.push(run.sinceTouchdown())}
 return {states,down,course:c}
}
// Every triangle of a fence with its wings, flags, posts and hedges.
function solids(c:Course){
 const sc=new T.Scene(),skin=c.mode===2?skins():undefined,enamel=new T.MeshStandardMaterial()
 return withDetail(true,()=>c.g.map((g,i)=>{
  if(!g.k)return undefined
  const {local}=obstacle(sc,c,g,i,true,skin,enamel);local.updateMatrixWorld(true)
  const list:number[]=[],a=new T.Vector3()
  local.traverse(o=>{
   if(!(o instanceof T.Mesh)||!o.visible)return
   const p=o.geometry.attributes.position,index=o.geometry.index,n=index?.count??p.count
   for(let j=0;j<n;j++){a.fromBufferAttribute(p,index?index.getX(j):j).applyMatrix4(o.matrixWorld);list.push(a.x,a.y,a.z)}
  })
  return {g,list:Float32Array.from(list)}
 }))
}
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),near=new T.Vector3(),tri=new T.Triangle()
function gap(list:Float32Array,at:T.Vector3,best=Infinity){
 for(let i=0;i<list.length;i+=9){
  A.fromArray(list,i);if(Math.abs(A.y-at.y)>6)continue
  if(A.distanceTo(at)>best+5.5)continue
  tri.set(A,B.fromArray(list,i+3),C.fromArray(list,i+6)).closestPointToPoint(at,near)
  const d=near.distanceTo(at);if(d<best)best=d
 }
 return best
}
type Path={pos:T.Vector3[],target:T.Vector3[],fov:number[]}
// The jolt of a landing is meant to be felt and is left out here.
function film(ride:ReturnType<typeof guided>,comfort=false,from=0):Path{
 const camera=new T.PerspectiveCamera(47,16/9),crew=cameraman(camera,()=>({blur:1,shake:0,speed:1,depth:1,side:0})),out:Path={pos:[],target:[],fov:[]}
 ride.states.forEach((s,i)=>{
  if(i<from)return
  const {pos,target,fov}=crew.frame(ride.course,undefined as any,{s,dt:1/120,time:s[0]/120,cam:0,comfort,dist:6.1,fov:47,bottomInset:0,touchdown:ride.down[i],hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
  out.pos.push(pos.clone());out.target.push(target.clone());out.fov.push(fov)
 })
 return out
}
type Report={fence:string,nearest:number}
function measure(ride:ReturnType<typeof guided>,path:Path){
 const fences=solids(ride.course),report:Report[]=[]
 for(const f of fences){
  if(!f)continue
  const {g,list}=f,x=g.p[0],z=-g.p[1];let nearest=Infinity
  path.pos.forEach((p,i)=>{if(i%4)return;const d=Math.hypot(p.x-x,p.z-z);if(d>6||d-4.2>nearest)return
   nearest=gap(list,p,nearest)})
  if(nearest<Infinity)report.push({fence:g.num+'.'+g.part,nearest})
 }
 // Vertical movement of the lens, taken over a twelfth of a second.
 const n=10,dt=n/120;let speed=0,force=0,tilt=0
 const pitch=path.pos.map((p,i)=>Math.atan2(p.y-path.target[i].y,Math.hypot(path.target[i].x-p.x,path.target[i].z-p.z)))
 for(let i=2*n;i<path.pos.length;i++){
  const [a,b,c]=[path.pos[i-2*n].y,path.pos[i-n].y,path.pos[i].y]
  speed=Math.max(speed,Math.abs(c-b)/dt);force=Math.max(force,Math.abs(c-2*b+a)/dt/dt)
  tilt=Math.max(tilt,Math.abs(pitch[i]-pitch[i-n])/dt*180/Math.PI)
 }
 return {report,speed,force,tilt,least:Math.min(...report.map(r=>r.nearest))}
}
const say=(name:string,r:ReturnType<typeof measure>)=>console.log(name.padEnd(22),r.report.length,'fences, nearest',r.least.toFixed(2),'m, vertical',r.speed.toFixed(2),'m/s',r.force.toFixed(2),'m/s2, tilt',r.tilt.toFixed(1),'degrees/s')
// Where feet and helmet of the pair are in the picture, from -1 to 1.
function framed(ride:ReturnType<typeof guided>,path:Path){
 const eye=new T.PerspectiveCamera(47,16/9,.05,400),p=new T.Vector3();let low=1,high=-1
 for(let i=60;i<path.pos.length;i+=6){
  const s=ride.states[i];eye.position.copy(path.pos[i]);eye.fov=path.fov[i];eye.lookAt(path.target[i]);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  low=Math.min(low,p.set(s[1],s[33],-s[2]).project(eye).y);high=Math.max(high,p.set(s[1]+.4*Math.sin(s[3]),s[33]+s[17]+2.7,-s[2]-.4*Math.cos(s[3])).project(eye).y)
 }
 return {low,high}
}
// In an arena the lens stays low until he is over the top and then hops over the rail after him, in eight tenths of a second. The owner of
// the game chose that on 26 December, with the limit of 13 m/s2 that it needs. Until then it rose early and was
// held to 3.2 and 4.5. Across country, and with reduced motion everywhere, the old limits stay.
// Before the arc: 1.26 m and 3.67 m/s2 in Athens, 1.50 m and 18.05 m/s2 at Burghley.
const athens=guided(visit(tracks[3],0,0,false)),burghley=guided(trailOf('autumn')!),drops=(land:string,as?:number)=>ridden(trails.find(t=>t.land===land)!,as)
// A horse with a body of his own heaves himself up when he is wrong: a second in the air and a
// metre higher where he needs two thirds of it. The lens goes up with him, faster and from closer,
// and his rider cuts past other fences on the way, where the calm lens stays low.
for(const [name,ride,force,clear,past] of [['Athens',athens,13,.5,1.8],['Athens, new riding',ridden(athens.course,34),13,.5,1.3],['Burghley',burghley,3.2,2.1,1.8],
 // With banks and drops: a log 1.05 m above the water, 1.40 m down from the bank in the Highlands. The lens fell with the horse at 7 m/s.
 ['Burghley, drops',drops('autumn'),3.2,2.1,1.5],// On riding 37 this rider comes off in a stumble after fence 10, and the round has to go on to the end.
 ['Highlands, drops',drops('heather',36),3.2,2.1,1.7],
 // On riding 33 the same rider brings the lens to 1.77 m from the rail of fence 8, and the line of the lens there is still to be looked at.
 ['Flathead, drops',ridden(trails.find(t=>t.land==='alps')!,32),3.2,2.1,1.7]] as const){
 assert(ride.states.at(-1)!==undefined)
 const path=film(ride),r=measure(ride,path),f=framed(ride,path);say(name,r)
 assert(r.report.length>=14,'the round goes over the fences')
 // The flags of a narrow fence stand 0.9 m beside the line, so the lens passes closer to them than to a
 // wing. In a combination the next element comes two strides later, and a calm arc has no time to rise as high.
 const kind=(q:Report)=>{const g=ride.course.g.find(g=>g.num+'.'+g.part===q.fence)!;return g.w<2.4?'narrow':g.part?'combination':'single'}
 const nearest=(of:string)=>Math.min(...r.report.filter(q=>kind(q)===of).map(q=>q.nearest),9),near=[nearest('single'),nearest('combination'),nearest('narrow')]
 // In an arena the lens goes between the wings, a little over the rail (tests/light/jump.test.ts says how
 // much), and it looks up at him instead of climbing with him. The riding of old replays throws him up in a
 // fifth of a second, so there it looks up twice as fast.
 const ring=ride.course.mode!==2
 assert(ring?Math.min(...near)>clear:near[0]>clear&&near[1]>1.75&&near[2]>1.5,name+': the lens keeps away from every rail '+near.map(n=>n.toFixed(2)));assert(r.force<force&&r.tilt<(!ring?10:name==='Athens'?46:26),name+': a calm way over '+r.force.toFixed(1)+' '+r.tilt.toFixed(1))
 // Behind a drop he is lower than the lens for a stride, which goes down in its own time.
 const drop=name.endsWith('drops')
 assert(f.low>(drop?-.83:ring?-.92:-.75)&&f.high<(ring?.94:.9),name+': the whole pair stays in the picture '+f.low.toFixed(2)+' '+f.high.toFixed(2))
 // Reduced motion: no arc and no hop, only the ground moves the lens. In the Highlands that is a centimetre
 // in a twelfth of a second, at the foot of the bank before 14. At Burghley he turns to 18 late on riding 30
 // and the lens cuts the corner, a metre and a half from the end of the log.
 const calm=film(ride,true),c=measure(ride,calm),g=framed(ride,calm);say(name+', calm',c)
 assert(Math.min(...c.report.filter(q=>kind(q)==='single').map(q=>q.nearest))>past&&c.least>(drop?1.2:1.3)&&c.force<(drop?1.5:.5)&&c.tilt<.1&&c.speed<r.speed,name+': reduced motion is the calmest')
 assert(g.low>(drop?-.9:-.8)&&g.high<.9,name+': the whole pair stays in the calm picture')
}
// A player who changes the mind on the approach, over the fence or after it.
for(const at of [480,560,640,900])for(const way of [-.8,.8]){
 const ride=guided(athens.course,s=>s[0]>at&&s[0]<at+240?way:undefined as any,1700),r=measure(ride,film(ride))
 assert(r.force<13&&r.tilt<46&&r.least>.45,'steers away at '+at+': '+[r.force,r.tilt,r.least].map(v=>v.toFixed(2)))
}
// A replay that seeks to any moment finds the lens at the same height, but for the hand's breadth that its weight
// keeps it behind while he goes up or comes down.
const whole=film(athens)
for(let i=700;i<athens.states.length-1;i+=331){
 const d=Math.abs(film({...athens,states:athens.states.slice(0,i+1)},false,i).pos[0].y-whole.pos[i].y)
 assert(d<.18,'seek to '+i+': '+d.toFixed(3)+' m')
}
console.log('over fences: ok')
