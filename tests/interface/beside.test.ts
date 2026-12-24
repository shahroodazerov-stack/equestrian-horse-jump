// What stands in the corners of the picture during a ride, seen through the
// game's own cameras in real rounds and in several windows: it is never in the
// way of the horse or of the fence that comes next. The words stand still there.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Quaternion,Vector3} from 'three'
import {coursesAt,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {cameraman} from '../../web/view/cameras'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {boxOf,fenceBox,pairBox,shared,touches,type Box,type Size} from '../../web/interface/beside'
import {ride,wasm} from './rider'
const windows:Size[]=[{w:1280,h:720},{w:1280,h:800},{w:3440,h:1440},{w:1024,h:768}]
const rounds=[visit(coursesAt(1)[2],1,1,false),visit(coursesAt(8)[0],8,0,true),trails[0]].map(c=>({c,r:ride(c,c.circuit?.mount??0,{help:c.mode===2?0:1,stop:c.mode===2?120*70:undefined})}))
const actor={face:{position:new Vector3(.3,2.35,0)},root:{quaternion:new Quaternion(),position:new Vector3()}} as never
let looks=0;const on:Record<string,number>={}
for(const win of windows){
 Object.assign(globalThis,{innerWidth:win.w,innerHeight:win.h})
 // The corners as strap.css, nextup.css and course-map.css have them, in letters of the display.
 const wide=win.w/win.h>=2.1,em=win.h/1080*20.25,pad=wide?(win.w-2*win.h)/2+.02*win.h:Math.max(14,.0375*win.w),foot=.05*win.h
 const corners:Record<string,Box>={
  'The strap with a line over it':{l:pad,r:pad+(win.w/win.h<1.45?25.5:31.6)*em,t:win.h-foot-6.7*em,b:win.h-foot},
  'The course':{l:win.w-pad-10*em,r:win.w-pad,t:win.h-foot-12*em,b:win.h-foot},
  'The next fences':{l:win.w-pad-15*em,r:win.w-pad,t:foot,b:foot+5*em}}
 for(const cam of [0,1,2])for(const {c,r} of rounds){
  const eye=new PerspectiveCamera(47,win.w/win.h,.04,1800),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0}))
  const run=new Run(wasm,c,r.horse,r.help,r.fatigue,r.start,r),s=run.s;let tick=0
  while(s[0]<r.ticks&&!run.finished){
   run.step(empty());if(++tick%5)continue
   const {pos,target,fov}=crew.frame(c,actor,{s,dt:1/24,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:0,look:{head:0,eye:0}})
   eye.near=cam===2?.27:.04;eye.fov=fov;eye.position.copy(pos);eye.lookAt(target);eye.updateProjectionMatrix();eye.updateMatrixWorld()
   if(s[25]<0)continue
   looks++
   // The fence that is ridden next, in the last three strides, and the horse at all times.
   const horse=cam===2?undefined:pairBox(s,eye,win),next=s[21]<11&&s[19]<0?fenceBox(c,s[24],eye,win):undefined
   for(const [name,box] of Object.entries(corners)){
    // In a turn a hind foot may go behind the strap. More of him never does.
    if(horse&&shared(box,horse)>.12*shared(horse,horse))on[name+' on the horse']=(on[name+' on the horse']??0)+1
    if(touches(box,next))on[name+' on the next fence']=(on[name+' on the next fence']??0)+1
   }
  }
 }
}
console.log(`${looks} looks. In the way: ${JSON.stringify(on)}`)
for(const [name,n] of Object.entries(on))assert.ok(n<.02*looks,`${name}: ${n} of ${looks}`)
const win={w:1280,h:720}
const eye=new PerspectiveCamera(47,16/9,.04,100);eye.position.set(0,2,0);eye.lookAt(0,1,-5);eye.updateMatrixWorld()
assert.equal(boxOf([[0,0,5]],eye,win),undefined,'Behind the lens')
const middle=boxOf([[0,1,-5]],eye,win)!;assert.ok(Math.abs(middle.l-640)<1&&Math.abs(middle.t-360)<1)
