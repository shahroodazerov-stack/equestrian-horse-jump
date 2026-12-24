// Where is it free beside the horse? The word after a fence and the prompt
// before it stand there: clear of the horse's outline, of the next fence and
// of the graphics in the corners, in every camera and every window. They stay
// where they are as long as that place is free, so nothing jumps about.
import {Vector3,type PerspectiveCamera} from 'three'
import {groundAt,type Course} from '../../content/courses'
import {clip} from '../mesh'
export type Box={l:number,t:number,r:number,b:number}
export type Size={w:number,h:number}
// side -1 left and 1 right of the horse, level a share of its height from the
// helmet down. A fixed place has none.
export type Spot={side:-1|1,level:number,x:number,y:number,fixed:boolean}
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
// The number above its right wing, as web/marker.ts hangs it.
export function numberBox(c:Course,i:number,eye:PerspectiveCamera,win:Size){
 const g=c.g[i];if(!g)return
 const side=g.w/2+(g.k?.3:0),x=g.p[0]+g.d[1]*side,y=g.p[1]-g.d[0]*side,b=boxOf([[x,ground(c,x,y)+(g.k?Math.max(1.25,g.h)+.95:2.5),-y]],eye,win),k=win.h/720
 return b&&{l:b.l-26*k,t:b.t-24*k,r:b.r+26*k,b:b.b+24*k}
}
const shared=(a:Box,b:Box)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t))
export const touches=(a:Box,b?:Box)=>!!b&&shared(a,b)>0
export const place=(q:Spot,size:Size):Box=>({l:q.x,t:q.y,r:q.x+size.w,b:q.y+size.h})
const levels=[.36,.26,.46,.16,.56,.06,.68]
// `taken` must stay free, `better` only if there is a choice.
export function choose(horse:Box|undefined,taken:(Box|undefined)[],size:Size,win:Size,want:-1|1=1,was?:Spot,better?:Box):Spot{
 const gap=Math.max(10,win.w*.014),edge=Math.max(12,win.w*.02),area=size.w*size.h
 let best:Spot|undefined,least=Infinity
 if(horse)for(const side of [want,-want] as (-1|1)[])for(const [n,level] of levels.entries()){
  const x=side>0?horse.r+gap:horse.l-gap-size.w,y=horse.t+(horse.b-horse.t)*level-size.h*.5
  const q={side,level,x,y,fixed:false},b=place(q,size)
  if(b.l<edge||b.r>win.w-edge||b.t<edge||b.b>win.h-edge)continue
  let cost=n+(side===want?0:9)
  for(const t of taken)if(t)cost+=1000*shared(b,t)/area
  if(better)cost+=6*shared(b,better)/area
  // A new place has to be clearly better than the old one.
  if(was&&!was.fixed&&(was.side!==side||was.level!==level))cost+=14
  if(cost<least){least=cost;best=q}
 }
 // Nowhere free, or the lens is too close: a quiet place that never moves. On the
 // other side of the picture, if a card stands on this one.
 if(best&&least<60)return best
 const quiet=(side:-1|1):Spot=>({side,level:0,fixed:true,x:side>0?Math.min(win.w*.63,win.w-edge-size.w):Math.max(edge,win.w*.37-size.w),y:Math.min(win.h*.58,win.h-edge-size.h)})
 const here=quiet(want),there=quiet(want>0?-1:1),lies=(q:Spot)=>taken.some(t=>touches(place(q,size),t))
 return lies(here)&&!lies(there)?there:here
}
// Follows the place with a soft hand. The canter moves the horse up and down,
// but nobody can read a word that canters.
export function follower(want:-1|1){
 let spot:Spot|undefined,x=0,y=0
 return {
  get spot(){return spot},
  free(){spot=undefined},
  move(horse:Box|undefined,taken:(Box|undefined)[],size:Size,win:Size,dt:number,better?:Box){
   const was=spot,next=choose(horse,taken,size,win,want,was,better)
   if(!was||was.side!==next.side||was.fixed!==next.fixed||Math.abs(next.y-y)>win.h*.16){x=next.x;y=next.y}
   else{x+=(next.x-x)*clip(1-Math.exp(-dt*12));y+=(next.y-y)*clip(1-Math.exp(-dt*5))}
   // Close behind the horse the edge can come faster than the soft hand.
   if(horse&&!next.fixed)x=next.side>0?Math.max(x,horse.r+4):Math.min(x,horse.l-size.w-4)
   spot=next
   return {x,y,side:next.side}
  }
 }
}
