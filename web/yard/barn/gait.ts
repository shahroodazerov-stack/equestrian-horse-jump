// A walk in hand. Four beats, near hind, near fore, off hind, off fore. Where
// every foot stands follows from the way that lies behind the horse and from
// nothing else, so it can stop anywhere and be drawn again.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {bearingToe} from '../../hoof'
import {ease,type Foot} from '../loose'

const {PI,sin,cos,atan2,floor}=Math
type Gait={stride:number,beat:number[],down:number,stood:number,lift:number[],flex:number[],heel:number,rise:number,roll:number,side:number,nod:number,turn:number}
export const gait:Gait={
 stride:1.64,                       // metres from one print of a foot to its next
 beat:[0,.25,.5,.75],               // when each foot lands, as a share of the stride
 down:.66,stood:.75,                // share of the stride a foot is on the ground, walking and about to stand
 lift:[.075,.095],flex:[.86,1.02],  // height of the toe and bend of the fetlock in the air, hind and fore
 heel:.14,                          // the heel comes up over the last part of the stance
 rise:.016,roll:.022,side:.018,nod:.019,turn:.020
}
// A trot, near hind with off fore, and a moment in the air between the pairs.
export const trot:Gait={stride:2.55,beat:[0,.5,.5,0],down:.42,stood:.42,lift:[.13,.16],flex:[1.02,1.30],heel:.10,rise:.036,roll:.012,side:.008,nod:.010,turn:.008}
export type Track=ReturnType<typeof track>
// A way over the ground through some points, measured in metres.
export function track(points:[number,number][]){
 const c=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)),false,'centripetal');c.arcLengthDivisions=600
 const length=c.getLength(),first=c.getTangentAt(0),last=c.getTangentAt(1)
 // Before the start and behind the end it goes on straight ahead.
 const at=(s:number)=>{const u=clip(s/length),over=s<0?s:s>length?s-length:0,p=c.getPointAt(u),d=over<0?first:last;if(over)p.addScaledVector(d,over);return p}
 // The horse is longer than a point, so it turns before and after the bend.
 const heading=(s:number)=>{const a=at(s+.75),b=at(s-.75);return atan2(-(a.z-b.z),a.x-b.x)}
 return {length,at,heading}
}
// The nearest place ahead where all four feet are on the ground.
export const halt=(s:number)=>Math.ceil(s/(gait.stride/4)-1e-6)*gait.stride/4
const swing=(u:number)=>{const x=clip(u);return x*x*x*(x*(6*x-15)+10)*.45+ease(x)*.55}
// `going` is 0 for a horse that stands and 1 for a walk at full speed.
export function walk(way:Track,s:number,going:number,square=0,g_:Gait=gait):{feet:[Foot,Foot,Foot,Foot],sway:[number,number,number,number,number,number],place:T.Vector3,heading:number}{
 const {stride,beat}=g_,down=mix(g_.stood,g_.down,ease(going*2.2)),place=way.at(s),heading=way.heading(s)
 const print=(k:number,n:number)=>{
  // The foot lands under the place where the body will be half a stance later.
  const m=(n+beat[k]+g_.stood/2)*stride,p=way.at(m),h=way.heading(m),fore=k%2===1,x=(fore?.699:-.710)+bearingToe,z=(k<2?-1:1)*(fore?.118:.108)
  return {at:V(p.x+x*cos(h)+z*sin(h),0,p.z-x*sin(h)+z*cos(h)),yaw:h}
 }
 const feet=[0,1,2,3].map(k=>{
  const fore=k%2===1,u=s/stride-beat[k],n=floor(u),f=u-n,a=print(k,n)
  if(f<=down){
   // It rolls over the toe before it leaves.
   const late=ease((f-down+g_.heel)/g_.heel)*ease(going*2);return {at:a.at,flex:.38*late,yaw:a.yaw}
  }
  const v=(f-down)/(1-down),b=print(k,n+1),e=swing(v),up=sin(PI*Math.pow(v,.80)),g=ease(going*2)
  return {at:a.at.clone().lerp(b.at,e).setY(g_.lift[+fore]*up*up*(.35+.65*g)),flex:mix(.38*g,0,ease(v*1.05))+g_.flex[+fore]*sin(PI*Math.pow(v,.72))*(.4+.6*g)-.10*g*ease((v-.72)/.16)*(1-ease((v-.9)/.1)),yaw:a.yaw+atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))*e}
 }) as [Foot,Foot,Foot,Foot]
 // A horse that stands for a while puts its feet under itself, one by one.
 if(square>0)for(const [n,k] of [1,2,3,0].entries()){
  const u=clip(square*4-n),fore=k%2===1,x=(fore?.699:-.710)+bearingToe,z=(k<2?-1:1)*(fore?.150:.145),f=feet[k],e=swing(u),up=sin(PI*u)
  f.at.lerp(V(place.x+x*cos(heading)+z*sin(heading),0,place.z-x*sin(heading)+z*cos(heading)),e).setY(f.at.y*(1-e)+.045*up);f.yaw+=atan2(sin(heading-f.yaw),cos(heading-f.yaw))*e;f.flex=f.flex*(1-e)+.5*up
 }
 const w=2*PI*s/stride,g=going
 return {feet,place,heading,sway:[.006*g*sin(2*w+.4),g_.rise*g*cos(2*w-.9)-.006*g,g_.side*g*sin(w+.5),g_.roll*g*sin(w+.2),g_.nod*g*sin(2*w+.9),g_.turn*g*sin(w+1.9)]}
}
