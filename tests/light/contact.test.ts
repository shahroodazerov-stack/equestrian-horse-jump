// The shade under the horse, against rays that are counted one by one, and the
// light from the sides of a ring, against one whose answer is known.
import assert from 'node:assert/strict'
import * as T from 'three'
import {hides} from '../../web/light/contact'
import {coarse,harmonics,raysOf} from '../../web/light/bounce'

type P=[number,number,number]
// Directions spread by the cosine, so that each counts the same for level ground.
function counted(p:P,a:P,b:P,r:number,n=60000){
 let hit=0
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,s=Math.sqrt(u),f=i*2.399963,d=[s*Math.cos(f),Math.sqrt(1-u),s*Math.sin(f)] as P
  // The nearest that this ray comes to the middle line of the capsule.
  const v=b.map((x,k)=>x-a[k]),w=p.map((x,k)=>x-a[k]),dot=(x:number[],y:number[])=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2]
  const vv=dot(v,v),vd=dot(v,d),vw=dot(v,w),dw=dot(d,w),q=vv-vd*vd
  let t=q>1e-9?Math.min(1,Math.max(0,(vw-vd*dw)/q)):0
  const s_=Math.max(0,t*vd-dw);t=vv>1e-9?Math.min(1,Math.max(0,(vw+s_*vd)/vv)):0
  const far=Math.max(0,t*vd-dw),x=p.map((c,k)=>c+far*d[k]-a[k]-t*v[k])
  if(dot(x,x)<r*r)hit++
 }
 return hit/n
}
const cases:[string,P,P,P,number,number][]=[
 ['the middle of the belly',[0,0,0],[0,1.2,-.5],[0,1.2,.5],.3,.03],
 ['a metre beside him',[1,0,0],[0,1.2,-.5],[0,1.2,.5],.3,.03],
 ['before his breast',[0,0,1.6],[0,1.2,-.5],[0,1.2,.5],.3,.03],
 ['beside a leg',[.15,0,0],[0,.06,0],[0,.6,.05],.045,.04],
 ['a stride away from a leg',[.8,0,.2],[0,.06,0],[0,.6,.05],.045,.02],
 ['a slanting neck',[.3,0,.4],[0,1.4,0],[.1,2,.6],.14,.02]
]
for(const [name,p,a,b,r,miss] of cases){
 const sum=hides(p,a,b,r),truth=counted(p,a,b,r)
 console.log(name.padEnd(26),sum.toFixed(3),truth.toFixed(3))
 assert.ok(Math.abs(sum-truth)<miss,`${name}: ${sum} against ${truth}`)
 assert.equal(hides(p,a,b,r),sum)
}
// Never less than nothing, never all of it, also inside a hoof and below the ground.
for(let i=0;i<4000;i++){
 const r=(k:number)=>{const v=Math.sin(i*k+k)*43758.5;return (v-Math.floor(v))*4-2},v=hides([r(1.7),0,r(2.3)],[r(3.1),r(4.7),r(5.9)],[r(6.1),r(7.3),r(8.9)],.02+Math.abs(r(9.7))*.2,2)
 assert.ok(v>=0&&v<=.97,`${v}`)
}
// Up in a jump the shade has nearly gone.
const low=hides([0,0,0],[0,1.2,-.5],[0,1.2,.5],.3,2),high=hides([0,0,0],[0,2.7,-.5],[0,2.7,.5],.3,2)
assert.ok(high<low*.32,`${high} of ${low}`)

// An even sky of one and dark walls: level ground gets pi, a wall half of it.
const w=48,h=24,sky=coarse(new Float32Array(4*w*h).fill(1),w,h),room=new Float32Array(4*w*h),out=Array.from({length:9},()=>new T.Vector3()),half=new T.Vector3(50,40,64),eye=new T.Vector3(0,1.6,0)
const probe=(at:T.Vector3,n:T.Vector3)=>{const s=new T.SphericalHarmonics3().set(harmonics({rays:raysOf(),room,sky},half,eye,at,out));return s.getIrradianceAt(n,new T.Vector3()).x}
const up=new T.Vector3(0,1,0),aside=new T.Vector3(1,0,0),down=new T.Vector3(0,-1,0),here=new T.Vector3(10,1.2,-20)
assert.ok(Math.abs(probe(here,up)-Math.PI)<.12,`${probe(here,up)}`)
assert.ok(Math.abs(probe(here,aside)-Math.PI/2)<.12,`${probe(here,aside)}`)
assert.ok(Math.abs(probe(here,down))<.12,`${probe(here,down)}`)
// A bright wall on one side: nearer to it he gets more light from there.
for(let j=12;j<15;j++)for(let i=0;i<w;i++){const a=((i+.5)/w-.5)*2*Math.PI;if(Math.cos(a)>.75)room.set([2,2,2,1],4*(j*w+i))}
const near=probe(new T.Vector3(42,1.2,0),aside),far=probe(new T.Vector3(-42,1.2,0),aside)
assert.ok(near>far*1.1,`${near} against ${far}`)
assert.equal(probe(new T.Vector3(42,1.2,0),aside),near)
console.log('Contact shade and light from the ring OK')
