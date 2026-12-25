// Where the start box and the finish stand. Everything there is told in the frame of the horse that waits: `a` metres to his
// right, `b` metres ahead of him, and a height above the ground at that place. The back rail stands below the lens that
// waits behind him (web/view/follow.ts: 4.75 m back, 1.82 high), so that it is under the picture and never in it.
import type {P} from '../wild-houses'
import {smooth,type Relief} from '../wild-relief'

const {sin,cos,max,hypot,abs}=Math
// The pen: half its width, how far it reaches back and ahead of the middle of the horse.
export const pen={half:2.62,back:-4.5,front:2.15}
// The rope on both sides of the box and who stands behind it; at the finish half the width of the gate, its height, and
// for how many metres before it the rope runs.
export const gate={half:6.25,high:6,run:60}
export type Frame={x:number,v:number,fx:number,fv:number,at:(a:number,h:number,b:number)=>P,yaw:number}
// `a` to the right, `b` ahead, `h` above the ground there.
const frameOf=(r:Relief,x:number,v:number,fx:number,fv:number):Frame=>({x,v,fx,fv,yaw:Math.atan2(fx,-fv),at:(a,h,b)=>{const X=x+fx*b+fv*a,V=v+fv*b-fx*a;return [X,r.height(X,V)+h,-V]}})
export function boxOf(r:Relief):Frame{const {c}=r;return frameOf(r,c.spawn[0],c.spawn[1],sin(c.yaw),cos(c.yaw))}
export function finishOf(r:Relief):Frame|undefined{const e=r.c.g.at(-1);return e&&!e.k&&e!==r.c.g[0]?frameOf(r,e.p[0],e.p[1],e.d[0],e.d[1]):undefined}
// No wood, no stone and nobody else's house stands here.
export function boxKeep(r:Relief){
 if(!r.c.land)return []
 const out:{x:number,v:number,r:number}[]=[],b=boxOf(r),e=finishOf(r),put=(f:Frame,a:number,c:number,R:number)=>{const p=f.at(a,0,c);out.push({x:p[0],v:-p[2],r:R})}
 for(const [a,c,R] of [[0,-1,6.5],[-6,2,4],[6,2,4],[0,-7,4]] as const)put(b,a,c,R)
 if(e)for(const s of [-1,1])put(e,s*(gate.half+.6),0,3)
 return out
}
// How deep a place lies in the trodden ground of the box, 1 inside and 0 outside.
export function boxed(r:Relief,x:number,v:number){
 const b=boxOf(r),dx=x-b.x,dv=v-b.v,ahead=dx*b.fx+dv*b.fv,right=dx*b.fv-dv*b.fx,o=hypot(max(0,abs(right)-1.6),max(0,pen.back+1-ahead,ahead-4.5));return 1-smooth(.4,3.2,o)
}
