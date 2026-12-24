// The lines that the shutter draws: do they lie where the ground and the stands really
// went while it was open? A round is filmed at 120 pictures a second, and the way of a
// point between two of them is compared with the way that the shutter gives it.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {visit,tracks} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {Run} from '../../web/run'
import {shutterOpen} from '../../web/lens'
import {coreFile,newest} from '../../web/riding-core'
import {cameraman,type Take} from '../../web/view/cameras'
import {exposed,shutter} from '../../web/view/shutter'
import {Rider,skills} from '../../tools/riding/players'
const course=visit(tracks[3],1,0,false),version=newest(course.mode),skill=skills.good
const run=new Run(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),course,0,packAssists(skill.help),0,3,undefined,{version,mount:neutral}),rider=new Rider(course,skill,1)
type Moment={s:Float32Array,down:number,look:{head:number,eye:number}}
const ride:Moment[]=[]
while(!run.finished&&run.s[0]<4200){run.step(rider.ride(run.s));ride.push({s:run.s.slice(),down:run.sinceTouchdown(),look:run.lookAt()})}
const face={position:new T.Vector3(.222,2.43,0)},points=[[-.8,-.9],[.8,-.9],[-.8,-.3],[.8,-.3],[-.7,.1],[.7,.1]]
// Pixels of 1080 lines. every: ticks between two pictures.
function lines(cam:number,every:number){
 const eye=new T.PerspectiveCamera(47,16/9,.05,2000),crew=cameraman(eye,()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),sweep=shutter()
 const all:{pos:T.Vector3,q:T.Quaternion,fov:number,swept:ReturnType<typeof sweep>,old?:T.Vector3,s:Float32Array}[]=[]
 for(let i=300;i<ride.length;i+=every){
  const {s,down,look}=ride[i],before=s.slice(),{pos,target,fov,lens,cut}=crew.frame(course,{face,root:new T.Object3D()} as any,{s,dt:every/120,time:s[0]/120,cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:down,hindLens:false,turn:s[32],look} as Take)
  eye.position.copy(pos);eye.lookAt(target);eye.rotateZ(lens.roll);eye.fov=fov
  all.push({pos:pos.clone(),q:eye.quaternion.clone(),fov,swept:sweep(eye,cam,s,false,cut),old:shutterOpen(cam,s),s});assert.deepEqual(s,before)
 }
 let now=0,then=0,long=0,n=0,most=0;const p=new T.Vector3(),a=new T.Vector3()
 for(let i=2;i<all.length;i++){
  const [b,c]=[all[i-1],all[i]];if(!c.swept||c.s[4]<4)continue
  const f=540/Math.tan(c.fov*Math.PI/360),put=(v:T.Vector3)=>[v.x/-v.z*f,v.y/-v.z*f],part=exposed(cam,false)/(every/120)
  const q0=c.q.clone().slerp(b.q,part).invert(),c0=c.pos.clone().lerp(b.pos,part),view=c.q.clone().invert()
  for(const [x,y] of points){
   // The ground under this point of the picture, or the stands sixty metres away.
   a.set(x*16/9*540/f,y*540/f,-1).normalize().applyQuaternion(c.q);const far=a.y<-.02?Math.min(60,(c.s[33]-c.pos.y)/a.y):60
   const w=c.pos.clone().addScaledVector(a,far),at=put(p.copy(w).sub(c.pos).applyQuaternion(view)),was=put(p.copy(w).sub(c0).applyQuaternion(q0))
   const eye_=w.clone().sub(c.pos).applyQuaternion(view),said=put(eye_.clone().applyQuaternion(c.swept.spin).add(c.swept.travel.clone().applyQuaternion(view)))
   const old=c.old?put(eye_.clone().add(c.old.clone().applyQuaternion(view))):at
   const way=Math.hypot(was[0]-at[0],was[1]-at[1]);if(way>200)continue
   now+=Math.hypot(said[0]-was[0],said[1]-was[1]);then+=Math.hypot(old[0]-was[0],old[1]-was[1]);long+=way;most=Math.max(most,Math.hypot(old[0]-was[0],old[1]-was[1]));n++
  }
 }
 return {now:now/n,then:then/n,long:long/n,most}
}
for(const [name,cam] of [['Follow',0],['Rider',2],['Trackside',3],['The long lens',11],['On the cable',12]] as const)for(const every of [2,4]){
 const r=lines(cam,every)
 console.log(name.padEnd(14),120/every,'pictures a second: a line is',r.long.toFixed(1),'pixels long, its end lies',r.now.toFixed(2),'beside the truth. By the speed of the horse alone',r.then.toFixed(1)+', at most',r.most.toFixed(0))
 assert(r.now<.6&&r.now<.25*r.then,name+': the line lies where the ground went')
}
// After a cut nothing is known yet: the speed of the horse, as before.
const camera=new T.Object3D(),sweep=shutter(),s=ride[900].s
assert(sweep(camera,0,s,false,true)!.travel.distanceTo(shutterOpen(0,s)!)<1e-9);assert.equal(sweep(camera,11,s,false,true),undefined);assert.equal(sweep(camera,0,s,false,false,0),undefined)
camera.position.set(80,0,0);const next=s.slice();next[0]++;assert(sweep(camera,0,next,false,false)!.travel.length()<.2,'a jump of the lens is a cut and not a line')
console.log('shutter: ok')
