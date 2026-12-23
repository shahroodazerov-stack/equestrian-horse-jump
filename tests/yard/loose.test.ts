// The horse at liberty, in numbers. Planted feet, joints within their limits,
// nothing that jumps between two frames, and two horses that share nothing.
import assert from 'node:assert/strict'
import * as T from 'three'
import {carriage,grown,idle,limits,lips,shaping,type Build,type Temper,type Wish} from '../../web/yard/loose'
import {bearingToe} from '../../web/hoof'
import {landmarks} from '../../web/anatomy'
import {gait,halt,track,trot,walk} from '../../web/yard/barn/gait'
import {settle} from '../../web/yard/barn/settle'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),dt=1/60,horses:Temper[]=[{seed:3,lively:.5},{seed:8,lively:.05},{seed:21,lively:.95}]
const at=(m:T.Matrix4)=>V().setFromMatrixPosition(m)
const toe=(m:T.Matrix4)=>V(bearingToe,0,0).applyMatrix4(m)
const lengths=[0,1,2,3].map(i=>{const p=landmarks(i);return [p[0].distanceTo(p[1]),p[1].distanceTo(p[2]),p[2].distanceTo(p[3])]})
const angle=(a:T.Matrix4,b:T.Matrix4)=>new T.Quaternion().setFromRotationMatrix(a).angleTo(new T.Quaternion().setFromRotationMatrix(b))
const worst={slide:0,sink:0,turn:0,move:0,stretch:0,gap:0,reach:0}
function watch(who:Temper,seconds:number,wish:(t:number)=>Wish,from=0){
 let last:ReturnType<typeof carriage>|undefined
 const since=[V(),V(),V(),V()],down=[false,false,false,false]
 for(let t=from;t<from+seconds;t+=dt){
  const c=carriage(t,who,wish(t)),b=c.bend
  assert(b.pitch>=limits.neckDown-1e-6&&b.pitch<=limits.neckUp+1e-6&&Math.abs(b.yaw)<=limits.neckYaw+1e-6&&Math.abs(b.roll)<=limits.neckRoll+1e-6,'the neck stays within its joints')
  assert(b.nod>=limits.headDown-1e-6&&b.nod<=limits.headUp+1e-6&&Math.abs(b.twist)<=limits.headYaw+1e-6,'the poll stays within its joint')
  assert(c.life.jaw<=limits.jaw+1e-6&&c.life.blink<=1&&c.life.blink>=0,'jaw and lids')
  for(let k=0;k<4;k++){
   // A foot is down when its toe touches the ground, flat or tipped.
   const p=toe(c.soles[k]),on=p.y<.002
   worst.sink=Math.max(worst.sink,-p.y)
   if(on&&!down[k])since[k].copy(p)
   if(on)worst.slide=Math.max(worst.slide,p.distanceTo(since[k]))
   down[k]=on
   const q=c.points[k];for(let j=0;j<3;j++)worst.stretch=Math.max(worst.stretch,Math.abs(q[j].distanceTo(q[j+1])-lengths[k][j]))
  }
  // Each joint of the neck hangs on the one before it.
  for(let k=1;k<c.neck.length;k++)worst.gap=Math.max(worst.gap,angle(c.neck[k-1],c.neck[k]))
  if(last){
   const pairs:[T.Matrix4,T.Matrix4][]=[[last.trunk,c.trunk],[last.hips,c.hips],[last.face,c.face],...c.neck.map((m,k)=>[last!.neck[k],m] as [T.Matrix4,T.Matrix4]),...c.limbs.flatMap((l,i)=>l.map((m,k)=>[last!.limbs[i][k],m] as [T.Matrix4,T.Matrix4]))]
   for(const [a,b] of pairs)worst.turn=Math.max(worst.turn,angle(a,b)/dt)
   const nose=(q:typeof c)=>lips.clone().applyMatrix4(q.face);worst.move=Math.max(worst.move,nose(last).distanceTo(nose(c))/dt)
  }
  last=c
 }
}
// Two minutes by itself, for three characters.
for(const h of horses)watch(h,120,()=>({}))
const alone={...worst}
assert(alone.slide<.01,'a hoof on the ground slides '+alone.slide);assert(alone.sink<.002,'a hoof sinks '+alone.sink)
assert(alone.stretch<.012,'a bone changes its length by '+alone.stretch)
assert(alone.turn<7.5,'a joint turns at '+alone.turn+' rad/s');assert(alone.move<1.6,'the nose moves at '+alone.move+' m/s')
// Wishes come and go smoothly: a look, a hand, the ground, a foot in the hand.
const swell=(t:number,a:number,b:number)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
for(const h of horses)watch(h,16,t=>({
 look:V(1.4+Math.cos(t*.7),1.6,2*Math.sin(t*.7)),heed:swell(t,.5,1.6)*(1-swell(t,5,6.3)),
 reach:V(1.28,.03+1.1*swell(t,11,13),.1),near:swell(t,6,8)*(1-swell(t,14,15.6)),chew:swell(t,8,9),stretch:swell(t,3,4)*(1-swell(t,5,6)),lip:swell(t,3,4)*(1-swell(t,5,6)),held:[2,swell(t,2,3.2)*(1-swell(t,4.5,5.6))]
}))
assert(worst.gap<.62,'the neck breaks between two joints by '+worst.gap);assert(worst.turn<9,'a joint turns at '+worst.turn+' rad/s');assert(worst.move<3.2,'the nose moves at '+worst.move+' m/s')
// The lips arrive where they are asked to, from the ground to above the withers.
for(const to of [V(1.3,.02,0),V(1.2,.02,.28),V(1.5,.7,.1),V(1.55,1.1,-.3),V(1.5,1.5,.5),V(1.45,1.75,0)]){
 const c=carriage(5,horses[0],{reach:to,near:1}),miss=lips.clone().applyMatrix4(c.face).distanceTo(to);worst.reach=Math.max(worst.reach,miss)
}
assert(worst.reach<.06,'the lips miss by '+worst.reach)
// The same moment is the same picture, whatever was asked in between.
const once=JSON.stringify(carriage(33.21,horses[0],{}));carriage(2,horses[2],{near:1,reach:V(1.4,0,0)});carriage(90,horses[0],{stretch:1})
assert.equal(JSON.stringify(carriage(33.21,horses[0],{})),once,'a pose depends on nothing but its moment')
// Two horses do not do the same thing at the same time, and both do something.
const rests=horses.map(h=>{let n=0,change=0,was=9;for(let t=0;t<600;t+=1){const s=Math.sign(Math.round(idle(t,h).side));if(s)n++;if(s!==was)change++;was=s}return [n/600,change]})
for(const [share,changes] of rests){assert(share>.35&&share<.98,'it rests a hind leg '+share);assert(changes>6,'and changes over '+changes)}
let same=0;for(let t=0;t<300;t++)if(Math.abs(idle(t,horses[0]).side-idle(t,horses[1]).side)<.1)same++
assert(same<240,'two horses move as one')
// In hand: out of the box, round the bend, a halt, the feet put together, on
// again. No foot slides, every foot stays on its leg, and it stops only where
// all four are on the ground.
const way=track([[.776,.429],[-.81,-1.93],[-1.6,-3.1],[-2.9,-3.2],[-3.7,-1.6],[-3.65,.5],[-4.1,2.5],[-4.47,4.46]]),led={slide:0,gap:0,turn:0,hoof:0,up:0}
{
 let s=0,v=0,going=0,square=1,stop=-1,last:ReturnType<typeof carriage>|undefined,held=0
 const since:(T.Vector3|undefined)[]=[],calm=settle()
 for(let t=0;t<26;t+=dt){
  const stand=t<1||t>8&&t<13||t>20;if(stand&&v>0&&stop<0)stop=halt(s+v*v*.16+.04);if(!stand)stop=-1
  let want=stand?0:1.35;if(!stand&&square>0){square=Math.max(0,square-dt/.7);if(square>.25)want=0}
  if(stop>=0){const left=stop-s;v=Math.min(Math.max(v,.12),Math.sqrt(Math.max(0,2.2*left))+.04);if(left<=v*dt+1e-4){s=stop;v=0;stop=-1}}else v+=Math.min(1.5*dt,Math.max(-1.6*dt,want-v))
  s+=v*dt;going+=(Math.min(1,v/.75)-going)*Math.min(1,dt*9);held=v>0?0:held+dt;if(v===0&&held>1.4)square=Math.min(1,square+dt/2.2)
  const w=walk(way,s,going,square),c=carriage(t,horses[0],calm(dt,{...w,level:-.2,look:V(-9,.5,9),heed:t>8.5&&t<11?1:0}))
  let down=0
  for(let k=0;k<4;k++){
   const p=toe(c.soles[k]).applyMatrix4(c.root),q=c.points[k];if(p.y<.0006){down++;since[k]??=p.clone();led.slide=Math.max(led.slide,p.distanceTo(since[k]!))}else since[k]=undefined
   led.gap=Math.max(led.gap,landmarks(k)[3].clone().applyMatrix4(c.limbs[k][3]).distanceTo(q[3]),...[0,1,2].map(j=>Math.abs(q[j].distanceTo(q[j+1])-lengths[k][j])))
   if(last)for(let j=0;j<4;j++){const a=angle(last.limbs[k][j],c.limbs[k][j])/dt;if(j===3)led.hoof=Math.max(led.hoof,a);else led.turn=Math.max(led.turn,a)}
  }
  if(v===0&&going<.02&&(square===0||square===1))led.up=Math.max(led.up,4-down)
  if(last)for(const [a,b] of [[last.trunk,c.trunk],[last.face,c.face],...c.neck.map((m,k)=>[last!.neck[k],m])] as [T.Matrix4,T.Matrix4][])led.turn=Math.max(led.turn,angle(a,b)/dt)
  last=c
 }
 assert(led.slide<.01,'a foot slides in hand by '+led.slide);assert(led.gap<.012,'a foot leaves its leg by '+led.gap)
 assert(led.up===0,led.up+' feet in the air at a halt');assert(led.hoof<24,'a hoof turns at '+led.hoof+' rad/s');assert(led.turn<13,'a joint turns at '+led.turn+' rad/s in hand')
 // The same metre is the same step.
 assert.equal(JSON.stringify(walk(way,3.3,1)),JSON.stringify(walk(way,3.3,1)));assert(trot.stride>gait.stride)
}
// A newborn and a yearling on the same skeleton. Shoulder and thigh stay in the
// trunk, planted feet stay planted, and the lips still find a hand.
const young:Record<string,Build>={newborn:{trunk:[.46,.46,.42],neck:.50,head:.58,ear:.68,leg:.80,bone:.72},yearling:{trunk:[.86,.795,.78],neck:.83,head:.87,ear:.92,leg:.985,bone:.93}},grow={seam:0,slide:0,reach:0}
assert(shaping(grown).plain&&!shaping(young.newborn).plain)
assert.deepEqual(carriage(9,horses[0],{}).face.elements,carriage(9,horses[0],{},shaping(grown)).face.elements,'a grown horse is not changed')
for(const [name,b] of Object.entries(young)){
 const shape=shaping(b),since:(T.Vector3|undefined)[]=[]
 for(let t=0;t<60;t+=dt*2){
  const c=carriage(t,horses[2],{},shape)
  for(let k=0;k<4;k++){
   const H=landmarks(k)[0],hips=k%2?c.trunk:c.hips,a=H.clone().applyMatrix4(shape.trunk).applyMatrix4(hips),l=H.clone().applyMatrix4(shape.legs[k].all[1]).applyMatrix4(c.limbs[k][0]).add(shape.legs[k].move)
   grow.seam=Math.max(grow.seam,a.distanceTo(l)*shape.k)
   const p=toe(c.soles[k]).add(shape.legs[k].move).applyMatrix4(c.root);if(p.y<.0006){since[k]??=p.clone();grow.slide=Math.max(grow.slide,p.distanceTo(since[k]!))}else since[k]=undefined
  }
 }
 const at=(x:number,y:number,z:number)=>V(x,y,z).multiplyScalar(b.leg*(name==='newborn'?.80:.95))
 for(const to of [at(1.35,1.15,.1),at(1.3,1.35,-.2),at(1.3,1.0,0)]){const c=carriage(5,horses[0],{reach:to,near:1},shape);grow.reach=Math.max(grow.reach,lips.clone().applyMatrix4(c.head).applyMatrix4(c.root).distanceTo(to))}
}
assert(grow.seam<.05,'a leg leaves the trunk of a foal by '+grow.seam);assert(grow.slide<.01,'a foal slides by '+grow.slide);assert(grow.reach<.06,'a foal misses by '+grow.reach)
const show=(n:number)=>Number(n.toFixed(4))
console.log('yard-loose',JSON.stringify({alone:Object.fromEntries(Object.entries(alone).map(([k,v])=>[k,show(v)])),asked:Object.fromEntries(Object.entries(worst).map(([k,v])=>[k,show(v)])),led:Object.fromEntries(Object.entries(led).map(([k,v])=>[k,show(v)])),young:Object.fromEntries(Object.entries(grow).map(([k,v])=>[k,show(v)])),rests}))
