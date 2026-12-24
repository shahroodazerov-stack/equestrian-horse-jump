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
import {Happens} from '../../content/ride-events'
import {bell,type Mood} from './reactions'

// Where the core keeps them. St in content/ride-events.ts gets the same names with version 25.
export const Aid={Flow:156,ReinL:157,ReinR:158,Leg:159,Weight:160,Frame:161,Forehand:162,Hang:163,Against:164,Beat:165} as const
export const since=25
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const add=(m:Mood,w:number,p:Partial<Record<keyof Mood,number>>)=>{if(w)for(const k in p)(m as unknown as Record<string,number>)[k]+=w*p[k as keyof Mood]!}
const ears=(m:Mood,x:number)=>{m.ears[0]+=x;m.ears[1]+=x}

// The core counts his rhythm at the end of the stride after a fence and all at once. He
// feels it over the next one: this takes back what the last good fence gave and lets it come.
type Counted={type:number,tick:number,jump?:{off?:number,fore?:number,hind?:number,landed?:number,fold?:number,mouth?:number}}
export function rhythm(s:Float32Array,events:readonly Counted[]=[]){
 let i=events.length-1;while(i>=0&&(events[i].type!==Happens.Jumped||events[i].tick>s[0]))i--
 const now=s[Aid.Flow],e=events[i],t=e?(s[0]-e.tick)/120:9;if(!e?.jump||t>.7)return now
 const {off=0,fore=0,hind=0,landed=1,fold=1,mouth=1}=e.jump,far=Math.abs(off),gap=Math.min(fore,hind)
 const kept=gap<0?.75:far>.9?.6:far>.55||landed<.42?.85:0,gain=.20+.16*smooth((.35-far)/.23)+(Math.abs(fold)<.15&&mouth<.15?.08:0)
 const before=clip(kept?now/kept:(now-gain)/(1-gain));return before+(now-before)*smooth(t/.7)
}
// The hand. .5 is a rein that is held and says nothing. A hard one bends him from the withers:
// the head comes out beside the leg of the rider, low, and the body goes on straight.
// In a turn the outside rein holds his shoulder and does not bend him: there it only lets the neck
// stand straighter. The inside one alone pulls the neck round, and that is what one should see.
export type Pull={one:number,both:number}
export function pulls(s:Float32Array,turn=s[32],[left,right]:readonly number[]=[clip(s[Aid.ReinL]),clip(s[Aid.ReinR])]):Pull{
 const hardL=smooth((left-.50)/.45),hardR=smooth((right-.50)/.45),apart=hardL-hardR,corner=s[4]*turn/9.81
 return {one:apart*(corner*apart>0?1-.85*smooth(Math.abs(corner)/.20):1),both:Math.min(hardL,hardR)}
}
// A hand goes from nothing to all in a tenth of a second and back. Forty kilos of neck do not: they
// start late, swing over and arrive. Without this the head jumped 6 degrees a tick at the moment the
// rider let go. The jaw and the ears answer at once (answer), so nothing of it is lost for his hand.
// The state has only the rein of this tick, so the controls of the last second say what it was: each
// of them counts as much as two springs in a row have taken it in by now. That is the same picture
// forwards and backwards. The numbers are those of reins() in the core. Where the game rides the
// hands, or nobody kept the controls, the rein of the state has to do.
export function neckAfter(steps:Steps|undefined,s:Float32Array,version:number,turn=s[32]):Pull{
 let i=(steps?.length??0)-1;while(i>=0&&steps![i].tick>s[0])i--
 if(version<since||i<0||Math.floor(steps![i].input[6]/6)%2)return pulls(s,turn)
 const tau=9,taken=(age:number)=>1-(1+age/tau)*Math.exp(-age/tau),slack=.55*Math.max(0,s[Aid.Weight]);let one=0,both=0,had=0
 for(;i>=0&&had<1;i--){
  const age=s[0]-steps![i].tick,now=i&&age<150?taken(age):1,w=now-had,q=steps![i].input;had=now;if(!w)continue
  const soft=.42*(1-.9*slack)+.5*clip(q[3])*(1-.8*slack),by=.22*clip(q[0],-1,1)+.4*clip(q[2],-1,1),p=pulls(s,turn,[clip(soft-by),clip(soft+by)]);one+=w*p.one;both+=w*p.both
 }
 return {one,both}
}
// free is nought over a fence, where the jump has the body, t the clock in seconds.
export function ridden(m:Mood,s:Float32Array,version:number,free:number,t:number,events?:readonly Counted[],pull:Pull=pulls(s)){
 if(version<since)return
 const go=smooth(s[4]/1.1),w=free*go,phase=2*Math.PI*s[7],held=clip(s[Aid.ReinL]),right=clip(s[Aid.ReinR])
 // The middle of the frame is how this horse goes when nobody asks for more.
 // One who fights the hand is hollow and not long, though the core calls both strung out.
 const f=s[Aid.Frame],against=s[Aid.Against],round=w*smooth((f-.50)/.38),long=w*smooth((.44-f)/.36)*(1-.85*smooth(against*1.3)),heavy=w*smooth(s[Aid.Forehand]*1.4),hang=w*clip(s[Aid.Hang],-1,1),cross=free*(.35+.65*go)*smooth(against*1.05),flow=w*smooth(rhythm(s,events))
 // The bound of the canter: how high he stands over the ground just now, -1 to 1, from the core
// itself (state[16] less state[17]). What goes into the croup alone cannot pull a foreleg out.
 const canter=s[6]>=3,high=clip((s[16]-s[17])/.075,-1,1)
 // Collected. The croup is let down between two bent hocks and springs up out of them, the tail
 // stands off it in one quiet arch.
 add(m,round,{neck:.215,head:-.42,chest:.014,up:-.009,pitch:.009,tuck:.245,sink:.104-.034*high,arch:.014,step:.60,under:.085,bounce:.05,crest:.034,flag:.80})
 ears(m,-.18*round)
 // Strung out. No spring in him: he lies flat and low over the ground, hind feet trail and are
 // hardly picked up, the tail hangs straight down and does nothing.
 add(m,long,{neck:-.235,head:.235,chest:-.030,up:-.040,pitch:-.010,tuck:-.115,sink:-.004+.055*high,arch:-.006,step:-.30,under:-.12,bounce:-.28,crest:-.010,clamp:.58,lilt:-.45})
 m.curl[0]-=.55*long;m.curl[2]-=.55*long
 // On the forehand. Every forefoot that comes down drives him a little farther into the ground and
 // the croup is thrown up over it: from behind a rump that knocks against the rider's back.
 const thud=canter?.5-.5*Math.cos(phase-1.30):.5-.5*Math.cos(2*phase-.4)
 add(m,heavy,{neck:-.265-.035*thud,head:.115,chest:-.050-.014*thud,up:-.066,pitch:-.050-.030*thud,tuck:-.050-.030*thud,sink:-.028-.040*thud,step:-.30,under:-.030,bounce:-.10,crest:-.006,clamp:.60*(1-thud),flag:.40*thud})
 // Above nought to the right. The neck bends the other way, the quarters swing out behind it.
 const g=Math.sign(hang)*Math.abs(hang)**1.15
 add(m,g,{bank:.128,bend:.31,face:.10,tilt:.13,swing:-.140,yaw:-.085,roll:.060})
 add(m,Math.abs(g),{neck:-.035,head:.055,jaw:.14,step:-.08})
 m.ears[g>0?1:0]-=.35*Math.abs(g)
 if(cross){
  // The jaw is never still. Two slow beats that do not fit each other.
  const work=.62+.38*Math.sin(5.1*t+1.3*Math.sin(1.9*t)),side=Math.tanh(3.2*Math.sin(2.3*t+.8*Math.sin(.71*t)))
  // He carries his head where the hand cannot reach it: poll and ears stand beside the head of
  // his rider, first on one side and then on the other. Behind him the hind legs are short and quick.
  add(m,cross,{neck:.420,head:.30+.05*work,chest:.022*(1-round),up:-.012,pitch:.012*(1-round),tuck:-.125,arch:-.020,crest:-.040,jaw:.55+.35*work,step:.30,under:-.075,bounce:-.10,white:.45,nostril:.35,bend:.42*side,face:.24*side,tilt:-.18*side,swing:-.045*side,yaw:-.03*side})
  // The tail goes round and round. It stops for a moment and begins again.
  const wring=8.3*t+.9*Math.sin(2.1*t),hard=.62+.38*smooth(.5+.9*Math.sin(1.3*t))
  m.swish+=cross*1.55*hard*Math.sin(wring);m.flag+=cross*hard*(.30+.38*Math.cos(wring));m.clamp+=cross*hard*Math.max(0,-.45*Math.cos(wring));ears(m,-1.0*cross)
 }
 const {one,both}=pull,lost=w*smooth((.42-Math.max(held,right))/.42)
 // The lens of the game stands half a metre to the right of him, so what he does to the left has the
 // rider in front of it: there the neck goes farther round, and the quarters fall out more.
 const left=smooth(one*3);add(m,free*one,{bend:.44+.12*left,face:.34+.06*left,tilt:-.10-.05*left,swing:.040+.065*left,yaw:.02*left})
 add(m,free*Math.abs(one),{head:-.055,jaw:.20,neck:-.030})
 add(m,free*both,{neck:.065,head:-.135,jaw:.24,chest:.012,step:.06})
 add(m,lost,{neck:-.055,head:.105})
 const spring=.5+.5*Math.cos((s[6]>=3?1:2)*phase+.6)
 // Back and quarters swing through, and the tail goes with them from one side to the other, once in
 // every stride and as even as a bell.
 add(m,flow,{neck:.050+.02*spring,head:.02,up:-.004*round,pitch:0,step:.34*(1-.4*round),bounce:.10*(1-.95*round),flag:.60*(1-.3*round),nostril:.20,lid:-.12,tuck:.03,swish:.74*Math.sin(phase+.4),roll:.040*Math.sin(phase-.6),yaw:-.030*Math.sin(phase-.2)});ears(m,.85*flow)
 // Over the fence: who does not let go of the reins catches him in the mouth. The neck cannot
 // go out, so the back goes down and the hind legs drop after it.
 // It ends at the landing: what he takes up there is a rein again.
 const caught=s[19]<0?0:(1-free)*(1-smooth((s[19]-.62)/.38))*smooth((Math.max(held,right)-.50)/.50)
 add(m,caught,{neck:.14,head:.17,jaw:.85,chest:.045,tuck:-.150,arch:-.030,crest:-.028,white:.5,swish:.5*one});ears(m,-.9*caught)
}
// ---- At once -------------------------------------------------------------------------
// The body needs a stride to do what it is told. That he has heard it he shows in a fiftieth of
// a second: an ear goes to the rider, the jaw gives, the skin of the flank twitches where the leg
// has touched it. This is taken from the controls that every ride keeps (Rode.steps), so it
// comes on the tick itself and not when the core has worked it out.
// Which control is a leg and which a hand: button 8 is the leg, and before 25 the wish to jump.
// Button 1 asks for the next gait and the second control drives. 2 and 4 bring him back.
// From 25 on the fourth control is what both hands take together and the third the difference
// between them, unless the game rides the hands: then they are gathering and stride, as before.
// The first control turns, and that is a rein too.
export type Heard={leg:Tap[],left:number[],right:number[]}
// Seconds since, and how well it met the stride, 0 to 1, where he times it himself.
export type Tap={t:number,beat?:number}
type Steps=readonly {tick:number,input:readonly number[]}[]
// How well a tap long ago met the stride, by the same rule as legs() in the core. The core
// keeps it for the last one only, and a new tap must not change what the old one did.
const met=(s:Float32Array,t:number,nags:boolean)=>{const half=s[6]===2?.5:1,rate=Math.max(.6,s[10]),p=((s[7]-t*s[10])%half+2*half)%half,to=(half-p)/rate,from=p/rate;return (1-.85*clip((Math.min(Math.abs(to-.17),from+.17)-.08)/.16))*(nags?.4:1)}
// What the core said of a tap while it was the last one. As soon as the next one comes, only the
// guess of met() is left, and where the two do not agree his neck fell 6 degrees in one tick.
// Nought it says only of a leg that it does not count, over a fence: that is no kick.
const said=new WeakMap<object,Map<number,number>>()
// The aids of the last second and a half: so long he is cross about a kick.
export function heard(steps:Steps|undefined,s:Float32Array,version:number):Heard{
 const h:Heard={leg:[],left:[],right:[]},tick=s[0]
 if(steps?.length){
  let i=steps.length-1;while(i>=0&&steps[i].tick>tick)i--
  const help=version>=since?steps[Math.max(0,i)].input[6]:0,times=version>=since&&Math.floor(help/3)%2===0,hands=version>=since&&Math.floor(help/6)%2===0
  const left=(q:readonly number[])=>hands?q[3]-q[2]/2:q[3],right=(q:readonly number[])=>hands?q[3]+q[2]/2:q[3]
  for(let k=i;k>0&&tick-steps[k].tick<170;k--){
   const a=steps[k-1].input,b=steps[k].input,t=(tick-steps[k].tick)/120,rose=(f:(q:readonly number[])=>number,by:number)=>f(b)>=by&&f(a)<by,on=b[5]&~a[5]
   if(on&9||rose(q=>q[1],.30))h.leg.push({t,beat:times&&on&8?1:undefined})
   if(on&6||rose(left,.15)||rose(q=>-q[0],.16))h.left.push(t)
   if(on&6||rose(right,.15)||rose(q=>q[0],.16))h.right.push(t)
  }
  if(times){
   let known=said.get(steps);if(!known)said.set(steps,known=new Map())
   h.leg.forEach((q,k)=>{if(q.beat!==undefined){const at=Math.round(tick-q.t*120);if(!k)known.set(at,s[Aid.Beat]);const b=k?known.get(at)??met(s,q.t,h.leg[k+1]!==undefined&&(h.leg[k+1].t-q.t)*s[10]<.6):s[Aid.Beat];q.beat=b>.01?b:undefined}})
  }
 // A ride without its controls still shows the leg in the state. It fades within a stride,
 // so what is left of it tells how long ago it was.
 }else if(version>=since&&s[Aid.Leg]>.04)h.leg.push({t:.5*(1-clip(s[Aid.Leg])),beat:s[Aid.Beat]})
 return h
}
// seed is the number of the horse: every one has an ear of his own for the rider. lashes is how
// much of his answer to a kick is tail (temper.ts has the rest of it).
export function answer(m:Mood,s:Float32Array,version:number,steps:Steps|undefined,free:number,seed:number,lashes=1){
 if(version<22)return
 const h=heard(steps,s,version),far=1-.6*smooth(clip(s[36])/.6),own=seed%2?1:0,w=free
 // Of two aids in a row the stronger answer counts, so that a new one does not cut off the old one.
 const top=(list:number[],after:number,a:number,b:number,c:number)=>{let x=0;for(const t of list)x=Math.max(x,bell(t-after,a,b,c));return x}
 if(h.leg.length){
  // The leg: skin first, then the ear, then the hind leg that is just coming forward.
  const leg=h.leg.map(q=>q.t),on=(...q:[number,number,number,number])=>top(leg,...q),hind=on(.02,.10,.14,.30),ear=w*far*on(.008,.036,.18,.32)
  m.twitch+=on(.008,.030,.030,.13)-.45*on(.11,.05,.02,.12);m.under+=w*.030*hind;m.step+=w*.10*hind;m.tuck+=w*.045*hind;m.up+=w*.005*hind;m.flag+=w*.16*on(.020,.06,.05,.30)
  m.ears[own]-=.95*ear;m.ears[1-own]-=.20*ear
  // On the beat it was easy for him: he blows softly and looks ahead. Off the beat it was a
  // kick, and the tail says so.
  let puff=0,open=0,ahead=0,lash=0,shut=0,flat=0,back=0,push=0
  for(const {t,beat} of h.leg)if(beat!==undefined){
   const good=w*smooth((beat-.55)/.35),bad=w*smooth((.42-beat)/.34),at=(after:number,a:number,b:number,c:number)=>bell(t-after,a,b,c),blow=at(.13,.06,.09,.28),looks=at(.30,.14,.30,.40)
   push=Math.max(push,good*at(.02,.09,.10,.30));puff=Math.max(puff,good*blow);open=Math.max(open,good*(blow+.5*looks));ahead=Math.max(ahead,good*looks)
   lash+=bad*(at(.05,.13,.02,.22)-.55*at(.27,.16,.02,.30));shut=Math.max(shut,bad*at(0,.06,.10,.25));flat=Math.max(flat,bad*at(.02,.05,.22,.35));back=Math.max(back,bad*at(.03,.05,.20,.35))
  }
  // From behind his ears are hidden by the rider. There it is the croup that sits under the
  // leg and pushes, and the root of the tail that comes up with it.
  m.tuck+=.055*push;m.sink+=.012*push;m.up+=.010*push;m.flag+=.34*push;m.step+=.10*push;m.bounce+=.05*push
  m.puff+=.42*puff;m.nostril+=.45*open;m.neck-=.022*puff;m.ears[0]+=.55*ahead;m.ears[1]+=.55*ahead
  m.swish+=(own?1:-1)*(.30+.55*lashes)*clip(lash,-1,1);m.clamp+=.25*shut;m.ears[own]-=.35*flat;m.ears[1-own]-=.45*back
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
export function kept(m:Mood){m.crest=clip(m.crest,-.045,.045);m.under=clip(m.under,-.13,.11);m.bounce=clip(m.bounce,-.45,.26);return m}
