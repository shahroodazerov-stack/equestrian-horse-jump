// Where the horse and a fence lie in the picture, for the tests that see to it
// that nothing in the corners is in their way.
import {Vector3,type PerspectiveCamera} from 'three'
import {groundAt,type Course} from '../../content/courses'
export type Box={l:number,t:number,r:number,b:number}
export type Size={w:number,h:number}
const at=new Vector3()
// The rectangle around some points of the arena on the screen. Undefined if
// one of them is behind the lens: then the camera stands in the middle of it.
export function boxOf(points:readonly (readonly [number,number,number])[],eye:PerspectiveCamera,win:Size):Box|undefined{
 const box={l:Infinity,t:Infinity,r:-Infinity,b:-Infinity}
 for(const [x,y,z] of points){
  at.set(x,y,z).applyMatrix4(eye.matrixWorldInverse)
  if(at.z>-.25)return
  at.applyMatrix4(eye.projectionMatrix)
  const u=(at.x*.5+.5)*win.w,v=(.5-at.y*.5)*win.h
  box.l=Math.min(box.l,u);box.r=Math.max(box.r,u);box.t=Math.min(box.t,v);box.b=Math.max(box.b,v)
 }
 return box
}
// Horse and rider in metres: ahead of the middle, to the side, above the feet.
// Two blocks, because the rider's head is narrow and the quarters are wide.
const blocks=[[-1.4,1.6,.42,0,1.75],[-.45,.55,.36,1.5,2.62]] as const
export function pairBox(s:Float32Array,eye:PerspectiveCamera,win:Size){
 const dx=Math.sin(s[3]),dz=-Math.cos(s[3]),y=s[33]+Math.max(0,s[17])
 return boxOf(blocks.flatMap(([a,b,w,low,high])=>[a,b].flatMap(d=>[-w,w].flatMap(o=>[low,high].map(h=>[s[1]+dx*d-dz*o,y+h,-s[2]+dz*d+dx*o] as const)))),eye,win)
}
const ground=(c:Course,x:number,y:number)=>c.mode===2?groundAt(c,x,y):0
// A fence with its wings.
export function fenceBox(c:Course,i:number,eye:PerspectiveCamera,win:Size){
 const g=c.g[i];if(!g)return
 const [du,dv]=g.d,half=g.w*.5+(g.k?.6:.2),y=ground(c,...g.p),top=g.k?g.h+.35:2.6
 return boxOf([0,g.l].flatMap(d=>[-half,half].flatMap(o=>[0,top].map(h=>[g.p[0]+du*d+dv*o,y+h,-(g.p[1]+dv*d-du*o)] as const))),eye,win)
}
export const shared=(a:Box,b:Box)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t))
export const touches=(a:Box,b?:Box)=>!!b&&shared(a,b)>0
