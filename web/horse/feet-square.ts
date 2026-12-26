// He steps his feet together. The core stops all four where they are: after a no, both hind feet lay under his belly and both
// forefeet a metre in front of him, and so he stood for as long as the rider thought it over, braced like a table that slides. No
// horse stands like that for longer than it takes him to breathe out. Then one foot after the other goes back to where it carries him
// best, a forefoot, the hind foot across from it, and the other two.
//
// The core knows nothing of it. The way that a foot has come from its place stays with it, also when he is ridden on: that foot stands on
// the ground, and only as it leaves it for its next step does it give the way back. So no hoof ever slides.
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import type {Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export const since=26
// Metres from the middle of him and from his middle line, in the order of the core: left behind, left in front, right behind, right in front.
const square:readonly (readonly [number,number])[]=[[-.76,-.17],[.69,-.17],[-.80,.17],[.72,.17]]
export const steps={waits:1.5,every:.60,takes:.48,gives:.24}
type Stand={from:number,to:number,feet:number[],way:[number,number][],starts:number[],lifts:number[]}
type Known={stands:Stand[],tick:number,feet:number[],went:number}
const rides=new WeakMap<object,Known>()
// Metres ahead and aside for each foot, how high it is just now (0 to 1), and how far he is at it: seconds since he began and until he is done.
export type Feet={ahead:number[],aside:number[],up:number[],age:number,all:number}
// Which feet have farther to go than a hoof is long, and when each of them does.
function plan(feet:number[]){
 const way=square.map(([x,z],k)=>[x-feet[2*k],z-feet[2*k+1]] as [number,number]),far=way.map(([x,z])=>Math.abs(x)>.12||Math.abs(z)>.08?Math.hypot(x,z):0)
 const first=far[1]>=far[3]?1:3,order=[first,first===1?2:0,4-first,first===1?0:2],starts=[Infinity,Infinity,Infinity,Infinity];let n=0
 for(const k of order)if(far[k])starts[k]=steps.waits+steps.every*n++;else way[k]=[0,0]
 return {way,starts}
}
// How many seconds all four feet have stood still. Backing up he has no pace either, and whoever cannot stand still trod from one foot to the other on top of it.
export const resting=(ride:object,s:Float32Array)=>{const known=rides.get(ride);return known?(s[0]-known.went)/120:9}
// Called for every picture before the pose. ride is anything that stays the same for one ride.
export function squared(ride:object,s:Float32Array,version:number):Feet|undefined{
 if(version<since)return
 let known=rides.get(ride);if(!known)rides.set(ride,known={stands:[],tick:-99,feet:[],went:-9999})
 const tick=s[0],feet=[0,1,2,3].flatMap(k=>[s[48+4*k],s[50+4*k]]),up=[0,1,2,3].map(k=>s[49+4*k]>.006),stands=known.stands
 // Backing up he is in no gait either, but then his feet move.
 const goes=tick-known.tick,on=goes>=0&&goes<=30,moved=on&&feet.some((x,i)=>Math.abs(x-known!.feet[i])>.002*Math.max(1,goes)),still=s[19]<0&&s[6]<1&&s[4]<.05&&!up.includes(true)&&!moved
 if(!still)known.went=tick;else if(tick<known.went)known.went=-9999
 known.tick=tick;known.feet=feet
 let one:Stand|undefined;for(const q of stands)if(tick>=q.from&&tick<q.to+240)one=q
 if(still){
  if(!one||tick>one.to+30){
   // Whoever looks in later sees him as he has stood since then.
   one={from:on?tick:tick-Math.max(0,(version>=30?s[St.Changed]:9)*120),to:tick,feet,...plan(feet),lifts:[Infinity,Infinity,Infinity,Infinity]};stands.push(one);stands.sort((a,b)=>a.from-b.from)
  }else if(tick>one.to){one.to=tick;if((tick-one.from)/120<steps.waits)Object.assign(one,{feet},plan(feet))}
 }else if(one&&on&&tick>one.to)for(let k=0;k<4;k++)if(up[k])one.lifts[k]=Math.min(one.lifts[k],tick)
 if(!one)return
 const went=(one.to-one.from)/120,out:Feet={ahead:[0,0,0,0],aside:[0,0,0,0],up:[0,0,0,0],age:0,all:0},last=Math.max(...one.starts.filter(Number.isFinite),-9);let any=false
 for(let k=0;k<4;k++){
  const starts=one.starts[k],age=(tick-one.from)/120-starts;if(age<=0||starts>went&&tick>one.to)continue
  const u=clip(age/steps.takes),left=1-smooth((tick-one.lifts[k])/120/steps.gives),w=smooth((u-.08)/.80)*left;if(!left)continue
  out.ahead[k]=one.way[k][0]*w;out.aside[k]=one.way[k][1]*w;out.up[k]=u<1?Math.sin(Math.PI*u**.85)**1.6*left:0;any=true
 }
 out.age=(tick-one.from)/120-steps.waits;out.all=last+steps.takes-steps.waits
 return any||last>0&&out.age>-.3&&tick<=one.to?out:undefined
}
// Before a foot leaves the ground his weight is on the other three, and with the last step he lets himself down between them: the neck comes
// down and he breathes out.
export function settles(m:Mood,f:Feet|undefined,w:number){
 if(!f||w<=0)return
 for(let k=0;k<4;k++){
  const over=w*f.up[k];if(!over)continue
  const fore=k%2===1,side=k<2?-1:1;m.aside-=side*(fore?.020:.026)*over
  if(fore){m.bank+=side*.022*over;m.chest-=.008*over;m.neck+=.030*over}else{m.roll+=side*.050*over;m.swing-=side*.016*over;m.tuck+=.02*over}
 }
}
