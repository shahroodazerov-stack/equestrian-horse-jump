// How a leg fits on a saddled horse: the shape of the horse's side with cloth and flap,
// what the calf gives when it lies on it, and how much room each rider's leg needs.
import type {BufferGeometry} from 'three'
import type {Vector3} from 'three'
import {V,clip,mix} from '../mesh'
import {bendJoint} from './joints'

// ---- The side of the horse -------------------------------------------------------
// Millimetres from the middle to the outside of horse, cloth and flap, as the knots of a
// smooth surface, every 6 cm. Columns run from 10 cm behind to the front, rows from below
// the girth up to the seat. All of it goes with the ribs (joint Spine). It is read from
// public/horse and held to it by tests/people/seat.test.ts, which prints a new table
// when TABLE=1 is set.
const X0=-.04,Y0=1.08,STEP=.06
const side=[
 [306,281,257,233,222,220,219,233,250],
 [332,328,323,305,291,275,258,268,259],
 [354,354,343,331,312,310,294,282,263],
 [357,348,343,328,332,331,315,290,269],
 [345,345,336,325,340,312,306,297,282],
 [324,329,308,313,310,296,293,285,284],
 [300,306,279,295,281,278,276,273,276],
 [268,261,247,258,253,248,240,250,253],
 [240,233,244,241,228,222,219,211,206],
 [223,206,183,167,183,179,177,175,143],
 [193,154,105,60,51,95,111,99,64],
 [149,131,125,101,47,37,40,12,-20]
]
const rows=side.length,cols=side[0].length
export const knots={x0:X0,y0:Y0,step:STEP,rows,cols}
// Metres from the middle of the horse to its outside at this length and height.
export function flank(x:number,y:number){
 const u=clip((x-X0)/STEP+1,1,cols-2.001),v=clip((y-Y0)/STEP+1,1,rows-2.001),i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
 const w=(q:number)=>[(1-q)**3/6,(3*q**3-6*q*q+4)/6,(-3*q**3+3*q*q+3*q+1)/6,q**3/6],a=w(s),b=w(t)
 let sum=0
 for(let m=0;m<4;m++)for(let n=0;n<4;n++)sum+=side[j-1+m][i-1+n]*a[n]*b[m]
 return sum*.001
}

// ---- The leg ---------------------------------------------------------------------
type P3=readonly [number,number,number]
export type Bones=Readonly<Record<`${'hip_'|'knee'|'ankle'}${'L'|'R'}`,P3>>
// A leg that lies on a horse is flat on the inside. The bodies were made standing free,
// with round thighs and calves that would keep the knee off the saddle. Metres from the
// bone to the inside, in ten steps from hip to knee and from knee to ankle. What is
// rounder is pressed flat, softly from three fifths on.
const flat={thigh:[.094,.084,.074,.067,.061,.056,.052,.049,.048,.052],shin:[.052,.045,.041,.039,.037,.036,.035,.035,.040,.045]}
const upTo=(a:number[],t:number)=>{const u=clip(t*10-.5,0,8.999),i=Math.floor(u);return a[i]+(a[i+1]-a[i])*(u-i)}
const minus=(a:P3,b:P3):P3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a:P3,b:P3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Once for each rider, when the model is loaded.
export function pressLeg(parts:Iterable<BufferGeometry>,bones:Bones){
 for(const g of parts){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const v:P3=[p.getX(i),p.getY(i),p.getZ(i)],right=v[2]>0,out=right?1:-1
   const [H,K,A]=right?[bones.hip_R,bones.kneeR,bones.ankleR]:[bones.hip_L,bones.kneeL,bones.ankleL]
   let z=v[2]
   for(const [from,to,most,start] of [[H,K,flat.thigh,.12],[K,A,flat.shin,-.05]] as const){
    const d=minus(to,from),t=dot(minus(v,from),d)/dot(d,d)
    if(t<=start||t>=1.02)continue
    const inside=(from[2]+t*d[2]-z)*out,limit=upTo(most,t),soft=.6*limit
    if(inside<=soft||inside>.13)continue
    const now=soft+(limit-soft)*(1-Math.exp((soft-inside)/(limit-soft)))
    z+=out*(inside-now)*clip((t-start)/.14)*clip((1.02-t)/.10)
   }
   p.setZ(i,z)
  }
  p.needsUpdate=true
 }
}
// Metres from the bone to the inside of breeches or boot, at the places that touch saddle
// and horse: t of the way down, and how far under the thigh or behind the shin.
type Spot={at:number,off:number,inside:number}
export type Room={thigh:Spot[],shin:Spot[]}
export function roomOf(parts:Iterable<BufferGeometry>,bones:Bones):Room{
 const spots=(at:number[],off:number[]):Spot[]=>at.flatMap(at=>off.map(off=>({at,off,inside:0})))
 const room:Room={thigh:spots([.5,.65,.8,.95],[-.012,.026]),shin:spots([.15,.3,.45,.6,.75],[-.005,.028])}
 for(const g of parts){
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const v:P3=[p.getX(i),p.getY(i),p.getZ(i)];if(v[2]<.05)continue
   for(const [from,to,list] of [[bones.hip_R,bones.kneeR,room.thigh],[bones.kneeR,bones.ankleR,room.shin]] as const){
    const d=minus(to,from),w=minus(v,from),t=dot(w,d)/dot(d,d);if(t<0||t>1)continue
    // Seen from the side: across the bone, below the thigh and behind the shin.
    const across=(w[0]*d[1]-w[1]*d[0])/Math.hypot(d[0],d[1]),inside=from[2]+t*d[2]-v[2]
    for(const s of list)if(Math.abs(t-s.at)<.05&&Math.abs(across-s.off)<.016)s.inside=Math.max(s.inside,inside)
   }
  }
 }
 return room
}

// ---- Leg on horse ----------------------------------------------------------------
// How far cloth, leather and flesh give: much under the thigh, which is soft, a little
// under the calf, not at all under the bones of the knee.
const PRESS={thigh:(at:number)=>mix(.024,-.014,clip((at-.5)/.35)),shin:()=>.014},most=(a:number,b:number)=>.5*(a+b+Math.sqrt((a-b)**2+.00006))
// Where the knee has to lie, in metres from the middle, so that thigh and knee are on the
// saddle and the calf below on the horse. All in the frame of the ribs, for the right leg:
// the hip, the knee as it is now and the ankle.
// more: how much deeper a calf goes in that is used, for flesh and ribs both give.
export function kneeOn(room:Room,hip:P3,knee:P3,foot:P3,more=0){
 let z=-1
 const press=(from:P3,to:P3,list:Spot[],give:(at:number)=>number,down:boolean)=>{
  const dx=to[0]-from[0],dy=to[1]-from[1],n=Math.hypot(dx,dy)
  for(const {at,off,inside} of list){
   const need=flank(from[0]+dx*at+off*dy/n,from[1]+dy*at-off*dx/n)+inside-give(at)
   z=most(z,down?(need-to[2]*at)/(1-at):(need-from[2]*(1-at))/at)
  }
 }
 press(hip,knee,room.thigh,PRESS.thigh,false);const saddle=z
 press(knee,foot,room.shin,()=>PRESS.shin()+more,true)
 return {z,saddle}
}
// The knee between hip and ankle. Each turn of the loop brings it closer to where the
// leg asks for it. lift says how far the calf keeps it off the saddle, and short how far
// leg and joint are from reaching that place. snug: a knee that holds on closes by this.
export type Lengths={thigh:number,shin:number,hip:number}
const forward=V(0,0,1)
export function kneeOf(room:Room,leg:Lengths,hip:Vector3,foot:Vector3,turns=4,follow?:(lift:number)=>void,more=0,snug=0){
 let wide=.285,knee=V(),lift=0
 for(let i=0;i<turns;i++){
  knee=bendJoint(hip,foot,leg.thigh,leg.shin,1,V(.21,1.365,wide),forward)
  const on=kneeOn(room,[hip.x,hip.y,hip.z],[knee.x,knee.y,knee.z],[foot.x,foot.y,foot.z],more)
  wide=on.z-snug;lift=on.z-on.saddle;follow?.(lift)
 }
 return {knee,lift,short:wide-knee.z}
}
// The iron hangs where the leather leaves the horse's side. The ankle must be so far out
// that knee and calf can both touch: with a wide horse the lower leg points outwards a
// little. Height as before: the leather is as long as the leg asks for in this seat.
// By mode: show jumping, dressage, cross-country. Every other mode, such as a speed class
// or a jump-off (3), is ridden in the show jumper's length.
const share=[.80,.945,.79]
export function ironOf(room:Room,leg:Lengths,mode:number,x:number,seat:readonly [number,number]):[number,number,number]{
 const whole=leg.thigh+leg.shin
 let z=.35,y=1.15
 for(;z<.44;z+=.002){
  y=seat[1]+.008-Math.sqrt((whole*(share[mode]??share[0]))**2-(x-seat[0])**2-(z-leg.hip)**2)
  const {lift,short}=kneeOf(room,leg,V(seat[0],seat[1]+.01,leg.hip),V(x,y,z),6)
  if(lift<.010&&short<.006)break
 }
 return [x,y,z]
}
