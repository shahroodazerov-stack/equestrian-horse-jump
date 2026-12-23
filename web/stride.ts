// Where the horse will leave the ground, worked out from the same figures as
// the simulation (launch in sim/ride.cpp), so that the marks on the grass and
// the marks out of ten agree with what the horse really does.
import type {Course,Gate} from '../content/courses'
import {St} from '../content/ride-events'
import {Dev} from './ride/core'

// Metres from the front rail to the point of take-off at this speed.
export function takeOff(g:Gate,speed:number,align=1){
 const flight=g.k===2||g.k===6?.87+.03*g.l:.79+.208*(g.h-.8)+.041*g.l
 return Math.max(1.66,speed*flight*.496-g.l*.5/align)
}
// An aid given within half a second of take-off gets the full push.
export const inTime=.54
// From revision 22 on the state tells more: the horse counts his own strides.
// A buffer of the picture is always long, so its length says nothing. The ground
// under a horse of the new riding always has some hold.
export const counts=(s:Float32Array)=>s[St.Grip]>0
// The fence the horse is running to: metres and strides left to take-off, and
// whether an aid given now would be on time.
export type Approach={index:number,left:number,strides:number,zone:number,ready:boolean,last:boolean}
export function approach(c:Course,s:Float32Array):Approach|undefined{
 const i=s[20]
 if(counts(s)){
  if(s[19]>=0||i<0||s[St.Left]<0)return
  const left=s[21]-s[Dev.Spot],zone=.4*s[4]
  return {index:i,left,strides:s[St.Left],zone,ready:left<=zone&&left>-.13,last:s[24]===i}
 }
 if(c.mode===1||s[19]>=0||i<0||s[6]<2||s[4]<2)return
 const g=c.g[i],align=Math.max(.5,Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1])
 const left=s[21]-takeOff(g,s[4],align),zone=inTime*s[4]
 return {index:i,left,strides:left/Math.max(s[9],1),zone,ready:left<=zone&&left>-.13,last:s[24]===i}
}
// The impulsion that this fence asks for, from 0 to 1, and how full the canter
// is for it. Always enough before revision 22, which knew no impulsion. Over
// rails it never says quite enough: who lets go of leg and hand two strides out
// changes the canter, and with it the distance. So the prompt stays until the
// one for the jump comes.
export const asks=(g:Gate)=>g.k===1?Math.min(.95,Math.max(.4,.55+.9*(g.h-1))):0
export const power=(g:Gate,s:Float32Array)=>counts(s)&&g.k===1?Math.min(.99,s[St.Impulsion]/asks(g)):1
// Pace for the canter of each build, in metres a second.
export const canter=(horse:number)=>6*[1,1.074,.943][horse]
// An aid given a stride too soon would lapse before the spot and the horse
// would stop. Carry it there instead. He jumps, with the weak push of an early
// aid, so the mistake costs a rail and not a refusal. Expert rides without.
export function carried(){
 let held=false
 return (c:Course,s:Float32Array,actions:number)=>{
  if(counts(s))return actions // he remembers the aid himself
  const a=approach(c,s)
  if(!a||!a.last){held=false;return actions}
  if(actions&8)held=a.left>.98*s[4]&&a.strides<6
  if(held&&a.left<=.9*s[4]){held=false;return actions|8}
  return actions
 }
}
