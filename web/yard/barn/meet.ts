// Over the door. The horse has seen you, and from then on it has an opinion.
// The ears are there first, then the eyes, and the head comes when it is worth
// the trouble. An open hand is worth it. A hand with nothing in it is not
// worth it for long, and a hasty one goes to the face of nobody.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import type {Manner} from '../hands'
import {atDoor,shownOf,type Habits} from '../habits'
import {greeting,mouthful,type Box} from './door'
import {wisp} from './wisp'
import {settle} from './settle'
import {oneSided} from '../homecoming/one-sided'

const feel={
 arrive:3.4,                  // seconds until it has looked at you and is free to look elsewhere
 near:.60,                    // a hand so close to the nose is meant for it, in metres
 touch:.085,                  // and so close it has arrived
 late:[.30,.13],              // seconds before a slow and a quick horse turn to something
 patience:[10,5],             // seconds of nothing until it looks elsewhere
 hasty:[1.5,4.2],             // pictures a second that a shy and an easy horse stand from a hand
 smell:[1.7,3.4]              // seconds it smells an empty hand, the greedy one longer
}
// The hand on its way over the picture, and what it is pointing at.
// `tries`: it has found the thing itself, and how far its lips are on the way there.
// `past`: you are busy with something beside him, and he keeps his head out of your way.
export type Offer={ray:T.Ray,on:boolean,speed:number,thing?:{at:T.Vector3,kind:string},tries?:number,past?:number}
// How far a neck is long: from where it begins to the lips, stretched. What lies farther away than that he does not reach, and the nearest
// place at which he could was found by chance: at the end of his way to your hand his head fell by a foot from one picture to the next.
// To the side it is less, because a bent neck is a shorter one, and behind his own shoulder there is nothing for him.
const root_=V(),side_=V()
export function within(w:Wish):Wish{
 if(!w.reach||!w.place)return w
 const h=w.heading??0,c=Math.cos(h),n=Math.sin(h);root_.set(w.place.x+.53*c,w.place.y+1.35,w.place.z-.53*n);side_.subVectors(w.reach,root_)
 const on=side_.x*c-side_.z*n,by=side_.x*n+side_.z*c,round=Math.atan2(by,on),a=clip(round,-1.2,1.2),far=side_.length(),most=1.41-.17*a*a;if(far<=most&&a===round)return w
 const flat=Math.hypot(on,by),k=Math.min(1,most/far);return {...w,reach:V(flat*(Math.cos(a)*c+Math.sin(a)*n),side_.y,flat*(Math.sin(a)*c-Math.cos(a)*n)).multiplyScalar(k).add(root_)}
}
export type Meeting=ReturnType<typeof meeting>
export function meeting(b:Box,l:Loose,m:Manner,who:Temper,began=0,tired=0,habit?:Partial<Habits>){
 const own=shownOf(habit),slow=1-.40*(own?.waits??0),heavy=own?.heavy??0,flank=V();if(own?.falls)oneSided(l,own.falls)
 const hay=began<.5&&m.door!=='turns'&&tired<.5?wisp(l,who.seed):undefined
 const calm=settle(6.5,13),willing={comes:1,looks:.82,waits:.45,turns:0}[m.door],lively=who.lively
 const s={t:began,greeted:0,mind:1,idle:0,near:0,close:0,smelled:0,had:0,shy:0,stroke:0,calm:0,off:9,contact:false,blew:0,plays:0,wet:0,under:0,flinched:9,tame:0,felt:0,side:-1,rouse:0}
 // Where the open hand lies: under his lips as soon as he is there, wherever the pointer is on his face.
 const offer=V(),lip:[number,number,number,number]=[0,0,0,0]
 const past:{t:number,p:T.Vector3}[]=[],hand=V(),nose=V(),target=V(),look=V(),ears=V(),spare=V();let pose:ReturnType<Loose['pose']>|undefined
 const late=mix(feel.late[0],feel.late[1],lively),patience=mix(feel.patience[0],feel.patience[1],lively)
 const wall=b.at(3.2,.9,-.5)
 // Where it looks when nobody gives it a reason to look at them.
 const about=[b.at(-3.4,1.3,2.2),b.at(3.6,1.2,2.6),b.at(.5,.2,1.7),b.at(-1.6,1.7,5),b.at(2.2,1.6,5.5)]
 const back=(sec:number)=>{for(let i=past.length-1;i>=0;i--)if(past[i].t<=s.t-sec)return past[i].p;return past[0].p}
 function step(dt:number,you:T.Vector3,o:Offer){
  s.t+=dt
  const hi=greeting(b,m,you,s.t*slow,tired),free=ease((s.t-feel.arrive+.9)/1.2)
  if(pose)nose.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root);else nose.copy(b.at(.3,1.4,.8))
  // The hand is as deep in the picture as the nose, never through the door.
  const deep=clip(spare.subVectors(nose,o.ray.origin).dot(o.ray.direction)-.03,.7,3.4);hand.copy(o.ray.origin).addScaledVector(o.ray.direction,deep)
  s.off=o.on?hand.distanceTo(nose):9
  const moving=o.on&&o.speed>.03
  s.idle=moving||o.thing?0:s.idle+dt;s.mind=clip(s.mind+(moving?dt*1.5:o.thing?dt*.8:s.idle>patience*.55?-dt/(patience*.6):0))
  // A quick hand in front of the face of a horse that does not know you.
  if(s.off<.75&&o.speed>mix(feel.hasty[0],feel.hasty[1],m.ease*(.35+.65*willing)))s.shy=1
  s.shy=Math.max(0,s.shy-dt/mix(2.8,1.1,m.ease));s.had=Math.max(0,s.had-dt)
  // How long the hand has been there and asks.
  // A numb one turns round to you, and that takes his nose away from the hand for a while. The hand is still meant: without this he turned to and fro.
  const wakes=(own?.deaf??0)>.5?.8*ease(s.rouse/.12):0
  const asks=o.on&&!o.thing&&s.off<feel.near+.45*s.near+wakes&&s.shy<.2&&s.had===0&&free>.6;s.close=asks?s.close+dt:Math.max(0,s.close-dt*2)
  const waits={comes:.05,looks:.7,waits:1.9,turns:99}[m.door]+2.2*(own?.deaf??0)+.9*(own?.waits??0),goes=asks&&s.close>waits
  s.rouse=clip(s.rouse+(goes||s.close>.4&&asks?dt/2.4:-dt/6));if((own?.deaf??0)>.5&&s.rouse<.8&&s.near<.05)s.near=0;else s.near=clip(s.near+(goes?dt*mix(1.0,2.2,lively)*(.5+.5*willing):-dt*2.2),0,mix(.86,1,ease(willing*1.2)))
  s.contact=goes&&s.near>.75&&s.off<feel.touch+.05+.16*heavy
  flanks(dt,o)
  if(s.contact){
   // Rubbed gently it stays. An empty hand that only hangs there is boring.
   const rubs=o.speed>.05&&o.speed<1.6;s.stroke=clip(s.stroke+(rubs?dt/1.6:-dt/2.5));if(!rubs)s.smelled+=dt
   if(s.smelled>mix(feel.smell[0],feel.smell[1],m.greed)&&s.stroke<.2){s.had=mix(5.5,3,m.greed);s.smelled=0;s.mind=.18;s.blew=1}
  }else{s.stroke=Math.max(0,s.stroke-dt/1.2);s.smelled=Math.max(0,s.smelled-dt*.4)}
  // He has seen who it is and lets his breath go at you, once, with the last of the hay in his mouth.
  if(!s.greeted&&began<.5&&tired<.5&&(m.door==='comes'||m.door==='looks')&&s.t>mix(4.4,3.5,lively)){s.greeted=1;if(!s.contact)s.blew=1}
  s.blew=Math.max(0,s.blew-dt/1.5);s.calm=clip(s.calm+(s.stroke>.5?dt/4:-dt/6))
  // What is worth looking at: the thing you point at, your hand while it moves, you.
  const elsewhere=about[Math.floor(s.t/mix(6.5,4.2,lively)+who.seed)%about.length]
  if(o.thing)target.copy(o.thing.at);else if(o.on&&(s.idle<1.3||s.off<.7))target.copy(hand);else target.copy(you)
  past.push({t:s.t,p:target.clone()});while(past.length>2&&past[1].t<s.t-1)past.shift()
  ears.copy(back(late*.35));look.copy(back(late));const away=1-ease((s.mind-.12)/.3);if(away>0)look.lerp(elsewhere,away)
  // A greedy horse knows what the bucket means.
  const hope=o.thing?.kind==='feed'?m.greed:o.thing?.kind==='lead'?.35+.4*lively:0
  const attends=m.door==='turns'?.06+.20*ease((s.close-1)/2)*(1-ease((s.close-5)/1.5)):mix(.50,.80,willing)*mix(1,.62,away)
  const w:Wish={...hi,look:u(hi.look,look,m.door==='turns'?free*.25*ease((s.close-1)/2):free),heed:mix(hi.heed??0,clip(attends+.15*hope),free),eye:s.off<1.4&&o.on?hand.clone():back(late*.2).clone(),watch:free*(1-.85*away)*(m.door==='turns'?.4:1),
   level:(hi.level??0)+free*(m.door==='turns'?0:.40*s.shy+.18*hope-.42*s.calm-.10*away),flare:Math.max(hi.flare??0,.75*(s.contact?1:0)*(1-s.stroke),.55*s.shy,s.blew,.45*hope),blow:Math.max(s.contact?.8:0,s.blew,.5*s.shy),
   doze:Math.max(hi.doze??0,.42*s.calm+.10*away*(1-lively)),lip:s.contact?mix(.32,.55,m.greed)*(1-.5*s.stroke)+.35*s.calm:.15*hope,pin:m.door==='turns'?Math.max(hi.pin??0,.5*ease((.8-s.off)/.4)):m.door==='waits'?.14+.22*s.shy:0
  }
  // One ear stays with you, the other with whatever it is.
  w.hark=m.door==='turns'?[hi.hark?.[0]??(s.close>.6?you:undefined),undefined]:away>.6?[undefined,undefined]:[ears.clone(),s.near<.2&&(m.door==='waits'||(m.seat??0)>.3)?undefined:ears.clone()]
  const rest=hi.reach!,n0=(hi.near??0)*(1-s.shy)*(1-.3*away)
  // Towards the bucket it stretches a little, as if that would help.
  if(hope>.4&&s.near<.05){rest.lerp(o.thing!.at,.16*hope)}
  w.reach=rest.clone().lerp(spare.copy(hand).add(V(0,.02,0)),ease(s.near*1.15));w.near=Math.max(n0*(1-ease(s.near*1.4)),0)+ease(s.near)*(willing>.9?1:mix(.72,.96,willing))
  // Something new lies on the door. It is not eaten, but one can find out. For
  // that it goes back half a step, because the neck does not fold so short.
  if(o.tries&&o.thing){const k=ease(o.tries);w.place=w.place!.clone().addScaledVector(b.out,-.42*k);w.reach!.lerp(spare.copy(o.thing.at).add(V(0,.055,0)),k);w.near=mix(w.near!,.94,k);w.lip=Math.max(w.lip??0,.62*k);w.flare=Math.max(w.flare??0,.5*k);w.level=mix(w.level??0,-.35,.6*k)}
  // He looks on from half a step farther back, with his head on his own side of the post.
  if(o.past){const k=ease(o.past);w.place=w.place!.clone().addScaledVector(b.out,-.46*k);w.near=(w.near??0)*(1-.86*k);w.level=mix(w.level??0,.02,k);w.lip=(w.lip??0)*(1-k)}
  // The head goes with it, down and up again.
  if(s.greeted===1&&s.blew>0){const n=Math.sin(Math.PI*(1-s.blew))*s.blew;w.bend=[-.10*n,0,0,-.16*n]}else if(s.greeted===1&&s.blew===0)s.greeted=2
  pose=l.pose(s.t,within(calm(dt,eased(dt,own?atDoor(w,own,{t:s.t,seed:who.seed,you,hand:ease(s.near*1.2),rouse:s.rouse,wall,flinched:s.flinched*(1+.5*s.tame),side:s.side}):w))));hay?.step(clip(1-s.t/mouthful),pose,w.chew??0,s.t)
  // An empty hand is worth a look with the upper lip. It goes over the palm and to its edges, in case.
  s.plays=clip(s.plays+(s.contact&&s.stroke<.4&&s.had===0?dt/.7:-dt/.35));s.wet=clip(s.wet+(s.plays>.9?dt/3:-dt/25))
  const f=s.t+who.seed*1.7,q=ease(s.plays)*mix(.55,1,m.greed);lip[0]=q*(.62*Math.sin(4.4*f)+.34*Math.sin(7.7*f+1.1));lip[1]=q*(.50+.26*Math.sin(6.1*f+.7));lip[2]=q*(.16+.12*Math.sin(5.2*f+2));lip[3]=.28*q
  spare.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root);s.under+=(ease((.62-s.off)/.30)*ease(s.near*1.5)-s.under)*Math.min(1,dt*4);offer.copy(hand).add(V(0,.02,0)).lerp(spare,.94*s.under)
  return pose
 }
 // When something else is worth looking at, his head begins to turn and does not leap: `calm` alone starts at full speed.
 const soft:{look?:T.Vector3,reach?:T.Vector3}={}
 function eased(dt:number,w:Wish):Wish{
  const out={...w};for(const k of ['look','reach'] as const){const to=w[k];if(to)out[k]=(soft[k]=soft[k]?.lerp(to,1-Math.exp(-dt*10))??to.clone()).clone()}
  // A hand beside his jaw is no place to look at: a little farther on it would be behind his ears, and his head would have to be on the other
  // side all at once. What is that near he looks at past his nose.
  if(out.look&&pose){const h=w.heading??0,d=spare.set(1.08,1.85,0).applyMatrix4(pose.face).applyMatrix4(pose.root).sub(out.look).negate(),on=d.x*Math.cos(h)-d.z*Math.sin(h),near=1-ease((d.length()-.45)/.45);if(near>0&&on<.35)out.look.add(V(Math.cos(h),0,-Math.sin(h)).multiplyScalar((.35-on)*near))}
  return out
 }
 // A hand beside his shoulder or his ribs, and he is sharp: he starts, and a little less each time.
 function flanks(dt:number,o:Offer){
  s.flinched+=dt;s.tame=Math.max(0,s.tame-dt/40);if(!own?.starts||!pose)return
  let near=9;for(const [x,y] of [[.60,1.46],[.40,1.30],[.12,1.26],[-.20,1.26],[-.50,1.28]])for(const z of [-.24,.24]){const d=o.ray.distanceToPoint(flank.set(x,y,z).applyMatrix4(pose.trunk).applyMatrix4(pose.root));if(d<near){near=d;s.side=Math.sign(z)}}
  const there=o.on&&!o.thing&&s.off>.38&&near<.20;s.felt=there?s.felt+dt:0;if(there&&s.felt-dt<=0&&s.flinched>1.1){s.flinched=0;s.tame=Math.min(1.6,s.tame+.4)}
 }
 const u=(a:T.Vector3|undefined,c:T.Vector3,k:number)=>(a??c).clone().lerp(c,k)
 return {step,get state(){return s},hand,nose,offer,lip,get press(){return clip(.12+.5*s.plays*(.6+.4*Math.abs(lip[0])))*s.under},get pose(){return pose}}
}
