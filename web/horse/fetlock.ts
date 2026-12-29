// The fetlock is a spring. In every stance it sinks: the pastern lies down over the coffin
// joint while the hoof stays flat, and comes up again as the weight goes. With pastern and
// hoof as one bone a horse walks on stilts. limber() in rig-bend.ts gives each leg a joint
// more, Pastern, and here is how far it lies down: a damped spring under the load of this
// foot. Everything comes from the state and from how much of its stance the foot has
// behind it, so a replay, a seek and a step back show the same horse. Beside measured
// horses: docs/gaits.md, "The fetlocks".
import {Matrix4,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {landmarks} from '../anatomy'
import {AFTER} from '../jump/landing'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},pi=Math.PI
// The coffin joint, deep in the hoof. The pastern turns about it.
export const coffin=(fore:boolean)=>new Vector3(fore?.680:-.728,.066,0)
// Response of a damped spring to a load n half waves long over the stance, from rest. u is
// the share of the stance, the spring swings 11 radians in one, damping .38 of critical.
const w=11,z=.38,wd=w*Math.sqrt(1-z*z)
function wave(n:number,u:number){
 if(u<=0)return 0
 const o=n*pi,d=w*w-o*o,g=2*z*w*o,k=w*w/(d*d+g*g),s=k*d,c=-k*g
 return s*Math.sin(o*u)+c*Math.cos(o*u)+Math.exp(-z*w*u)*(-c*Math.cos(wd*u)+(-s*o-z*w*c)/wd*Math.sin(wd*u))
}
const under=(n:number,u:number)=>wave(n,u)-Math.cos(n*pi)*wave(n,u-1)
// Share of the whole yield at this moment. The load of a trot or canter is one hill, a
// little steeper in front: most at half of the stance. That of a walk is broad and has two
// tops [D]. The first foot of a landing takes the blow at once.
export const sprung=(u:number,walk=0,blow=false)=>blow?(under(1,u)+.55*under(2,u))/1.568:
 (under(1,u)+mix(.16,.05,walk)*under(2,u)+(walk?.20*walk*under(3,u):0))/mix(1.188,1.091,walk)
// How far a pastern lies down, in radians, under so many times the weight of the horse more
// than it carries in a square halt. It gets stiffer the farther it goes.
export const givesBy=(more:number)=>more<=0?0:.90*(1-Math.exp(-((more/1.08)**1.52)))
// The most a foot carries in its stance, in weights of the horse: the shorter it stands, down to that of a gallop, the
// more. In front there is 57 % of him, and a rider is an eighth more. At the canter the trailing one of a pair takes more.
export const carries=(fore:boolean,duty:number,walk:number,canter:number,leading:boolean)=>
 1.12*pi/2*(fore?.285:.215)/Math.max(.29,duty)*(1-.12*walk)*(1+canter*(leading?-.10:.15))
// How much too short this leg is getting to stand flat on this spot, 0 to 1. trunk carries its top, toe is
// the middle of the hoof. Then the heel comes up sooner and the pastern stays up, or the shoulder has to give what is missing.
const tops=[0,1,2,3].map(i=>{const [H,A,B,C]=landmarks(i);return {H,C,far:H.distanceTo(A)+A.distanceTo(B)+B.distanceTo(C)}}),top=new Vector3()
export function short(i:number,trunk:Matrix4,toe:Vector3){
 const {H,C,far}=tops[i],home=i%2?.699:-.710;top.copy(H).applyMatrix4(trunk)
 return smooth((Math.hypot(toe.x+C.x-home-top.x,toe.y+C.y-top.y,toe.z-top.z)-far+.05)/.12)
}
export type Step={fore:boolean,leading:boolean,x:number,high:number,tip:number,speed:number,stride:number,duty:number,walk:number,canter:number,turn:number,
 short:number,since:number,fall:number,after:number,push:number,soft:number,home:number,core:number,apart?:boolean,left?:number}
// Radians by which this pastern lies lower than in the standing horse. x is where the foot
// is, since the time from the first touch of a landing, fall how fast he came down, apart whether the
// second forefoot comes down later than in the core (jump/landing.ts).
// The blow of a landing runs out in a tenth of a second, and the stance of a stride comes in for it. Until that was so one took the place of the other
// in a tick: the pastern lay down by 23 degrees under a hoof that was on its way forward, and the knee was thrown back by four centimetres.
export function lying(o:Step){
 if(!o.apart||!o.fore||o.fall<=0||o.since<.18||o.since>.28)return lain(o)
 return mix(lain({...o,since:Math.min(o.since,.269)}),lain({...o,fall:0}),smooth((o.since-.18)/.10))
}
function lain(o:Step){
 // Who takes a foot away in the middle of its stance has the pastern still lying down. It got up within a tick, and the fetlock flew: it takes its time now.
 const {fore,leading,speed}=o,held=smooth(1-o.high/(o.apart?o.fore?.20:.35:.10))*smooth(1.12-Math.abs(o.tip)/.75)
 if(held<=0)return 0
 const rest=fore?.285:.215
 // Low over the ground on its way forward a hoof carries nothing. It lets go where it left the ground, over the next fifteen centimetres, and
 // takes hold again in the last three before it stands. left: ticks since it left it. In a short stride it is picked up with all his weight still on it, and the pastern
 // sprang up within two of them.
 const bears=o.apart&&fore?held*(1-smooth((o.left??99)/7)*smooth(o.high/.028)*smooth((o.x-o.home+.5*Math.max(.30,Math.min(1.40,o.stride*o.duty)))/.15)):held
 let u,most;const blow=fore&&o.fall>0&&o.since<.27
 if(blow){
  // The first forefoot takes most of the fall and leaves the ground soon, the second takes over.
  // How far he goes over it and when it comes down depends on the riding: the oldest one takes
  // the first foot up again after a twentieth of a second, and then the second has most of it.
  const old=o.core<22,far=!leading?old?.36:.72:old?1.22:o.core<25?1.10:.80,go=Math.max(3.5,speed)
  u=(o.since-(leading&&!old?o.apart?AFTER:.026:0))*go/far
  most=(leading?old?.62:o.core<25?.52:.48:old?.36:o.core<25?.70:.54)*o.fall*(1+.12*o.soft)
 }else{
  // Where the core puts it down and takes it up again: the length of the contact lies about home.
  const reach=Math.max(.30,Math.min(1.40,o.stride*o.duty))
  u=(o.home+.5*reach-o.x)/reach
  most=(carries(fore,o.duty,o.walk,o.canter,leading)*Math.hypot(1,speed*o.turn/9.81)-rest)*(fore?1:1.25)*smooth((Math.abs(speed)-.16)/1.22)*(1+.25*o.soft)
  // The hind feet come down after a fence last and least, with more in them than in a stride.
  // In front of one both of them throw him up.
  if(!fore&&most>0)most+=.12*o.after*(1-smooth((o.since-.28)/.30))+.45*o.push
 }
 return bears*(1-.5*o.short)*givesBy(most)*sprung(u,o.walk,blow)
}
// The core goes from one gait into the next in one tick, and with it the length of the contact. The
// pastern keeps what it had for a third of a second: share is how much of each gait is still in him (gait-change.ts).
const steps=(gait:number,v:number)=>v/(gait===1?.78*(.5+.33*v):gait===2?1.32*(.65+.106*v):1.77)
export function lyingIn(share:readonly number[],gait:number,duties:(gait:number,fore:boolean)=>number,o:Step){
 let sum=0
 share.forEach((k,g)=>{if(k&&g)sum+=k*lying(g===gait?o:{...o,stride:steps(g,o.speed),duty:duties(g,o.fore),walk:Number(g===1),canter:Number(g===3)})})
 return sum
}
// The pastern in the frame of the horse: the hoof stays, the pastern turns about the coffin joint.
export function pastern(foot:Matrix4,fore:boolean,angle:number,side:number){
 const c=coffin(fore).setZ(side),m=new Matrix4().makeRotationZ(angle)
 return m.setPosition(c.clone().sub(c.applyMatrix4(m))).premultiply(foot)
}
