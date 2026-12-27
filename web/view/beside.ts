// Where somebody rides who is as quick as you. The guest at home (web/career/home) was at
// this place at this second, and in a close jump-off that is where your own horse is. So
// the two go side by side, a horse's width of air between them, and over a fence together
// as pairs do. Along the way nothing is moved: what is seen to be ahead is ahead.
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
// Metres from one middle to the other, from which distance on, and to which.
const apart=1.4,near=3.4,far=4.8
// So far from the middle of a fence there is still rail under all four legs.
const rail=1.45,speed=1.5
// The leaf of the gate stands open into the ring as far as this, on the left as one rides in. Whoever
// waits for the start with it at his right hand has the guest on his left, or it would be in the picture.
const leaf={side:2.84,until:-48,near:3}
const leaves=(c:Course,p:Pose,x:number,y:number)=>{
 if(!c.circuit||p[2]>leaf.until)return false
 const right=(entryOf(c)-leaf.side-p[1])*y-(-56-p[2])*x;return right>0&&right<leaf.near
}
export type Pose=ArrayLike<number>
// `prefer` is the side on which the guest rides whatever is nearer, 1 for the right: whoever knows the
// whole way of both can choose.
export function beside(prefer=0){
 let hand=0,shift=0,last=-1
 // `s` is the guest and `p` you, both as the simulation says it. `by` are metres to the
 // right of the guest's way, `clear` says that the two are not in one place.
 return (c:Course,s:Pose,p:Pose):{by:number,clear:boolean}=>{
  const x=Math.sin(s[3]),y=Math.cos(s[3]),dx=s[1]-p[1],dy=s[2]-p[2],on=dx*x+dy*y,side=dx*y-dy*x
  if(Math.abs(on)>far||Math.hypot(on,side)>far+2)hand=0;else if(!hand&&Math.abs(on)<near)hand=prefer||(side<-.25||side<.25&&leaves(c,p,x,y)?-1:1)
  let want=hand&&hand*side<apart?hand*apart-side:0
  want=Math.max(-2.2,Math.min(2.2,want))
  for(const g of c.g)if(g.k){
   const u=s[1]-g.p[0],v=s[2]-g.p[1],way=u*g.d[0]+v*g.d[1],at=u*g.d[1]-v*g.d[0];if(way<-8||way>3||Math.abs(at)>4||x*g.d[0]+y*g.d[1]<.6)continue
   // Some strides before it there is still room beside the wings, and who comes to it at an angle is not pressed into the other one there.
   const wide=rail+.09*Math.max(0,-way-2)
   want=Math.max(-wide-at,Math.min(wide-at,want))
  }
  const dt=last<0||s[0]<last?Infinity:(s[0]-last)/120,step=speed*dt;last=s[0]
  shift=Math.abs(want-shift)<=step?want:shift+Math.sign(want-shift)*step
  return {by:shift,clear:Math.abs(on)>2.8||Math.abs(side+shift)>.95}
 }
}
