// Where the horse will leave the ground, worked out from the same figures as
// the simulation (launch in sim/ride.cpp), so that the marks on the grass and
// the marks out of ten agree with what the horse really does.
import type {Course,Gate} from '../content/courses'
import {clip} from './mesh'

// Metres from the front rail to the point of take-off at this speed.
export function takeOff(g:Gate,speed:number,align=1){
 const flight=g.k===2||g.k===6?.87+.03*g.l:.79+.208*(g.h-.8)+.041*g.l
 return Math.max(1.66,speed*flight*.496-g.l*.5/align)
}
// An aid given within half a second of take-off gets the full push.
export const inTime=.54
export type Approach={index:number,left:number,strides:number,zone:number,ready:boolean,last:boolean}
// The fence the horse is running to: metres and strides left to take-off, and
// whether an aid given now would be on time.
export function approach(c:Course,s:Float32Array):Approach|undefined{
 const i=s[20]
 if(c.mode===1||s[19]>=0||i<0||s[6]<2||s[4]<2)return
 const g=c.g[i],align=Math.max(.5,Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1])
 const left=s[21]-takeOff(g,s[4],align),zone=inTime*s[4]
 return {index:i,left,strides:left/Math.max(s[9],1),zone,ready:left<=zone&&left>-.13,last:s[24]===i}
}
// How long before take-off the aid was given, from the aid still in force.
export const lead=(request:number)=>1.02-request
// Pace for the canter of each build, in metres a second.
export const canter=(horse:number)=>6*[1,1.074,.943][horse]
export const balanceOf=(s:Float32Array)=>clip(s[11])
// An aid given a stride too soon would lapse before the spot and the horse
// would stop. Carry it there instead. He jumps, with the weak push of an early
// aid, so the mistake costs a rail and not a refusal. Expert rides without.
export function carried(){
 let held=false
 return (c:Course,s:Float32Array,actions:number)=>{
  const a=approach(c,s)
  if(!a||!a.last){held=false;return actions}
  if(actions&8)held=a.left>.98*s[4]&&a.strides<6
  if(held&&a.left<=.9*s[4]){held=false;return actions|8}
  return actions
 }
}
