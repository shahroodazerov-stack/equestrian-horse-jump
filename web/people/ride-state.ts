// The back and the arms of the rider say how the horse goes. He fills the middle of the screen
// for the whole ride, so whoever plays reads the horse here before he reads it in the horse.
// From version 25 of the riding on the state knows it (Frame, Forehand, Hang, Against, Flow in
// content/ride-events.ts). Everything is a function of that state at one moment and remembers
// nothing. What the player does himself lies on top: ride-aids.ts.
//
// What a trainer sees from the middle of the school:
//  forehand  once a stride, as the forefeet come down, the neck takes the rider down onto his hands:
//            arms straight, shoulders in front, a finger of air under the seat. Then he takes himself back
//  against   shoulders back and up to the ears, elbows out and drawn, and where a soft hand followed
//            there is a short hard jolt in the arms, sometimes in the left and sometimes in the right
//  strung    a round back that pushes, hands apart that look for the mouth, and a lower leg that
//            has something to say in every stride
//  hang      he sits against it: hips to the outside, that shoulder down, and the helmet, which stays
//            upright, is no longer over the spine
//  collected tall, shoulders low and open, elbows at the ribs, fists side by side, a long closed leg
//            and a loin that takes all of the swing
//  flow      the back swings, and arms, legs and head are as if nobody rode
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import {rhythm} from '../horse/aids'
const {sin,cos,exp,abs,sign,max,PI}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Metres and radians on top of the seat of the gait. Forward, up and right are above nought.
export type Bearing={
 pelvis:number,chest:number,ahead:number,lift:number,head:number
 across:number,hips:number,sway:number,face:number,neck:number // hips to one side and lower there, one shoulder lower, the helmet over to it
 shoulders:[number,number]                        // forward, up
 foot:[number,number,number][],sole:number        // each foot forward, up, out; heel down
 hand:[number,number,number][],elbow:number[]     // each hand forward, up, away from the other; elbows out
 quiet:number,swing:number,rails:number           // what is left of the life in arms and calves, how far the hips go, how much of the bound the neck takes
}
// How much of each there is, 0 to 1, hang with its side. A horse that is ridden well still hangs by a half and is
// a little long now and then: that shows in him and not yet in the rider. Out of the saddle there is no back to read. The horse reads the same numbers in web/horse/aids.ts, so
// both of them show one thing. One who fights the hand is hollow and not long.
export type Bears={heavy:number,against:number,long:number,round:number,hang:number,flow:number}
export function bearsOf(s:Float32Array,free:number,events?:Parameters<typeof rhythm>[1]):Bears{
 const w=free*smooth((s[4]-.4)/2.4),against=smooth(s[St.Against]*1.05),f=s[St.Frame],g=s[St.Hang],sits=1-.85*smooth(s[St.Weight]*1.3)
 return {heavy:w*sits*smooth((s[St.Forehand]-.08)/.70)*(1-.6*against),against:w*against,long:w*sits*smooth((.33-f)/.25)*(1-.9*against),round:w*smooth((f-.56)/.32)*(1-against),
  hang:w*sign(g)*smooth((abs(g)-.585)/.32),flow:w*smooth(rhythm(s,events)*1.1)*(1-against)}
}
// A bell that comes once in every turn of the stride: at is its place, narrow how short it is.
const once=(phase:number,at:number,narrow:number)=>exp(narrow*(cos(phase-2*PI*at)-1))
export function bearingOf(b:Bears,phase:number,canter:number,t:number,who:number):Bearing{
 const {heavy:h,against:x,long:l,round:r,hang:g,flow:f}=b,go=.35+.65*canter
 // The forehand comes down at .60 to .75 of the stride. He is late to get back up.
 const tug=go*(.72*once(phase,.70,2.6)+.40*once(phase,.84,2.2)),back_=go*once(phase,.18,2)
 // No two jolts are alike and neither is the hand they come in.
 const mood=sin(3.7*t+who)+.6*sin(6.1*t+2),jolt=[0,1].map(i=>go*(once(phase,.30+.03*i,14)*(.75+.35*(i?mood:-mood))+.55*once(phase,.74-.03*i,16)*(.6+.3*mood)))
 const both=.5*(jolt[0]+jolt[1])
 // The lower leg of one who drives: out, and home with a knock, as the hind legs are to come.
 const kick=go*once(phase,.12,5),open=go*once(phase,.90,4),shove=go*cos(phase-2*PI*.45)
 const side=sign(g)||1,a=abs(g)
 return {
  pelvis:h*(.03+.15*tug-.05*back_)+x*(-.04+.04*both)+l*(-.16+.07*shove)-.035*r+.026*r*go*sin(phase-.7),
  chest:h*(.11+.31*tug-.08*back_)+x*(-.11+.12*both)+l*(.15-.05*shove)-.095*r-.02*f,
  ahead:h*(-.004+.018*tug)-.012*x+l*(-.014+.012*shove)+.006*r,
  lift:h*(.006+.022*tug)-.004*x-.006*l,
  head:h*(-.06-.14*tug)+x*(.03+.10*both)+l*.10-.02*r,
  across:-.046*g,hips:-.075*g,sway:-.185*g,face:.15*g,neck:.034*g,
  shoulders:[h*(.020+.050*tug)+x*(-.030+.030*both)+.016*l-.022*r,h*(-.004-.016*tug)+.026*x-.012*l-.022*r],
  foot:[-1,1].map(k=>[h*(.030+.018*tug)+.050*x-l*(.012+.050*kick)-.024*r,-.012*r+.006*l*kick,l*(.006+.034*open-.012*kick)-.010*r+.012*a*(k*side<0?1:0)] as [number,number,number]),
  sole:.06*h*tug+.08*x-l*(.05+.09*kick)+.07*r,
  hand:[-1,1].map((k,i)=>[h*(.050+.085*tug)+x*(.046+.074*jolt[i])+l*(.004+.018*go*sin(phase+PI*i+.6))+.020*r,h*(-.018-.030*tug)+x*(.030-.022*jolt[i])+l*(-.012+.012*go*cos(phase+PI*i))+.022*r,
   .012*h+.018*x+l*(.040+.016*go*sin(2*phase+PI*i))-.020*r+.02*a*(k*side<0?1:0)] as [number,number,number]),
  elbow:[-1,1].map((k,i)=>h*(-.020-.012*tug)+x*(.020-.020*jolt[i])+l*(.046+.016*go*sin(phase+PI*i))-.034*r-.012*f+.030*a*(k*side<0?1:-.4)),
  quiet:(1-.75*f)*(1-.5*r)*(1-.6*x),swing:1+.14*f+.04*r-.45*x-.15*h,rails:.10*f+.08*r
 }
}
// From version 26 on the back has to say it at a glance: a player sees 130 pixels of it. Nobody is even when a horse
// fights: it takes first the one hand, then the other, and that shoulder comes along while he sits down on
// it. In flow he is lighter and his hips go with the back of the horse.
export function louder(p:Bearing,b:Bears,phase:number,canter:number,t:number):Bearing{
 const {against:x,heavy:h,long:l,round:r,flow:f}=b,go=.35+.65*canter,which=sin(2.3*t)+.5*sin(3.9*t+1),rip=go*once(phase,.32,5),side=which/(.35+abs(which))
 p.sway+=x*side*(.085+.105*rip);p.chest+=x*(-.05+.16*rip);p.pelvis-=.05*x;p.head+=x*.05*rip;p.shoulders[1]+=.012*x;p.across-=.020*x*side
 for(const i of [0,1]){const k=i?1:-1,his=max(0,k*side);p.elbow[i]+=x*(.022+.030*his+.040*his*rip);p.hand[i][0]+=x*(.020*his+.040*his*rip)}
 p.chest+=.05*h*go*once(phase,.70,2.6);p.shoulders[1]-=.010*h
 for(const i of [0,1])p.elbow[i]+=.018*l-.008*r
 p.shoulders[1]-=.012*l;p.sway+=l*.030*go*sin(phase+.6);p.swing*=1+.22*f;p.lift+=.010*f*go
 return p
}
