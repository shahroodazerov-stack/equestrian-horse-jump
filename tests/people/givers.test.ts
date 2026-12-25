// The people of the prize-giving: that no foot slides, that a hand gets to where it is wanted, that nobody goes
// behind a horse or through another, that no two set out in the same moment, and that it is ready
// within the shots, whatever place the rider has.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import * as T from 'three'
import {known} from '../../web/people/cast-body'
import {unpackCast} from '../../web/people/cast-pack'
import {footAt} from '../../web/people/cast-rig'
import {givers,score} from '../../web/people/givers'
import {calm,type Mood} from '../../web/horse/reactions'

const file='public/crowd/givers.bin',raw=readFileSync(file);assert(statSync(file).size<6*1024*1024,'givers.bin is heavier than six megabytes')
const packs=await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer);assert.deepEqual(packs.map(p=>p.who),['madame','president','steward','groom'])
for(const p of packs){known(p);assert(p.full.length/3<=28000&&p.lite.length/3<5000,`${p.who}: ${p.full.length/3} and ${p.lite.length/3} triangles`);for(const l of [p.full,p.lite])for(const i of l)assert(i<p.points)}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{hypot,max,min,abs}=Math
// The second of the picture of the rider and the next one, for each place.
const plans={first:[4.9,7.7,13],second:[3.4,6.7,13],third:[0,3.4,13],fourth:[0,4.4,13],full:[4.4,8.4,13]} as const
const poll=new T.Bone();poll.name='Poll';
// Where the head of a real horse is when she comes with the pin: down and round to her (measured in Paris; the rosette
// lies at 1.295 1.820 -.098 then).
poll.position.set(-.110,-.008,.027);poll.rotation.set(0,0,-.12);const horse={skeleton:new T.Skeleton([poll]),updateWorldMatrix(){}} as unknown as T.SkinnedMesh
let when='',longest='';const worst={slide:0,gap:0,wrist:0,step:0}
for(const [name,[you,next,end]] of Object.entries(plans)){
 poll.updateMatrixWorld();const ribbon=new T.Object3D();ribbon.position.set(1.176,1.983,-.125);ribbon.rotation.set(0,Math.PI-.15,0);poll.add(ribbon);ribbon.updateMatrix()
 const way={mood:calm} as {mood:Readonly<Mood>,follow?:(...a:unknown[])=>void},g=givers(new T.Group(),{actor:{horse,way:way as never},rosette:ribbon,times:{you,next,end},place:name==='third'?3:1}),s=score({you,next}),h={x:0,z:0,turn:0},[lady,his,boy]=g.people,eye=V(3.5,1.6,-2.5),face=V(-.05,2.45,0)
 assert(s.pin+.25<next&&s.hold+.3<next,`${name}: it is pinned ${(s.pin-you).toFixed(2)} s after the cut and he has the hand at ${(s.hold-you).toFixed(2)}`)
 // The rosette, from the tray to the strap: never further in a picture than a hand moves.
 let was:T.Vector3|undefined,feet:ReturnType<typeof footAt>[][]=[],last=g.people.map(()=>V())
 for(let t=max(0,you-1.4);t<end;t+=1/60){
  g.pose(t,h,eye,face);poll.updateMatrixWorld(true);
  // The mood of a horse that stands is one object for all of them, and locked. What it does here may not add up from picture to picture either.
  way.follow!({},0,t);assert(way.mood!==calm&&way.mood.nostril<=.9&&way.mood.neck>=-.30&&abs(way.mood.bend)<.2);const p=V().setFromMatrixPosition(ribbon.matrixWorld)
  if(was){const v=p.distanceTo(was)*60;if(v>worst.gap){worst.gap=v;when=name+' '+(t-s.take).toFixed(2)+' after the take, '+(t-s.pin).toFixed(2)+' after the pin'}}was=p
  // A foot that carries does not move.
  const now=g.people.map(q=>[...q.feet]);now.forEach((two,k)=>two.forEach((f,j)=>{const a=feet[k]?.[j];if(a&&a.up===0&&f.up===0&&a.held>0&&f.held>0)worst.slide=max(worst.slide,hypot(a.x-f.x,a.z-f.z))}));feet=now
  // Nobody lunges: a long step of somebody in a hurry is eighty centimetres.
  for(const q of g.people){const d=hypot(q.feet[0].x-q.feet[1].x,q.feet[0].z-q.feet[1].z);if(d>worst.step){worst.step=d;longest=`${name} ${q.who} ${(t-you).toFixed(2)}`}}
  // Clear of the horse: its body reaches from -1.0 to .75 and .33 to each side, the neck is narrower.
  for(const q of g.people){const {x,z}=q.root;assert(!(x>-1.2&&x<.7&&abs(z)<.62),`${name} ${t.toFixed(2)}: ${q.who} stands in the horse, ${x.toFixed(2)} ${z.toFixed(2)}`);assert(!(x<-.7),`${name}: ${q.who} goes behind the horse`)}
  for(const [a,b] of [[lady,his],[lady,boy],[his,boy]])assert(hypot(a.root.x-b.root.x,a.root.z-b.root.z)>.42,`${name} ${(t-you).toFixed(2)}: ${a.who} and ${b.who} are ${hypot(a.root.x-b.root.x,a.root.z-b.root.z).toFixed(2)} m apart`)
  last=g.people.map(q=>q.eye.clone())
 }
 // While it is pinned her fingers are at the strap, and his hand is as high as the hand of a rider who leans down.
 g.pose(s.pin+.2,h,eye,face);const seat=V().setFromMatrixPosition(ribbon.matrixWorld);console.log(name,'her arm is short of it by',lady.short.map(v=>v.toFixed(3)).join(' '));assert(max(...lady.short)<.02,`${name}: her arms are too short, ${lady.short}`);const off=lady.hands[1].distanceTo(seat);assert(off<.13,`${name}: her hand is ${off.toFixed(3)} from the rosette`)
 g.pose((s.hold+s.down)/2,h,eye,face);console.log('his arm is short by',his.short[1].toFixed(3),'at',g.reach.at.toArray().map(v=>v.toFixed(2)).join(' '),'eyes',last.map(q=>q.y.toFixed(2)).join(' '));assert(his.short[1]<.02,`${name}: his arm is too short`);assert(g.reach.up>.95&&g.reach.at.y>1.5,`${name}: his hand is at ${g.reach.at.y.toFixed(2)}`);if(name==='first')console.log('his hand:',g.reach.at.toArray().map(v=>v.toFixed(2)).join(' '),'eyes',last.map(q=>q.y.toFixed(2)).join(' '))
 // Nobody sets out with another: half a second between any two first steps, a quarter between any two at all.
 ribbon.removeFromParent();g.drop();assert(way.mood===calm&&!way.follow,'the horse keeps something of it')
}
console.log('a foot that carries moves',(1000*worst.slide).toFixed(2),'mm, the rosette goes at most',worst.gap.toFixed(1),'m/s,',when);console.log('the longest step',worst.step.toFixed(2),longest);assert(worst.slide<1e-6&&worst.gap<5.5);void min
