// A halt, a refusal, a refusal inside a combination, a short turn back and a pole on the
// ground: where the lens behind the horse is, and what it shows. With a name and a camera after
// it the test prints the moment instead: npx tsx tests/light/moments.test.ts refuse 0 30
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {act,type Moment} from '../../tools/shoot/moments'
import {empty} from '../../web/sim'
import {coreFile,newest} from '../../web/riding-core'
import {cameraman,type Take} from '../../web/view/cameras'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
type Point=[number,number] // from the left and from the top, in shares of the picture. Behind the lens it is far away
type Shot={t:number,v:number,yaw:number,up:number,back:number,ahead:number,sky:number,hoofs:Point,helmet:Point,rail:Point[],pos:T.Vector3}
function film(which:Moment,cam=0,shake=.6):Shot[]{
 const {run,at}=act(wasm,which),eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake,speed:1,depth:1,side:0})),p=new T.Vector3(),out:Shot[]=[]
 while(run.s[0]<run.rec.ticks){
  run.step(empty());const s=run.s,before=s.slice()
  const actor={face:{position:new T.Vector3(.222,2.43+s[17],0)},root:new T.Object3D()} as any
  const {pos,target,fov,lens}=crew.frame(run.course,actor,{s,dt:1/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:run.leanAt(),look:run.lookAt()} as Take)
  assert.deepEqual(s,before,'the camera never writes to the ride')
  const e=eye.clone();e.position.copy(pos);e.lookAt(target);e.rotateZ(lens.roll);e.fov=fov;e.updateProjectionMatrix();e.updateMatrixWorld()
  const see=(u:number,h:number,v:number):Point=>{p.set(u,h,-v).project(e);return Math.abs(p.z)>1?[99,99]:[.5+.5*p.x,.5-.5*p.y]}
  // The fence that he came to, also when the ride has already sent him back to the first one of a combination.
  const g=run.course.g[which==='inside'?7:which==='pole'?1:s[24]],[a,b]=g.d,d=Math.sin(s[3]),c=Math.cos(s[3])
  out.push({t:s[0]-at,v:s[4],yaw:s[3],up:pos.y-s[33],back:Math.hypot(pos.x-s[1],pos.z+s[2]),ahead:(g.p[0]-pos.x)*a+(g.p[1]+pos.z)*b,
   sky:see(pos.x+900*d,pos.y,-pos.z+900*c)[1],hoofs:see(s[1],0,s[2]),helmet:see(s[1]+.2*d,s[17]+2.6,s[2]+.2*c),rail:[-1,1].map(k=>see(g.p[0]+k*b*g.w/2,g.h,g.p[1]-k*a*g.w/2)),pos:pos.clone()})
 }
 return out
}
const [,,one,cam='0',every='30']=process.argv,pc=(p:Point)=>p.map(x=>x>9?' - ':(100*x).toFixed(0).padStart(3)).join()
if(one){
 for(const q of film(one as Moment,+cam))if(q.t>=-240&&q.t%+every===0)console.log(String(q.t).padStart(5),q.v.toFixed(1),'m/s, heading',(q.yaw*57.3).toFixed(0).padStart(4),'| up',q.up.toFixed(2),'back',q.back.toFixed(2),'horizon',(100*q.sky).toFixed(1),'| hoofs',pc(q.hoofs),'helmet',pc(q.helmet),'rail',q.rail.map(pc).join(' to '))
 process.exit()
}
const inside=(p:Point,edge=.02)=>p[0]>edge&&p[0]<1-edge&&p[1]>edge&&p[1]<1-edge
// Nothing the lens does here may come with a jerk: the change of its speed in one tick, and over a tenth of a second.
function calm(all:Shot[],name:string){
 const shots=all.filter(q=>q.t>-20)
 let jerk=0,force=0,when=0,then=0
 for(let i=2;i<shots.length;i++){
  const [a,b,c]=[shots[i-2].pos,shots[i-1].pos,shots[i].pos];{const j=c.clone().sub(b).sub(b.clone().sub(a)).length();if(j>jerk){jerk=j;when=shots[i].t}}
  const n=6;if(i>=2*n){const q=(k:number)=>shots[i-k].up;const f=Math.abs(q(0)-2*q(n)+q(2*n))/(n/120)**2;if(f>force){force=f;then=shots[i].t}}
 }
 console.log(name.padEnd(7),'largest change of a step',(1000*jerk).toFixed(1),'mm at',when,'up and down at most',force.toFixed(1),'m/s2 at',then);return {jerk,force}
}
// He halts out of the canter: the lens runs on, comes back, and stands. He is still on the rein at the end of the film, and a pull takes the
// lens along (web/feel.ts): .18 of a metre are left.
{
 const shots=film('halt'),from=shots.find(q=>q.t===0)!,after=shots.filter(q=>q.t>0),near=after.reduce((a,q)=>q.back<a.back?q:a),end=after.at(-1)!
 console.log('halt: from',from.back.toFixed(2),'m to',near.back.toFixed(2),'after',(near.t/120).toFixed(1),'s, at last',end.back.toFixed(2))
 assert(from.back-near.back>.5&&from.back-near.back<1.1,'the lens runs on');assert(end.back>from.back-.2,'and comes back')
 assert(after.every(q=>q.helmet[1]>.06&&q.hoofs[1]<.93&&q.sky>.28),'the pair stays in the picture');calm(shots,'halt')
}
// He refuses. A second and a fifth after he stands the lens is down again, and shows him, the fence and the rail.
for(const which of ['refuse','inside'] as const){
 const shots=film(which),stands=shots.find(q=>q.t>0&&q.v<.05)!.t,down=shots.find(q=>q.t>stands&&q.up<1.95)!.t,after=shots.filter(q=>q.t>stands+144)
 console.log(which+': stands after',(stands/120).toFixed(1),'s, the lens is down',((down-stands)/120).toFixed(1),'s later')
 assert(down-stands<=144,'the lens comes down at once')
 for(const q of shots.filter(q=>q.t>=0))assert(inside(q.hoofs)&&inside(q.helmet)&&q.rail.every(p=>inside(p)),which+': he and the whole rail are in the picture '+q.t)
 for(const q of after)assert(q.sky>.3,'the horizon is where it belongs')
 // The rail stands free beside him.
 for(const q of after)assert(q.rail[1][0]-q.hoofs[0]>.17,'and the rail beside him can be seen')
 assert(shots.filter(q=>q.t>0).every(q=>q.ahead>2.5),'the lens stands before the fence');assert(calm(shots,which).force<4,'no jerk')
}
// He turns back within 13 metres: the whole of the next fence is there before he has come round.
{
 const shots=film('short'),turned=(q:Shot)=>(q.yaw-shots.find(q=>q.t===0)!.yaw)*180/Math.PI,seen=shots.find(q=>q.t>150&&q.rail.every(p=>inside(p,0)))!
 console.log('short: the next fence is in the picture after',turned(seen).toFixed(0),'of 180 degrees')
 assert(turned(seen)<125,'the next fence is there before he has turned');assert(shots.filter(q=>q.t>0).every(q=>inside(q.hoofs)&&q.helmet[0]>.25))
 calm(shots,'short')
}
// A pole on the ground needs no climb. The lens passes between the wings as he does.
{
 const shots=film('pole'),most=Math.max(...shots.filter(q=>q.t>-240).map(q=>q.up));console.log('pole: at most',most.toFixed(2),'m up')
 assert(shots.filter(q=>q.t>0).every(q=>q.back<4.9),'and it stays close');assert(most<2.15,'no crane over a pole');calm(shots,'pole')
}
console.log('moments: ok')
