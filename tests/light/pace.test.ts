// The camera behind the horse and the one in the saddle, over a whole round:
// how fast the ground passes, where the horizon stands, whether the rider can
// read the next fence, and that a replay repeats every movement of the lens.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {coreFile} from '../../web/riding-core'
import {cameraman,type Take} from '../../web/view/cameras'
import {follow,standing,weight} from '../../web/view/follow'
import {Rider,skills} from '../../tools/riding/players'
import {sampleGround} from '../../tools/riding/sample'
// The moments below were found on riding 34, so it is ridden here. What is tested is the same for both.
const course=visit(tracks[3],1,0,false),version=34
const run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skills.good.help),0,3,undefined,{version,mount:neutral,ground:sampleGround(course)}),rider=new Rider(course,skills.good,1)
type Frame={s:Float32Array,down:number,look:{head:number,eye:number}}
const ride:Frame[]=[]
while(!run.finished&&run.s[0]<120*course.limit*1.8){run.step(rider.ride(run.s));ride.push({s:run.s.slice(),down:run.sinceTouchdown(),look:run.lookAt()})}
// Only the face of the pose is read, and it goes up and down with the horse.
const actor=(s:Float32Array)=>({face:{position:new T.Vector3(.222+.027*Math.sin(2*Math.PI*s[7]),2.43+s[17]+.037*-Math.cos(2*Math.PI*s[7]-1.85),0)},root:new T.Object3D()}) as any
type Shot={eye:T.PerspectiveCamera,s:Float32Array,pos:T.Vector3,roll:number}
function film(cam:number,comfort=false,every=1,from=0,shake=.6,dist=6.1):Shot[]{
 const eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake,speed:1,depth:1,side:0})),out:Shot[]=[]
 for(let i=from;i<ride.length;i+=every){
  const {s,down,look}=ride[i],before=s.slice()
  const {pos,target,fov,lens}=crew.frame(course,actor(s),{s,dt:every/120,time:s[0]/120,cam,comfort,dist,fov:47,bottomInset:0,touchdown:down,hindLens:false,turn:s[32],look} as Take)
  assert.deepEqual(s,before,'the camera never writes to the ride')
  const e=eye.clone();e.position.copy(pos);e.lookAt(target);e.rotateZ(lens.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld()
  out.push({eye:e,s,pos:pos.clone(),roll:lens.roll})
 }
 return out
}
// Pixels a second at the lower edge of a picture of 720 lines, and the horizon from the top.
// Over a fence the lens hangs high, so only the way between the fences counts, or the whole round.
function flow(shots:Shot[],whole=false,high=360){
 let edge=0,sky=0,n=0;const p=new T.Vector3(),q=new T.Vector3()
 for(let i=1;i<shots.length;i++){
  const {eye,s}=shots[i];if(s[6]<3||s[19]>=0||Math.abs(s[32])>.1||s[4]<5.4||!whole&&now[i].pos.y-s[33]>2.25)continue
  p.set(0,-1,.5).unproject(eye).sub(eye.position);const k=(s[33]-eye.position.y)/p.y;p.multiplyScalar(k).add(eye.position)
  q.copy(p).project(shots[i-1].eye);edge+=Math.hypot(q.x*16/9,q.y+1)*high*120
  p.set(eye.position.x+1e5*Math.sin(s[3]),eye.position.y,eye.position.z-1e5*Math.cos(s[3])).project(eye);sky+=.5-.5*p.y;n++
 }
 return {edge:edge/n,sky:sky/n,n}
}
const now=film(0),stand=follow.stand;follow.stand='high';const then=film(0,false,1,0,0);follow.stand=stand
const a=flow(now),b=flow(then),c=flow(now,true),d=flow(then,true)
console.log('Follow, lower edge',a.edge.toFixed(0),'px/s, horizon',(100*a.sky).toFixed(1),'% from the top. The high stand:',b.edge.toFixed(0),(100*b.sky).toFixed(1),'in',a.n,'of',c.n,'ticks. With the fences:',c.edge.toFixed(0),(100*c.sky).toFixed(1),'against',d.edge.toFixed(0),(100*d.sky).toFixed(1))
assert(a.edge>b.edge*1.2,'the ground passes faster than under the high stand')
assert(a.sky>.3&&a.sky<.38,'the horizon lies a third from the top');assert(c.sky>.24,'and the sky stays in the picture over the fences')
// Six, three and one stride before the take-off: how much of the ground in front of
// the fence is free of the horse and his rider, and whether the whole fence is in the picture.
function reading(shots:Shot[]){
 const none=()=>({free:0,whole:0,deep:0,hid:0,rail:0,land:0,n:0}),rows:Record<number,ReturnType<typeof none>>={6:none(),3:none(),1:none()},p=new T.Vector3()
 for(let i=1;i<shots.length;i++)for(const k of [6,3,1]){
  const {s,eye}=shots[i],before=shots[i-1].s,m=1.9+k*3.4
  if(s[20]<0||s[19]>=0||!(before[21]>m&&s[21]<=m)||before[20]!==s[20])continue
  const g=course.g[s[20]],[u,v]=g.d,row=rows[k],at=(ahead:number,side:number,up=0)=>p.set(g.p[0]+u*ahead+v*side,up,-(g.p[1]+v*ahead-u*side)).project(eye)
  // The pair as a box, half a metre wide on each side at the hips and as tall as his helmet.
  let left=9,right=-9;const c=Math.cos(s[3]),d=Math.sin(s[3])
  for(const e of [-.33,.33])for(const f of [-1,.6]){const x=p.set(s[1]+d*f+c*e,1,-(s[2]+c*f-d*e)).project(eye).x;left=Math.min(left,x);right=Math.max(right,x)}
  const part=(ahead:number,up=0)=>{let n=0;for(let j=0;j<=20;j++){const x=at(ahead,(j/20-.5)*g.w,up).x;if((x<left||x>right)&&Math.abs(x)<1)n++}return n/21}
  // Beside him he also has to see the rail and the place where he will land.
  row.rail+=part(0,g.h);row.land+=part(g.l+2.4)
  // The last stride before the take-off, in lines of 720: so finely can the distance be read.
  row.deep+=360*(at(-1.9,0).y-at(-5.3,0).y);row.free+=part(-1.9);row.whole+=Number(Math.abs(at(0,-g.w/2,g.h).x)<1&&Math.abs(at(0,g.w/2,g.h).x)<1&&at(0,0,g.h).y<1);row.n++
  const mid=at(-1.9,0).x;row.hid+=Number(mid>left&&mid<right)
 }
 return rows
}
const read=reading(now),old=reading(then)
for(const k of [6,3,1])console.log(k,'strides out: free',(100*read[k].free/read[k].n).toFixed(0)+'% of the take-off line, whole fence in',read[k].whole+'/'+read[k].n,'the last stride is',(read[k].deep/read[k].n).toFixed(0),'lines deep, its middle hidden before',read[k].hid,'fences. High stand',(100*old[k].free/old[k].n).toFixed(0)+'%',old[k].whole+'/'+old[k].n,(old[k].deep/old[k].n).toFixed(0))
for(const k of [6,3,1]){assert(read[k].free/read[k].n>.5,'the take-off can be seen '+k+' strides out');assert.equal(read[k].whole,read[k].n,'the whole fence is in the picture '+k+' strides out')}
// One stride out his eyes are on the landing. The pair hides the middle of the take-off there, and
// half a metre more height doesn't free it: it was hidden more often (71 in place of 43 of 100 in
// Paris, with legs and belly measured one by one).
console.log('one stride out: free',(100*read[1].rail/read[1].n).toFixed(0)+'% of the rail and',(100*read[1].land/read[1].n).toFixed(0)+'% of the landing')
assert(read[1].rail/read[1].n>.55&&read[1].land/read[1].n>.55,'the rail and the landing can be seen beside him one stride out')
// Three strides out the lens has gone to the side, and he sees the place where he wants to take off.
assert(read[3].hid<=read[3].n/4,'the middle of the take-off is free three strides out')
// Another lead, the next fence, a landing: nothing that changes in one tick may move the lens in one tick.
for(const cam of [0,2]){
 const all=film(cam),right=(f:Shot)=>new T.Vector3(1,0,0).applyQuaternion(f.eye.quaternion).setY(0).normalize();let side=0,roll=0
 for(let i=62;i<all.length;i++){
  const [a,b,c]=[all[i-2],all[i-1],all[i]],r=right(c)
  side=Math.max(side,Math.abs(c.pos.clone().sub(b.pos).sub(b.pos.clone().sub(a.pos)).dot(r)));roll=Math.max(roll,Math.abs(c.roll-2*b.roll+a.roll))
 }
 console.log(cam?'Rider':'Follow','largest change of a step from one tick to the next:',(1000*side).toFixed(1),'mm sideways,',(1000*roll).toFixed(2),'mrad of roll')
 assert(side<.004&&roll<.0012,'the lens has weight')
}
// A replay repeats every movement, at any rate of frames and from any moment.
const again=film(0);now.forEach((f,i)=>assert(f.pos.equals(again[i].pos)&&f.roll===again[i].roll))
for(const cam of [0,2]){
 const full=film(cam),half=film(cam,false,4);let far=0
 half.forEach((f,i)=>far=Math.max(far,i>2?f.pos.distanceTo(full[i*4].pos):0))
 console.log(cam?'Rider':'Follow','at 30 and at 120 pictures a second: at most',(100*far).toFixed(1),'cm apart');assert(far<.09)
 const late=film(cam,false,1,2400);let apart=0
 for(let i=360;i<late.length;i++)apart=Math.max(apart,late[i].pos.distanceTo(full[i+2400].pos))
 assert(apart<.05,'three seconds after a seek the lens is where it was '+apart.toFixed(3))
}
// The stride moves the lens, and the settings turn it down to nothing.
// Read in the half second of canter in which a lens without any movement of its own is stillest,
// so that a turn or a fence does not hide the stride.
const by=(f:Shot)=>f.pos.y-f.s[33]-.85*f.s[17],span=(shots:Shot[])=>{let low=9,high=-9;for(const f of shots){low=Math.min(low,by(f));high=Math.max(high,by(f))}return high-low}
const still=film(0,false,1,0,0);let calm=0,least=9
for(let i=360;i+60<still.length;i+=30){const cut=still.slice(i,i+60);if(cut.some(f=>f.s[19]>=0||f.s[4]<5))continue;const r=span(cut);if(r<least){least=r;calm=i}}
const range=(shots:Shot[])=>span(shots.slice(calm,calm+60))
const steady=film(0,true),seat=film(2,true),saddle=film(2)
console.log('up and down in half a second: Follow',(100*range(now)).toFixed(1),'cm, saddle',(100*range(saddle)).toFixed(1),'cm, reduced motion',(100*range(steady)).toFixed(1),(100*range(seat)).toFixed(1))
assert(range(film(0,false,1,0,1))>range(film(0,false,1,0,.3)),'the setting Camera movement counts')
assert(steady.every(f=>f.roll===0&&Math.abs(f.pos.y-steady[0].pos.y-.0)<.4)&&seat.every(f=>f.roll===0),'reduced motion neither leans nor shakes')
// From a walk to a canter in a second and a half: the lens opens without a jump, and horse
// and rider keep their size while the stands behind them move away.
{
 const carry=weight(),f={yaw:0,look:0,h:0,inset:.27},all:{fov:number,size:number}[]=[]
 for(let i=0;i<480;i++){const v=1.3+4.7*Math.min(1,Math.max(0,(i-120)/180)),r=carry(f,0,v,i/120,!i),p=standing(r.f,6.1,47,v,0,r.walk);all.push({fov:p.fov,size:1/(p.back*Math.tan(p.fov*Math.PI/360))})}
 const [slow,quick]=[all[100],all.at(-1)!],turn=Math.max(...all.slice(1).map((q,i)=>Math.abs(q.fov-all[i].fov)*120))
 console.log('lens at a walk',slow.fov.toFixed(0),'degrees, at a canter',quick.fov.toFixed(0)+', at most',turn.toFixed(1),'degrees a second, the pair',(100*quick.size/slow.size-100).toFixed(0)+'% larger')
 assert(quick.fov-slow.fov>4&&turn<7&&Math.abs(quick.size/slow.size-1)<.08)
}
console.log('pace: ok')
