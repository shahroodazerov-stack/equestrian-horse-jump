// What the lens behind him tells without a word: over one round in Athens gallop, turn, last stride, flight and
// landing stand apart from the canter and from each other in numbers, the walk too, and no rail
// lies across the picture when he has jumped it (web/view/states.ts, web/view/over-fences.ts).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {courseAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {act} from '../../tools/shoot/moments'
import {Rider,skills} from '../../tools/riding/players'
import {withDetail} from '../../web/mesh'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {obstacle} from '../../web/venue'
import {cameraman,type Take} from '../../web/view/cameras'
import {feels,moods,type Moods} from '../../web/view/states'
await backlot()
// Always the same round, the one these numbers were measured on: another course has other distances and speeds.
const course=visit(courseAt(0,'masters100')!,0,0,stops[0].sand),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(course.mode))))
type Row={t:number,s:Float32Array,eye:T.PerspectiveCamera,mood:Moods,high:number,back:number,wide:number,lean:number,round:number,sky:number}
function filmed(of:typeof course,run:Run,go:()=>void,from=0,to=Infinity,dist=6.1,comfort=false){
 const lens=new T.PerspectiveCamera(47,16/9,.05,900),crew=cameraman(lens,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),mood=feels(),rows:Row[]=[],p=new T.Vector3()
 while(!run.finished&&run.s[0]<Math.min(to,120*of.limit*1.8)){
  go();const s=run.s.slice();if(s[0]<from)continue
  const {pos,target,fov,lens:{roll}}=crew.frame(of,undefined as any,{s,dt:1/120,time:s[0]/120,cam:0,comfort,dist,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:run.leanAt(),look:run.lookAt()} as Take)
  const eye=new T.PerspectiveCamera(fov,16/9,.05,900);eye.position.copy(pos);eye.lookAt(target);eye.rotateZ(roll);eye.updateMatrixWorld()
  const x=s[1]-pos.x,z=-s[2]-pos.z,way=Math.atan2(x,-z)-s[3]
  p.set(target.x-pos.x,0,target.z-pos.z).normalize().multiplyScalar(1e5).add(pos).project(eye)
  rows.push({t:s[0],s,eye,mood:mood(of,s,rows.length===0),high:pos.y-s[33],back:Math.hypot(x,z),wide:fov,lean:roll*180/Math.PI,round:Math.atan2(Math.sin(way),Math.cos(way))*180/Math.PI,sky:50-50*p.y})
 }
 return rows
}
const ride=(dist=6.1,comfort=false)=>{const run=new Run(wasm,course,0,packAssists(skills.near.help),0,3,undefined,{version:newest(course.mode),mount:neutral}),rider=new Rider(course,skills.near,2);return filmed(course,run,()=>run.step(rider.ride(run.s)),0,Infinity,dist,comfort)}
const rows=ride(),mean=(list:Row[],k:'high'|'back'|'wide'|'lean'|'round'|'sky')=>list.reduce((x,r)=>x+(k==='lean'||k==='round'?Math.abs(r[k]):r[k]),0)/list.length
// The pictures of the round in which one thing is told more than anything else. The flight is what he does in the
// air, the last stride the half second before it.
// He only gallops where the way lies open. On the riding of version 33 the fastest ticks of the round are the strides away from
// a fence in a bend, where the lens still comes down from the rail: there it tells a landing. A gallop is measured on a straight
// line and thirteen metres from every fence, which is where the lens has the last rail behind it too.
const open=(r:Row)=>Math.abs(r.s[32])<.15&&course.g.every(g=>!g.k||Math.hypot(r.s[1]-g.p[0],r.s[2]-g.p[1])>13)
const most=(k:'gallop'|'turn'|'land',n=60,where=(_:Row)=>true)=>{const list=rows.filter(r=>r.s[19]<0&&where(r)).sort((a,b)=>b.mood[k]-a.mood[k]);return list.slice(0,n)}
const big=rows.filter(r=>r.s[20]>=0&&course.g[r.s[20]].h>1.35&&r.s[21]<2.6&&r.s[19]<0),down=(r:Row)=>{for(let i=r.t-rows[0].t;i>=0&&i>r.t-rows[0].t-360;i--)if(rows[i].s[19]>=0)return false;return r.t>360&&Math.abs(r.s[32])<.12},quiet=(r:Row)=>+down(r)-Math.max(r.mood.gallop,r.mood.turn,r.mood.hold,r.mood.low,r.mood.look,r.mood.fly,r.mood.land,r.mood.walk)
const halt=act(new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),'halt');halt.run.seek(Math.max(0,halt.at-400))
const stands=filmed(halt.run.course,halt.run,()=>halt.run.step(empty()),0,halt.at+500).filter(r=>r.s[4]<1)
const told={canter:[...rows].sort((a,b)=>quiet(b)-quiet(a)).slice(0,120),gallop:most('gallop',60,open),turn:most('turn',200),last:big,flight:rows.filter(r=>r.s[19]>.5&&r.s[19]<.8),landing:most('land',300),walk:stands}
if(process.argv[2])for(const [k,l] of Object.entries(told))console.log(k,l.length,l.filter((_,i)=>i%30===0).map(r=>r.t+' '+r.high.toFixed(2)).join('  '))
const table=Object.fromEntries(Object.entries(told).map(([k,l])=>{assert(l.length>20,k+' is in the round '+l.length);return [k,{high:mean(l,'high'),back:mean(l,'back'),wide:mean(l,'wide'),lean:mean(l,'lean'),round:mean(l,'round'),sky:mean(l,'sky')}]}))
for(const [k,q] of Object.entries(table))console.log(k.padEnd(8),Object.entries(q).map(([n,v])=>n+' '+v.toFixed(2)).join('  '))
// What an eye sees at once when two stills lie side by side: a hand and a half of height, two hands of distance, three degrees of
// the lens, two of the horizon's lean, eight of the way round him, and a twentieth of the picture for the horizon.
const seen={high:.15,back:.2,wide:3,lean:2,round:8,sky:5} as const,names=Object.keys(table)
for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
 const a=table[names[i]],b=table[names[j]],by=(Object.keys(seen) as (keyof typeof seen)[]).filter(k=>Math.abs(a[k]-b[k])>seen[k])
 assert(by.length>1,`${names[i]} and ${names[j]} differ in more than one number: ${by}`)
}
const {canter,gallop,turn,last,flight,landing,walk}=table
assert(gallop.high<canter.high-.2&&gallop.back<canter.back&&gallop.wide>canter.wide+2,'the gallop is low, near and wide')
assert(turn.round>12&&turn.lean>2.5&&turn.lean<4.5,'in a turn one sees his inside, and the horizon leans by three or four degrees')
assert(last.high<canter.high-.2&&last.back<canter.back-.3&&last.sky>canter.sky+8,'before a big fence it is down, and the rails stand against the sky')
assert(flight.high>last.high+.3&&landing.back>last.back+.4&&landing.wide>canter.wide+2,'it goes after him, and breathes out when he is down')
assert(walk.wide<canter.wide-5&&walk.high>canter.high+.2,'at the halt a longer lens at the height of his eyes')
// It holds its breath for a big fence and hardly for a low one.
const rise=Math.max(...rows.map(r=>r.mood.low));assert(rise>.85);assert(moods.tall[0]>.5&&moods.tall[1]<=1.5,'nothing of it for a pole, all of it at 1.50 m')
// From one picture to the next nothing jumps, whatever he does. In a hundred and twentieth of a second: metres, degrees.
let hop=0,roll=0,zoom=0;for(let i=2;i<rows.length;i++){const [a,b,c]=[rows[i-2],rows[i-1],rows[i]];hop=Math.max(hop,Math.abs(c.high+c.s[33]-2*(b.high+b.s[33])+a.high+a.s[33]));roll=Math.max(roll,Math.abs(c.lean-b.lean));zoom=Math.max(zoom,Math.abs(c.wide-b.wide))}
console.log('largest change of a step',(1000*hop).toFixed(1),'mm up, lean',roll.toFixed(3),'and lens',zoom.toFixed(3),'degrees a tick');assert(hop<.0065&&roll<.12&&zoom<.2,'and all of it by springs')
// The far end of the setting Camera distance tells less of it, the near one as much. With reduced motion nothing is told.
const far=ride(7.2),still=ride(6.1,true),at=(l:Row[],k:'high'|'wide')=>{const of=new Set(told.gallop.map(r=>r.t)),q=new Set(told.canter.map(r=>r.t));return Math.abs(mean(l.filter(r=>of.has(r.t)),k)-mean(l.filter(r=>q.has(r.t)),k))}
assert(at(far,'high')<.7*at(rows,'high'),'the far end is calmer');assert(at(still,'high')<.01&&at(still,'wide')<.01&&Math.max(...still.map(r=>Math.abs(r.lean)))<1e-6,'reduced motion is as calm as ever')
// Nothing that is nearer than 1.6 m may lie across the picture. Before, the rail that he had just jumped
// was a blurred beam over 16% of it, and for two seconds of this round over more than 3%.
const scene=new T.Scene(),enamel=new T.MeshStandardMaterial(),NEAR=1.6,nx=48,ny=27
const solids=withDetail(true,()=>course.g.map((g,i)=>{if(!g.k)return;const {local}=obstacle(scene,course,g,i,true,undefined as any,enamel as any),list:number[]=[],a=new T.Vector3();local.updateMatrixWorld(true)
 local.traverse(o=>{if(!(o instanceof T.Mesh)||!o.visible)return;const p=o.geometry.attributes.position,index=o.geometry.index,n=index?.count??p.count;for(let j=0;j<n;j++)list.push(...a.fromBufferAttribute(p,index?index.getX(j):j).applyMatrix4(o.matrixWorld).toArray())});return {g,list:Float32Array.from(list)}}))
const near=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3();let worst=0,when=0,over=0
for(let i=60;i<rows.length;i+=3){
 const {eye,t}=rows[i],o=eye.position,close:T.Triangle[]=[]
 for(const f of solids){if(!f||Math.hypot(f.g.p[0]-o.x,f.g.p[1]+o.z)>6)continue
  for(let j=0;j<f.list.length;j+=9){const x=f.list[j]-o.x,y=f.list[j+1]-o.y,z=f.list[j+2]-o.z;if(x*x+y*y+z*z>25)continue;const q=new T.Triangle(new T.Vector3().fromArray(f.list,j),new T.Vector3().fromArray(f.list,j+3),new T.Vector3().fromArray(f.list,j+6));if(q.closestPointToPoint(o,near).distanceTo(o)<NEAR)close.push(q)}}
 if(!close.length)continue
 let n=0;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){ray.origin.copy(o);ray.direction.set((x+.5)/nx*2-1,(y+.5)/ny*2-1,.5).unproject(eye).sub(o).normalize();if(close.some(q=>ray.intersectTriangle(q.a,q.b,q.c,false,hit)&&hit.distanceTo(o)<NEAR))n++}
 const share=n/nx/ny;if(share>worst){worst=share;when=t};if(share>.03)over+=3/120
}
console.log('nearer than 1.6 m: at most',(100*worst).toFixed(1)+'% of the picture at',when,'and more than 3% for',over.toFixed(2),'s of the round')
assert(over<.11,'no rail lies across the picture');assert(worst<.055,'and none of them more than a tick or two')
console.log('states: ok')
