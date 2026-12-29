// What a horse does with its body when it turns, strikes off, comes back, stops and steps
// backwards. The riding core moves the feet and the weight; a horse shows the change
// before and after that, and without it the picture is a model that runs on a rail.
//
//  lean       weight that goes round a bend has to stand inside of its feet. The legs do
//             most of it and the trunk less (balance() in equitation.ts has the trunk).
//  glance     he looks into the bend before he turns, and at the next fence before the
//             rider has him straight in front of it.
//  strike-off the hind foot that begins the canter has to carry the whole horse for a
//             moment: the croup goes down, withers and neck come up.
//  coming back the hind legs come under, the back rounds, the neck comes up and shorter.
//             A halt out of the canter sits deepest just before the last step.
//  backwards  croup low, back round, nose in, one diagonal after the other.
//  change     of lead: a higher moment in the air, the hips go over to the new side.
//
// Next to nothing is remembered. The canter begins at 4.32 m/s whenever it does, so the speed
// says how long ago that was, and what the rider asked for in the last second stands in the
// controls that every ride keeps. Only how long he has stood nobody tells: life.ts keeps the
// last tick at which he still went, and after a jump in time he simply stands. By eye, from photographs. For the lean see docs/gaits.md.
import {clip} from '../mesh'
import type {Mood} from './reactions'
import {changeOf,heldTo,steady} from './gait-change'

// For pictures of before and after: true takes everything of this file away again.
export const study={off:false}
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
const bump=(t:number,a:number,b:number,c:number)=>t<=0?0:smooth(t/a)*(1-smooth((t-a-b)/c))

// The line from the feet to the weight, in radians to the inside, by a formula of physics:
// atan(v²/(g r)). Sound horses on a circle lean by about all of it, young ones by a little more
// and the older and better ridden ones by a little less (docs/gaits.md, [JJ]). Up to riding 25 it was
// three quarters (all = false), and he turned like a car. have is what the trunk does already by
// turning over; this is what the legs still owe.
const HIP=1.24
export function legLean(speed:number,turn:number,trunk:number,ground:number,all=false){
 if(study.off)return {side:0,down:0}
 const want=(all?.94:.74)*Math.atan(speed*turn/9.81)*ground*ramp(speed,1.2,4.6),have=(HIP-.52)*Math.sin(trunk)
 const most=all?.46:.30,side=HIP*Math.sin(want)-have,in_=Math.sign(side)===Math.sign(want)?Math.tanh(Math.abs(side)/most)*most*Math.sign(side):0
 // The hip goes round the hoof, so the leg keeps its length.
 return {side:in_,down:HIP-Math.sqrt(HIP*HIP-in_*in_)}
}
// The most that each gait does when it is asked for. Faster than this and he is being held back.
const own=[0,1.58,3.48,7.4,9.9]
// How hard he is being held back, 0 to 1. goal is the gait he has been asked for (s[5]).
const paceOf=(goal:number)=>{const g=Math.min(4,Math.max(0,goal)),i=Math.floor(g);return own[i]+(g-i)*((own[i+1]??own[i])-own[i])}
export const heldBack=(v:number,goal:number)=>smooth((v-paceOf(goal))/1.6)
type Steps=readonly {tick:number,input:readonly number[]}[]
const gathering=(t:number)=>smooth(t/.10)*(1-ramp(t,.45,.9))
// What the rider's hand asked for on the average of the last quarter of a second, how long
// ago he asked for another gait, and for how much of the last half second he had him go
// backwards (undefined where nobody kept the controls).
export function askedFor(steps:Steps|undefined,tick:number,bend:number){
 if(!steps?.length)return {steer:bend,since:9,back:undefined,sent:0}
 let i=steps.length-1;while(i>0&&steps[i].tick>tick)i--
 let steer=0,since=9,back=0,end=tick,sent=0,held=0
 for(let k=i;k>=0;k--){
  const {tick:from,input}=steps[k],a=clip((tick-end)/30),b=k?clip((tick-from)/30):1
  // A hill over the last quarter of a second: a neck that answered the hand from one tick to the next had the nose
  // go off to the side at 2 m/s out of nothing.
  steer+=input[0]*(smooth(b)-smooth(a))
  if(input[5]&64)back+=clip((tick-from)/60)-clip((tick-end)/60)
  end=from
  if(since===9&&input[5]&7)since=Math.max(0,(tick-from)/120)
  // sent: he has been sent on and gathers himself, 0 to 1. Who says it three times in half a second has said it once, who says
  // it again and again has him stay gathered, and who holds him after that lets it run out.
  if(input[5]&7){const ago=Math.max(0,(tick-from)/120);if(input[5]&1)sent=Math.max(sent,gathering(ago)*(1-smooth(held/.2)));else held=ago}
  if(tick-from>300)break
 }
 return {steer,since,back,sent}
}
// A quarter of a second after he was asked it shows, and a horse that has just refused is no
// horse that is being stopped.
const eased=(since:number,stopped:number)=>smooth(since/.32)*smooth((stopped-1)/.8)
export const asking=(steps:Steps|undefined,tick:number,stopped:number)=>eased(askedFor(steps,tick,0).since,stopped)
// The gait he had been asked for just before this tick, out of what the hand did since the start.
export function wanted({steps,events,start=3}:{steps?:Steps,events:readonly {type:number,tick:number,side?:number}[],start?:number},tick:number){
 let goal=start,k=0
 const stops=events.filter(e=>e.type===7&&e.tick<tick)
 steps?.forEach(({tick:from,input},i)=>{
  while(k<stops.length&&stops[k].tick<from)goal=stops[k++].side?2:0
  for(let t=from,n=0;t<Math.min(tick,steps[i+1]?.tick??tick)&&n<4;t++,n++){
   if(input[5]&1)goal=Math.min(3,goal+1);if(input[5]&2)goal=Math.max(0,goal-1);if(input[5]&4)goal=0
  }
 })
 return goal
}
export type Seen={next?:{p:readonly number[]},other?:number,steps?:Steps,changed?:number,earlier?:number,stopped?:number,stood?:number,ran?:number,version?:number}
// stood is how many seconds he has stood since he last went, ran how fast he was when he refused.
export function manage(m:Mood,s:Float32Array,free:number,{next,other=0,steps,changed=9,earlier=9,stopped=9,stood:stands=9,ran=0,version=25}:Seen={}){
 if(study.off)return
 const v=s[4],goal=Math.min(4,Math.max(0,Math.round(s[5]))),gait=s[6],w=free,{steer,since,back:hold,sent}=askedFor(steps,s[0],s[14]),asked=eased(since,stopped),change=changeOf(s,version),{goal:to,wish,halts}=heldTo(s,version,asked)
 // He may be at rest for a quarter of a second before the last hoof is down and the core calls it a halt: what follows a halt counts from there.
 const stood=version>=26&&change.halt?gait?Math.min(stands,change.halt.since):change.halt.since:stands
 // Up into the canter. The first two strides after 4.32 m/s are over at about 5.6.
 // A slow canter has the same body, and one who refuses out of it loses it in the next strides.
 const still=goal>=3?1:ran?1-smooth(stopped/.40):0,went=goal>=3?v:ran
 if(version>=26){
  // From 26 on that happens at any speed, so there the seconds say it. Leg and hand ask for it a second or two
  // before the hind foot comes on which he can strike off. For so long he gets ready: he grows shorter, the poll comes up and the hind
  // legs step under. Then the outside hind foot carries him alone, the croup sits down on it and withers and neck come up over
  // the first stride: a horse that runs from the trot into the canter lies flat and gets longer. Who falls out of it again
  // before that stride is over lets go of it as quickly, but not in one tick.
  const {share}=change,ready=w*smooth((Math.min(3,steady(s,5))-2.15)/.7)*smooth((3-share[1]-2*share[2]-3*share[3]-.15)/.7)*ramp(v,.5,1.4),up=w*bump(change.struck,.21,.16,.72)*(gait>=3?1:1-smooth(change.fell/.28))
  m.neck+=.15*ready+.20*up;m.head-=.07*ready+.09*up;m.pitch+=.018*ready+.080*up;m.tuck+=.085*ready+.150*up;m.sink+=.030*ready+.055*up;m.chest+=.010*ready+.026*up;m.step+=.10*ready+.18*up
  m.flag+=.12*ready+.30*up;const e=.35*ready-.25*up;m.ears[0]-=e;m.ears[1]-=e
 }else if(version<26&&still&&went>2.6&&went<6){
  const up=w*still*ramp(went,3.75,4.45)*(1-ramp(went,4.75,5.85))
  m.neck+=.13*up;m.head-=.05*up;m.pitch+=.055*up;m.tuck+=.14*up;m.sink+=.050*up;m.chest+=.02*up;m.step+=.18*up;m.flag+=.25*up;m.ears[0]-=.25*up;m.ears[1]-=.25*up
 }
 // Half a ton does not begin to walk, it is pushed off. First he gathers himself: the croup goes down over
 // a hind leg that bends, the neck comes up. Then he leans into it, the neck goes down and out and the
 // weight falls forward over the first step, and the one hind leg opens behind him.
 // From 26 on the wish to go on comes over him in half a second: he may be asked for it before he has stopped. And who
 // trots off after three steps does not lose all of this in the tick in which he does.
 const goes=version<26?Number(goal>=1&&gait<=1):(1-halts)*(change.share[0]+change.share[1])
 if(goes&&v<1.5){
  const ready=w*goes*(1-ramp(v,.08,.55))*(hold===undefined?0:version<26?gathering(since):sent),off=v>0?w*goes*bump(v,.42,.25,.85):0
  m.neck+=.095*ready-.175*off;m.head+=-.07*ready+.08*off;m.tuck+=.150*ready-.045*off;m.sink+=.050*ready;m.pitch+=.020*ready-.034*off;m.chest+=.012*ready-.022*off
  m.up-=.018*off;m.ears[0]+=.4*ready;m.ears[1]+=.4*ready;m.nostril+=.25*off;m.step+=.12*off
 }
 // Out of the walk into the trot he springs: one round moment behind, and the withers come up.
 // Who is asked for more in the middle of it goes on into the canter with it, and it runs out there.
 const trots=version<26?Number(gait<3):gait<3?1:1-change.share[3]
 // It counts from there, and not from the last time that he was asked: a tired horse whom the leg woke up at the trot, after
 // three seconds of it, threw his head up by ten centimetres in one tick.
 const asks=version<26?Number(goal>=2):ramp(steady(s,5),1.1,2),lately=version<26?1-ramp(since,1.7,2.4):gait>=2?1-ramp(change.sprang??9,1.7,2.4):change.from<2?1:smooth(change.since/.3)
 if(asks&&gait>=1&&trots&&lately&&v>1.5&&v<3.3){
  const spring=w*trots*asks*ramp(v,1.6,2.15)*(1-ramp(v,2.35,3.2))*lately;m.neck+=.085*spring;m.head-=.04*spring;m.tuck+=.095*spring;m.sink+=.030*spring;m.pitch+=.024*spring;m.step+=.20*spring;m.flag+=.22*spring
 }
 // Down again. held is nought once he goes the pace that is asked for.
 if(halts||wish&&v-paceOf(to)>.05){
  // He does not spring up again as the last hoof stops: he sits, and then he lets go. Who has only just walked on (begins)
  // is not stopping, though what he was held to still runs out.
  const held=w*wish*heldBack(v,to),begins=version>=26&&change.from<gait?smooth((change.since-.5)/.5):1,rests=version>=26&&change.halt?smooth((change.halt.went-.5)/.5):1,settle=gait>0?Math.max(begins,version>=26&&change.from===0&&change.halt?rests*(1-smooth((change.halt.since-.10)/.60)):0):rests*(1-smooth((stood-.10)/.60)),end=w*halts*settle*(1-ramp(v,.9,2.4)),sum=.75*(held+end),sit=version<26?Math.min(1,sum):sum<.7?sum:.7+.3*Math.tanh((sum-.7)/.3)
  m.neck+=.17*sit;m.head-=.15*sit;m.tuck+=.23*sit;m.sink+=.080*sit;m.pitch+=.065*sit;m.arch+=.008*sit;m.up-=.012*sit;m.chest+=.018*sit
  // A canter that has to stop at once: he sits down on it with both hocks under him and holds it with his back,
  // and at the halt the neck, which had come up, goes on down past its place, and he blows.
  const hard=w*halts*smooth((v-1.6)/2.6),rest=version<26?Number(gait===0):change.share[0],since_=version>=26&&change.halt?change.halt.since:stood,down=w*halts*rest*bump(since_-.35,.45,.15,1.0)
  m.tuck+=.100*hard;m.sink+=.050*hard;m.pitch+=.030*hard;m.under+=.05*hard;m.neck+=.05*hard-.13*down;m.head+=.05*down;m.puff+=.35*bump(since_-.55,.10,.10,.40)*w*halts*rest;m.fetlock=Math.max(m.fetlock,.8*hard)
  // The noseband is closed: he gives in the jaw and does not gape. From .3 on the lips part.
  m.jaw+=.09*sit;m.ears[0]-=.35*sit;m.ears[1]-=.35*sit;m.step+=.10*held;m.clamp+=.2*sit
 }
 // The canter that fell apart without anybody asking for it, at any speed: for a moment he runs on into the trot
 // with his weight in front of him, the croup comes up and the neck goes down and out, and then he catches himself.
 if(change.fell<1.4&&gait>0&&(version>=26||goal>=3)){
  // A no in the middle of that does not end it in one tick: the nose went down by three centimetres.
  const past=smooth((stopped-1.2)/.8),on=w*(1-change.share[3])*(version>=26&&change.fell>stopped?Math.max(past,1-smooth(stopped/.3)):past),falls=on*bump(change.fell,.20,.12,.55)*ramp(v,2.2,4.2),caught=on*bump(change.fell-.34,.26,.10,.60)*ramp(v,2,3.6)
  m.neck+=-.120*falls+.085*caught;m.head+=.075*falls-.03*caught;m.pitch+=-.022*falls+.014*caught;m.tuck+=.085*caught;m.sink+=.022*caught;m.ears[0]-=.5*falls;m.ears[1]-=.35*falls
 }
 // Backwards. The core walks the feet in pairs while the speed stays at nought. The croup
 // stays down for all of it and gives a little with every pair that comes off the ground.
 // Who is let go forwards out of it comes up again over his first step and not in the tick in which he goes.
 const backs=version<26?Number(gait===0):change.share[0]
 if(backs){
  let lift=0;for(let i=0;i<4;i++)lift=Math.max(lift,s[49+4*i])
  const back=w*backs*(hold===undefined?(s[10]>.5?smooth(lift/.012):0):smooth(hold)*(1-smooth(v/.4)))*(.8+.2*smooth(lift/.08))
  if(back){m.tuck+=.19*back;m.sink+=.056*back;m.pitch+=.030*back;m.neck-=.05*back;m.head-=.19*back;m.arch+=.008*back;m.jaw+=.12*back;m.ears[0]-=.45*back;m.ears[1]-=.45*back}
 }
 // A change of lead happens in the air, so that is higher once, and the hips change sides.
 // He lands on one lead and may change to the other a fifth of a second later: what the first one did runs out under the second.
 if(changed<.6&&gait>=3){
  const leap=w*Math.max(bump(changed,.09,.03,.26),bump(earlier,.09,.03,.26)),hips=w*(s[8]||1)*(bump(changed,.12,.06,.36)-bump(earlier,.12,.06,.36))
  m.up+=.030*leap;m.neck+=.055*leap;m.tuck+=.06*leap;m.pitch+=.012*leap;m.step+=.35*leap
  m.yaw+=.045*hips;m.roll+=.035*hips;m.swing-=.022*hips;m.swish-=.55*hips;m.flag+=.25*leap
 }
 // The head goes to the inside before the body does. s[14] is how far the turn has come.
 // In the bend it stays there, so that from the saddle his inside eye can be seen.
 // From 26 on the core has it back and forth from tick to tick where the hand is not still, and his nose went with it.
 const come=version<26?s[14]:steady(s,14)
 let eye=(.17*Math.tanh(1.3*(steer-come))+.14*Math.tanh(1.9*come))*smooth(v/1.2)
 // The next fence draws his eyes from 25 m on, once it is not behind him.
 // It lets go of his eyes as slowly as he leaves the canter.
 const canters=version<23?Number(gait>=3):change.share[3]
 if(next&&canters){
  const x=next.p[0]-s[1],z=next.p[1]-s[2],far=Math.hypot(x,z);let to=Math.atan2(x,z)-s[3];to-=2*Math.PI*Math.round(to/(2*Math.PI))
  // Nobody looks over his shoulder, and what is straight ahead needs no turn of the head.
  eye+=.26*(1-other)*canters*Math.tanh(1.1*to)*(1-ramp(Math.abs(to),1.15,1.9))*ramp(far,3,8)*(1-ramp(far,17,27))
 }
 // Turns of the neck count to the left.
 m.bend-=w*.62*eye;m.face-=w*.75*eye;m.tilt+=w*.18*eye
}
