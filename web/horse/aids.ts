// What the hand, the leg and the weight of the rider do to the body of his horse. From version
// 25 on the riding core says how he is being ridden (places 156 to 165 of the state); here it
// is turned into muscle and bone, as numbers that pair.ts adds to the pose (reactions.ts has
// the list). All of it lies on top of the way of going that belongs to the horse, and none of
// it is remembered: a replay and a seek give the same horse.
//
// What one sees, from books on riding and from standing in the middle of a school:
//  frame     collected: the hind legs step under, so the croup sinks and the withers grow; the
//            neck stands up and arches out of them, the nose comes in, every step goes up
//            before it goes on. Strung out: one long flat line, hind legs left behind.
//  forehand  the weight has run forward: withers down, neck down and out, the croup the highest
//            place of the horse, forefeet that hardly leave the ground.
//  hang      he leans on one rein. That shoulder falls out, the ribs with it, the neck is bent
//            away from it and the quarters go the other way. The whole horse is tipped over to
//            that side like a motorcycle that will not turn.
//  against   head up, throat out, back hollow, the hind legs shut out behind. Jaw open and
//            pushed across, ears flat, a tail that wrings and does not swing.
//  a rein    the lower jaw gives first, then the poll, and only then the neck. Both held hard
//            shorten the neck, and none held lets the nose go.
//  flow      a horse that has found out that he can jump: more spring, higher knees, ears on
//            the next fence, the tail carried and swinging.
// Every one of them can be seen from behind the rider at .8: where the quarters are, how high
// the croup is, on which side the neck comes out beside him, what the tail does.
import {clip} from '../mesh'
import {bell,type Mood,type Rode} from './reactions'

// Where the core keeps them. St in content/ride-events.ts gets the same names with version 25.
export const Aid={Flow:156,ReinL:157,ReinR:158,Leg:159,Weight:160,Frame:161,Forehand:162,Hang:163,Against:164,Beat:165} as const
export const since=25
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const add=(m:Mood,w:number,p:Partial<Record<keyof Mood,number>>)=>{if(w)for(const k in p)(m as unknown as Record<string,number>)[k]+=w*p[k as keyof Mood]!}
const ears=(m:Mood,x:number)=>{m.ears[0]+=x;m.ears[1]+=x}

// free is nought over a fence, where the jump has the body, t the clock in seconds.
export function ridden(m:Mood,s:Float32Array,version:number,free:number,t:number){
 if(version<since)return
 const go=smooth(s[4]/1.1),w=free*go,phase=2*Math.PI*s[7],held=clip(s[Aid.ReinL]),right=clip(s[Aid.ReinR])
 // The middle of the frame is how this horse goes when nobody asks for more.
 const f=s[Aid.Frame],round=w*smooth((f-.48)/.40),long=w*smooth((.46-f)/.38),heavy=w*smooth(s[Aid.Forehand]*1.05),hang=w*clip(s[Aid.Hang],-1,1),cross=free*(.35+.65*go)*smooth(s[Aid.Against]*1.05),flow=w*smooth(s[Aid.Flow])
 add(m,round,{neck:.215,head:-.42,chest:.027,up:.003,pitch:.026,tuck:.205,sink:.074,arch:.014,step:.42,under:.075,bounce:.10,crest:.034,flag:.40})
 ears(m,-.18*round)
 add(m,long,{neck:-.235,head:.235,chest:-.026,up:-.012,pitch:-.014,tuck:-.100,sink:-.014,arch:-.006,step:-.24,under:-.075,bounce:-.34,crest:-.010,clamp:.45})
 // Every forefoot that comes down drives him a little farther into the ground.
 const thud=s[6]>=3?.5-.5*Math.cos(phase-.7):.5-.5*Math.cos(2*phase-.4)
 add(m,heavy,{neck:-.265-.035*thud,head:.115,chest:-.056-.014*thud,up:-.020,pitch:-.038-.030*thud,tuck:-.050,sink:-.022-.020*thud,step:-.30,under:-.030,bounce:-.24,crest:-.006,clamp:.30*(1-thud),flag:.42*thud})
 // Above nought to the right. The neck bends the other way, the quarters swing out behind it.
 const g=Math.sign(hang)*Math.abs(hang)**1.15
 add(m,g,{bank:.125,bend:.31,face:.10,tilt:.13,swing:-.125,yaw:-.075,roll:.055})
 add(m,Math.abs(g),{neck:-.035,head:.055,jaw:.14,step:-.08})
 m.ears[g>0?1:0]-=.35*Math.abs(g)
 if(cross){
  // The jaw is never still. Two slow beats that do not fit each other.
  const work=.62+.38*Math.sin(5.1*t+1.3*Math.sin(1.9*t)),side=Math.tanh(1.8*Math.sin(2.3*t+.8*Math.sin(.71*t)))
  add(m,cross,{neck:.285,head:.33+.05*work,chest:.030*(1-round),up:-.010,pitch:.018*(1-round),tuck:-.125,arch:-.020,crest:-.040,jaw:.55+.35*work,step:.12,under:-.060,bounce:-.10,clamp:.35,white:.45,nostril:.35,bend:.055*side,face:.12*side,tilt:-.12*side,swing:-.045*side,yaw:-.03*side})
  // The tail goes round and round. It stops for a moment and begins again.
  m.swish+=cross*(1.05*Math.sin(8.3*t+.9*Math.sin(2.1*t))*(.45+.55*smooth(.5+.9*Math.sin(1.3*t))));ears(m,-1.0*cross)
 }
 // The hand. .5 is a rein that is held and says nothing.
 const hardL=smooth((held-.50)/.50),hardR=smooth((right-.50)/.50),one=hardL-hardR,both=Math.min(hardL,hardR),lost=w*smooth((.42-Math.max(held,right))/.42)
 add(m,free*one,{bend:.105,face:.205,tilt:-.055})
 add(m,free*Math.abs(one),{head:-.055,jaw:.20,neck:.012})
 add(m,free*both,{neck:.065,head:-.135,jaw:.24,chest:.012,step:.06})
 add(m,lost,{neck:-.055,head:.105})
 const spring=.5+.5*Math.cos((s[6]>=3?1:2)*phase+.6)
 add(m,flow,{neck:.050+.02*spring,head:.02,up:.002,pitch:.004,step:.34,bounce:.26,flag:.48,nostril:.20,lid:-.12,tuck:.03,swish:.30*Math.sin(phase+.4)});ears(m,.85*flow)
 // Over the fence: who does not let go of the reins catches him in the mouth. The neck cannot
 // go out, so the back goes down and the hind legs drop after it.
 const caught=(1-free)*smooth((Math.max(held,right)-.58)/.36)
 add(m,caught,{neck:.20,head:.27,jaw:.85,chest:.045,tuck:-.150,arch:-.030,crest:-.028,white:.5,swish:.5*one});ears(m,-.9*caught)
}
// ---- At once -------------------------------------------------------------------------
// The body needs a stride to do what it is told. That he has heard it he shows in a fiftieth of
// a second: an ear goes to the rider, the jaw gives, the skin of the flank twitches where the leg
// has touched it. This is taken from the controls that every ride keeps (Rode.steps), so it
// comes on the tick itself and not when the core has worked it out.
// Which control is a leg and which a hand: button 1 asks for the next gait, 8 for the jump, and
// the second control drives. 2 and 4 bring him back, the fourth control gathers him, the
// first one turns. A core that keeps its leg somewhere else still shows it in St.Leg.
export type Heard={leg:number[],left:number[],right:number[]}
type Steps=readonly {tick:number,input:readonly number[]}[]
// Seconds since each aid of the last second.
export function heard(steps:Steps|undefined,tick:number,pulse=0):Heard{
 const h:Heard={leg:[],left:[],right:[]}
 if(steps?.length){
  let i=steps.length-1;while(i>=0&&steps[i].tick>tick)i--
  for(let k=i;k>0&&tick-steps[k].tick<110;k--){
   const a=steps[k-1].input,b=steps[k].input,t=(tick-steps[k].tick)/120,rose=(j:number,by:number)=>b[j]>=by&&a[j]<by,on=b[5]&~a[5],both=on&6||rose(3,.15)
   if(on&9||rose(1,.30))h.leg.push(t)
   if(both||b[0]<=-.16&&a[0]>-.16)h.left.push(t)
   if(both||b[0]>=.16&&a[0]<.16)h.right.push(t)
  }
 }
 // It fades within a stride, so what is left of it tells how long ago it was.
 if(pulse>.04&&!h.leg.some(t=>t<.6))h.leg.push(.5*(1-clip(pulse)))
 return h
}
// seed is the number of the horse: every one has an ear of his own for the rider.
export function answer(m:Mood,s:Float32Array,version:number,steps:Steps|undefined,free:number,seed:number){
 if(version<22)return
 const h=heard(steps,s[0],version<since?0:s[Aid.Leg]),far=1-.6*smooth(clip(s[36])/.6),own=seed%2?1:0,w=free
 // Of two aids in a row the stronger answer counts, so that a new one does not cut off the old one.
 const top=(list:number[],after:number,a:number,b:number,c:number)=>{let x=0;for(const t of list)x=Math.max(x,bell(t-after,a,b,c));return x}
 if(h.leg.length){
  // The leg: skin first, then the ear, then the hind leg that is just coming forward.
  const on=(...q:[number,number,number,number])=>top(h.leg,...q),hind=on(.02,.10,.14,.30),ear=w*far*on(.008,.036,.18,.32)
  m.twitch+=on(.008,.030,.030,.13)-.45*on(.11,.05,.02,.12);m.under+=w*.030*hind;m.step+=w*.10*hind;m.tuck+=w*.045*hind;m.up+=w*.005*hind;m.flag+=w*.16*on(.020,.06,.05,.30)
  m.ears[own]-=.95*ear;m.ears[1-own]-=.20*ear
  if(version>=since){
   // On the beat it was easy for him: he blows softly and looks ahead. Off the beat it was a
   // kick, and the tail says so.
   const good=w*smooth((s[Aid.Beat]-.55)/.35),bad=w*smooth((.42-s[Aid.Beat])/.34),blow=on(.13,.06,.09,.28),ahead=on(.30,.14,.30,.40)
   m.puff+=.42*good*blow;m.nostril+=.45*good*(blow+.5*ahead);m.neck-=.022*good*blow;m.ears[0]+=.55*good*ahead;m.ears[1]+=.55*good*ahead
   m.swish+=(own?1:-1)*.85*bad*(on(.05,.13,.02,.22)-.55*on(.27,.16,.02,.30));m.clamp+=.25*bad*on(0,.06,.10,.25);m.ears[own]-=.35*bad*on(.02,.05,.22,.35);m.ears[1-own]-=.45*bad*on(.03,.05,.20,.35)
  }
 }
 // The hand: the jaw lets go first and the poll a moment after it, to the side of that rein.
 for(const [list,side] of [[h.left,1],[h.right,-1]] as const)if(list.length){
  const poll=w*top(list,.022,.065,.09,.34)
  m.jaw+=.26*w*top(list,.010,.035,.06,.24);m.head-=.030*poll;m.face+=side*.055*poll;m.tilt-=side*.020*poll
  m.ears[side>0?0:1]-=.80*w*far*top(list,.010,.038,.16,.30)
 }
}
// A bent neck, a raised one and one with the throat out can come together. What no vertebra can
// do is held off by bounded() in reactions.ts; here only what this file has added of its own.
export function kept(m:Mood){m.crest=clip(m.crest,-.045,.045);m.under=clip(m.under,-.10,.11);m.bounce=clip(m.bounce,-.45,.26);return m}
