// Where a horse looks. An eye does not wander: it rests on one thing for a second or two,
// then it is on the next one within a tenth of a second, and it is there before the head.
// The ear on that side goes first, and when the eye has far to go the lid falls once on
// the way. What he looks at: the fence he is ridden to, the place where he will land, what
// his neck is already bent round to, a face or a lens that comes close, and otherwise this
// or that round about him.
//
// The clock is cut into rests of uneven length, and a die with the number of each says what
// it is spent on. Nothing is remembered, so a seek finds the same eye as riding there.
import * as T from 'three'
import {clip} from '../mesh'
import type {Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import type {Mood,Way} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+4.1)*43758.5453;return x-Math.floor(x)}
const EVERY=1.55,LEAP=.085
// Rest n begins here. The beginnings lie unevenly, but never closer than .35 s.
const begins=(n:number,seed:number)=>(n+.77*die(n,seed+.5))*EVERY
export function restAt(t:number,seed:number){let n=Math.floor(t/EVERY);if(begins(n,seed)>t)n--;return {n,age:t-begins(n,seed)}}
// lens: how much a camera beside him interests him at this rest, 0 to 1.
export type Spot={at:T.Vector3,lens:number,tremor:number,up:number}
export type Gaze={now:Spot,was:Spot,gone:number,busy:number,on:boolean,see:(s:Float32Array,t:number,way:Way)=>void}
const spot=():Spot=>({at:new T.Vector3(),lens:0,tremor:0,up:0})
// Half the turn a round eye of this size makes in its socket, across and up.
export const most={across:.36,up:.17}
export function gazing(course?:Course):Gaze{
 const g:Gaze={now:spot(),was:spot(),gone:1,busy:0,on:false,see}
 const put=(to:T.Vector3,s:Float32Array,turn:number,far:number,up:number)=>{const a=s[3]+turn;return to.set(s[1]+Math.sin(a)*far,s[33]+up,-s[2]-Math.cos(a)*far)}
 function choose(o:Spot,n:number,seed:number,s:Float32Array,mood:Readonly<Mood>){
  const a=die(n,seed+11.3),b=die(n,seed+23.9),c=die(n,seed+37.1),speed=s[4],fence=course&&course.mode!==1?course.g[s[24]]:undefined
  o.lens=0;o.tremor=die(n,seed+3.3)*6.28;o.up=0
  // In the air he looks where he will put his feet.
  if(s[19]>=0){put(o.at,s,(b-.5)*.12,7+3*c,.1);return}
  const how=s.length>St.LookHow?s[St.LookHow]:0,seen=how>.05?course?.g[s[St.LookAt]]:undefined
  if(seen){o.at.set(seen.p[0],s[33]+.7,-seen.p[1]);return}
  // The neck is bent round to something: the eyes are on it.
  const bent=mood.bend+mood.face;if(Math.abs(bent)>.07){put(o.at,s,-Math.sign(bent)*(.75+.35*b),14,1.4);return}
  if(fence&&speed>1){
   const dx=fence.p[0]-s[1],dv=fence.p[1]-s[2],far=Math.hypot(dx,dv),ahead=(dx*Math.sin(s[3])+dv*Math.cos(s[3]))/Math.max(.1,far)
   // The nearer it is the less there is beside it. He measures the top rail and the foot of it.
   if(ahead>.2&&far<42&&a<clip(1.25-far/52)){const side=(b-.5)*1.6;o.at.set(fence.p[0]+side*fence.d[1],s[33]+(c>.35?1.05:.15),-(fence.p[1]-side*fence.d[0]));return}
  }
  o.lens=speed<.05?a<.58?1:0:a<.22?.7:0
  // To one side, more ahead than behind. Once in a while back to whoever sits on him or stands
  // at his shoulder.
  const side=b>.5?1:-1,back=c>.86&&speed<4
  put(o.at,s,side*(back?2.2:.22+1.25*c*c),back?2.4:6+20*die(n,seed+51.7),back?1.6:.4+1.5*die(n,seed+63.1))
 }
 function see(s:Float32Array,t:number,way:Way){
  const seed=(way.seed??0)*1.37+.21,{n,age}=restAt(t,seed),mood=way.mood as Mood
  choose(g.now,n,seed,s,mood);choose(g.was,n-1,seed,s,mood)
  g.gone=smooth(age/LEAP);g.on=true;g.busy=clip(s[4]/7)
  // How far the eye has to go this time and how far the next, seen from his forehead.
  const turn=(o:Spot)=>{const x=o.at.x-s[1],z=o.at.z+s[2];return Math.atan2(Math.cos(s[3])*x+Math.sin(s[3])*z,Math.sin(s[3])*x-Math.cos(s[3])*z)}
  if(Object.isFrozen(mood)||!way.follow)return
  const here=turn(g.now),far=Math.abs(here-turn(g.was)),free=s[19]>=0?0:1-smooth(s[36]/.3)
  if(far>.55&&age<.4)mood.lid=Math.max(mood.lid,.9*clip((far-.4)/.6)*smooth((age+.02)/.07)*(1-smooth((age-.09)/.17)))
  // The ear goes there first.
  const soon=begins(n+1,seed)-t,next=soon<.16
  let to=here,on=1
  if(next){const o=ahead_;choose(o,n+1,seed,s,mood);to=turn(o);on=smooth((.16-soon)/.16)}
  else on=1-.6*smooth((age-.5)/.9)
  if(Math.abs(to)>.3){const i=to>0?1:0,w=.42*free*on*(1-.5*g.busy);mood.ears[i]+=w*((Math.abs(to)>1.6?-.8:.75)-mood.ears[i]*.6)}
 }
 return g
}
const ahead_=spot()
