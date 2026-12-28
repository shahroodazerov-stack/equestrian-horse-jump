// The camera that follows trails the horse by more than four metres and rides low, so it
// crosses every fence just after the landing. There are two ways to do that. In an arena it
// stays low and passes between the wings, a little over the top rail (`ring`). In open country,
// where banks and drops lie behind a fence, it rises over it like a crane (`arc`): it stays low
// until about the last stride, stands highest while the fence lies below it and comes down again
// at once. The height of the fence decides how far it rises, and how far it rises decides how
// long that takes. All of it follows from where the horse is and which fence is next, so a
// replay may seek anywhere.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
export const arc={
 clear:2.38,     // metres of air between the lens and the top rail
 pole:-.42,      // in an arena a pole on the ground counts as this, and the lens goes between the wings at the height it has, as he does
 low:[.2,.8],    // from one to the other of these heights of the rail
 most:2.8,       // it never rises more than this, and comes near it slowly
 long:9,      // metres that a rise of one metre takes, on the way up and on the way down. Twice the rise takes 1.4 times as long
 after:1,        // so many times as long it takes on the way down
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
 steep:.47,      // how much of the rise it looks down again. At 1 the pair keeps its exact place
 calm:.7,        // the same with reduced motion, where it neither rises nor falls back
 still:.62       // the constant height in place of the arc with reduced motion
}
// In an arena the lens is no crane. It stays low and close behind him, between the wings, so
// that he goes up through the horizon and comes down again, and it rises only by what it needs
// to pass over the top rail itself, highest when the rail lies below it and not when he is.
export const ring={...arc,
 clear:1.15,     // metres of air over the top rail, less the few that the landing takes. With .58 the rail he had just jumped lay blurred across the lower part of the picture after every fence, over a quarter of it at the worst
 wing:2.75,      // how high it goes where it swings past a wing from the outside
 pass:4,
 long:8.2,behind:4.5,
 tall:[1.1,1.5], // a fence as low as the first and one as high as the second. Between them go the numbers of the hop:
 hop:[[.80,1.02],[.78,1.07]], // seconds that its own way up takes, and how much of it lies before the rail. Under a high fence it waits longer. It stays down while he goes up, so that he stands against
                 // the roof with air under four hooves, and jumps after him in one leap of its own. When it rose with him one looked down on the fence, and no jump was high
 falls:[1.1,.04],  // and seconds that its way down takes, and how much later than the back rail it begins. It used to stay up for a second and look down
                 // on him as he galloped off, with the horizon at a fifth of the picture: that was a step up and no hop
 hold:2,sag:16, // in a double it dips between the two as far as the distance lets it, by a hand after one stride and by a metre after two. On a line of four strides it comes all the way down
 aside:[.8,5],middle:.75, // it keeps a part of its place beside him, so that he does not cover the next fence
 narrow:[2.4,3.4,.95], // between a fence as narrow as the first and one as wide as the second it gives up more of it, this much at the narrowest: there the wings stand close
 force:12.9,
 quick:.3,       // metres higher that it aims where he gallops at a fence: it has less time there, and would still be on its way up over the rail
 follows:0,      // of his own rise, so much it goes up with him
 soft:7,         // and this heavily. Lower is heavier
 air:[.114,.095],       // share of the picture that stays free above his helmet, and over a fence, where his feet need the room. Only for that it tilts up,
 looks:28,       // and this quickly
 nods:[14,4.8],    // how quickly it looks up for his helmet, and down again and for his feet. Lower is heavier: with nothing to hold it the horizon went at thirty degrees a second
 feet:[1.05,.052],// metres that his hind feet are behind him, and the share of the picture that stays free below them where he lands
 helmet:[2.62,1.36], // metres that his helmet is above the ground, and how much of the rise of the horse he goes up: he stands in the stirrups
 water:.05,      // metres that it comes nearer at an open water, which he gallops to and jumps long and flat
 closes:[-9,-5,7,13], // over this stretch, from so many metres that the horse is past the first rail to so many, and back again, his feet count and how near it comes:
 slips:[0,.05],  // metres that it may hang nearer than its place behind him, however much he slows down for a high fence, and further
 leaves:[1.5,4,7,13], // over this stretch he gallops off from the landing,
 next:20,        // where the next fence is not nearer than this, or the lens would come close in the last stride before it,
 runs:.9,        // and where he gets further ahead than that the lens hurries after him, by so many metres at the most
 lands:[.1,.03],// radians that it looks down and metres that it stays back for each metre that the rail raises it, or his feet would leave the picture just when he lands
 opens:2.6       // degrees that the lens opens while he is in the air, for each metre of it
}
// Neither speed nor force jumps at the ends of this step.
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// The same for the way up and down, but it pushes evenly and not only in the middle, so
// with the same force the arc is 7% shorter.
const heave=(t:number):number=>{t=clip(t);if(t>.5)return 1-heave(1-t);const u=4*t-1;return 5/16*(u*u/2-u**6/30+.8*u+1/3)}
// Rises like the line and bends below the most without a corner.
const soft=(m:number,most:number)=>m/(1+(m/(most||1e-9))**6)**(1/6)
type Fence={x:number,v:number,dx:number,dv:number,half:number,deep:number,top:number,wing:number,drop:number,at:number,gate:number}
// Fences on one line share an arc. first and last are their places in the course, at of a
// fence counts the metres from the first one, and between two of them the lens comes down so far.
type Line={list:Fence[],down:number[],first:number,last:number,top:number,drop:number}
export function overFences(course:Course,ground:(x:number,v:number)=>number){
 const own=course.mode===2?arc:ring
 // What he jumps decides, and not the wings beside it.
 const counts=(h:number)=>own.pole+(h-own.pole)*step((h-own.low[0])/(own.low[1]-own.low[0]))
 const far=course.mode===2?own.country:1,gates=course.mode===1?[]:course.g
 // A fence with an easier way beside it stands in the list twice with the same number.
 // Both are one step of the ride.
 const steps:string[]=[],turn=course.g.map(g=>{const key=g.k?g.num+'.'+g.part:'gate '+g.num;if(!steps.includes(key))steps.push(key);return steps.indexOf(key)})
 // An open water has only its flags, so a little is enough.
 const fences=gates.map((g,gate)=>{
  // Where he lands lower than he took off, the lens sinks with him while the fence still lies below it.
  const drop=clip(ground(g.p[0]-.5*g.d[0],g.p[1]-.5*g.d[1])-ground(g.p[0]+(g.l+1.5)*g.d[0],g.p[1]+(g.l+1.5)*g.d[1])-.25,0,2)
  return {gate,x:g.p[0],v:g.p[1],dx:g.d[0],dv:g.d[1],half:g.w/2,deep:g.l,top:ground(g.p[0],g.p[1])+(g.k===2?.85:course.mode===2?g.h:counts(g.h))+.15*drop,wing:ground(g.p[0],g.p[1])+(course.mode===2?g.h+.15*drop:ring.wing-ring.clear),drop,at:0}})
 const join=(route:number[])=>{
  const lines:Line[]=[]
  for(const i of route){
   const f={...fences[i]},line=lines.at(-1),b=line?.last===turn[i]-1?line.list.at(-1):undefined
   if(line&&b){
    const x=f.x-b.x,v=f.v-b.v,way=Math.hypot(x,v),gap=(way-b.deep)/far
    // Both are jumped nearly along the way from one to the other.
    if(gap<own.line&&x*b.dx+v*b.dv>.85*way&&x*f.dx+v*f.dv>.85*way){f.at=b.at+way;line.list.push(f);line.down.push(course.mode===2?step((gap-own.hold)/own.sag):clip((gap-own.hold)/own.sag));line.top=Math.max(line.top,f.top);line.drop=Math.max(line.drop,f.drop);line.last=turn[i];continue}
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
 // How high it is by the metres that the lens is past the first rail, at so many metres a second.
 const way=({list,down}:Line,at:number,long:number,pace:number)=>{
  const end=list.at(-1)!
  if(course.mode!==2){
   // In a ring it waits until he is over the top. Behind the
   // fence it comes down again, also for the next one on the same line, unless that stands so near that it stays up.
   const up=(f:Fence)=>{const [low,high]=ring.hop,t=high_(f);return heave((at-f.at)/pace/(low[0]+(high[0]-low[0])*t)+low[1]+(high[1]-low[1])*t)},off=(f:Fence)=>1-heave(((at-f.at-f.deep)/pace-ring.falls[1])/ring.falls[0])
   let k=up(list[0])*off(end);for(let i=1;i<list.length;i++)k*=1-down[i-1]*(1-off(list[i-1]))*(1-up(list[i]))
   return k
  }
  let k=heave((at-own.late)/long+1)*(1-heave((at-end.at-end.deep+own.late)/long/own.after))
  for(let i=1;i<list.length;i++){const from=list[i-1].at+list[i-1].deep;k*=1-down[i-1]*.5*(1-Math.cos(2*Math.PI*clip((at-from)/(list[i].at-from))))}
  return k
 }
 const high_=(f:Fence)=>{const [a,b]=ring.tall;return step((gates[f.gate].h-a)/(b-a))}
 // How far it has gone to the middle of the fence that it crosses.
 const inward=({list}:Line,at:number)=>{let out=1;for(const f of list)out*=step((Math.max(f.at-at,at-f.at-f.deep)-own.aside[0])/own.aside[1]/(far>1?1.6:1));return 1-out}
 // The lens stands at x, v and would hang at this height, the horse is at hx, hv, late is how many
 // metres it hangs further behind him than it does otherwise, and next
 // is the fence he jumps next, time in seconds. jolt are the metres by which the landing and the strides shake it: they and the way over the fence
 // together never push harder than the force. Apart they came to twice as much, because he lands just when the lens goes over the rail.
 // Answers with the metres to rise, the share of the way up and that of the way to the middle, from 0 to 1.
 let last=-1,share=0,speed=0,top=0,asked=-9,taken=-1,since=-99,lift=0,climb=0,goalWas=0,slopeWas=0,fresh=true
 const inside=new Spring(),nearing=new Spring(),leaving=new Spring(),flatter=new Spring(),coming=new Spring(),going=new Spring(),apart=new Spring(),squeezed=new Spring()
 return (x:number,v:number,hx:number,hv:number,height:number,next:number,time:number,pace=9,late=0,jolt=0)=>{
  let open=1,sum=0,high=0,beside=1,weight=0,tall=0,outside=1,away=1,left=1,flat=0,tight=0
  const add=(share:number,lift:number)=>{open*=1-share;sum+=share;high+=share*lift},rise=(top:number,drop=0)=>soft(Math.max(0,top+own.clear+extra-height),own.most+drop)
  const now=next<0?-9:turn[next]
  // Who stands before a fence or steps back from it needs no lens above him: after a refusal one
  // wants to see him, the fence and the rail.
  const passed=time-last,goes=coming.track(step((pace-own.slow[0])/(own.slow[1]-own.slow[0])),last<0||passed<0||passed>.55?0:passed,own.sinks)
  // In a ring he comes at five metres a second or at eight, and who is quicker has the same time for it over a longer way.
  const swift=course.mode===2?1:Math.min(1.5,Math.max(1,going.track(pace,last<0||passed<0||passed>.55?0:passed,2.5)/6)**2),extra=course.mode===2?0:ring.quick*(swift-1)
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
    const {at,off,half}=place(line,hx,hv),up=rise(crest(line,at-own.behind-late),line.drop),long=own.long*far*swift*Math.sqrt(Math.max(.25,rise(line.top,line.drop))),end=line.list.at(-1)!.at,room=off-half-own.beside-.3*Math.hypot(Math.max(0,-at,at-end),4)
    const stays=now-1===line.last&&line.list.at(-1)!.gate!==taken?1-step((time-since)/own.leave):1
    if(course.mode!==2){
     const there=(at:number,[a,b,c,d]:number[],deep:number)=>step((at-a)/(b-a))*(1-step((at-deep-c)/(d-c))),by=goes*(1-step(room/own.out))
     for(const f of line.list){away*=1-by*there(at-f.at,ring.closes,f.deep);if(!line.list.some(o=>o.at>f.at&&o.at-f.at-f.deep<ring.next))left*=1-by*there(at-f.at,ring.leaves,f.deep);if(gates[f.gate].k===2)flat=Math.max(flat,by*there(at-f.at,ring.closes,f.deep))}
    }
    const inner=goes*stays*inward(line,at-own.behind-late)*(1-step(room/own.out));outside*=1-inner
    if(course.mode!==2)tight=Math.max(tight,inner*(1-step((2*half-ring.narrow[0])/(ring.narrow[1]-ring.narrow[0]))))
    return {share:goes*stays*way(line,at-own.behind-late,long,Math.min(8,Math.max(4,going.x)))*(1-step(room/own.out)),up}
   })
   const top=Math.max(0,...all.map(q=>q.share));if(!top)continue
   let sum=0,share=0,up=0
   for(const q of all){const k=(q.share/top)**6;sum+=k;share+=k*q.share;up+=k*q.up}
   add(share/sum,up/sum)
  }
  for(const i of jumps){
   // Swinging round a wing the lens may pass over any fence from the side.
   const f=fences[i],u=x-f.x,w=v-f.v,along=u*f.dx+w*f.dv,side=Math.abs(u*f.dv-w*f.dx),wide=Math.max(0,side-f.half-.8),beyond=Math.max(0,-along,along-f.deep)
   if(wide>own.pass+1||beyond>own.pass+1)continue
   if(goes<1){const k=(1-goes)*(1-step((beyond-own.over[0])/own.over[1]))*(1-step(wide/1.5));if(k)add(k,rise(f.top))}
   const k=(1-step((Math.hypot(wide,beyond)-.4)/own.pass))*step((side-f.half+1.2)/own.edge)
   if(k){beside*=1-k;weight+=k;tall+=k*f.wing}
  }
  // A spring without overshoot. After a cut it is where it belongs at once.
  const dt=time-last,goal=1-beside;last=time
  // When the ride asks for the next fence the lines change at once, the lens doesn't.
  const middle=inside.track(1-outside,dt<0||dt>.55?0:dt,14),much=squeezed.track(tight,dt<0||dt>.55?0:dt,14),near=nearing.track(1-away,dt<0||dt>.55?0:dt,8),gone=leaving.track(1-left,dt<0||dt>.55?0:dt,8),water=flatter.track(flat,dt<0||dt>.55?0:dt,8)
  if(weight)top=tall/weight
  if(dt<0||dt>.55){share=goal;speed=0}
  else{const e=Math.exp(-own.calmly*dt),d=share-goal,m=(speed+own.calmly*d)*dt;share=goal+(d+m)*e;speed=(speed-own.calmly*m)*e}
  if(share>1e-4)add(share,rise(top))
  // A horse that runs up against the boards changes his way in one instant. The lens has weight
  // and doesn't: it keeps to the arc, but never moves off faster than this.
  // In a ring that holds for all of its way up and down, also for what the state of the ride asks of it (states.ts).
  const own_=course.mode===2?0:height,want=own_+(sum>0?(1-open)*high/sum:0)+jolt
  if(!(dt>0)||dt>.55){lift=want;climb=0;fresh=true}
  else{
   const slope=(want-goalWas)/dt,bend=(slope-slopeWas)/dt,n=Math.ceil(dt/.009),h=dt/n
   if(fresh){climb=slope;lift=want;fresh=false}
   // Far from where it belongs it goes there no faster than it can still brake, or it would pass it.
   else for(let i=1;i<=n;i++){
    const at=goalWas+(want-goalWas)*i/n,off=at-lift,far=step((Math.abs(off)-.05)/.15),most=Math.min(10*Math.abs(off),Math.sqrt(1.3*own.force*Math.abs(off))),a=Math.min(own.force,Math.max(-own.force,(1-far)*bend+40*(Math.sign(off)*most+(1-far)*(slope-bend*dt*(1-i/n))-climb)))
    climb+=a*h;lift+=climb*h
   }
   slopeWas=slope
  }
  goalWas=want
  // Over a pole in the ring there is nothing to look down on, so it does not fall back either.
  // Coming down fast it goes a few centimetres too far and back up, for a lens that stops at once is a jerk.
  return {lift:Math.max(-.35,lift-own_),share:apart.track(sum>0?(1-open)*(course.mode===2?1:clip(high/sum/1.1)):0,dt<0||dt>.55?0:dt,24),middle,over:ring.middle*middle+(ring.narrow[2]-ring.middle)*much,near,gone,water}
 }
}
// Lift the lens by so much and keep the pair as large, and nearly where it was in the frame.
export function crane(back:number,height:number,drop:number,reach:number,lift:number,grow=0,tilt=arc.calm,middle=1.35){
 // reach is how far ahead of the lens the target lies, drop how far below it.
 const up=height-middle,far=Math.hypot(back,up)+grow,now=Math.min(up+lift,far*.8),near=Math.sqrt(far*far-now*now)
 const pitch=Math.atan2(drop,reach)+tilt*(Math.atan2(now,near)-Math.atan2(up,back))
 return {back:near,height:middle+now,pitch}
}
