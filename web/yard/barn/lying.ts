// How a grown horse lies on its chest, and how it gets up from there. A foal is
// all legs and folds anyhow (`newborn.ts`). A grown one is six hundred kilos on
// a breastbone: the back tips over to one haunch, the forelegs lie folded
// before it with the knees out in front, and both hind feet come out from under
// the belly on the side it does not lean to. Each joint has its place here in
// metres on the straw, as one would read it off a photograph.
import * as T from 'three'
import {landmarks} from '../../anatomy'
import {placeLeg} from '../../limb'
import {bearingToe} from '../../hoof'
import {V,clip,mix} from '../../mesh'
import {ease,type Foot,type Pose,type Wish} from '../loose'

const {PI,sin,max,min,abs,sqrt,atan2}=Math
// `up`: 0 lies, 1 stands. `reach`: a foreleg is out in front with the foot down.
// `hind`: a hind foot is on the ground and pushes.
export type Rise={fore:[number,number],hind:[number,number],front:number,rear:number,roll:number,ahead:number}
export const down:Rise={fore:[0,0],hind:[0,0],front:0,rear:0,roll:1,ahead:0}
// The joints of the four legs, folded: elbow or stifle, knee or hock, fetlock,
// toe. Then which way the outside of the leg looks, segment by segment.
type Fold={at:[number,number,number][],out:[number,number,number][]}
export const lay={
 sink:.84,croup:.90,                       // how far withers and croup are lower than in standing
 roll:-.17,hips:-.20,                      // the back tips to the near side, the quarters more
 yaw:.10,                                  // and swing out to where the feet are
 fold:[
  // near hind, under the belly
  {at:[[-.40,.17,-.40],[-.84,.10,-.26],[-.50,.055,-.08],[-.33,.05,-.02]],out:[[-.1,.75,-.65],[0,.85,-.5],[0,.9,-.4],[0,.9,-.4]]},
  // near fore
  {at:[[.45,.18,-.22],[.84,.115,-.26],[.46,.045,-.20],[.32,.075,-.17]],out:[[0,.25,-1],[0,.15,-1],[0,.1,-1],[0,.1,-1]]},
  // off hind, on this side of the belly
  {at:[[-.31,.33,.33],[-.76,.12,.41],[-.40,.075,.49],[-.23,.06,.48]],out:[[-.1,.55,.8],[0,.35,.9],[0,.3,1],[0,.3,1]]},
  // off fore
  {at:[[.46,.18,.21],[.87,.12,.24],[.48,.045,.19],[.34,.075,.16]],out:[[0,.25,1],[0,.15,1],[0,.1,1],[0,.1,1]]}
 ] as Fold[]
}
const middle=V(-.10,1.22,0),croup=V(-.495,1.387,0),z=V(0,0,1)
const turned=(p:T.Vector3,q:T.Quaternion,about:T.Vector3)=>new T.Matrix4().compose(p.clone().sub(about.clone().applyQuaternion(q)),q,V(1,1,1))
const basis=(d:T.Vector3,n:T.Vector3)=>new T.Matrix4().makeBasis(d,n.clone().cross(d),n)
export function lie(s:Rise=down):Pose{
 const low=1-ease(max(s.front,s.rear)),yF=mix(lay.sink,0,s.front),yR=mix(lay.croup,0,s.rear),pitch=atan2(yR-yF,1.05),roll=lay.roll*s.roll
 const q=new T.Quaternion().setFromEuler(new T.Euler(roll,0,pitch,'YZX')),trunk=turned(V(middle.x+s.ahead,middle.y-mix(yR,yF,.5),0),q,middle)
 const hips=trunk.clone().multiply(turned(croup,new T.Quaternion().setFromEuler(new T.Euler(lay.hips*s.roll,lay.yaw*s.roll,-.06*low,'YZX')),croup))
 const limbs:T.Matrix4[][]=[],shoulders:T.Vector3[]=[],soles:T.Matrix4[]=[],points:T.Vector3[][]=[]
 for(let i=0;i<4;i++){
  const fore=i%2===1,own=i<2?-1:1,bind=landmarks(i),[H,A,B,C,D]=bind,body=fore?trunk:hips,f=lay.fold[i],k=i>>1,on=ease(fore?s.fore[k]:s.hind[k]),up=fore?s.front:s.rear
  const side=V(0,0,own)
  const root=H.clone().applyMatrix4(body),line=[root],long=[H.distanceTo(A),A.distanceTo(B),B.distanceTo(C),C.distanceTo(D)]
  // Folded, one bone after the other towards its place in the photograph.
  for(let j=0;j<4;j++){const d=V(...f.at[j]).sub(line[j]);line.push(line[j].clone().addScaledVector(d.normalize(),long[j]))}
  let planted:T.Matrix4|undefined;const folded=line.map(p=>p.clone())
  // Where the foot stands once it carries: ahead of the shoulder while the horse sits.
  if(on>0){
   const x=fore?mix(.52,.02,ease(s.front)):mix(.30,0,ease(s.rear)),flex=(1-on)*.9,lift=sin(PI*on)
   planted=new T.Matrix4().makeTranslation(D.x+bearingToe+x+s.ahead,.045*(1-up)+.09*lift*(1-up),own*mix(.175,fore?.158:.150,up)).multiply(new T.Matrix4().makeRotationZ(-flex)).multiply(new T.Matrix4().makeTranslation(-bearingToe-D.x,0,-D.z))
   // On the way out the fetlock leads, and the knee stays where the two bones meet.
   const {points:p}=placeLeg(i,body,planted,flex*.55),[r,a,k_,c]=line,n=c.clone().sub(a).cross(k_.clone().sub(a)).normalize().lerp(V(0,0,fore?1:-1),on);r.lerp(p[0],on);a.lerp(p[1],on);c.lerp(p[3],on);c.y+=.12*lift
   a.sub(r).normalize().multiplyScalar(long[0]).add(r)
   const to=c.clone().sub(a),[u,v]=[long[1],long[2]],far=min(max(to.length(),abs(u-v)+.004),u+v-.002);to.normalize();c.copy(a).addScaledVector(to,far)
   const out=n.addScaledVector(to,-n.dot(to)).normalize().cross(to),w=(u*u+far*far-v*v)/(2*far);k_.copy(a).addScaledVector(to,w).addScaledVector(out,sqrt(max(0,u*u-w*w)))
   // A foreleg opens like a pocket knife. The forearm stays ahead of the chest and lifts as far
   // as the cannon needs, and the foot swings through under the knee and out to the front.
   // It starts from where the folded leg really is, which is higher while the chest is still up.
   if(fore&&on<1){
    const way=(from:T.Vector3,to_:T.Vector3,under=false)=>{const q=to_.clone().sub(from),l=q.length();let turn=atan2(q.y,q.x);if(under&&turn>0)turn-=2*PI;return [turn,q.z/l] as const},[,e,kn,ft]=folded
    const [a0,a1]=way(e,kn),[b0,b1]=way(kn,ft,true),[c0,c1]=way(p[1],p[2]),[d0,d1]=way(p[2],p[3],true),swing=mix(b0,d0,on),zf=mix(b1,d1,on),zk=mix(a1,c1,on),free=max(0,(on-.86)/.14),flat_=sqrt(1-zf*zf),need=(.066+.135*sin(PI*on)-v*flat_*sin(swing)-a.y)/u
    const plain=mix(a0,c0,on),arm=mix(max(plain,need>-1?Math.asin(clip(need,-1,.90)):-9),plain,ease(free)),r1=sqrt(1-zk*zk);k_.set(a.x+u*r1*Math.cos(arm),a.y+u*r1*sin(arm),a.z+u*zk);c.set(k_.x+v*flat_*Math.cos(swing),k_.y+v*flat_*sin(swing),k_.z+v*zf)
   }
  }
  const all:T.Matrix4[]=[]
  for(let j=0;j<4;j++){
   const d=line[j+1].clone().sub(line[j]).normalize(),n=V(...f.out[j]).normalize().lerp(side,on);n.addScaledVector(d,-n.dot(d)).normalize().multiplyScalar(own)
   const rest=bind[j+1].clone().sub(bind[j]);rest.normalize();const zz=z.clone().addScaledVector(rest,-rest.dot(z)).normalize()
   const m=basis(d,n).multiply(basis(rest,zz).transpose());m.setPosition(line[j+1].clone().sub(bind[j+1].clone().applyMatrix4(m)));all.push(m)
  }
  if(planted){
   // The hoof goes round from the one to the other: from under the elbow, toe down, to the front.
   const d=V(...f.at[3]).sub(V(...f.at[2])).normalize(),n=V(...f.out[3]);n.addScaledVector(d,-n.dot(d)).normalize().multiplyScalar(own);const rest=D.clone().sub(C).normalize(),zz=z.clone().addScaledVector(rest,-rest.dot(z)).normalize()
   const a=new T.Quaternion().setFromRotationMatrix(basis(d,n).multiply(basis(rest,zz).transpose())).slerp(new T.Quaternion().setFromRotationMatrix(planted),fore?ease((on-.58)/.42):on);all[3]=new T.Matrix4().compose(V(),a,V(1,1,1));all[3].setPosition(line[3].clone().sub(C.clone().applyMatrix4(all[3])));line[4].copy(D).applyMatrix4(all[3])
  }
  limbs.push(all);points.push(line);shoulders.push(line[0].clone());soles.push(all[3].clone().multiply(new T.Matrix4().makeTranslation(D.x,0,D.z)))
 }
 return {trunk,hips,limbs,shoulders,soles,points,pitch,roll,yaw:0}
}
// How it stands when it is up: on all four, until somebody goes on from there.
export function square(place:T.Vector3,heading:number):Pick<Wish,'feet'|'sway'>{
 const c=Math.cos(heading),q=sin(heading)
 return {sway:[0,0,0,0,0,0],feet:[0,1,2,3].map(i=>{const x=(i%2?.699:-.710)+bearingToe,z=(i<2?-1:1)*(i%2?.158:.150);return {at:V(place.x+x*c+z*q,0,place.z-x*q+z*c),flex:0,yaw:heading}}) as [Foot,Foot,Foot,Foot]}
}
// Flat on its side, fast asleep, the back to the wall. No horse does that where it
// does not feel at home. The whole horse lies on its near side, the legs are let
// go, and the head is on the straw. `dream` lets the feet gallop a little.
// `neck` is what the neck adds: down to the straw, turned on it, stretched, and the poll open.
export const flat={roll:-1.43,high:.30,behind:-.12,feet:[[-.50,.28,-.11],[.98,.30,-.11],[-.90,.14,-.02],[.74,.12,-.02]],loose:[.70,.80,.50,.55],neck:[-.10,.50,0,.30]}
export function asleep(t=0,dream=0):Pose{
 return laid(flat.roll,flat.high,flat.behind,i=>{const beat=sin(t*7.4+[0,2.1,3.4,5.2][i])*dream,[x,y,q]=flat.feet[i];return [x+.075*beat,y+.03*max(0,beat),q,flat.loose[i]+.35*beat]})
}
// The whole horse turned about its long axis, with each foot at a place of its own seen
// from the horse: along, high, across, and how far the fetlock is bent.
// `twist` is how far the hips have turned on ahead of the shoulders, and the hind legs with them.
export function laid(roll:number,high:number,behind:number,foot_:(leg:number)=>[number,number,number,number],yaw=0,pitch=0,twist=0):Pose{
 const r=turned(V(middle.x,high,behind),new T.Quaternion().setFromEuler(new T.Euler(roll,yaw,pitch,'YZX')),V(middle.x,middle.y,0)),rear=r.clone().multiply(turned(V(croup.x,middle.y,0),new T.Quaternion().setFromAxisAngle(V(1,0,0),twist),V(croup.x,middle.y,0))),limbs:T.Matrix4[][]=[],points:T.Vector3[][]=[],soles:T.Matrix4[]=[]
 for(let i=0;i<4;i++){
  const [H,A,B,C,D]=landmarks(i),[x,y,q,flex]=foot_(i)
  const foot=new T.Matrix4().makeTranslation(x,y,q).multiply(new T.Matrix4().makeRotationZ(-flex)).multiply(new T.Matrix4().makeTranslation(-bearingToe-D.x,0,-D.z))
  const {points:p}=placeLeg(i,new T.Matrix4(),foot,flex*.55),line=[p[0],p[1],p[2],p[3],D.clone().applyMatrix4(foot)],bind=[H,A,B,C,D],all:T.Matrix4[]=[]
  for(let j=0;j<4;j++){const d=line[j+1].clone().sub(line[j]).normalize(),n=z.clone().addScaledVector(d,-d.z).normalize(),rest=bind[j+1].clone().sub(bind[j]).normalize(),zz=z.clone().addScaledVector(rest,-rest.z).normalize(),m=basis(d,n).multiply(basis(rest,zz).transpose());m.setPosition(line[j].clone().sub(bind[j].clone().applyMatrix4(m)));all.push(j===3?foot:m)}
  const on=i%2?r:rear;limbs.push(all.map(m=>m.premultiply(on)));points.push(line.map(v=>v.applyMatrix4(on)));soles.push(all[3].clone().multiply(new T.Matrix4().makeTranslation(D.x,0,D.z)))
 }
 return {trunk:r.clone(),hips:rear,limbs,points,shoulders:points.map(p=>p[0].clone()),soles,pitch:0,roll:0,yaw:0}
}
// From one to the other: every bone turns, and each hangs on the one before.
export function wakes(a:Pose,b:Pose,u:number):Pose{
 if(u<=0)return a;if(u>=1)return b
 const qa=new T.Quaternion(),qb=new T.Quaternion(),one=V(1,1,1),turn=(p:T.Matrix4,q:T.Matrix4,k:number)=>new T.Matrix4().compose(V(),qa.setFromRotationMatrix(p).slerp(qb.setFromRotationMatrix(q),k),one)
 const about=(p:T.Matrix4,q:T.Matrix4,at:T.Vector3)=>{const m=turn(p,q,u),to=at.clone().applyMatrix4(p).lerp(at.clone().applyMatrix4(q),u);to.y+=.10*sin(PI*u);return m.setPosition(to.sub(at.clone().applyMatrix4(m)))}
 const trunk=about(a.trunk,b.trunk,middle),hips=trunk.clone().multiply(turn(a.trunk.clone().invert().multiply(a.hips),b.trunk.clone().invert().multiply(b.hips),u)),c=croup.clone();hips.setPosition(c.clone().applyMatrix4(trunk).sub(c.applyMatrix4(new T.Matrix4().extractRotation(hips))))
 const limbs:T.Matrix4[][]=[],points:T.Vector3[][]=[],soles:T.Matrix4[]=[]
 for(let i=0;i<4;i++){
  const bind=landmarks(i),line=[a.points[i][0].clone().lerp(b.points[i][0],u)],all:T.Matrix4[]=[];line[0].y+=.10*sin(PI*u)
  for(let j=0;j<4;j++){const m=turn(a.limbs[i][j],b.limbs[i][j],u);m.setPosition(line[j].clone().sub(bind[j].clone().applyMatrix4(m)));all.push(m);line.push(bind[j+1].clone().applyMatrix4(m))}
  limbs.push(all);points.push(line);soles.push(all[3].clone().multiply(new T.Matrix4().makeTranslation(bind[4].x,0,bind[4].z)))
 }
 const m=(p:'pitch'|'roll'|'yaw')=>mix(a[p],b[p],u);return {trunk,hips,limbs,points,shoulders:points.map(p=>p[0].clone()),soles,pitch:m('pitch'),roll:m('roll'),yaw:m('yaw')}
}
// How thick a leg is at its joints below the first: elbow or stifle, knee or hock, fetlock, toe.
const thick=[.09,.055,.055,.040]
// Half way from one lying to another a leg would go through the ground. It is raised as a whole, about
// the joint that it hangs on, until all of it is out. `floor` is how deep the straw or the sand gives.
export function clear(p:Pose,floor=0):Pose{
 const q=new T.Quaternion(),up=V(0,1,0)
 for(let i=0;i<4;i++)for(let round=0;round<2;round++){
  const line=p.points[i],root=line[0];let need=0,far=1,at=line[4]
  for(let j=1;j<5;j++){const low=floor+thick[j-1]-line[j].y;if(low>need){need=low;at=line[j]}}
  if(need<=0)break
  const d=at.clone().sub(root);far=max(.25,Math.hypot(d.x,d.z));const axis=d.clone().setY(0).normalize().cross(up);if(axis.lengthSq()<.01)break
  q.setFromAxisAngle(axis.normalize(),Math.min(.5,need/far));const m=new T.Matrix4().makeTranslation(root.x,root.y,root.z).multiply(new T.Matrix4().makeRotationFromQuaternion(q)).multiply(new T.Matrix4().makeTranslation(-root.x,-root.y,-root.z))
  for(const l of p.limbs[i])l.premultiply(m);p.soles[i].premultiply(m);for(let j=1;j<5;j++)line[j].applyMatrix4(m)
 }
 return p
}
// In deep straw a leg lies on the straw and not in it. `under` is how high the straw is at a place, in the frame of the
// horse. Each leg is turned as a whole about the joint it hangs on, until knee, fetlock, hoof and what is between them are
// out. `kept` remembers how far that was: it goes there by the share `k` in one step, so that no leg ever jumps.
export function bedded(p:Pose,under:(x:number,z:number)=>number,kept:T.Quaternion[],k:number):Pose{
 const up=V(0,1,0),q=new T.Quaternion(),half=V()
 for(let i=0;i<4;i++){
  const root=p.points[i][0],line=p.points[i].map(v=>v.clone()),all=new T.Quaternion()
  for(let round=0;round<5;round++){
   let need=0;const at=V()
   for(let j=1;j<5;j++)for(const u of j>1?[.5,1]:[1]){half.copy(line[j-1]).lerp(line[j],u);const r=u<1?.5*(thick[j-1]+thick[j-2]):thick[j-1],low=under(half.x,half.z)+r-half.y;if(low>need){need=low;at.copy(half)}}
   if(need<.002)break
   const d=at.sub(root),far=max(.25,Math.hypot(d.x,d.z)),axis=d.setY(0).cross(up);if(axis.lengthSq()<1e-4)break
   q.setFromAxisAngle(axis.normalize(),min(.35,need/far));all.premultiply(q);for(let j=1;j<5;j++)line[j].sub(root).applyQuaternion(q).add(root)
  }
  // Never more than a third of a right angle: a leg that would have to go further is under him, and there it stays.
  const far=all.angleTo(new T.Quaternion());if(far>.5)all.slerp(new T.Quaternion(),1-.5/far)
  kept[i].slerp(all,k);const m=new T.Matrix4().makeTranslation(root.x,root.y,root.z).multiply(new T.Matrix4().makeRotationFromQuaternion(kept[i])).multiply(new T.Matrix4().makeTranslation(-root.x,-root.y,-root.z))
  for(const l of p.limbs[i])l.premultiply(m);p.soles[i].premultiply(m);for(let j=1;j<5;j++)p.points[i][j].applyMatrix4(m)
 }
 return p
}
