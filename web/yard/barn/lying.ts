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
import {ease,type Pose} from '../loose'

const {PI,sin,max,atan2}=Math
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
  // Where the foot stands once it carries: ahead of the shoulder while the horse sits.
  let want=f.at.map(p=>V(...p)),foot:T.Matrix4|undefined,planted:T.Matrix4|undefined
  if(on>0){
   const x=fore?mix(.36,.02,ease(s.front)):mix(.30,0,ease(s.rear)),flex=(1-on)*.9
   planted=new T.Matrix4().makeTranslation(D.x+bearingToe+x+s.ahead,.02+.09*sin(PI*on)*(1-up),D.z*(fore?1.05:1)).multiply(new T.Matrix4().makeRotationZ(-flex)).multiply(new T.Matrix4().makeTranslation(-bearingToe-D.x,0,-D.z))
   const {points:p}=placeLeg(i,body,planted,flex*.55),stands=[p[1],p[2],p[3],D.clone().applyMatrix4(planted)]
   want=want.map((v,j)=>v.lerp(stands[j],on));root.lerp(p[0],on);foot=planted
  }
  for(let j=0;j<4;j++){const last=line[j],d=want[j].clone().sub(last);if(d.lengthSq()<1e-8)d.set(0,-1,0);line.push(last.clone().addScaledVector(d.normalize(),long[j]))}
  const all:T.Matrix4[]=[]
  for(let j=0;j<4;j++){
   const d=line[j+1].clone().sub(line[j]).normalize(),n=V(...f.out[j]).normalize().lerp(side,on);n.addScaledVector(d,-n.dot(d)).normalize().multiplyScalar(own)
   const rest=bind[j+1].clone().sub(bind[j]);rest.normalize();const zz=z.clone().addScaledVector(rest,-rest.dot(z)).normalize()
   const m=basis(d,n).multiply(basis(rest,zz).transpose());m.setPosition(line[j+1].clone().sub(bind[j+1].clone().applyMatrix4(m)));all.push(m)
  }
  if(foot&&on>.5){const a=new T.Quaternion().setFromRotationMatrix(all[3]).slerp(new T.Quaternion().setFromRotationMatrix(planted!),ease((on-.5)*2));all[3]=new T.Matrix4().compose(V(),a,V(1,1,1));all[3].setPosition(line[3].clone().sub(C.clone().applyMatrix4(all[3])));line[4].copy(D).applyMatrix4(all[3])}
  limbs.push(all);points.push(line);shoulders.push(line[0].clone());soles.push(all[3].clone().multiply(new T.Matrix4().makeTranslation(D.x,0,D.z)))
 }
 void clip
 return {trunk,hips,limbs,shoulders,soles,points,pitch,roll,yaw:0}
}
