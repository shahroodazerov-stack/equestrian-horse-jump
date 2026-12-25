// The camera that follows trails the horse by more than four metres and rides low, so it
// crosses every fence just after the landing. Here it rises over the fence like a crane:
// it stays low until about the last stride, stands highest while the fence lies below it
// and comes down again at once. The height of the fence decides how far it rises, and
// how far it rises decides how long that takes. All of it follows from where the
// horse is and which fence is next, so a replay may seek anywhere.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
export const arc={
 clear:2.38,     // metres of air between the lens and the top rail
 close:.28,      // and so much less in a combination, where the next element comes at once and it would hang high over all of them
 wings:1.05,     // an arena fence counts as at least this high, because its wings stand 1.85 m high however low the rails lie
 pole:-.42,      // but a pole on the ground counts as this, and the lens goes between the wings at the height it has, as he does
 low:[.2,.8],    // from one to the other of these heights of the rail
 most:2.8,       // it never rises more than this, and comes near it slowly
 long:9,      // metres that a rise of one metre takes, on the way up and on the way down. Twice the rise takes 1.4 times as long
 behind:5.4,     // metres that the lens is behind the horse when it crosses the fence
 late:.5,        // metres past the front rail where it stands highest, and before the back rail where it begins to sink
 line:26,        // fences no further apart than this and nearly on one line share an arc
 hold:13.5,sag:13, // between two of them it stays up as far as the first number, and comes all the way down when they stand so much further apart. Any lower would be a jerk
 country:3.80,   // in open country the horse is faster, so the arc is longer by this
 beside:1.7,     // room for the wings on both sides
 out:10,         // metres beside that where the arc fades
 force:3.0,      // metres per second squared, the most that the lens is pushed up or down
 leave:1.9,      // seconds in which it forgets the fence that he has left beside him
 slow:[.7,2.6],  // metres a second below which he no longer comes to a fence or leaves one, and above which he does
 sinks:7,        // how quickly the lens comes down when he has stopped. The force above says how fast it can
 over:[.9,2.6],  // while he stands or steps back it only rises for a fence that it would itself come so near to, in so many metres
 pass:8,         // the same around the wings of any fence that the lens swings past,
 edge:4,         // which count from the middle of the lane outwards within so many metres,
 calmly:4.2,       // and the lens answers to them this fast and no faster, because it can swing at nine metres a second
 grow:1.8,       // metres it falls back as well while it is up. Without them it has to look down so far that the sky leaves the picture
 middle:1,       // how much of its place beside the horse it gives up over the fence, clear of the wing,
 aside:[1.6,8],  // from so many metres on either side of the rail, and in so many metres it goes there and back. Before and after that it stands beside him, or the pair would cover the take-off of the next fence in a line
 tilt:.38,       // how much of the rise it looks down again. At 1 the pair keeps its exact place
 steep:.47,      // the same in open country, where the ground falls away under him
 calm:.7,        // the same with reduced motion, where it neither rises nor falls back
 still:.62       // the constant height in place of the arc with reduced motion
}
// Neither speed nor force jumps at the ends of this step.
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// The same for the way up and down, but it pushes evenly and not only in the middle, so
// with the same force the arc is 7% shorter.
const heave=(t:number):number=>{t=clip(t);if(t>.5)return 1-heave(1-t);const u=4*t-1;return 5/16*(u*u/2-u**6/30+.8*u+1/3)}
// Rises like the line and bends below the most without a corner.
const soft=(m:number,most:number)=>m/(1+(m/(most||1e-9))**6)**(1/6)
type Fence={x:number,v:number,dx:number,dv:number,half:number,deep:number,top:number,drop:number,at:number,gate:number}
// Fences on one line share an arc. first and last are their places in the course, at of a
// fence counts the metres from the first one, and between two of them the lens comes down so far.
type Line={list:Fence[],down:number[],first:number,last:number,top:number,drop:number}
export function overFences(course:Course,ground:(x:number,v:number)=>number){
 // What he jumps decides, and not the wings beside it.
 const counts=(h:number)=>arc.pole+(Math.max(arc.wings,h)-arc.pole)*step((h-arc.low[0])/(arc.low[1]-arc.low[0]))
 const far=course.mode===2?arc.country:1,gates=course.mode===1?[]:course.g
 // A fence with an easier way beside it stands in the list twice with the same number.
 // Both are one step of the ride.
 const steps:string[]=[],turn=course.g.map(g=>{const key=g.k?g.num+'.'+g.part:'gate '+g.num;if(!steps.includes(key))steps.push(key);return steps.indexOf(key)})
 // An open water has only its flags, so a little is enough.
 const fences=gates.map((g,gate)=>{
  // Where he lands lower than he took off, the lens sinks with him while the fence still lies below it.
  const drop=clip(ground(g.p[0]-.5*g.d[0],g.p[1]-.5*g.d[1])-ground(g.p[0]+(g.l+1.5)*g.d[0],g.p[1]+(g.l+1.5)*g.d[1])-.25,0,2)
  return {gate,x:g.p[0],v:g.p[1],dx:g.d[0],dv:g.d[1],half:g.w/2,deep:g.l,top:ground(g.p[0],g.p[1])+(g.k===2?.85:course.mode===2?g.h:counts(g.h)-(g.part?arc.close:0))+.15*drop,drop,at:0}})
 const join=(route:number[])=>{
  const lines:Line[]=[]
  for(const i of route){
   const f={...fences[i]},line=lines.at(-1),b=line?.last===turn[i]-1?line.list.at(-1):undefined
   if(line&&b){
    const x=f.x-b.x,v=f.v-b.v,way=Math.hypot(x,v),gap=(way-b.deep)/far
    // Both are jumped nearly along the way from one to the other.
    if(gap<arc.line&&x*b.dx+v*b.dv>.85*way&&x*f.dx+v*f.dv>.85*way){f.at=b.at+way;line.list.push(f);line.down.push(step((gap-arc.hold)/arc.sag));line.top=Math.max(line.top,f.top);line.drop=Math.max(line.drop,f.drop);line.last=turn[i];continue}
   }
   lines.push({list:[f],down:[],first:turn[i],last:turn[i],top:f.top,drop:f.drop})
  }
  return lines
 }
 const jumps=gates.flatMap((g,i)=>g.k?[i]:[]),easier=new Set(jumps.filter(i=>gates[i].alt).map(i=>turn[i]))
 const direct=join(jumps.filter(i=>!gates[i].alt))
 // The lines of the easier way that differ from the direct one.
 const beside=easier.size?join(jumps.filter(i=>gates[i].alt||!easier.has(turn[i]))).filter(l=>{for(let t=l.first;t<=l.last;t++)if(easier.has(t))return true;return false}):[]
 // Lines that share a step belong together: the highest of them raises the lens, not the sum.
 const groups:Line[][]=[]
 for(const l of [...direct,...beside].sort((a,b)=>a.first-b.first)){
  const g=groups.at(-1)
  if(g&&g.some(o=>l.first<=o.last))g.push(l);else groups.push([l])
 }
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
 // The top that it has to clear there: from one fence of the line to the next. On a slope
 // the highest one counts for all, or the lens would go up and down with the ground.
 const crest=({list,top:most}:Line,at:number)=>{if(course.mode===2)return most;let top=list[0].top;for(let i=1;i<list.length;i++)top+=(list[i].top-list[i-1].top)*step((at-list[i-1].at-list[i-1].deep)/(list[i].at-list[i-1].at-list[i-1].deep));return top}
 // How high it is by the metres that the lens is past the first rail.
 const way=({list,down}:Line,at:number,long:number)=>{
  const end=list.at(-1)!
  let k=heave((at-arc.late)/long+1)*(1-heave((at-end.at-end.deep+arc.late)/long))
  for(let i=1;i<list.length;i++){const from=list[i-1].at+list[i-1].deep;k*=1-down[i-1]*.5*(1-Math.cos(2*Math.PI*clip((at-from)/(list[i].at-from))))}
  return k
 }
 // How far it has gone to the middle of the fence that it crosses.
 const inward=({list}:Line,at:number)=>{let out=1;for(const f of list)out*=step((Math.max(f.at-at,at-f.at-f.deep)-arc.aside[0])/arc.aside[1]/(far>1?1.6:1));return 1-out}
 // The lens stands at x, v and would hang at this height, the horse is at hx, hv, and next
 // is the fence he jumps next, time in seconds. Answers with the metres to rise, the share of the way up and that of the way to the middle, from 0 to 1.
 let last=-1,share=0,speed=0,top=0,asked=-9,taken=-1,since=-99,lift=0,climb=0,goalWas=0,slopeWas=0,fresh=true
 const inside=new Spring(),coming=new Spring(),apart=new Spring()
 return (x:number,v:number,hx:number,hv:number,height:number,next:number,time:number,pace=9)=>{
  let open=1,sum=0,high=0,beside=1,weight=0,tall=0,outside=1
  const add=(share:number,lift:number)=>{open*=1-share;sum+=share;high+=share*lift},rise=(top:number,drop=0)=>soft(Math.max(0,top+arc.clear-height),arc.most+drop)
  const now=next<0?-9:turn[next]
  // Who stands before a fence or steps back from it needs no lens above him: after a refusal one
  // wants to see him, the fence and the rail.
  const passed=time-last,goes=coming.track(step((pace-arc.slow[0])/(arc.slow[1]-arc.slow[0])),last<0||passed<0||passed>.55?0:passed,arc.sinks)
  // Which of two fences side by side he has jumped shows in the moment when the ride asks for the
  // next one. The other may still lie before him then, and must not raise the lens.
  if(now!==asked){
   // After a cut nothing has to fade.
   since=time<last||time-last>.55||last<0?-99:time
   asked=now;let near=Infinity
   for(const i of jumps)if(turn[i]===now-1){const f=fences[i],d=Math.hypot(hx-f.x,hv-f.v)+((hx-f.x)*f.dx+(hv-f.v)*f.dv<-2?99:0);if(d<near){near=d;taken=i}}
  }
  for(const group of groups){
   // The fence before him and the one behind him raise the lens from afar. The place
   // of the horse decides: he goes on evenly, while the lens swings round behind him
   // in a turn, faster than it could rise.
   const all=group.filter(l=>now>=l.first&&now-1<=l.last).map(line=>{
    const {at,off,half}=place(line,hx,hv),up=rise(crest(line,at-arc.behind),line.drop),long=arc.long*far*Math.sqrt(Math.max(.25,rise(line.top,line.drop))),end=line.list.at(-1)!.at,room=off-half-arc.beside-.3*Math.hypot(Math.max(0,-at,at-end),4)
    const stays=now-1===line.last&&line.list.at(-1)!.gate!==taken?1-step((time-since)/arc.leave):1
    outside*=1-goes*stays*inward(line,at-arc.behind)*(1-step(room/arc.out))
    return {share:goes*stays*way(line,at-arc.behind,long)*(1-step(room/arc.out)),up}
   })
   const top=Math.max(0,...all.map(q=>q.share));if(!top)continue
   let sum=0,share=0,up=0
   for(const q of all){const k=(q.share/top)**6;sum+=k;share+=k*q.share;up+=k*q.up}
   add(share/sum,up/sum)
  }
  for(const i of jumps){
   // Swinging round a wing the lens may pass over any fence from the side.
   const f=fences[i],u=x-f.x,w=v-f.v,along=u*f.dx+w*f.dv,side=Math.abs(u*f.dv-w*f.dx),wide=Math.max(0,side-f.half-.8),beyond=Math.max(0,-along,along-f.deep)
   if(wide>arc.pass+1||beyond>arc.pass+1)continue
   if(goes<1){const k=(1-goes)*(1-step((beyond-arc.over[0])/arc.over[1]))*(1-step(wide/1.5));if(k)add(k,rise(f.top))}
   const k=(1-step((Math.hypot(wide,beyond)-.4)/arc.pass))*step((side-f.half+1.2)/arc.edge)
   if(k){beside*=1-k;weight+=k;tall+=k*f.top}
  }
  // A spring without overshoot. After a cut it is where it belongs at once.
  const dt=time-last,goal=1-beside;last=time
  // When the ride asks for the next fence the lines change at once, the lens doesn't.
  const middle=inside.track(1-outside,dt<0||dt>.55?0:dt,14)
  if(weight)top=tall/weight
  if(dt<0||dt>.55){share=goal;speed=0}
  else{const e=Math.exp(-arc.calmly*dt),d=share-goal,m=(speed+arc.calmly*d)*dt;share=goal+(d+m)*e;speed=(speed-arc.calmly*m)*e}
  if(share>1e-4)add(share,rise(top))
  // A horse that runs up against the boards changes his way in one instant. The lens has weight
  // and doesn't: it keeps to the arc, but never moves off faster than this.
  const want=sum>0?(1-open)*high/sum:0
  if(!(dt>0)||dt>.55){lift=want;climb=0;fresh=true}
  else{
   const slope=(want-goalWas)/dt,bend=(slope-slopeWas)/dt,n=Math.ceil(dt/.009),h=dt/n
   if(fresh){climb=slope;lift=want;fresh=false}
   // Far from where it belongs it goes there no faster than it can still brake, or it would pass it.
   else for(let i=1;i<=n;i++){
    const at=goalWas+(want-goalWas)*i/n,off=at-lift,far=step((Math.abs(off)-.05)/.15),most=Math.min(10*Math.abs(off),Math.sqrt(1.3*arc.force*Math.abs(off))),a=Math.min(arc.force,Math.max(-arc.force,(1-far)*bend+40*(Math.sign(off)*most+(1-far)*(slope-bend*dt*(1-i/n))-climb)))
    climb+=a*h;lift+=climb*h
   }
   slopeWas=slope
  }
  goalWas=want
  // Over a pole in the ring there is nothing to look down on, so it does not fall back either.
  // Coming down fast it goes a few centimetres too far and back up, for a lens that stops at once is a jerk.
  return {lift:Math.max(-.35,lift),share:apart.track(sum>0?(1-open)*(course.mode===2?1:clip(high/sum/1.1)):0,dt<0||dt>.55?0:dt,24),middle}
 }
}
// Lift the lens by so much and keep the pair as large, and nearly where it was in the frame.
export function crane(back:number,height:number,drop:number,reach:number,lift:number,grow=0,tilt=arc.calm,middle=1.35){
 // reach is how far ahead of the lens the target lies, drop how far below it.
 const up=height-middle,far=Math.hypot(back,up)+grow,now=Math.min(up+lift,far*.8),near=Math.sqrt(far*far-now*now)
 const pitch=Math.atan2(drop,reach)+tilt*(Math.atan2(now,near)-Math.atan2(up,back))
 return {back:near,height:middle+now,pitch}
}
