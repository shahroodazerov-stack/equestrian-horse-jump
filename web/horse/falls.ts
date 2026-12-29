// A horse who stumbles, and a horse who falls. From riding 37 on the riding itself knows how he looks for his feet after a
// stumble or a slip (ride/footing.ts). He is drawn like that, and goes over into the ordinary picture again when he has them. If
// he does not find them, he falls on from there.
// And a horse who has hit a fence that does not give, and goes over it: there the riding ends in the tick of the blow, high above
// the fence, and from there on he goes by his own weight: engine/horse in C++ takes over the pose that was drawn last, with
// all its speed. The fence stands where it stands. He reaches for the ground, falls, lies until he has his breath, and gets up.
//   The clock says how long that is ago, so a pause, slow motion and a step back agree.
import {Matrix4,Quaternion,Vector3,type Object3D} from 'three'
import type {Course} from '../../content/courses'
import {Ends,Happens as H,St} from '../../content/ride-events'
import {engine,type Engine} from '../engine/engine'
import {Down,Horse,soilOf,type Bones} from '../engine/horse'
import type {Footed} from '../ride/footing'
import {standOn} from '../wild-relief'
import type {Told} from './reactions'
import type {Thud} from '../thrown'

export type Drawn=Pick<Bones,'trunk'|'hips'|'neck'|'head'|'limbs'|'shoulders'>
// What the rider needs: he leaves the saddle in the same tick (people/ride-fall.ts).
export type Thrown={t:number,tick:number,start:{x:number,z:number,ground:number,yaw:number,speed:number,side:number,kind:'over',push:number}}
// blows: each time the weight of his body comes down on the ground, by the forces of the engine. tick: since the ride ended. hard: 1 for
// all of him from about a metre.
export type Blow={tick:number,x:number,v:number,hard:number}
export type Falling={thrown:Thrown,down:number,blows:readonly Blow[],slides:readonly Slide[]}
// As long as he slides on his side he ploughs. fast: m/s over the ground. bears: of his weight, how much lies on it.
export type Slide={tick:number,x:number,v:number,fast:number,bears:number,yaw:number}
// Newtons from which it is one, those that are as hard as it gets, and ticks in which it is still the same one.
const heavy=1e4,hardest=6e4,same=16
// What the ground throws up at each blow: across the way he goes, from under the whole length of his trunk.
const width=.5,length=1.5,often=5,least=1.2,weighs=5800
export const flops=({blows,slides,thrown:{tick,start:{yaw}}}:Falling):Thud[]=>[...blows.map((b,i)=>({tick:tick+b.tick,limb:100+i,x:b.x,v:b.v,dx:Math.cos(yaw),dv:Math.sin(yaw),long:length,low:0,mass:120,speed:1.25*b.hard,wide:width,lots:1+2.5*b.hard,on:.6})),
 ...slides.map((b,i)=>({tick:tick+b.tick,limb:140+i%64,x:b.x,v:b.v,dx:Math.cos(b.yaw),dv:Math.sin(b.yaw),long:.9,low:0,mass:120,speed:Math.min(1,.22*b.fast),wide:width*.8,lots:.55*b.bears,on:b.fast*.7}))]
const tick=1/120,timber=3,bank=4,brush=5
// Seconds until the picture may go on to the report. Most are up after six.
export const watched=9
// Only one falls at a time. Whoever falls next has the same body.
let body:{e:Engine,horse:Horse}|undefined,owner:object|undefined
const own=(who:object)=>{const e=engine();if(!e)return;if(body?.e!==e)body={e,horse:new Horse(e)};owner=who;return body.horse}
// Where he was in every tick since the blow, in the world: trunk, neck and head. Whoever flies past him does not go through him.
const kept=(watched+4)*120,parts=['trunk','neck','head'] as const,ways=new Float32Array(kept*48),stand_=new Matrix4(),one_=new Matrix4()
export type Was={[k in typeof parts[number]]:Matrix4}
const copy=(q:Drawn,at:Pick<Bones,'x'|'y'|'z'|'yaw'>):Bones=>({...at,trunk:q.trunk.clone(),hips:q.hips.clone(),neck:q.neck.clone(),head:q.head.clone(),limbs:q.limbs.map(l=>l.map(m=>m.clone())),shoulders:q.shoulders.map(p=>p.clone())})
const placeOf=(s:Float32Array)=>({x:s[1],y:s[33],z:-s[2],yaw:s[3]})

// The fixed parts of a fence, for his legs and his breast.
function stands(h:Horse,c:Course,i:number,tall:(x:number,v:number)=>number){
 const g=c.g[i];if(!g)return
 // Through brush a leg goes down to the frame.
 const high=Math.max(.3,g.h-(g.k===brush?.28:0)),deep=Math.max(g.l,g.k===timber?.35:.25),yaw=Math.atan2(g.d[0],g.d[1]),x=g.p[0]+g.d[0]*deep/2,v=g.p[1]+g.d[1]*deep/2
 h.block(x,tall(g.p[0],g.p[1])+high/2-.3,-v,yaw,g.w/2,high/2+.3,deep/2)
 if(g.k===brush)h.brush(x,tall(g.p[0],g.p[1]),-v,yaw,g.w,deep,g.h,high)
}
const wears=(h:Horse,q:Drawn,root:Object3D)=>{
  q.trunk.copy(h.trunk);q.hips.copy(h.hips);q.neck.copy(h.neck);q.head.copy(h.head)
  q.limbs.forEach((l,k)=>l.forEach((m:Matrix4,i)=>m.copy(h.limbs[k][i])));q.shoulders.forEach((p,k)=>p.copy(h.shoulders[k]))
  root.position.set(h.x,h.y,h.z);root.rotation.y=Math.PI/2-h.yaw
}
// His own body counts from under his trunk and along it, the riding from where the ride is and along its way: half a metre and nine degrees apart in a
// turn. As long as he is ridden the pair stays where the ride has it, or all that the rider does by the way of the ride leaps with it: his head by 7 cm.
const rides=(s:Float32Array,q:Drawn,root:Object3D)=>{
  const {x,y,z,yaw}=placeOf(s),turn=Math.PI/2-yaw
  one_.makeRotationY(turn).setPosition(x,y,z).invert().multiply(stand_.makeRotationY(root.rotation.y).setPosition(root.position))
  for(const m of [q.trunk,q.hips,q.neck,q.head,...q.limbs.flat()])m.premultiply(one_);for(const p of q.shoulders)p.applyMatrix4(one_)
  root.position.set(x,y,z);root.rotation.y=turn
}
// The body has fewer joints than the picture: put into its pose, his nose stands 3 cm beside where it was drawn. So the first and the last of
// what is seen of it goes from matrix to matrix: `share` of what is drawn now, the rest of `was`, which hung on a root at `stood`.
const edge=.25,p0=new Vector3(),p1=new Vector3(),big=new Vector3(),q0=new Quaternion(),q1=new Quaternion()
const eases=(q:Drawn,was:Bones,stood:Matrix4,share:number,root:Object3D)=>{
 one_.makeRotationY(root.rotation.y).setPosition(root.position).invert().multiply(stood)
 const go=(m:Matrix4,w:Matrix4)=>{w.premultiply(one_).decompose(p0,q0,big);m.decompose(p1,q1,big);m.compose(p0.lerp(p1,share),q0.slerp(q1,share),big)}
 go(q.trunk,was.trunk);go(q.hips,was.hips);go(q.neck,was.neck);go(q.head,was.head);q.limbs.forEach((l,k)=>l.forEach((m:Matrix4,i)=>go(m,was.limbs[k][i])))
 q.shoulders.forEach((p,k)=>p.lerpVectors(p0.copy(was.shoulders[k]).applyMatrix4(one_),p.clone(),share))
}
export class Falls{
 private last:{tick:number,bones:Bones}|undefined
 private before:typeof this.last
 private from:{tick:number,bones:Bones,was?:Bones,seconds:number,goes:Vector3,tips:number,s:Float32Array,fence:number}|undefined
 private at=-1
 private handed=-1
 private blows:Blow[]=[]
 private slides:Slide[]=[]
 // He is on his feet, but only just: how much of the bones is his, from 0 (all of the stride) to 1.
 finds=0
 private ground:(x:number,v:number)=>number
 constructor(private readonly course:Course){this.ground=(x,v)=>course.mode===2?standOn(course,x,v):0}
 // Undefined as long as he is on his feet. Else the bones are his own now, and root stands where he is.
 pose(s:Float32Array,clock:number,events:readonly Told[],footed:Footed|undefined,q:Drawn,root:Object3D,landed?:Footed):Falling|undefined{
  this.finds=0
  const e=s[29]===Ends.Unsafe?events.filter(e=>e.type===H.Solid&&e.tick<=s[0]).at(-1):undefined
  if(!e){
   this.from=undefined
   // A stumble as he lands begins from the landing.
   if(landed)this.looks(landed,s,q,root)
   if(footed&&footed.now.seen>0&&!footed.now.fell)this.looks(footed,s,q,root)
   if(s[19]>=0){if(this.last&&s[0]<=this.last.tick)this.before=undefined;else this.before=this.last;if(this.last?.tick!==s[0])this.last={tick:s[0],bones:copy(q,placeOf(s))}}else this.last=this.before=undefined
   return
  }
  const h=own(this);if(!h)return
  if(this.from?.tick!==e.tick){
   // The last picture of him before the blow says how fast each leg goes. After a jump to this moment nothing does.
   const was=[this.last,this.before].find(p=>p&&p.tick<s[0]-.5),seconds=was?(s[0]-was.tick)*tick:1,known=seconds<.06
   const slows=.86,side=(e as {limb?:number}).limb,left=side===undefined||side<0?s[8]<0:side<2
   this.from={tick:e.tick,bones:copy(q,placeOf(s)),was:known?was!.bones:undefined,seconds:known?seconds:0,s:s.slice(),fence:(e as {index?:number}).index??-1,tips:left?-1.1:1.1,
    goes:new Vector3(Math.sin(s[3])*s[4]*slows,Math.max(-.5,s[St.Rise]),-Math.cos(s[3])*s[4]*slows)}
   this.at=-1
  }
  const lost=footed?.now.fell?footed:undefined
  const f=this.from!,to=Math.max(0,Math.min(watched+3,clock-s[0]*tick))*120,x0=f.bones.x,z0=f.bones.z
  if(this.at<0||to<this.at-1.01||owner!==this){
   // Level, or as the hill goes where he will lie.
   const x=x0+Math.sin(f.bones.yaw)*3.5,v=-z0+Math.cos(f.bones.yaw)*3.5,east=this.ground(x+1,v)-this.ground(x-1,v),north=this.ground(x,v+1)-this.ground(x,v-1),floor=this.ground(x,v)
   // What the last hoof stood on, and the deeper it was the wetter it is.
   // Across a hill he goes down over the shoulder that is higher: with his legs downhill he gets up again far more often.
   const rises=(east*Math.cos(f.bones.yaw)-north*Math.sin(f.bones.yaw))/2;if(Math.abs(rises)>.02)f.tips=-1.1*Math.sign(rises)
   h.clear();stands(h,this.course,f.fence,this.ground)
   h.ask({gait:0,speed:0,turn:0,yaw:f.bones.yaw,seat:-1,east:east/2,south:-north/2,floor:floor-east/2*x-north/2*v,grip:.75,soil:soilOf(s[152]<0&&this.course.mode!==2?3:s[152]),wet:Math.min(1,.2+1.4*Math.max(0,s[153]))})
   if(lost)this.hand(h,lost),h.fall()
   else{if(f.was)h.draw(f.was,true);h.draw(f.bones);h.take(f.seconds,f.goes.x,f.goes.y,f.goes.z,f.tips)}
   this.at=0;this.blows=[];this.slides=[];owner=this
  }
  if(!this.at)this.keep(h)
  // The first tick is known at once: who comes off now asks how fast he goes.
  while(this.at<Math.max(to,1))h.step(),this.at++,this.keep(h),this.lands(h)
  h.show(1-(this.at-to))
  wears(h,q,root)
  const speed=Math.hypot(f.goes.x,f.goes.z),down=h.tells.down
  // He starts from higher than the saddle of a horse on the ground, and has the way of the horse.
  return {down,blows:this.blows,slides:this.slides,thrown:{t:to*tick,tick:e.tick,start:{x:x0,z:z0,ground:f.bones.y+Math.max(0,f.s[16]),yaw:Math.PI/2-f.bones.yaw,speed,side:f.tips>0?-1:1,kind:'over',push:speed+.4}}}
 }
 private lands(h:Horse){
  const {x,z,load,vx,vz}=h.hide,fast=Math.hypot(vx,vz)
  if(this.at%often===0&&load>.15*weighs&&fast>least)this.slides.push({tick:this.at,x,v:-z,fast,bears:Math.min(1.5,load/weighs),yaw:Math.atan2(-vz,vx)})
  if(load<heavy)return
  const last=this.blows.at(-1),hard=Math.min(1,load/hardest)
  if(!last||this.at-last.tick>=same)this.blows.push({tick:this.at,x,v:-z,hard})
  // The ground takes the most a moment later.
  else if(hard>last.hard&&this.at-last.tick<4)last.hard=hard
 }
 private keep(h:Horse){
  if(this.at>=kept)return
  h.show();stand_.makeRotationY(Math.PI/2-h.yaw).setPosition(h.x,h.y,h.z)
  parts.forEach((k,i)=>one_.multiplyMatrices(stand_,h[k]).toArray(ways,48*this.at+16*i))
 }
 // tick: since the blow. False for one that he has not come to yet, or when another horse has fallen since.
 was(tick:number,to:Was):boolean{
  if(owner!==this||tick<0||tick>this.at||tick>=kept)return false
  parts.forEach((k,i)=>to[k].fromArray(ways,48*tick+16*i));return true
 }
 // How the riding had him before and after the last tick, put to where the ride is.
 private hand(h:Horse,o:Footed){
  const put=(f:Footed['now'])=>h.hand(f.state,o.x,o.y-f.floor,-o.v,o.yaw-f.yaw)
  put(o.was??o.now);put(o.now);this.handed=o.tick
 }
 private looks(o:Footed,s:Float32Array,q:Drawn,root:Object3D){
  const h=own(this);if(!h)return
  const seen=o.now.seen,was=copy(q,placeOf(s)),stood=seen<edge?new Matrix4().makeRotationY(root.rotation.y).setPosition(root.position):undefined
  this.hand(h,o);h.draw(was)
  h.mix(Math.max(0,Math.min(1,1-(o.tick-s[0]))),seen);wears(h,q,root);rides(s,q,root);if(stood)eases(q,was,stood,seen/edge,root);this.finds=Math.max(this.finds,seen)
 }
}
// He is up again.
export const standing=(f:Falling|undefined)=>!!f&&f.thrown.t>3&&f.down===Down.On
