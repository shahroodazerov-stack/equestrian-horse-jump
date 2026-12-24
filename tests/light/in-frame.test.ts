// Behind the horse the whole pair stays in the picture, tail and nose, in every turn of a
// round and also while he looks for the next fence with his head.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {cameraman,type Take} from '../../web/view/cameras'
import {Rider,skills} from '../../tools/riding/players'
for(const [track,site,skill] of [[0,0,skills.good],[3,1,skills.good],[5,8,skills.near]] as const){
 const course=visit(tracks[track],site,0,false),version=newest(course.mode)
 const run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skill.help),0,3,undefined,{version,mount:neutral}),rider=new Rider(course,skill,1)
 const eye=new T.PerspectiveCamera(47,16/9,.04,1800),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),p=new T.Vector3()
 let tail=9,nose=0,left=9
 while(!run.finished&&run.s[0]<120*course.limit*1.8){
  run.step(rider.ride(run.s));const s=run.s;if(s[0]%4)continue
  const {pos,target,fov,lens}=crew.frame(course,undefined as any,{s,dt:1/30,time:s[0]/120,cam:0,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:run.leanAt(),look:run.lookAt()} as Take)
  eye.position.copy(pos);eye.fov=fov;eye.lookAt(target);eye.rotateZ(lens.roll);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  const at=(ahead:number)=>p.set(s[1]+ahead*Math.sin(s[3]),s[33]+s[17]+1.2,-s[2]-ahead*Math.cos(s[3])).project(eye).x/2+.5
  tail=Math.min(tail,at(-1.6));nose=Math.max(nose,at(1.5));left=Math.min(left,at(0))
 }
 console.log('site',site,'across the picture: tail from',tail.toFixed(2),'middle from',left.toFixed(2),'nose to',nose.toFixed(2))
 assert(tail>.12&&nose<.88,'the whole pair is in the picture')
}
console.log('in-frame: ok')
