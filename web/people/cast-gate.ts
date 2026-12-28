// Who stands where at the gate. Two people in the same spot at every show of the year
// are furniture, so there are five ways to stand, chosen by the arena from a fixed
// table in which two shows that follow each other never match. All of them keep off
// the way of the horse: 2.3 m to either side of the middle of the lane, more in front of it.
// Whoever rides in has the gate behind him. So in three of the five Hanneke does not wait there:
// she has walked down to the rail beside the start, where he sees her in his first strides.
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
import {floorOf,inside} from '../../content/small'
import {feels,isStar,type Star} from './cast'
import {railSpot} from './rail-room'

type Disc={x:number,z:number,r:number}
// `x` from the middle of the lane, below 0 on the left of whoever rides in; `z` out of
// the ring from its end at 60; `yaw` from the look into the ring, towards its middle above 0.
export type Stand={job:'groom'|'vet'|Star,x:number,z:number,yaw:number,has?:'case'|'cooler'|'talk',rail?:true}
// At the rail down the side: how far behind its line somebody stands, and how far ahead of the first stride.
// The follow camera stands six metres behind the horse and sees 40 degrees to either side. Nearer than 24 m
// she is behind the start sign or beside the picture before he has seen her.
export const rail={behind:.72,ahead:[29,27.6,30.4,26.2,24.8,23.4,22]}
export const ways:readonly (readonly Stand[])[]=[
 // The groom holds the gate, the vet waits behind the rail.
 [{job:'groom',x:-2.30,z:1.25,yaw:.12},{job:'vet',x:-3.55,z:4.4,yaw:.30},{job:'tomek',x:3.45,z:.62,yaw:.10},{job:'hanneke',x:4.35,z:.70,yaw:.24}],
 // The vet has sat down on her case. It is a long day.
 [{job:'vet',x:-3.50,z:2.1,yaw:.52,has:'case'},{job:'tomek',x:-3.45,z:.62,yaw:.22},{job:'hanneke',x:3.60,z:.66,yaw:.14,rail:true},{job:'groom',x:2.36,z:6.2,yaw:.20}],
 // One groom with a cooler ready, nobody else.
 [{job:'groom',x:2.32,z:1.6,yaw:.16,has:'cooler'},{job:'tomek',x:-3.40,z:.62,yaw:.26},{job:'hanneke',x:-4.30,z:.74,yaw:.12,rail:true}],
 // The two of them talk, a few metres back.
 [{job:'groom',x:-2.36,z:6.7,yaw:1.65,has:'talk'},{job:'vet',x:-2.50,z:7.75,yaw:.62,has:'talk'},{job:'tomek',x:-3.42,z:.62,yaw:.16},{job:'hanneke',x:3.50,z:.68,yaw:.10}],
 // Hanneke by herself, Tomek across from her, and the vet far down the lane.
 [{job:'hanneke',x:-3.70,z:.66,yaw:.18,rail:true},{job:'tomek',x:3.40,z:.62,yaw:.14},{job:'vet',x:2.42,z:5.3,yaw:.24}]
]
// By number of the stop.
export const wayOf='303414124141412010323202423024103'
// Where something of the arena or one of its people stands in that place already: how far
// from the middle of the lane and from the end of the ring they stand there. Measured
// against the scenes at the gates, which tests/people/cast-gate.test.ts does again.
const aside:Record<number,Partial<Record<Star,[number,number]>>>={
 1:{hanneke:[-4.35,0.62]},2:{hanneke:[3.35,1.47]},4:{tomek:[-3.5,0.62]},5:{tomek:[4.7,0.62]},6:{hanneke:[3.6,1.57]},7:{tomek:[-3.4,0.67]},
 8:{tomek:[5.15,0.62]},10:{tomek:[4.45,0.62]},11:{tomek:[-3.5,0.62]},12:{tomek:[-4.6,0.62]},14:{tomek:[-3.45,0.62]},
 15:{tomek:[4.3,0.62],hanneke:[5.25,0.62]},16:{hanneke:[3.45,0.62]},17:{tomek:[-3.45,0.62],hanneke:[4.35,1.07]},18:{hanneke:[4.25,0.62]},
 22:{hanneke:[-4.35,0.62]},24:{tomek:[-4.6,0.62]},26:{hanneke:[3.4,0.62]},27:{tomek:[3.5,0.62]},29:{tomek:[-4.6,0.62]},30:{hanneke:[3.4,1.32]},
 31:{hanneke:[4.35,1.07]}
}
// Those who may stand at the rail on that side, as far down as asked for, with a place between two posts.
const atRail=(c:Course,side:number,list:readonly number[])=>{const f=floorOf(c),post=(z:number)=>{const q=(z+60)/(120/44);return Math.abs(q-Math.round(q))};return list.flatMap(z=>{const x=railSpot(c.circuit?.site,f,side,z,rail.behind);return x===undefined||post(z)<=.24?[]:[{x,z}]})}
// Where a hedge stands behind the boards (La Baule) she would look at the first strides over it, from too far off. Then she is at the gate.
const near=(c:Course,q:{x:number,z:number})=>{const f=floorOf(c);return !f.outline||-inside(f,q.x,q.z)<1.2}
// Whether one of the two flags of the start line stands before (x, y) in the first picture of the ride, six metres
// behind the horse. That picture stays as long as the player likes.
export function behindFlag(c:Course,x:number,y:number){
 const g=c.g[0],[u,v]=[Math.sin(c.yaw),Math.cos(c.yaw)],lx=c.spawn[0]-6*u,ly=c.spawn[1]-6*v,a=Math.atan2(x-lx,y-ly);if(!g||g.k)return false
 return [-1,1].some(q=>Math.abs(Math.atan2(g.p[0]+q*g.d[1]*(g.w/2+.25)-lx,g.p[1]-q*g.d[0]*(g.w/2+.25)-ly)-a)<.030)
}
export function atGate(c:Course,things:readonly Disc[]=[]){
 const site=c.circuit?.site??0,gate=entryOf(c),way=ways[+wayOf[site]],free=(x:number,z:number,r:number)=>!things.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r)
 return way.filter(p=>p.job==='groom'||p.job==='vet'||feels(p.job)).map(p=>{
  if(p.rail&&c.spawn){
   // Between two posts, on the side that is nearer, and turned to where the ride begins.
   const side=c.spawn[0]<0?-1:1,from=-c.spawn[1],spots=atRail(c,side,rail.ahead.map(a=>from-a)).filter(q=>free(q.x,q.z,.4)&&near(c,q)),q=spots.find(q=>!behindFlag(c,q.x,-q.z))??spots[0]
   if(q)return {...p,x:q.x,z:q.z,yaw:Math.atan2(c.spawn[0]-q.x,(from-4-q.z)*.55)}
  }
  const middle=gate>0?-1:1,own=isStar(p.job)?aside[site]?.[p.job]:undefined,x=own?.[0]??p.x
  // Whatever lies about today: then on the other side.
  const side=free(gate+x,60+p.z,.34)?1:-1
  return {...p,x:gate+side*x,z:60+(own?.[1]??p.z),yaw:Math.PI-p.yaw*(p.has==='talk'?side:middle)}
 })
}
// Philippa owns a horse and stands where owners stand: at the rail, by herself, on the other side of
// the ring from Hanneke and further down, where the first line of the course can be seen.
const owners=[27.6,24.9,30.3,22.2,33,35.8,19.4]
export function ownersPlace(c:Course,things:readonly Disc[]=[]):{x:number,z:number,yaw:number}|undefined{
 if(!c.spawn||!feels('philippa'))return
 const side=c.spawn[0]<0?1:-1,{north,south}=floorOf(c),from=-c.spawn[1],first=(c.circuit?.site??0)*3%owners.length,spots=atRail(c,side,owners.map((_,i)=>from-owners[(i+first)%owners.length]).filter(z=>z>5-north&&z<south-5))
 const q=spots.find(q=>!things.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<o.r+.4));if(!q)return
 return {...q,yaw:Math.atan2(-side*30,(from-12-q.z)*.45)}
}
