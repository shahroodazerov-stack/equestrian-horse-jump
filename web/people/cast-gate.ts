// Who stands where at the gate. Two people in the same spot at every show of the year
// are furniture, so there are five ways to stand, chosen by the arena from a fixed
// table in which two shows that follow each other never match. All of them keep off
// the way of the horse: 2.3 m to either side of the middle of the lane, more in front of it.
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
import {feels,type Star} from './cast'

type Disc={x:number,z:number,r:number}
// `x` from the middle of the lane, below 0 on the left of whoever rides in; `z` out of
// the ring from its end at 60; `yaw` from the look into the ring, towards its middle above 0.
export type Stand={job:'groom'|'vet'|Star,x:number,z:number,yaw:number,has?:'case'|'cooler'|'talk'}
export const ways:readonly (readonly Stand[])[]=[
 // The groom holds the gate, the vet waits behind the rail.
 [{job:'groom',x:-2.30,z:1.25,yaw:.12},{job:'vet',x:-3.55,z:4.4,yaw:.30},{job:'tomek',x:3.45,z:.62,yaw:.10},{job:'hanneke',x:4.35,z:.70,yaw:.24}],
 // The vet has sat down on her case. It is a long day.
 [{job:'vet',x:-3.50,z:2.1,yaw:.52,has:'case'},{job:'tomek',x:-3.45,z:.62,yaw:.22},{job:'hanneke',x:3.60,z:.66,yaw:.14},{job:'groom',x:2.36,z:6.2,yaw:.20}],
 // One groom with a cooler ready, nobody else.
 [{job:'groom',x:2.32,z:1.6,yaw:.16,has:'cooler'},{job:'tomek',x:-3.40,z:.62,yaw:.26},{job:'hanneke',x:-4.30,z:.74,yaw:.12}],
 // The two of them talk, a few metres back.
 [{job:'groom',x:-2.36,z:6.7,yaw:1.65,has:'talk'},{job:'vet',x:-2.50,z:7.75,yaw:.62,has:'talk'},{job:'tomek',x:-3.42,z:.62,yaw:.16},{job:'hanneke',x:3.50,z:.68,yaw:.10}],
 // Hanneke by herself, Tomek across from her, and the vet far down the lane.
 [{job:'hanneke',x:-3.70,z:.66,yaw:.18},{job:'tomek',x:3.40,z:.62,yaw:.14},{job:'vet',x:2.42,z:5.3,yaw:.24}]
]
// By number of the stop.
export const wayOf='01234012340123401234012340123401'
export function atGate(c:Course,things:readonly Disc[]=[]){
 const site=c.circuit?.site??0,gate=entryOf(c),way=ways[+wayOf[site]],free=(x:number,z:number,r:number)=>!things.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r)
 return way.filter(p=>p.job==='groom'||p.job==='vet'||feels(p.job as Star)).map(p=>{
  // If something of the arena stands there, on the other side.
  const middle=gate>0?-1:1,side=free(gate+p.x,60+p.z,.34)?1:-1
  return {...p,x:gate+side*p.x,z:60+p.z,yaw:Math.PI-p.yaw*(p.has==='talk'?side:middle)}
 })
}
