// The four cameras of the broadcast, over two whole rounds: is the horse in the picture,
// does a fence stand in the way, does the camera run without a jerk, and is every
// picture the same when a replay shows it again.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {sight} from '../../web/show/replay/shots'
import {cameraman,type Take} from '../../web/view/cameras'
import {tv} from '../../web/view/tv'
import {Rider,skills} from '../../tools/riding/players'
const step=4,names=Object.entries(tv) as [keyof typeof tv,number][]
for(const [track,site] of [[3,1],[5,8]]){
 const course=visit(tracks[track],site,0,false),version=newest(course.mode)
 const run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skills.good.help),0,3,undefined,{version,mount:neutral}),rider=new Rider(course,skills.good,1)
 const ride:Float32Array[]=[],lifts:{tick:number,gate:number}[]=[]
 while(!run.finished&&run.s[0]<120*course.limit*1.8){const was=run.s[19];run.step(rider.ride(run.s));if(was<0&&run.s[19]>=0)lifts.push({tick:ride.length,gate:run.s[24]});ride.push(run.s.slice())}
 // Each fence as a shot of its own: two seconds before the take-off to one and a half after it.
 const shoot=(cam:number,from:number,to:number)=>{
  const eye=new T.PerspectiveCamera(40,16/9,.04,1800),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),out:{pos:T.Vector3,eye:T.PerspectiveCamera,s:Float32Array}[]=[]
  for(let i=from;i<=to&&i<ride.length;i+=step){
   const s=ride[i],{pos,target,fov}=crew.frame(course,undefined as any,{s,dt:step/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:9,hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
   const e=eye.clone();e.position.copy(pos);e.fov=fov;e.lookAt(target);e.updateProjectionMatrix();e.updateMatrixWorld();out.push({pos:pos.clone(),eye:e,s})
  }
  return out
 }
 for(const [name,cam] of names){
  let seen=0,all=0,blocked=0,small=9,large=0,push=0,quick=0,far=0,near=1e9;const p=new T.Vector3()
  for(const {tick,gate} of lifts){
   const shots=shoot(cam,Math.max(0,tick-240),tick+180),over=name==='fence'?[tick-36,tick+100]:[0,1e9]
   shots.forEach(({eye,s,pos},i)=>{
    const d=pos.distanceTo(p.set(s[1],s[33]+1.3+s[17],-s[2]));far=Math.max(far,d);near=Math.min(near,d)
    if(i>1){const [a,b]=[shots[i-2],shots[i-1]],dt=step/120;push=Math.max(push,pos.clone().sub(b.pos).sub(b.pos.clone().sub(a.pos)).length()/dt/dt);quick=Math.max(quick,pos.distanceTo(b.pos)/dt)}
    if(s[0]<over[0]||s[0]>over[1])return
    all++;const head=p.set(s[1],s[33]+2.6+s[17],-s[2]).project(eye).clone(),foot=p.set(s[1],s[33]+s[17],-s[2]).project(eye).clone()
    const whole=name==='fence'?Math.abs((head.x+foot.x)/2)<1.1&&foot.y<1:Math.abs(head.x)<.95&&head.y<1&&foot.y>-1;if(whole)seen++
    small=Math.min(small,(head.y-foot.y)/2);large=Math.max(large,(head.y-foot.y)/2)
    if(name!=='fence'&&sight(course,pos.toArray() as [number,number,number],[s[1],s[33]+1.5+s[17],-s[2]],gate)<0)blocked++
   })
  }
  console.log('site',site,name.padEnd(6),'horse in the picture',(100*seen/all).toFixed(0)+'%, behind a fence',(100*blocked/all).toFixed(0)+'%, '+(name==='fence'?'':'height in the picture '+small.toFixed(2)+' to '+large.toFixed(2)+','),'distance',near.toFixed(0),'to',far.toFixed(0),'m, camera at most',quick.toFixed(1),'m/s',push.toFixed(0),'m/s2')
  assert(seen/all>(name==='fence'?.6:.95),name+': the horse is in the picture');assert(blocked/all<.2,name+': nothing stands before him')
  assert(push<(name==='wire'?14:20),name+': no jerk')
  const again=shoot(cam,900,1100),twice=shoot(cam,900,1100);again.forEach((q,i)=>assert(q.pos.equals(twice[i].pos)&&q.eye.quaternion.equals(twice[i].eye.quaternion),name+' repeats'))
 }
}
console.log('tv: ok')
