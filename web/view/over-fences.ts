// The camera that follows trails the horse by five metres and rides low, so it
// crosses every fence just after the landing. Here it rises over the fence like a crane:
// it begins on the approach, stands highest while the fence lies below it and
// sinks again over the next strides. The height of the fence decides how far.
// All of it follows from where the lens is, so a replay may seek anywhere.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
export const arc={
 clear:2.75,     // metres of air between the lens and the top rail
 most:2.5,       // it never rises more than this, and comes near it slowly
 from:-17.5,to:-3, // metres before the front rail where the rise begins and ends
 stay:1,down:14.5,// metres behind the back rail where it begins to sink, and how long that takes
 country:1.65,    // in open country the horse is faster, so the arc is longer by this
 beside:1.7,     // room for the wings on both sides
 out:10,         // metres beside that where the arc fades
 grow:1.3,       // metres it falls back as well while it is up. Without them it has to look down so far that the sky leaves the picture
 tilt:.45,       // how much of the rise it looks down again. At 1 the pair keeps its exact place
 calm:.7,        // the same with reduced motion, where it neither rises nor falls back
 still:.62       // the constant height in place of the arc with reduced motion
}
// Neither speed nor force jumps at the ends of this step.
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// Rises like the line and bends below the most without a corner.
const soft=(m:number)=>m/(1+(m/(arc.most||1e-9))**4)**.25
type Fence={x:number,v:number,dx:number,dv:number,half:number,deep:number,top:number}
export function overFences(course:Course,ground:(x:number,v:number)=>number){
 const fences:Fence[]=course.mode===1?[]:course.g.filter(g=>g.k).map(g=>({x:g.p[0],v:g.p[1],dx:g.d[0],dv:g.d[1],half:g.w/2,deep:g.l,
  // An open water has only its flags, so a little is enough.
  top:ground(g.p[0],g.p[1])+(g.k===2?.85:g.h)}))
 const far=course.mode===2?arc.country:1,from=arc.from*far,down=arc.down*far
 // How high it is by the metres past the front rail in the direction of travel.
 const way=(at:number,deep:number)=>step((at-from)/(arc.to-from))*(1-step((at-deep-arc.stay)/down))
 // The lens stands at x, v, looks along yaw and would hang at this height.
 // Answers with the metres to rise and the share of the way up, from 0 to 1.
 return (x:number,v:number,yaw:number,height:number)=>{
  const dx=Math.sin(yaw),dv=Math.cos(yaw)
  let open=1,sum=0,high=0
  for(const f of fences){
   const u=x-f.x,w=v-f.v
   if(u*u+w*w>1600)continue
   const along=u*f.dx+w*f.dv,side=Math.abs(u*f.dv-w*f.dx)
   // Only the place counts. A quick turn of the head must not move the lens, so
   // the heading merely chooses between the two sides, which are nearly alike.
   const ahead=step(.5+.6*(dx*f.dx+dv*f.dv))
   const over=(ahead*way(along,f.deep)+(1-ahead)*way(f.deep-along,f.deep))*(1-step((side-f.half-arc.beside-.3*Math.hypot(along,4))/arc.out))
   // Swinging round a wing the lens may pass over the fence from the side.
   const wide=Math.max(0,side-f.half-.8),long=Math.max(0,-along,along-f.deep)
   const close=(1-step((Math.hypot(wide,long)-1)/arc.out))*step((side-f.half+1)/2)
   const share=1-(1-over)*(1-close)
   open*=1-share;sum+=share;high+=share*soft(Math.max(0,f.top+arc.clear-height))
  }
  // Fences of a combination share one arc: the lens never comes down between them.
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
