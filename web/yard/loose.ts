// A horse at liberty: no saddle, no rider, nobody telling it what to do. It is
// put together from the same body, coat, mane, tail and eyes as the pair, and
// posed by another hand. Everything it does by itself is a function of the
// clock and of who it is. The scene adds a `Wish`: what it attends to, what it
// reaches for, which foot is held. Nothing is remembered between two calls, so
// any picture can be taken again.
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {articulate,landmarks} from '../anatomy'
import {rooted} from './young-legs'
import {eyes,lashOf} from '../eyes'
import {crest} from '../hair'
import {hide} from '../hide'
import {placeLeg} from '../limb'
import {plume} from '../tail'
import {ownTail} from '../horse/tail-strands'
import {marksFor,youth} from '../horse/marks'
import {careOf} from '../horse/care'
import {fit} from '../fit'
import {V,clip,group,mix} from '../mesh'
import {bearingToe} from '../hoof'
import {rasped} from './hoofs'
import {fitOf,moved,shaped,standard,wear,type Build as Frame} from '../horse/build'
import {carried,earsOf} from '../horse/ears'
import {derived,numbersIn} from '../engine/kept'
import {CHEST,limber as bendable} from '../horse/rig-bend'
import {bandOf,hangs,lands,shareOf} from './homecoming/withers'
import type {Horse} from '../../content/wardrobe'
import {coat} from '../../content/coats'

const {PI:pi,sin,cos,floor,hypot,atan2,abs,max,min}=Math
export const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
const soft=(x:number)=>{const u=clip(x);return u*u*u*(u*(6*u-15)+10)}
export const chance=(n:number,s:number)=>{const x=sin(n*127.1+s*311.7+17.3)*43758.5453;return x-floor(x)}
// A stretch of time with a number of its own, and how long it has lasted.
const spell=(t:number,length:number,seed:number)=>{const u=t/length+chance(seed,3.1),n=floor(u);return {n,age:(u-n)*length}}
// Up, stay, down.
const pulse=(t:number,up:number,stay:number,down:number)=>ease(t/up)*(1-ease((t-up-stay)/down))
// Slow wandering without a period anyone would notice.
const drift=(t:number,s:number)=>.5*sin(t*.61+s*5.1)+.31*sin(t*1.07+s*9.7)+.19*sin(t*1.93+s*2.3)

// --- Limits and habits, in metres, radians and seconds ----------------------
export const limits={
 neckDown:-2.32,neckUp:.34,neckYaw:1.62,neckRoll:.30,     // all joints from the withers to the poll together
 headDown:-.95,headUp:1.5,headYaw:.62,headRoll:.42,       // at the poll alone
 jaw:.20,ear:2.6
}
const habit={
 stance:[13,21],shiftSide:.032,shiftDrift:.006,hipDrop:.085,restFlex:.66,restAhead:.085,restIn:.018,
 level:8.5,glance:6.3,flick:[2.3,3.4],blink:3.1,sigh:37,twitch:5.2
}
// The neck bends in its bones, which run deep between the shoulder blades and
// rise to the poll. The body has one joint there. These seven take its place.
const run=new T.CatmullRomCurve3([V(.530,1.270,0),V(.655,1.415,0),V(.790,1.585,0),V(.925,1.765,0),V(1.080,1.969,0)])
const links=7,bones=Array.from({length:links+1},(_,k)=>run.getPointAt(k/links))
const names=bones.map((_,k)=>'Cervical'+k)
// How the bend is shared. Lowering starts at the base and opens again towards
// the poll. Turning is spread out.
const lowering=bones.map((_,k)=>(.20+.80*(1-Math.exp(-2.2*k/links))/(1-Math.exp(-2.2)))*(1-.16*ease((k/links-.45)/.55)))
const turning=bones.map((_,k)=>{const u=k/links;return .55*u+.45*ease(u)})
export const lips=V(1.405,1.455,0),pollAt=V(1.080,1.969,0)

// Which link a point beside the neck belongs to, as a number with a fraction.
// The nearest place on the bones would jump where they bend, so all places
// near by have a say.
const spots=Array.from({length:85},(_,k)=>{
 const u=(k-14)/8,e=clip(u,0,links),p=run.getPointAt(e/links),d=run.getTangentAt(e/links);return {u,x:p.x+d.x*(u-e)*run.getLength()/links,y:p.y+d.y*(u-e)*run.getLength()/links}
})
export function along(x:number,y:number){
 let near=1e9;for(const s of spots)near=min(near,(s.x-x)**2+(s.y-y)**2)
 let sum=0,all=0;for(const s of spots){const w=Math.exp(-((s.x-x)**2+(s.y-y)**2-near)/.0072);sum+=w;all+=w*s.u}
 // It ends softly at both ends.
 const u=all/sum,soft=(v:number)=>v<-.6?0:v>.6?v:(v+.6)**2/2.4
 return links-soft(links-soft(u))
}

const joints={chest:-1},landing=(()=>{const u=along(...lands),k=min(links-1,floor(u));return [[k,1-u+k],[k+1,u-k]] as [number,number][]})()
// Hand the weight of the neck to the seven links. Mane and coat share the rule,
// so hair and skin stay together however far the head goes down.
const supple=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
function limber(g:T.BufferGeometry,from:number[],first:number,scale:T.Vector3){
 const known=supple.get(g);if(known)return known
 const out=new T.BufferGeometry(),at=g.attributes.rest??g.attributes.position,index=g.attributes.skinIndex,weight=g.attributes.skinWeight,n=at.count
 const {I,W}=derived('limber',[numbersIn(g,g.attributes.rest?'rest':'position','skinIndex','skinWeight'),from,first,scale.toArray(),joints.chest],()=>{
 const I=new Uint8Array(4*n),W=new Float32Array(4*n)
 for(let v=0;v<n;v++){
  let neck=0;const rest:[number,number][]=[]
  for(let k=0;k<4;k++){const j=index.getComponent(v,k),w=weight.getComponent(v,k);if(w<=0)continue;
   // A few strands at the poll hold on to the back by mistake and would stand
   // up like a feather as soon as the head goes down.
   if(j===0&&at.getX(v)*scale.x>.90)continue;
   if(from.includes(j))neck+=w;else rest.push([j,w])}
  // WITHERS (homecoming/withers.ts): the skin goes over from the back to the neck little by little, and the band above
  // the withers has the joint NeckRoot, which carries nothing else here.
  const x_=at.getX(v)*scale.x,y_=at.getY(v)*scale.y,back=rest.reduce((a,[j,w])=>a+(j===0||j===joints.chest?w:0),0),head=Math.max(0,1-neck-back),share=head<1&&(neck>0||back>.5)?shareOf(x_,y_,neck,head):neck,held=neck>0||back>.5?bandOf(x_,y_,head):0
  if(share!==neck||held>0){for(const r of rest)if(r[0]===0||r[0]===joints.chest)r[1]*=back>0?(1-head-share)*(1-held)/back:0;neck=share*(1-held);if(back<=0&&1-head-share>0)rest.push([0,(1-head-share)*(1-held)]);if(held>.002)rest.push([from[0],held])}
  if(neck>0){
   const u=along(x_,y_),k=min(links,max(0,Math.round(u))),d=clip(u-k,-.5,.5)
   // Three links share each hair, so that no crease runs across the neck
   // where one bone ends and the next begins. Where back and band have their part as well there is only room for two.
   const two=clip(min(held,1-head-share)/.04)
   for(const [j,w] of [[k-1,mix(.5*(.5-d)**2,max(0,-d),two)],[k,mix(.75-d*d,1-abs(d),two)],[k+1,mix(.5*(.5+d)**2,max(0,d),two)]]){const own=first+min(links,max(0,j)),had=rest.find(r=>r[0]===own);if(had)had[1]+=neck*w;else rest.push([own,neck*w])}
  }
  rest.sort((a,b)=>b[1]-a[1]);rest.length=min(4,rest.length)
  const sum=rest.reduce((a,b)=>a+b[1],0)||1
  rest.forEach(([j,w],k)=>{I[4*v+k]=j;W[4*v+k]=w/sum})
 }
 return {I,W}},'mine')
 for(const [name,a] of Object.entries(g.attributes))if(name!=='skinIndex'&&name!=='skinWeight')out.setAttribute(name,a)
 out.setAttribute('skinIndex',new T.BufferAttribute(I,4));out.setAttribute('skinWeight',new T.BufferAttribute(W,4))
 out.setIndex(g.index);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;out.userData={...g.userData}
 out.setDrawRange(g.drawRange.start,g.drawRange.count)
 supple.set(g,out);return out
}

// --- What the horse is asked, by the scene that it stands in ----------------
export type Foot={at:T.Vector3,flex:number,yaw:number}   // toe on the ground, heel lifted by flex
export type Wish={
 place?:T.Vector3,heading?:number     // where it stands, as a turn about the vertical
 look?:T.Vector3,heed?:number         // a point in the world it attends to, and how much
 eye?:T.Vector3,watch?:number          // a point that only the eyes follow, and how much
 reach?:T.Vector3,near?:number        // a point in the world its lips go to, and how far they have come
 level?:number                        // -1 asleep, 0 as it likes, 1 head high
 pin?:number                          // ears flat back
 hark?:[T.Vector3|undefined,T.Vector3|undefined]  // a sound for the left and the right ear
 harken?:[number,number]              // and how much each ear minds it, 1 if nothing is said
 lip?:number,chew?:number,open?:number            // long upper lip, chewing 0 to 1, mouth open
 shut?:number,doze?:number,flare?:number,blow?:number          // lids half shut, nostrils wide, breath faster
 held?:[leg:number,amount:number]                 // a foot in the hand
 stamp?:[leg:number,amount:number]
 lean?:number                         // towards the hand on its side, -1 left to 1 right
 stretch?:number                      // the neck goes long and low and tips over: scratched where it itches
 round?:number                        // and how far it comes round to one side then, in radians, left is above nought
 give?:[z:number,roll:number,x:number] // his weight goes over his feet, in metres and radians: into a hand or away from it
 step?:readonly (readonly [z:number,up:number,flex:number])[] // each foot beside where it would stand: one step aside
 still?:number                        // 1 keeps the feet where they are
 body?:Pose                           // somebody else has worked out where trunk and legs are: lying down, getting up
 bend?:[pitch:number,yaw:number,tilt:number,nod?:number,twist?:number]      // on top of whatever the neck does; twist turns the head alone
 own?:number                          // 1: the neck does nothing but that, whatever else it is told (rolling)
 wag?:[side:number,up:number,long?:number]  // the tail, in radians, and how long it is, 1 for a grown horse
 arch?:[tuck:number,loin:number]      // over a fence: the pelvis turned under, in radians, and the loin raised, in metres
 feet?:[Foot,Foot,Foot,Foot],sway?:[x:number,y:number,z:number,roll:number,pitch:number,yaw:number]  // from a walk
}
// Trunk, hips and legs in the frame of the horse, before a foal is drawn in.
// The points are where its joints really are (`barn/newborn.ts`).
export type Pose={trunk:T.Matrix4,hips:T.Matrix4,limbs:T.Matrix4[][],shoulders:T.Vector3[],soles:T.Matrix4[],points:T.Vector3[][],pitch:number,roll:number,yaw:number}
export type Temper={seed:number,lively:number}
// Scale of each part, for foals and youngsters. 1 everywhere is a grown horse.
// `leg` counts from the elbow and the stifle to the ground, `bone` is how
// thick the legs are. Shoulder and thigh belong to the trunk.
// `behind` is how much higher than the withers the croup stands, in metres.
export type Build={trunk:[long:number,deep:number,wide:number],neck:number,head:number,ear:number,leg:number,bone:number,behind?:number}
export const grown:Build={trunk:[1,1,1],neck:1,head:1,ear:1,leg:1,bone:1}

// How the parts of another build hang together. The whole horse is scaled so
// that its lower legs are right, which leaves every planted foot planted. All
// other parts are then drawn in towards the joint they hang on.
const waist=V(-.02,.952,0)
export type Shape=ReturnType<typeof shaping>
export function shaping(b:Build){
 const k=b.leg,[long,deep,wide]=b.trunk.map(v=>v/k),neck=b.neck/k,head=b.head/k,ear=b.ear/k,bone=b.bone/k
 const about=(p:T.Vector3,x:number,y=x,z=x)=>new T.Matrix4().makeTranslation(p.x,p.y,p.z).scale(V(x,y,z)).multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))
 const high=(b.behind??0)/k/1.25,trunk=about(waist,long,deep,wide);if(high)trunk.premultiply(new T.Matrix4().set(1,0,0,0,-high,1,0,.35*high,0,0,1,0,0,0,0,1))
 const legs=[0,1,2,3].map(i=>{
  const [H,A,B,C,D]=landmarks(i),upper=about(A,deep,deep,wide)
  // The top of the shoulder goes where the trunk has it, and the leg with it.
  const move=H.clone().applyMatrix4(trunk).sub(H.clone().applyMatrix4(upper)).setY(0)
  // A thinner leg is thinner about the line of its bones.
  const thin=(a:T.Vector3,c:T.Vector3)=>{const s=(c.x-a.x)/(c.y-a.y);return new T.Matrix4().set(bone,(1-bone)*s,0,(1-bone)*(a.x-s*a.y),0,1,0,0,0,0,bone,(1-bone)*a.z,0,0,0,1)}
  const lower=thin(A,B),cannon=thin(B,C),foot=thin(C,D),knee=thin(B,V(B.x,0,B.z)),elbow=about(A,Math.sqrt(deep*bone),Math.sqrt(deep),Math.sqrt(wide*bone))
  return {move,all:[trunk,upper,elbow,lower,knee,cannon,thin(C,V(C.x,0,C.z)),foot]}
 })
 return {k,neck,head,ear,trunk,legs,lips:undefined as T.Vector3|undefined,plain:!high&&[k,long,deep,wide,neck,head,ear,bone].every(v=>v===1)}
}
const plain=shaping(grown)

const stand=(i:number,x=0,z=0):Foot=>({at:V((i%2?.699:-.710)+bearingToe+x,0,(i<2?-1:1)*((i%2?.158:.150)+z)),flex:0,yaw:0})
// Which hind leg rests, and where the forefeet are, in each spell of standing.
function posture(n:number,seed:number){
 const r=chance(n,seed+.7),rest=r<.40?0:r<.80?2:-1
 // The forefeet step only now and then. Look back to the last time they did.
 const fore=[0,1].map(k=>{for(let m=n;m>n-9;m--)if(chance(m,seed+4.1+k)>.66)return .11*(chance(m,seed+8.3+k)-.45);return 0})
 return {rest,fore}
}
const settled={limits,habit}
export {settled}

// Everything the horse decides by itself at one moment. No screen needed.
export function idle(t:number,{seed,lively}:Temper,w:Wish={}){
 const long=mix(habit.stance[1],habit.stance[0],lively),{n,age}=spell(t,long,seed+11),was=posture(n-1,seed),now=posture(n,seed)
 // A foot comes down, then the weight goes over, then the other foot lets go.
 const down=soft(age/.75),over=soft((age-.35)/1.65),up=soft((age-1.35)/.95)
 const rest=(leg:number)=>(was.rest===leg?1-(now.rest===leg?0:down):0)+(now.rest===leg?(was.rest===leg?0:up):0)
 const hips=[0,2].map(leg=>was.rest===now.rest?Number(now.rest===leg):mix(Number(was.rest===leg),Number(now.rest===leg),over))
 const feet=[0,1,2,3].map(i=>{
  if(i%2){
   const k=(i-1)/2,a=was.fore[k],b=now.fore[k],s=soft((age-2.6-1.1*k)/.8),f=stand(i,mix(a,b,s))
   f.at.y=abs(b-a)>.004?.045*sin(pi*s):0;f.flex=abs(b-a)>.004?.55*sin(pi*s):0;return f
  }
  const r=rest(i),s=r*(1-r)*4,f=stand(i,habit.restAhead*r,-habit.restIn*r)
  // Going to rest, the foot is lifted, brought forward and set on its toe.
  f.at.y=.030*s;f.flex=habit.restFlex*r+.16*s;f.yaw=(i?-1:1)*.05*r;return f
 }) as [Foot,Foot,Foot,Foot]
 const side=hips[0]-hips[1]                                   // 1 rests the left, the weight is on the right
 const shift=habit.shiftSide*side+habit.shiftDrift*drift(t*.8,seed),ahead=.008*drift(t*.57,seed+3)
 // Height of the neck, a new idea every few seconds.
 const l=spell(t,habit.level,seed+21),want=(n:number)=>-.16-.34*chance(n,seed+5.5)*(1-.45*lively)
 const level=mix(want(l.n-1),want(l.n),soft(l.age/2.7))
 const g=spell(t,habit.glance,seed+31),turn=(n:number)=>chance(n,seed+2.2)>.42?(chance(n,seed+6.6)-.5)*(.5+.5*lively):.06*(chance(n,seed+7.7)-.5)
 const glance=mix(turn(g.n-1),turn(g.n),soft(g.age/1.25))
 const breath=sin(2*pi*t/(3.9-.7*lively)+.12*sin(.83*t)+seed)
 // A deep breath in, held for a moment, and let go through the nose.
 const s=spell(t,habit.sigh,seed+41),sigh=pulse(s.age-6,1.7,.35,1.9),let_=pulse(s.age-8.1,.25,.55,1.3)
 // Lids: a blink every few seconds, sometimes twice.
 const b=spell(t,habit.blink,seed+51),when=.4+1.5*chance(b.n,seed+1.9),shut=pulse(b.age-when,.075,.03,.15)
 const twice=chance(b.n,seed+3.7)>.72?pulse(b.age-when-.36,.075,.02,.15):0
 // One ear goes to something nobody else has heard. The other stays.
 const ear=[0,1].map(k=>{
  const q=spell(t,mix(habit.flick[1],habit.flick[0],lively)*(1+.31*k),seed+61+k),r=chance(q.n,seed+9.1+k)
  const go=r>.34?pulse(q.age-.5*chance(q.n,seed+k),.17,.35+1.1*chance(q.n,seed+2.4+k),.42):0
  return go*(.45+.75*chance(q.n,seed+1.3+k))
 })
 const f=spell(t,habit.twitch,seed+71),fly=chance(f.n,seed+4.4)>.5?pulse(f.age-1,.05,.12,.22)*sin(58*f.age):0
 return {feet,hips,side,shift,ahead,level,glance,breath,sigh,let:let_,blink:max(shut,twice),ear,fly}
}

const q0=new T.Quaternion(),q1=new T.Quaternion(),m0=new T.Matrix4(),one=V(1,1,1),euler=new T.Euler()
const rigid=(p:T.Vector3,q:T.Quaternion,about:T.Vector3)=>new T.Matrix4().compose(p.clone().sub(about.clone().applyQuaternion(q)),q,one)
function between(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3){
 const q=new T.Quaternion().setFromUnitVectors(b.clone().sub(a).normalize(),d.clone().sub(c).normalize())
 return rigid(c,q,a)
}
type Bend={pitch:number,yaw:number,roll:number,nod:number,twist:number,tilt:number,long:number}
// Walk up the bones of the neck from the trunk to the poll.
export function neckline(trunk:T.Matrix4,b:Bend){
 const base=new T.Quaternion().setFromRotationMatrix(trunk),p=bones[0].clone().applyMatrix4(trunk),out:T.Matrix4[]=[],q=new T.Quaternion(),mid=new T.Quaternion(),d=V()
 const at=(k:number,out:T.Quaternion)=>out.copy(base).multiply(q1.setFromEuler(euler.set(b.roll*turning[k],b.yaw*turning[k],b.pitch*lowering[k],'YZX')))
 for(let k=0;k<=links;k++){
  at(k,q);out.push(rigid(p,q,bones[k]))
  if(k<links){mid.copy(q);at(k+1,q0);mid.slerp(q0.clone(),.5);p.add(d.subVectors(bones[k+1],bones[k]).multiplyScalar(1+b.long).applyQuaternion(mid))}
 }
 q.multiply(q1.setFromEuler(euler.set(b.tilt,b.twist,b.nod,'YZX')))
 return {links:out,face:rigid(p,q,pollAt)}
}
const keep=(b:Bend):Bend=>({...b,pitch:clip(b.pitch,limits.neckDown,limits.neckUp),yaw:clip(b.yaw,-limits.neckYaw,limits.neckYaw),roll:clip(b.roll,-limits.neckRoll,limits.neckRoll),
 nod:clip(b.nod,limits.headDown,limits.headUp),twist:clip(b.twist,-limits.headYaw,limits.headYaw),tilt:clip(b.tilt,-limits.headRoll,limits.headRoll)})
// Bring the lips to a point. The poll goes where the length of the head fits
// between it and the point, with the neck as high as that allows, and the head
// then turns to it. The same point always gives the same neck.
function reaching(trunk:T.Matrix4,to:T.Vector3,shape:Shape):Bend{
 // A longer head has its lips elsewhere.
 const jib=(shape.lips??lips).clone().sub(pollAt),muzzle=jib.length(),jibAngle=atan2(jib.y,jib.x)
 // For another build the poll is moved to where that build has it.
 const start=bones[0].clone().applyMatrix4(trunk),from=bones[0].clone().applyMatrix4(shape.trunk).applyMatrix4(trunk),jaw=muzzle*shape.head,nape=(face:T.Matrix4)=>p.copy(pollAt).applyMatrix4(face).sub(start).multiplyScalar(shape.neck).add(from)
 const local=to.clone().applyMatrix4(m0.copy(trunk).invert()),away=atan2(-local.z,max(.30,local.x-.53))
 const long=.015+.065*ease((1.1-local.y)/1.0),b:Bend={pitch:0,yaw:away*.85,roll:0,nod:0,twist:0,tilt:0,long},p=V(),q=new T.Quaternion()
 const off=(pitch:number)=>nape(neckline(trunk,{...b,pitch}).face).distanceTo(to)-jaw
 for(let round=0;round<4;round++){
  // From the top down: the first height at which the head reaches.
  let hi=limits.neckUp,at=off(hi),low=hi,best=hi,least=abs(at),found=at<=0
  for(let k=1;k<=12&&!found;k++){
   const next=limits.neckUp+(limits.neckDown-limits.neckUp)*k/12,v=off(next)
   if(v<least){least=v;best=next}
   if(v<=0){low=next;found=true}else{hi=next;at=v}
  }
  if(found&&at>0){for(let k=0;k<11;k++){const m=(hi+low)/2;if(off(m)>0)hi=m;else low=m}b.pitch=(hi+low)/2}
  else if(!found){
   // Too far away. The neck goes as near as it can.
   let a0=best-.21,b0=best+.21;for(let k=0;k<10;k++){const m=a0+(b0-a0)*.382,n=b0-(b0-a0)*.382;if(off(m)<off(n))b0=n;else a0=m}b.pitch=clip((a0+b0)/2,limits.neckDown,limits.neckUp)
  }else b.pitch=limits.neckUp
  // The rest is a turn of the head, seen from the end of the neck.
  b.nod=b.twist=0;const {face}=neckline(trunk,b);q.setFromRotationMatrix(face).invert()
  const d=to.clone().sub(nape(face)).applyQuaternion(q)
  b.twist=clip(atan2(-d.z,hypot(d.x,min(0,d.y)*.6)),-limits.headYaw,limits.headYaw);b.nod=clip(atan2(d.y,hypot(d.x,d.z)*(d.x<0?-1:1))-jibAngle,limits.headDown,limits.headUp)
  if(round<3)b.yaw=clip(b.yaw+(b.twist-.22*b.yaw)*.62,-limits.neckYaw,limits.neckYaw)
 }
 return keep(b)
}
const lerpBend=(a:Bend,b:Bend,u:number):Bend=>({pitch:mix(a.pitch,b.pitch,u),yaw:mix(a.yaw,b.yaw,u),roll:mix(a.roll,b.roll,u),nod:mix(a.nod,b.nod,u),twist:mix(a.twist,b.twist,u),tilt:mix(a.tilt,b.tilt,u),long:mix(a.long,b.long,u)})

// The joints of one moment, before any mesh is moved.
export function carriage(t:number,who:Temper,w:Wish={},shape:Shape=plain){
 const i=idle(t,who,w),still=w.still??0,near=w.near??0,heed=w.heed??0,held=w.held??[0,0],stamp=w.stamp??[0,0],stretch=w.stretch??0
 const heading=w.heading??0,place=w.place??V(),root=new T.Matrix4().makeRotationY(heading).setPosition(place).scale(V(shape.k,shape.k,shape.k)),inverse=root.clone().invert()
 const feet=w.feet??i.feet,walk=w.sway??[0,0,0,0,0,0],go=w.sway?1:0
 const target=w.reach?.clone().applyMatrix4(inverse)
 // The chest goes down with the head, by the angle of the shoulder.
 const dip=target?near*ease((.95-target.y)/.95):0
 const aside=w.lean??0,give=w.give??[0,0,0]
 const shift=mix(i.shift,0,go)+.012*aside,ahead=mix(i.ahead,0,go)+.012*dip
 // A held foot takes its share of the weight away, and the horse makes room.
 const lift=held[1],heldSide=held[0]<2?1:-1,hind=held[0]%2===0
 const swell=.0035*(i.breath+1.6*i.sigh)
 const roll=.010*i.side*(1-go)+.010*aside+.012*heldSide*lift+walk[3]+give[1]
 const pitch=-.048*dip+.0016*i.breath+walk[4]-(hind?0:.012)*lift
 const y=-.066*dip+swell*.5-.004*lift+walk[1]-.004*abs(i.side)*(1-go)
 const turn=walk[5]
 q0.setFromEuler(euler.set(roll,turn,pitch,'YZX'));const middle=V(0,1.22,0),given=w.body
 const trunk=given?given.trunk.clone():rigid(middle.clone().add(V(ahead+walk[0]+give[2],y,shift*.62+.020*heldSide*lift+walk[2]+give[0])),q0,middle)
 // The croup sinks on the side that rests and slides over the leg that carries.
 const drop=i.side*habit.hipDrop*(1-go),pelvisAt=V(-.495,1.387,0)
 const hips=given?given.hips.clone():trunk.clone().multiply(rigid(pelvisAt.clone().add(V(0,-.008*abs(drop)/.085,shift*.55)),q0.setFromEuler(euler.set(-drop-(hind?.05*heldSide*lift:0)+(go?walk[3]*1.6:0),.35*drop,-.014*dip+(w.arch?.[0]??0),'YZX')),pelvisAt))
 // --- the neck: what it would do, what it looks at, what it reaches for
 const calm=w.level??0,doze=w.doze??0
 let bend:Bend={pitch:mix(i.level,calm>0?.10:-.80,abs(calm))-.10*doze+.006*i.breath+.05*i.sigh-.16*i.let,yaw:i.glance*.62*(1-doze),roll:0,nod:0,twist:i.glance*.38*(1-doze),tilt:.05*drift(t*.7,who.seed+8),long:.01}
 bend.nod=-.48*bend.pitch-.10+.03*drift(t*.9,who.seed+6)+.10*i.let
 if(w.look&&heed>0){
  const p=w.look.clone().applyMatrix4(inverse),d=p.clone().sub(V(1.05,1.75,0)),far=hypot(d.x,d.z)
  // It has eyes on both sides. The nose comes most of the way, not all of it.
  let yaw=atan2(-d.z,d.x);yaw=clip(yaw,-2.5,2.5)*.80
  const rise=clip(atan2(d.y,far),-.7,.5),up=.12+.30*rise+.10*calm
  const b:Bend={pitch:up-.10*abs(yaw),yaw:yaw*.66,roll:-.10*yaw,nod:-.10+.34*rise-.48*(up-.12),twist:yaw*.34,tilt:.13*yaw,long:.01}
  bend=lerpBend(bend,keep(b),heed)
 }
 if(stretch>0){
  // Neck long, poll over, nose out: nothing else in the world matters.
  const b:Bend={pitch:-.46-.26*max(0,abs(w.round??0)-.3),yaw:w.round===undefined?-.34*(aside||1):w.round,roll:.24*(aside||1),nod:.62,twist:-.12*(aside||1),tilt:.36*(aside||1)+.03*sin(9*t),long:.045}
  bend=lerpBend(bend,b,stretch)
 }
 if(target&&near>0)bend=lerpBend(bend,reaching(trunk,target,shape),near)
 bend.pitch+=go*walk[4]*-2.2
 // Whoever lies or gets up holds the head level all the same.
 if(given){const free=1-near;bend.pitch-=.80*given.pitch*free;bend.yaw-=.55*given.yaw*free*heed;bend.roll-=.35*given.roll*free;bend.tilt-=.45*given.roll*free}
 if(w.own)bend=lerpBend(bend,{pitch:0,yaw:0,roll:0,nod:0,twist:0,tilt:0,long:0},w.own)
 if(w.bend){bend.pitch+=w.bend[0];bend.yaw+=w.bend[1]*.6;bend.twist+=w.bend[1]*.4+(w.bend[4]??0);bend.tilt+=w.bend[2];bend.nod+=w.bend[3]??0;bend.roll+=.5*w.bend[2]}
 bend=keep(bend)
 const {links:neck,face}=neckline(trunk,bend)
 // --- the legs
 const limbs:T.Matrix4[][]=[],shoulders:T.Vector3[]=[],soles:T.Matrix4[]=[],points:T.Vector3[][]=[]
 const apart=w.feet?inverse:undefined
 if(given){limbs.push(...given.limbs);shoulders.push(...given.shoulders);soles.push(...given.soles);points.push(...given.points)}
 else for(let k=0;k<4;k++){
  const fore=k%2===1,f=feet[k],at=apart?f.at.clone().applyMatrix4(apart):f.at.clone();let {flex}=f;const yaw=apart?f.yaw-heading:f.yaw
  // Grazing, one forefoot goes ahead.
  if(held[0]===k&&held[1]>0){const u=held[1];at.lerp(fore?V(.36,.46,at.z*.80):V(-.90,.44,at.z*.92),u);flex=mix(flex,fore?1.72:1.35,u)}
  if(w.step){const q=w.step[k];at.z+=q[0];at.y+=q[1];flex+=q[2]}
  if(stamp[0]===k&&stamp[1]>0){at.y+=.10*stamp[1];at.x+=.05*stamp[1];flex+=.65*stamp[1]}
  // The toe stays where it is and the heel comes up about it.
  const sole=new T.Matrix4().makeRotationY(yaw).multiply(new T.Matrix4().makeRotationZ(-flex)).multiply(new T.Matrix4().makeTranslation(-bearingToe,0,0));sole.premultiply(new T.Matrix4().makeTranslation(at.x,at.y,at.z))
  const bind=landmarks(k),foot=sole.clone().multiply(new T.Matrix4().makeTranslation(-bind[4].x,0,-bind[4].z))
  const {points:p}=placeLeg(k,fore?trunk:hips,foot,flex*.55),[H,A,B,C]=bind
  limbs.push([between(H,A,p[0],p[1]),between(A,B,p[1],p[2]),between(B,C,p[2],p[3]),foot]);shoulders.push(p[0]);soles.push(sole);points.push([...p,at])
 }
 // --- the face
 const chew=w.chew??0,grind=.5+.5*sin(2*pi*1.35*t),lip=w.lip??0
 const jaw=clip(.012+.016*max(0,drift(t*1.7,who.seed+12))+chew*(.020+.042*grind)+(w.open??0)*limits.jaw+.02*lip,0,limits.jaw)
 const heads=[-1,1].map(s=>{
  const k=s<0?0:1,sound=w.hark?.[k],pin=w.pin??0
  // 0 opens to the front, 1 to the side, 2 behind.
  let open=.24+.09*drift(t*.8,who.seed+k*3)+1.0*i.ear[k]*(1-heed*.7)+.55*doze
  const facing=(p:T.Vector3)=>{const d=p.clone().applyMatrix4(inverse).applyMatrix4(m0.copy(face).invert()).sub(V(1.16,2.04,0)),a=atan2(d.z*s,d.x);return clip(a<-.6?.1:a/1.45,0,2)}
  if(w.look)open=mix(open,.02+.75*facing(w.look),heed*(1-.55*i.ear[k]))
  if(sound)open=mix(open,facing(sound),.9*(w.harken?.[k]??1))
  const back=.085+.20*open*open*.5+.30*doze
  const wide=.02+.22*Math.sin(clip(open,0,2)*pi/2)+.24*doze
  const o=mix(wide,.10,pin),v=mix(1.18*open,1.55,pin),p=mix(back,1.12,pin)
  return new T.Euler(o*s,-s*clip(v,0,limits.ear),p)
 })
 const life={breath:clip(i.breath*(1+.4*(w.blow??0))+1.5*i.sigh,-1.4,2.4),jaw,flare:clip(.14+.12*i.breath+.55*i.let+(w.flare??0)*.9+.18*heed,0,1.3),blink:clip(max(i.blink*(1-.7*heed),.62*doze+.22*stretch,w.shut??0),0,1),ears:heads}
 return {root,trunk,hips,neck,face,limbs,shoulders,soles,points,life,bend,given:!!given,idle:i,chew:chew*grind,lip,...hung(trunk,neck[links],face,shape)}
}
// Where neck and head of a build have gone, for everything that hangs on them.
function hung(trunk:T.Matrix4,crest:T.Matrix4,face:T.Matrix4,s:Shape){
 if(s.plain)return {head:face}
 const at=(from:T.Vector3,to:T.Vector3,k:number)=>new T.Matrix4().makeTranslation(to.x,to.y,to.z).scale(V(k,k,k)).multiply(new T.Matrix4().makeTranslation(-from.x,-from.y,-from.z))
 const start=bones[0].clone().applyMatrix4(trunk),base=bones[0].clone().applyMatrix4(s.trunk).applyMatrix4(trunk),P=pollAt.clone().applyMatrix4(face),end=P.clone().sub(start).multiplyScalar(s.neck).add(base);void crest
 const reform={neck:at(start,base,s.neck),nape:at(P,end,Math.sqrt(s.neck*s.head)),head:at(P,end,s.head),ear:s.ear/s.head};return {head:reform.head.clone().multiply(face),reform}
}
export type Carriage=ReturnType<typeof carriage>

// --- The horse on the screen -------------------------------------------------
export type Loose=ReturnType<typeof loose>
export function loose(model:T.Object3D,{look,who,low=false,build=grown,shape=0,body:frame=standard}:{look:Horse,who:Temper,low?:boolean,build?:Build,shape?:number,body?:Readonly<Frame>}){
 // `build` is how far it has grown, `body` is what kind of horse it is: thin or
 // round, fine or heavy. All that lies on the skin goes through the same bend.
 const fit_=fitOf(frame),bent=<G extends T.BufferGeometry>(g:G,over=false)=>shaped(g,frame,over)
 const root=new T.Group(),rig=clone(model),horse=rig.getObjectByName('Thalia') as T.SkinnedMesh
 root.add(rig);root.matrixAutoUpdate=false
 // Its own whorls and scars, the oil on its hooves and the straw in its tail. The dust
 // and the shine lie on top here, where the brush can reach them (barn/coat.ts).
 const own=youth(marksFor(frame),build.trunk[1]),kept={...careOf(frame),bloom:0,dust:0}
 const {material,state,film}=hide(look,low,fit_!==fit,own,kept)
 // The ride gives the skin in front of the saddle to a joint of its own (`horse/rig-bend.ts`)
 // and writes that into the lists that all horses share. So the joint has to stand at the
 // same place here, before those of the neck. Without it withers, breast and belly behind
 // the elbow hung on the first link of the neck and went up as soon as the head went down.
 bendable(horse.skeleton);joints.chest=horse.skeleton.bones.findIndex(b=>b.name===CHEST)
 // Seven more joints for the neck, on the same skeleton.
 const old=horse.skeleton,extra=names.map(name=>{const b=new T.Bone();b.name=name;b.matrixAutoUpdate=false;return b}),parent=old.bones[0].parent!
 for(const b of extra)parent.add(b)
 const first=old.bones.length,skeleton=new T.Skeleton([...old.bones,...extra],[...old.boneInverses,...extra.map(()=>new T.Matrix4())])
 const from=['NeckRoot','Neck'].map(n=>old.bones.findIndex(b=>b.name===n))
 horse.geometry=limber(bent(rasped(horse.geometry,horse.scale)),from,first,horse.scale)
 horse.material=material;horse.castShadow=horse.receiveShadow=true;horse.frustumCulled=false;horse.bind(skeleton,horse.bindMatrix);wear(skeleton,frame);carried(earsOf(skeleton),fit_.ear,frame)
 const flesh=articulate(skeleton,fit_),head=group(root),body=group(root),feet=[0,1,2,3].map(()=>group(root))
 for(const g of [head,body,...feet])g.matrixAutoUpdate=false
 const sight=eyes(head,skeleton,fit_,low,undefined,lashOf(look.coat))
 // The door that is mirrored in his eye was a white square with corners, over the middle of the globe. It is a small soft light high
 // up under the lashes now, and when the lid comes down it goes with it. Written over four lines of web/eyes.ts.
 const lidded={value:0};{const m=sight[0].ball.material as T.Material,was=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
  m.onBeforeCompile=(s,r)=>{was(s,r);s.uniforms.lidded_=lidded;s.fragmentShader='uniform float lidded_;\n'+s.fragmentShader
   .replace(/float open_=smoothstep\([^;]*;/,'float open_=exp(-pow(length(vec2((a_-.05*e_)/(.17+soft_),(e_-.36)/(.17+up_))),3.));')
   .replace('+.030*tear*doorGlow);','+.030*tear*doorGlow);\n    {float under_=13.5-23.*lidded_-q.y;clearcoatSpecularIndirect*=smoothstep(-1.,5.,under_);clearcoatSpecularDirect*=smoothstep(0.,6.,under_);}')}
  m.customProgramCacheKey=()=>key()+'-lidded'}
 const {mane,set:setMane}=crest(root,horse,look,false,false,low,look.mane==='long'?4000:5600)
 // A lamp or an open door is much nearer here than the sky over a ring. Black hair gave so much of it back that a bay had a silver mane.
 const dyed=new T.Color(coat(look.coat).hair.mane),black=dyed.r*.3+dyed.g*.6+dyed.b*.1<.03
 mane.traverse(o=>{
  // The mane of single hairs hangs on no bones, and was passed over here: it was silver again.
  const shine=o instanceof T.Mesh?(o.material as T.Material).userData?.shine:undefined;if(black&&shine)shine.value*=.22
  // The broad bands under the hairs of the mane begin on the crest, and from the side to which it does not fall their ends
  // stood up behind it as a row of black crumbs. As far as they stand up there are only single hairs, and the short strays,
  // which are the last of them, are hairs alone. A mane that is shaved to a brush stands up all over and stays.
  if(o instanceof T.Mesh&&o.name==='Mane locks'&&look.mane!=='hogged'){
   const m=o.material as T.Material,was=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m),g=o.geometry as T.InstancedBufferGeometry;if(g.instanceCount>120)g.instanceCount-=look.mane==='long'?30:34
   m.onBeforeCompile=(s,r)=>{was(s,r);s.vertexShader='varying float row_yl;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n row_yl=place.x;');s.fragmentShader='varying float row_yl;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if(row_yl<104.5&&lockAt.y<.36)discard;')}
   m.customProgramCacheKey=()=>key()+'-combed'
  }
  if(!(o instanceof T.SkinnedMesh))return
  // The short hair at the outline was made from the skin as it is now.
  if(o.geometry.userData.part!=='fur')o.geometry=limber(bent(o.geometry,true),from,first,one);o.bind(skeleton,o.bindMatrix)})
 const rump=group(body);rump.position.set(fit_.dock[0]-fit.dock[0],fit_.dock[1]-fit.dock[1],0);const seat=rump.position.clone()
 const tail=plume(rump,low,shape,look,frame===standard?undefined:frame,kept),rear=[V(),V(),V(),V()],inverse=new T.Matrix4(),dock=V(),gaze=sight.map(()=>new T.Quaternion()),glance=V()
 const nostrils=['LNostril','RNostril'].map(n=>skeleton.getBoneByName(n)!)
 ownTail(rump,own,look.coat)
 let shape_=shaping(build);const mouth=V(...moved(frame,[lips.x,lips.y,lips.z]));shape_.lips=mouth;const part=new Map(skeleton.bones.map(b=>[b.name,b])),ears=['L','R'].map((n,k)=>({bone:part.get(n+'Ear')!,at:V(fit_.ear[0],fit_.ear[1],Math.abs(fit_.ear[2])*(k?1:-1))}))
 const leg=['LH','LF','RH','RF'].map((n,i)=>(i%2?['Blade','Upper','Elbow','Lower','Carpus','Cannon','Fetlock','Foot']:['Hip','Upper','Stifle','Lower','Hock','Cannon','Fetlock','Foot']).map(k=>part.get(n+k)!))
 // The bones have been set for a grown horse. Now each is drawn in.
 function reshape(c:Carriage){
  const {legs,trunk}=shape_,r=c.reform!;if(!r)return
  for(const n of ['Spine',CHEST,'Loin','Pelvis','LRibs','RRibs'])part.get(n)!.matrix.multiply(trunk)
  legs.forEach((l,i)=>l.all.forEach((m,k)=>{
   const b=leg[i][k].matrix.multiply(m);if(!c.given){if(k){b.elements[12]+=l.move.x;b.elements[14]+=l.move.z}return}
   // Its joints are where they belong already. Hip and blade end in the joint too.
   if(k)return
   const H=landmarks(i)[0],p=H.clone().applyMatrix4(b),to=c.points[i][0];b.elements[12]+=to.x-p.x;b.elements[13]+=to.y-p.y;b.elements[14]+=to.z-p.z
  }))
  for(const b of [...extra,part.get('Neck')!,part.get('NeckRoot')!])b.matrix.premultiply(r.neck)
  part.get('Nape')!.matrix.premultiply(r.nape)
  for(const n of ['Poll','Jaw','LNostril','RNostril','LLid','RLid'])part.get(n)!.matrix.premultiply(r.head)
  ears.forEach(({bone,at},k)=>{const e=c.life.ears[k];void e;bone.matrix.multiply(m0.makeTranslation(at.x,at.y,at.z).scale(V(r.ear,r.ear,r.ear)).multiply(new T.Matrix4().makeTranslation(-at.x,-at.y,-at.z))).premultiply(r.head)})
  for(const b of skeleton.bones)b.matrixWorldNeedsUpdate=true
  // The tail hangs on the smaller rump and is as long as the trunk is deep.
  const d=V(-.917,1.506,0),to=d.clone().applyMatrix4(trunk),k=trunk.elements[5]
  body.matrix.multiply(m0.makeTranslation(to.x,to.y,to.z).scale(V(k,k,k)).multiply(new T.Matrix4().makeTranslation(-d.x,-d.y,-d.z)))
  if(!c.given)feet.forEach((g,i)=>{g.matrix.elements[12]+=legs[i].move.x;g.matrix.elements[14]+=legs[i].move.z;rooted(i,leg[i],i%2?leg[i][0].matrix:part.get('Pelvis')!.matrix,g.matrix)})
 }
 let hot=0 // how warm he is under his coat, 0 to 1
 function pose(t:number,w:Wish={}){
  // Whose lips can come apart (barn/feed.ts) keeps them together when he chews.
  // All others have no lips of their own, and a jaw that goes as far as at the trough was a horse that laughs.
  if(w.chew)w={...w,chew:w.chew*(horse.userData.parted?.76:.22)}
  const c=carriage(t,who,w,shape_)
  root.matrix.copy(c.root);root.matrixWorldNeedsUpdate=true
  for(const [g,m] of [[head,c.head],[body,c.trunk],...feet.map((f,k)=>[f,c.soles[k]])] as [T.Group,T.Matrix4][]){g.matrix.copy(m);g.matrixWorldNeedsUpdate=true}
  flesh(c.trunk,c.hips,c.neck[links],c.face,c.limbs,c.shoulders,c.life,c.trunk,w.arch?.[1]??0)
  extra.forEach((b,k)=>{b.matrix.copy(c.neck[k]);b.matrixWorldNeedsUpdate=true})
  // The upper lip goes long and trembles.
  if(c.lip>0)nostrils.forEach((b,k)=>{b.matrix.multiply(m0.makeTranslation(.010*c.lip+.0022*c.lip*sin(31*t+k),-.016*c.lip+.0030*c.lip*sin(37*t+2*k),0))})
  reshape(c)
  hangs(part.get('NeckRoot')!,part.get('Spine')!.matrix,landing.map(([k,w])=>[extra[k].matrix,w]))   // WITHERS
  state.set(c.life.breath,hot,0);lidded.value=c.life.blink
  inverse.copy(c.trunk).invert()
  for(const k of [0,2]){for(let j=0;j<3;j++)rear[j].copy(c.points[k][j+1]).applyMatrix4(inverse);rear[3].copy(c.points[k][4]).applyMatrix4(inverse);tail.leg(k/2,rear)}
  // The pupil stays level with the ground however the head is held.
  const level=atan2(c.face.elements[1],c.face.elements[0])
  const seen=w.eye??w.look,watch=w.eye?w.watch??1:.7*(w.heed??0),mind=1-.8*watch
  sight.forEach((e,k)=>{
   let up=.10*drift(t*.6,who.seed+2)*mind,along=.16*drift(t*.45,who.seed+1)*mind
   // The eyes are there before the head. Each turns as far as it can.
   if(seen&&watch>0){const d=glance.copy(seen).applyMatrix4(m0.copy(c.root).multiply(c.head).invert()).sub(e.ball.position).applyQuaternion(q1.copy(e.rest).invert()),z=max(.2*d.length(),d.z);along+=watch*clip(atan2(d.x,z)*.8,-.34,.34);up-=watch*clip(atan2(d.y,z)*.6,-.16,.16)}
   e.ball.quaternion.copy(e.rest).multiply(gaze[k].setFromEuler(euler.set(up,along,clip(level,-1.1,.5)*(k?1:-1)*.85)));e.follow()
  })
  setMane(t,0,0,9)
  const d=V(-.917,1.506,0),moved=d.clone().applyMatrix4(c.hips).applyMatrix4(inverse).sub(d);dock.copy(moved)
  // The tail turns about its root, and that of a foal is a brush.
  if(w.wag){const long=w.wag[2]??1;rump.rotation.set(0,w.wag[0],-w.wag[1]);rump.scale.setScalar(long);rump.position.copy(d).add(seat).sub(d.clone().multiplyScalar(long).applyEuler(rump.rotation))}
  tail.set(t,0,0,0,0,0,0,Infinity,1,0,dock)
  // Whoever asks for the face wants it where it is.
  c.face=c.head;return c
 }
 // Shapes are shared with the next horse and go back to the graphics card when
 // it needs them. Bones, coat and hair are its own.
 function dispose(){
  root.traverse(o=>{
   if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   if(!(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Line))return
   o.geometry.dispose();for(const m of [o.material].flat() as T.Material[])if(!m.userData.kept)m.dispose()
  })
 }
 // Another age of the same horse. No mesh is built for it, only the measures move.
 const grow=(b:Build)=>{shape_=shaping(b);shape_.lips=mouth}
 return {sweat(v:number){hot=v},root,horse,head,body,feet,skeleton,mane,dispose,grow,lips:mouth,bent,limber:(g:T.BufferGeometry)=>limber(bent(g),from,first,one),tail:tail.mesh,material,state,film,pose,who,look}
}
