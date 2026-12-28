// Riders on foot in the ring before the class: four steps of theirs are one of the horse, no foot slides, nobody goes through a fence.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {courseWalk,related,type Stand,type Stop} from '../../web/people/crowd-course-walk'
const line=(n:number):Stop[]=>[{x:0,z:0,yaw:0,half:2.4},{x:0,z:3.66*(n+1),yaw:0,half:2.4},{x:18,z:3.66*(n+1)+30,yaw:1.4,half:2.2,deep:.7}],o={} as Stand
test('a distance of n strides is found to have n, whoever counts it',()=>{
 for(let n=1;n<=7;n++){
  const s=line(n);assert.equal(related(s[0],s[1]),n)
  for(const [phase,size] of [[.1,.97],[.2,1.03],[3.3,.92]] as const){
   const w=courseWalk(s,{phase,size});let from=-1,steps=0,most=0,end=0
   for(let t=0;t<w.all;t+=1/60){w.at(t,o);if(o.brisk==='counts'){if(from<0)from=o.z;steps=o.step/Math.PI;most=Math.max(most,o.count);end=o.z}}
   const step=(end-from)/steps;assert.ok(Math.abs(step-.915)<.075,`${n}: a step of ${step}`);assert.ok(Math.abs(steps-(4*n+2.5))<=1,`${n}: ${steps} steps`);assert.ok(most>n-.55&&most<=n,`${n}: counted ${most}`)
  }
 }
 assert.equal(related(line(2)[1],line(2)[2]),0)
})
test('they never jump, turn on the spot like a door, or go through the rails',()=>{
 for(const phase of [.1,1.7,4.4])for(const beside of [0,.7]){
  const s=line(5),w=courseWalk(s,{phase,size:1,beside});let x=0,z=0,yaw=0,fast=0,turn=0
  for(let i=0;i/60<w.all;i++){
   w.at(i/60,o);if(i){fast=Math.max(fast,60*Math.hypot(o.x-x,o.z-z));turn=Math.max(turn,60*Math.abs(Math.atan2(Math.sin(o.yaw-yaw),Math.cos(o.yaw-yaw))))
    // Where one crosses the line of a fence, the wing is behind him.
    for(const f of s.slice(0,2))if((z-f.z)*(o.z-f.z)<0)assert.ok(Math.abs(o.x-f.x)>f.half+.05,`through ${f.z} at ${o.x}`)}
   x=o.x;z=o.z;yaw=o.yaw
  }
  assert.ok(fast<2.3,`${fast} m/s`);assert.ok(turn<4.5,`${turn} rad/s`)
 }
})
