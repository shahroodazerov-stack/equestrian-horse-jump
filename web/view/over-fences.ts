// The camera that follows trails the horse by five metres and rides low, so it
// crosses every fence just after the landing. Here it rises over the fence like a crane:
// it stays low until about the last stride, stands highest while the fence lies below it
// and comes down again at once. The height of the fence decides how far it rises, and
// how far it rises decides how long that takes. All of it follows from where the
// horse is and which fence is next, so a replay may seek anywhere.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
export const arc={
 clear:2.45,     // metres of air between the lens and the top rail
 wings:1.05,     // an arena fence counts as at least this high, because its wings stand 1.85 m high however low the rails lie
 most:2.8,       // it never rises more than this, and comes near it slowly
 long:10.8,      // metres that a rise of one metre takes, on the way up and on the way down. Twice the rise takes 1.4 times as long
 behind:5.9,     // metres that the lens is behind the horse when it crosses the fence
 late:.5,        // metres past the front rail where it stands highest, and before the back rail where it begins to sink
 line:26,        // fences no further apart than this and nearly on one line share an arc
 hold:12,sag:11, // between two of them it stays up as far as the first number, and comes all the way down when they stand so much further apart. Any lower would be a jerk
 country:2.2,    // in open country the horse is faster, so the arc is longer by this
 beside:1.7,     // room for the wings on both sides
 out:10,         // metres beside that where the arc fades
 pass:8,         // the same around the wings of any fence that the lens swings past,
 edge:4,         // which count from the middle of the lane outwards within so many metres,
 calmly:5,       // and the lens answers to them this fast and no faster, because it can swing at nine metres a second
 grow:1.3,       // metres it falls back as well while it is up. Without them it has to look down so far that the sky leaves the picture
 middle:.75,     // how much of its place beside the horse it gives up over the fence
 tilt:.45,       // how much of the rise it looks down again. At 1 the pair keeps its exact place
 calm:.7,        // the same with reduced motion, where it neither rises nor falls back
 still:.62       // the constant height in place of the arc with reduced motion
}
// Neither speed nor force jumps at the ends of this step.
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// Rises like the line and bends below the most without a corner.
const soft=(m:number)=>m/(1+(m/(arc.most||1e-9))**6)**(1/6)
type Fence={x:number,v:number,dx:number,dv:number,half:number,deep:number,top:number,at:number}
// Fences on one line share an arc. first and last are their places in the course, at of a
// fence counts the metres from the first one, and between two of them the lens comes down so far.
type Line={list:Fence[],down:number[],first:number,last:number,top:number}
export function overFences(course:Course,ground:(x:number,v:number)=>number){
 const lines:Line[]=[],far=course.mode===2?arc.country:1
 if(course.mode!==1)course.g.forEach((g,i)=>{
  if(!g.k)return
  // An open water has only its flags, so a little is enough.
  const f:Fence={x:g.p[0],v:g.p[1],dx:g.d[0],dv:g.d[1],half:g.w/2,deep:g.l,top:ground(g.p[0],g.p[1])+(g.k===2?.85:course.mode===2?g.h:Math.max(arc.wings,g.h)),at:0},line=lines.at(-1),b=line?.last===i-1?line.list.at(-1):undefined
  if(line&&b){
   const x=f.x-b.x,v=f.v-b.v,way=Math.hypot(x,v),gap=(way-b.deep)/far
   // Both are jumped nearly along the way from one to the other.
   if(gap<arc.line&&x*b.dx+v*b.dv>.85*way&&x*f.dx+v*f.dv>.85*way){f.at=b.at+way;line.list.push(f);line.down.push(step((gap-arc.hold)/arc.sag));line.top=Math.max(line.top,f.top);line.last=i;return}
  }
  lines.push({list:[f],down:[],first:i,last:i,top:f.top})
 })
 // Where a point is on a line: metres past its first rail, and metres beside it. The way
 // in, each stretch between two fences and the way out are asked, and the nearest answers.
 // Far beside a bend the others have a say too, or the answer would jump there.
 const place=({list}:Line,x:number,v:number)=>{
  const a=list[0],b=list.at(-1)!,all:number[][]=[]
  const take=(f:Fence,dx:number,dv:number,from:number,to:number)=>{const u=x-f.x,w=v-f.v,m=Math.min(to,Math.max(from,u*dx+w*dv));all.push([f.at+m,Math.hypot(u-dx*m,w-dv*m),f.half])}
  take(a,a.dx,a.dv,-99,0);take(b,b.dx,b.dv,0,99)
  for(let i=1;i<list.length;i++){const p=list[i-1],q=list[i],long=q.at-p.at;take(p,(q.x-p.x)/long,(q.v-p.v)/long,0,long)}
  const near=Math.min(...all.map(q=>q[1])),apart=Math.max(.01,.15*(near-2))
  let sum=0,at=0,off=0,half=0
  for(const [m,o,h] of all){const k=Math.exp((near-o)/apart);sum+=k;at+=k*m;off+=k*o;half+=k*h}
  return {at:at/sum,off:off/sum,half:half/sum}
 }
 // How high it is by the metres that the lens is past the first rail.
 const way=({list,down}:Line,at:number,long:number)=>{
  const end=list.at(-1)!
  let k=step((at-arc.late)/long+1)*(1-step((at-end.at-end.deep+arc.late)/long))
  for(let i=1;i<list.length;i++){const from=list[i-1].at+list[i-1].deep;k*=1-down[i-1]*.5*(1-Math.cos(2*Math.PI*clip((at-from)/(list[i].at-from))))}
  return k
 }
 // The lens stands at x, v and would hang at this height, the horse is at hx, hv, and next
 // is the fence he jumps next, time in seconds. Answers with the metres to rise and the share of the way up, from 0 to 1.
 let last=-1,share=0,speed=0,top=0
 return (x:number,v:number,hx:number,hv:number,height:number,next:number,time:number)=>{
  let open=1,sum=0,high=0,beside=1,weight=0,tall=0
  const add=(share:number,lift:number)=>{open*=1-share;sum+=share;high+=share*lift},rise=(top:number)=>soft(Math.max(0,top+arc.clear-height))
  for(const line of lines){
   // The fence before him and the one behind him raise the lens from afar. The place
   // of the horse decides: he goes on evenly, while the lens swings round behind him
   // in a turn, faster than it could rise.
   if(next>=line.first&&next-1<=line.last){
    const {at,off,half}=place(line,hx,hv),lift=rise(line.top),long=arc.long*far*Math.sqrt(Math.max(.25,lift)),end=line.list.at(-1)!.at
    const share=way(line,at-arc.behind,long)*(1-step((off-half-arc.beside-.3*Math.hypot(Math.max(0,-at,at-end),4))/arc.out))
    if(share)add(share,lift)
   }
   // Swinging round a wing the lens may pass over any fence from the side.
   for(const f of line.list){
    const u=x-f.x,w=v-f.v,along=u*f.dx+w*f.dv,side=Math.abs(u*f.dv-w*f.dx),wide=Math.max(0,side-f.half-.8),beyond=Math.max(0,-along,along-f.deep)
    if(wide>arc.pass+1||beyond>arc.pass+1)continue
    const k=(1-step((Math.hypot(wide,beyond)-.4)/arc.pass))*step((side-f.half+1.2)/arc.edge)
    if(k){beside*=1-k;weight+=k;tall+=k*f.top}
   }
  }
  // A spring without overshoot. After a cut it is where it belongs at once.
  const dt=time-last,goal=1-beside;last=time
  if(weight)top=tall/weight
  if(dt<0||dt>.55){share=goal;speed=0}
  else{const e=Math.exp(-arc.calmly*dt),d=share-goal,m=(speed+arc.calmly*d)*dt;share=goal+(d+m)*e;speed=(speed-arc.calmly*m)*e}
  if(share>1e-4)add(share,rise(top))
  return {lift:sum>0?(1-open)*high/sum:0,share:1-open}
 }
}
// Lift the lens by so much and keep the pair as large, and nearly where it was in the frame.
export function crane(back:number,height:number,drop:number,reach:number,lift:number,grow=0,tilt=arc.calm,middle=1.35){
 // reach is how far ahead of the lens the target lies, drop how far below it.
 const up=height-middle,far=Math.hypot(back,up)+grow,now=Math.min(up+lift,far*.8),near=Math.sqrt(far*far-now*now)
 const pitch=Math.atan2(drop,reach)+tilt*(Math.atan2(now,near)-Math.atan2(up,back))
 return {back:near,height:middle+now,pitch}
}
