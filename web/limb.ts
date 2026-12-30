import {Matrix4,Quaternion,Vector3} from 'three'
import {V,clip} from './mesh'
import {border,landmarks} from './anatomy'
import {engine,type Block,type Engine,type Exports} from './engine/engine'

export {landmarks}
interface LegIKExports{
 eq_horse_ik_leg(spine16:number,foot16:number,pastern16:number,index:number,flex:number,unfold:number,gather:number,leading:number,trailFold:number,stage:number,carry:number,glide:number,lock:number,outPts12:number,outSegs48:number):void
}
const ikScratch=new WeakMap<Engine,Block>()
function ikRoom(e:Engine){
 let b=ikScratch.get(e)
 if(!b){b=e.alloc((48+12+48)*4,'anim');ikScratch.set(e,b)}
 return b
}

const bindTable=[0,1,2,3].map(landmarks)
const _along=V(),_up=V(),_side=V(),_hub=V(),_to=V(),_dir=V(),_cross=V(),_lower=V(),_plane=V(),_normal=V()
const _segA=V(),_segB=V(),_segP=V(),_segQ=new Quaternion(),_segAxis=V()
const _pasH=V(),_pasM=new Matrix4(),_pasT=V()

function ease(t:number){const u=clip(t);return u*u*(3-2*u)}
// C1 upper bound. Holds off full extension without a snap when the
// distal segment changes direction or a support is released.
function bound(value:number,limit:number,soft:number){
 const x=value-limit+soft
 return x<0?value:limit-soft*Math.exp(-x/soft)
}
function segmentInto(out:Matrix4,a:Vector3,b:Vector3,c:Vector3,d:Vector3){
 _segA.subVectors(b,a).normalize();_segB.subVectors(d,c).normalize()
 _segQ.setFromUnitVectors(_segA,_segB)
 out.makeRotationFromQuaternion(_segQ)
 _segP.copy(a).applyQuaternion(_segQ)
 out.setPosition(c.x-_segP.x,c.y-_segP.y,c.z-_segP.z)
}

// Zero-allocation leg IK writing 4 joint points into `outPts` and optionally 3 segment matrices into `outSegs`.
// Uses C++20 SIMD `eq_horse_ik_leg` when `useEngine` is true and engine is loaded.
export function placeLegInto(outPts:readonly Vector3[],outSegs:readonly Matrix4[]|undefined,useEngine:boolean,index:number,spine:Matrix4,foot:Matrix4,flex:number,unfold=0,gather=0,leading=false,trailFold=0,stage=0,carry=0,glide=false,pastern=foot,lock=0){
 const bind=bindTable[index]
 if(useEngine){
  const e=engine(),ex=e?.x as (Exports&Partial<LegIKExports>)|undefined
  if(e&&ex&&typeof ex.eq_horse_ik_leg==='function'){
   const b=ikRoom(e),f=b.f32
   f.set(spine.elements,0);f.set(foot.elements,16)
   const same=pastern===foot
   if(!same)f.set(pastern.elements,32)
   ex.eq_horse_ik_leg(b.at,b.at+64,same?b.at+64:b.at+128,index,flex,unfold,gather,+leading,trailFold,stage,carry,+glide,lock,b.at+192,outSegs?b.at+240:0)
   const o=48
   outPts[0].set(f[o],f[o+1],f[o+2]);outPts[1].set(f[o+3],f[o+4],f[o+5]);outPts[2].set(f[o+6],f[o+7],f[o+8]);outPts[3].set(f[o+9],f[o+10],f[o+11])
   if(outSegs){outSegs[0].fromArray(f,60);outSegs[1].fromArray(f,76);outSegs[2].fromArray(f,92)}
   return bind
  }
 }
 const fore=(index&1)===1,H=bind[0],A=bind[1],B=bind[2],C=bind[3]
 const a=H.distanceTo(A),b=A.distanceTo(B),c=B.distanceTo(C)
 const root=outPts[0].copy(H).applyMatrix4(spine)
 const end=outPts[3].copy(C).applyMatrix4(pastern)
 // Measure protraction in the thorax frame. Motion of the shoulder blade
 // accompanies the humerus. The hindquarters permit far less excursion.
 _along.setFromMatrixColumn(spine,0);_up.setFromMatrixColumn(spine,1)
 const stride=_to.subVectors(end,root).dot(_along)-(C.x-H.x)
 const swing=Math.tanh(stride*2.5)
 const tuck=fore?clip((flex-.7)/1.22):0
 if(fore&&glide){
  // No bone holds a foreleg to the trunk. The blade hangs in muscle and turns on the ribs
  // about its upper border, so that the point of the shoulder goes round on a circle: up and
  // forward with the leg, down and back until the hoof lets go of the ground. What the leg
  // lacks in length comes out of that turn first. The rest further down is the sliding of the blade.
  const px=border.x-H.x,py=border.y-H.y;_side.setFromMatrixColumn(spine,2)
  _hub.copy(root).addScaledVector(_along,px).addScaledVector(_up,py)
  _to.subVectors(end,_hub)
  const ex=_to.dot(_along),ey=_to.dot(_up),ez=_to.dot(_side),long=a+b+c-.008
  let turn=.17*Math.max(0,swing)+.10*Math.min(0,swing)+.34*tuck,x=0,y=0
  for(let i=0;i<3;i++){
   const co=Math.cos(turn),si=Math.sin(turn);x=-px*co+py*si;y=-px*si-py*co
   const far=Math.hypot(x-ex,y-ey,ez),lack=far-bound(far,long,.075),gain=((x-ex)*-y+(y-ey)*x)/far
   turn=-bound(lack*gain/(gain*gain+.05)-turn,.56,.16)
  }
  const co=Math.cos(turn),si=Math.sin(turn);x=-px*co+py*si;y=-px*si-py*co
  root.copy(_hub).addScaledVector(_along,x).addScaledVector(_up,y+.028*flex+.08*unfold)
 }else{
  root.addScaledVector(_along,(fore?.104:.035)*swing+.143*tuck)
  root.addScaledVector(_up,(fore?.028:.008)*flex-.012*swing*swing+.14*unfold)
 }
 // When the withers fall, slide the blade up the rib cage before
 // asking the elbow to close. Fade out as the shoulder-to-fetlock
 // span recovers, independent of jump height.
 if(gather){
  const span=root.distanceTo(end)
  const lift=.096*Math.tanh((-bound(-span,-.376,.055)-span)/.096)
  root.addScaledVector(_up,gather*lift*(glide?.55:1))
 }
 // As the horse folds, the blade rolls back on the rib cage. The
 // point of the shoulder then rises into the bascule before the foot
 // reaches down. Fit the movement in the moving thorax frame so both
 // the elbow and carpus can open without advancing the shoe.
 if(gather&&stage>0){
  const roll=ease((stage-.128)/.18)*(1-ease((stage-.411)/.204))
  const brace=ease((stage-.34)/.215)*(1-ease((stage-.638)/.1))
  // Let the blade carry a little more reach while the back of
  // the folded cannon passes the flexor mass below the elbow.
  root.addScaledVector(_along,-.059*roll-.031*brace+.023*gather).addScaledVector(_up,(glide?.018:.041)*brace)
 }
 _dir.subVectors(end,root);const direct=_dir.length()
 _dir.normalize()
 const reach=bound(direct,a+b+c-.008,.075)
 root.addScaledVector(_dir,direct-reach)
 // Solve a three-link chain in the plane through both anchors. The first
 // bend distributes compression between elbow/stifle and carpus/hock.
 _cross.set(-_dir.y,_dir.x,0).normalize()
 const freedom=Math.acos(clip((a*a+reach*reach-(b+c)**2)/(2*a*reach),-1,1))
 // The shoulder rises and the opening carpus gradually takes less
 // of the total bend. Keep the elbow on its natural side of the chord.
 // carry gives the knee more of it in the swing of a canter.
 let fold=bound(freedom*(fore?.854+.124*unfold-.11*carry:.695),fore?.92-.48*tuck+.22*unfold-.13*carry:.975,.21)
 // Under his weight the knee is straight: whatever the leg is too long by, the elbow takes, also at the bottom of a steep landing.
 if(lock)fold+=lock*(bound(.985*freedom,1.42,.21)-fold)
 // As the fetlock streams behind the quarters, keep the stifle
 // forward. Otherwise the hock rises into the rump and the gaskin
 // disappears. Transfer some of the bend from the hock to the stifle.
 if(!fore){
  const trail=ease((-_dir.x-.54)/.41)
  const lift=ease((_dir.y+.60)/.37)
  fold+=.198*trail*lift*ease((freedom-fold)/.39)*ease((reach-.68)/.178)
  // At the crest carry the hock below the dock while the hind
  // cannon streams out behind. Ease back before the forefeet land.
  fold+=(freedom-fold)*trailFold*trail*ease((reach-.71)/.17)
 }
 // Avoid driving the cannon through the forearm as the withers fall.
 // Solve for a minimum elbow-to-fetlock chord, then transfer the
 // excess bend to the shoulder. Carry the leading knee slightly higher
 // until the trailing leg opens. Neither endpoint of the chain moves.
 if(gather){
  const clearance=leading?.26:.247
  const minimum=Math.acos(clip((a*a+reach*reach-clearance*clearance)/(2*a*reach),-1,1))
  const target=-bound(-fold,-minimum,.095)
  fold+=gather*(Math.min(freedom,target)-fold)
 }
 const upper=outPts[1].copy(root).addScaledVector(_dir,a*Math.cos(fold)).addScaledVector(_cross,(fore?-1:1)*a*Math.sin(fold))
 _lower.subVectors(end,upper);const d=_lower.length()
 _lower.normalize()
 const advance=(b*b+d*d-c*c)/(2*d)
 _plane.crossVectors(_dir,_cross)
 _normal.crossVectors(_plane,_lower)
 // A small outward rotation of the folded knee makes room for the
 // chest. Turn about the elbow–fetlock chord to keep both ends fixed.
 if(gather)_normal.applyAxisAngle(_lower,gather*(index===1?-.065:.065))
 const turn=Math.sqrt(Math.max(0,b*b-advance*advance))
 const knee=outPts[2].copy(upper).addScaledVector(_lower,advance).addScaledVector(_normal,(fore?1:-1)*turn)
 // When the stifle closes tightly, the hock can track a little
 // outside the flank. Rotate about the stifle–fetlock chord so the
 // gaskin and cannon keep their lengths and the shoe stays put.
 if(!fore&&stage>.134&&stage<.973){
  const close=ease((.485-knee.distanceTo(root))/.205)
  const flight=ease((stage-.134)/.172)*ease((.973-stage)/.188)
  if(close>0)knee.sub(upper).applyAxisAngle(_lower,(index===0?.296:-.296)*close*flight).add(upper)
 }
 if(outSegs){
  segmentInto(outSegs[0],H,A,root,upper)
  segmentInto(outSegs[1],A,B,upper,knee)
  segmentInto(outSegs[2],B,C,knee,end)
 }
 return bind
}

export function placeLeg(index:number,spine:Matrix4,foot:Matrix4,flex:number,unfold=0,gather=0,leading=false,trailFold=0,stage=0,carry=0,glide=false,pastern=foot,lock=0){
 const points=[V(),V(),V(),V()]
 const bind=placeLegInto(points,undefined,!!engine(),index,spine,foot,flex,unfold,gather,leading,trailFold,stage,carry,glide,pastern,lock)
 return {bind,points}
}

// Landing speed normal to the receiving surface. Sample the grade at
// the projected support point. On a plane the two slope terms cancel.
// The short look back after touchdown assumes continued launch heading.
export function arrivalSpeed(flight:number,launch:number,time:number,ground?:(x:number,z:number)=>number){
 if(flight<=0||time<=-.1||time>=.23)return 0
 const fall=4.905*flight
 if(!ground)return fall
 const x=-time*launch
 const grade=(ground(x+.72,0)-ground(x-.72,0))/1.44
 const climb=(ground(x,0)-ground(x-flight*launch,0))/flight
 return Math.max(0,fall-climb+launch*grade)/Math.hypot(1,grade)
}

// Two support intervals. The first foot starts carrying weight before
// the end of the flight and unloads as the leading fore takes over.
// Approximate elastic deflection from normal impact speed (spring
// energy proportional to kinetic energy). Round the start, crest and
// end of each stroke. The sole independently gates actual support.
export function receivingAngle(time:number,leading:boolean,velocity:number,launch:number){
 const fast=clip((launch-6)/3.7)
 const start=leading?-.003:-.063
 const end=leading?.184-.052*fast:.048-.016*fast
 const centre=leading?.087-.022*fast:-.008-.007*fast
 const u=1-(time<centre?(centre-time)/(centre-start):(time-centre)/(end-centre))
 if(u<=0)return 0
 const e=.166
 const pulse=(u<e?u*u/(2*e):u>1-e?1-e-(1-u)**2/(2*e):u-e*.5)/(1-e)
 return pulse*Math.min(leading?.356:.239,(leading?.073:.051)*velocity)*(1-.146*fast)
}

// The pastern rocks back under load while the wall and shoe stay
// fixed. Derive support from the shoe passing beneath the body. It
// must be reconstructible on a seek and release smoothly at toe-off.
export function yieldPastern(foot:Matrix4,fore:boolean,travel:number,height:number,reach:number,speed:number,flex:number,arrival?:number){
 const smooth=(t:number)=>{const u=clip(t);return u*u*(3-2*u)}
 const pace=smooth((speed-.16)/1.22)
 const span=Math.max(.225,Math.min(.61,.5*reach))
 const centred=smooth(1-Math.abs(travel/span-.07)*.91)
 const bearing=smooth(1-height/.045)*smooth(1-Math.abs(flex)/.19)
 const angle=bearing*(arrival??(pace*centred*(fore?1:.81)*(.083+.117*smooth((speed-1.5)/6))))
 if(angle<1e-6)return
 _pasH.set(fore?.669:-.739,.078,0)
 _pasM.makeRotationZ(angle)
 _pasT.copy(_pasH).applyMatrix4(_pasM)
 _pasM.setPosition(_pasH.x-_pasT.x,_pasH.y-_pasT.y,_pasH.z-_pasT.z)
 foot.multiply(_pasM)
}
