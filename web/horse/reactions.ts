// What a horse feels, as far as it shows: a look at a fence, a spook, a stumble, a foot
// that slips, a buck, a stop, a touched rail, a tank that runs empty. The riding core
// sends the events (content/ride-events.ts), moves the body and places the four hooves.
// Everything between the hooves and the ears is made here, as numbers that pair.ts adds
// to the pose of the stride.
//
// Like jumpShape in jump-form.ts these are pure functions of the seconds since the
// event, its strength from 0 to 1, its side and its limb. Below .3 only somebody who
// knows horses sees it, .8 everybody does. Nothing is remembered between two pictures.
//
// What the spine does, from photographs and from standing beside horses:
//  look      the neck comes up out of the withers, the poll opens and the ears point
//            like two fingers. The back hollows, the feet go higher and shorter. The head
//            goes to either side to see the thing with both eyes.
//  spook     the horse crouches behind and one shoulder drops away from the thing, while
//            head and neck stay bent round to it. The quarters swing out towards it.
//  stumble   the root of the neck falls, the nose goes down and out, the tail comes up.
//            Then the head is thrown up and both hind legs come far under.
//  slip      the hip over the sliding foot drops, the quarters fall away from it, head
//            and neck go up against it.
//  buck      chin to the chest, the back stands up like that of a cat, then the quarters
//            are thrown open and twist.
//  stop      it sits down on its hocks. In front everything is up and stiff: head high,
//            back hollow, forelegs like posts.
//  run-out   the neck is bent towards the hand that holds and the shoulder escapes the
//            other way.
import {clip} from '../mesh'
import type {Form,Shape} from './jump-form'
import type {Style} from './style-table'
import {Happens as H,St,type Detail} from '../../content/ride-events'
import {steady} from './gait-change'
import type {Course} from '../../content/courses'
import {since as strides} from '../jump/landing'
import type {Feet} from './feet-square'
import {halt,hangs,type Halt} from '../jump/stop'
import {scared} from '../jump/peck'

// The turns of Shape (radians, metres) and what goes beyond a jump. Right is above
// nought for bank and roll (that side sinks), left for every turn about the upright.
export type Mood=Shape&{
 up:number       // metres the trunk rises
 bank:number     // the rib cage rolls, that side down
 aside:number    // metres his whole weight hangs over to the right, away from over his feet
 ahead:number    // metres his whole weight is carried on in front of over his feet: below 0 they are under him
 swing:number    // the whole body turns about its middle: nose left, quarters right
 bend:number     // the neck to the side
 face:number     // the head on the neck to the side
 tilt:number     // the head tips over, right ear down
 ears:number[]   // left and right: 1 pricked, -1 flat back, 0 what they do anyway
 step:number     // knees and hocks higher, as knee and hock in style-table.ts
 kick:number[]   // each hind foot thrown up and out behind him, left and right: 1 is a grown horse in earnest
 curl:number[]   // each foot folds more in the swing, as a share: 0 to 3 as the events count
 jaw:number      // 0 shut to 1 open
 nostril:number  // wide
 lid:number      // eyelid, 1 shut
 white:number    // of the eye. For eyes.ts, nobody draws it yet
 heave:number    // how hard it breathes, 0 as ever to 1
 puff:number     // breath out in a snort, 1 is all of it
 clamp:number    // tail pressed down between the quarters
 flag:number     // tail up
 swish:number    // tail to the right, or left below nought
 open:number     // the hair of the tail falls apart, 1 is a loose fan
 still:number    // he holds the tail where he carries it, 1 is a tail that does not swing by itself
 mane:number     // how much more the mane goes with the stride, as a share
 rest:number[]   // a hind foot rests on its toe, left and right. Standing only
 picks:number[]  // each foot picked up on the spot and put down again, 1 is a good hand high. Standing only
 reaches:number[]// metres that it is held forward meanwhile: he scrapes
 crest:number    // metres the middle of the neck arches up; below 0 the throat stands out
 under:number    // metres the hind foot is carried on farther in the swing
 trail:number    // metres it drags out behind him after it has left the ground
 twitch:number   // the skin of the flank draws together under the leg, 1 is a good kick
 fetlock:number  // how much farther the fetlocks give under the weight, as a share
 dig:number      // the hind leg that carries him round a turn, left below 0, right above
 nod:number      // how much farther the neck goes with the stride, as nod in style-table.ts
 lilt:number     // how much more quarters and ribs swing, as a share
 late:number     // the trunk is a little behind its feet or ahead of them, in radians of the stride
 bounce:number   // how much more the trunk goes up and down, as bounce in style-table.ts
}
export const blank=():Mood=>({pitch:0,neck:0,head:0,chest:0,tuck:0,arch:0,roll:0,yaw:0,sink:0,lift:0,
 up:0,bank:0,aside:0,ahead:0,swing:0,bend:0,face:0,tilt:0,ears:[0,0],step:0,kick:[0,0],curl:[0,0,0,0],jaw:0,nostril:0,lid:0,white:0,heave:0,puff:0,clamp:0,flag:0,swish:0,open:0,still:0,trail:0,mane:0,rest:[0,0],picks:[0,0,0,0],reaches:[0,0,0,0],crest:0,under:0,bounce:0,twitch:0,fetlock:0,dig:0,nod:0,lilt:0,late:0})
export const calm:Readonly<Mood>=Object.freeze(blank())

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Up in a seconds, stays for b, down in c.
export const bell=(t:number,a:number,b:number,c:number)=>t<=0?0:smooth(t/a)*(1-smooth((t-a-b)/c))
const both=(x:number)=>[x,x]
const legSide=(limb:number)=>limb<2?-1:1
type Part=Partial<Mood>

// ---- One at a time ---------------------------------------------------------------
// how is what is left of it now (St.LookHow), first the strength when it began.
export function look(t:number,how:number,first=how):Part{
 // He sees it all at once and gets used to it slowly.
 const jerk=first*bell(t,.13,.10,.55),a=clip(how),blow=first*bell(t-.42,.05,.10,.30)
 // The head goes to one side and stays there, then to the other, to get each eye on it.
 // From the saddle and from behind that is what shows of a look, because the rider covers
 // the ears: the head comes out beside his shoulder, higher than usual, and behind him the
 // horse sucks back, quarters low and under, swaying against the neck, tail stiff and off
 // the body, hocks high. All of that is only for a real fright. At .3 it is a glance.
 const loud=smooth((a-.22)/.58),side=Math.tanh(2.1*Math.sin(3.3*t))/Math.tanh(2.1)*bell(t,.26,2.6,1.6),snake=side*(.26*a+.24*loud),back=loud*bell(t,.32,2.4,1.4)
 return {
  neck:.20*a+.085*jerk+.115*loud,head:.075*a+.045*jerk+.03*loud,chest:.030*a+.020*loud,pitch:.018*a+.012*jerk+.050*back,tuck:.03*a+.17*back,sink:.010*a+.055*back,
  ears:both(clip(1.5*a+jerk)),step:.35*a+.30*loud,nostril:.5*a+.6*blow,puff:blow,white:.5*jerk,flag:.25*a+.20*jerk+.55*back,lid:-.6*jerk,
  bend:snake,face:.52*snake,tilt:-.16*snake,bank:-.12*snake,swing:-.24*snake,yaw:-.20*snake,roll:.10*snake,clamp:0
 }
}
// side is where he jumps to. What he has seen is on the other side.
export function spook(t:number,a:number,side:number):Part{
 const go=bell(t,.11,.10,.36),stare=bell(t,.15,.38,.75),crouch=bell(t,.09,.08,.30),out=bell(t-.04,.17,.08,.42),blow=bell(t-.72,.05,.10,.30)
 return {
  bank:side*.105*a*go,neck:a*(.20*stare-.05*crouch),bend:side*.40*a*stare,face:side*.27*a*stare,tilt:-side*.07*a*stare,head:.05*a*stare,
  swing:-side*.115*a*out,yaw:-side*.075*a*out,roll:-side*.05*a*out,
  tuck:.17*a*crouch,sink:.055*a*crouch,arch:.012*a*crouch,chest:-.03*a*crouch,
  // The near ear stays on the thing, the other follows.
  ears:side>0?[clip(1.6*a*stare),a*stare*.6]:[a*stare*.6,clip(1.6*a*stare)],white:clip(1.4*a*stare),lid:-.8*a*go,
  nostril:.7*a*stare+.5*a*blow,puff:a*blow,clamp:a*bell(t,.07,.10,.16),flag:.95*a*bell(t-.22,.22,.22,.70),step:.3*a*stare
 }
}
// The core lets the forehand down for .34 to .84 s. limb is the foot that failed.
export function stumble(t:number,a:number,limb:number):Part{
 const d=.34+.5*a,u=t/d,side=legSide(limb),fore=limb%2>0
 const down=bell(u,.38,.14,.55),up=bell(u-.72,.42,.15,.85),under=bell(u-.42,.40,.12,.70)
 const curl=[0,0,0,0];curl[limb<0?1:limb]=.35*a*down
 if(!fore)return {
  // Behind it is only a hip that gives way.
  sink:.055*a*down,roll:side*.10*a*down,tuck:.10*a*under,up:.03*a*down,neck:.12*a*down,head:-.04*a*down,bank:side*.03*a*down,
  ears:both(-.5*a*down),clamp:.5*a*down,flag:.4*a*up,curl
 }
 return {
  neck:a*(-.52*down+.24*up),head:a*(.27*down-.10*up),chest:-.040*a*down,up:.022*a*down,bank:side*.060*a*down,bend:-side*.05*a*down,
  tuck:a*(-.05*down+.19*under),sink:.030*a*under,arch:.012*a*under,
  ears:both(a*(-.75*down+.7*up)),flag:a*.85*bell(u-.12,.40,.20,.95),nostril:.5*a*up,white:.6*a*down,lid:-.4*a*down,jaw:.35*a*down,curl
 }
}
// A foot that slides. The hoof stays where the core has it, so the hip moves instead.
export function slip(t:number,a:number,limb:number,side:number):Part{
 const at=legSide(limb),out=side||at,go=bell(t,.09,.07,.28),back=bell(t-.13,.13,.05,.35)
 if(limb%2)return {
  // The shoulder drops, head and neck fly up and to the other side to catch the weight.
  chest:-.060*a*go,up:-.045*a*go,pitch:-.040*a*go,bank:at*.135*a*go,neck:a*(.28*go+.05*back),bend:-out*.24*a*go,face:-out*.10*a*go,tilt:at*.08*a*go,head:.09*a*go,tuck:.10*a*back,
  ears:both(-.5*a*go),flag:.75*a*bell(t-.04,.13,.14,.45),swish:-out*.8*a*go,white:.5*a*go
 }
 return {
  roll:at*.180*a*go,sink:.105*a*go,swing:-out*.135*a*go,yaw:-out*.075*a*go,bank:at*.090*a*go,tuck:a*(-.05*go+.11*back),
  neck:a*(.23*go-.05*back),head:.06*a*go,bend:out*.17*a*go,face:out*.08*a*go,
  ears:both(a*(-.6*go+.4*back)),swish:-out*.9*a*go,flag:.75*a*bell(t-.04,.12,.14,.45),white:.5*a*go
 }
}
// The core lowers the forehand and lifts the quarters for half a second. twist is the
// side to which the quarters go. high: from riding 37 on the croup goes well above the withers and the hind legs are stretched, also in an ordinary one.
export function buck(t:number,a:number,twist:number,high=false):Part{
 const hump=bell(t,.15,.05,.22),kick=bell(t-.17,.12,.05,.26),low=bell(t,.16,.17,.34),out=high?smooth((a-.08)/.45):a*smooth((a-.2)/.45),off=(late:number)=>out*bell(t-.14-late,high?.19:.15,.03,high?.30:.27),after=bell(t-.55,.18,.05,.45)
 return {
  neck:a*(-.74*low+.14*after),head:a*(-.32*low+.10*kick),bend:-twist*.09*a*low,
  chest:-.085*a*low,arch:.042*a*hump,tuck:a*(.20*hump-.19*kick),pitch:-(.055*a+(high?.290:.045)*out)*kick,up:.012*a*hump+(high?.100:.018)*out*kick,
  roll:twist*.17*a*kick,yaw:twist*.12*a*kick,swing:twist*.05*a*kick,
  ears:both(-a*bell(t,.10,.38,.35)),flag:a*bell(t-.08,.16,.18,.45),swish:twist*.8*a*bell(t-.15,.10,.05,.20)-twist*.5*a*bell(t-.40,.14,.02,.25),
  // A small one stays in his back. In a real one both hind feet leave the ground and are thrown out, never quite together.
  kick:twist>0?[off(0),.82*off(.035)]:[.82*off(.035),off(0)],curl:[.5*a*kick,0,.5*a*kick,0],white:.4*a*low,puff:.8*a*bell(t-.30,.05,.08,.25),nostril:.6*a*kick
 }
}
// He sits down in front of it and stands. a is how much way he had on.
// held: at speed it lasts as long as he slides (jump/stop.ts), and he hangs back meanwhile.
export function stop(t:number,a:number,held?:Halt):Part{
 const sit=bell(t,.20,Math.max(.32,held?held.until-.10:0),.50),high=bell(t,.17,.55,.70),shut=bell(t-.10,.18,.45,.60)
 return {
  tuck:.27*a*sit,sink:.085*a*sit,arch:-.008*a*high,chest:.060*a*high,pitch:.085*a*sit,up:-.020*a*sit,
  neck:.285*a*high,head:.10*a*high,ears:both(a*(-.75*bell(t,.10,.16,.30)+1.2*bell(t-.45,.25,.6,.6))),
  jaw:.65*a*bell(t-.05,.13,.30,.45),white:.8*a*sit,lid:-.6*a*sit,nostril:.9*a*high,puff:a*bell(t-.95,.05,.12,.35),clamp:a*shut,
  ...held?{ahead:hangs(held)}:{}
 }
}
// how runs up while he ducks out and down again when he is past. side is where he goes.
export function runOut(how:number,side:number):Part{
 return {
  bend:side*.36*how,face:side*.20*how,tilt:side*.10*how,neck:.13*how,head:.10*how,
  bank:side*.075*how,swing:-side*.060*how,yaw:side*.05*how,chest:.02*how,
  ears:both(-.7*how),jaw:.75*how,white:.5*how,clamp:.45*how,nostril:.4*how
 }
}
// A leg has touched a rail. Small: he is in the air and has no time. But the leg that has felt the
// rail (Rattle, not the fall of it) is snatched away from it, faster than any other movement of him.
export function flinch(t:number,a:number,hind:boolean,limb=-1):Part{
 const go=bell(t,.05,.03,.24),later=bell(t-.10,.10,.04,.30),curl=[0,0,0,0];if(limb>=0)curl[limb]=.55*a*bell(t,.045,.05,.20)
 return {curl,tuck:(hind?.09:.03)*a*go,arch:.008*a*go,neck:a*(.05*go+.05*later),head:-.05*a*go,ears:both(-.9*a*bell(t,.05,.10,.30)),
  clamp:.5*a*go,flag:.35*a*later,white:.4*a*go,lid:.5*a*bell(t,.035,.02,.10)}
}
// What stays: how empty he is and how hot. t is the clock, for the tail.
export function state(t:number,empty:number,hot:number,hand=.3):Part{
 const e=smooth(empty),h=smooth(hot)*(1-.6*e),pull=h*smooth((hand-.35)/.4)
 // Hot horses switch their tails, two or three times and then not for a while.
 const slow=Math.max(0,Math.sin(.83*t+.9*Math.sin(.37*t))),lash=slow*slow*Math.sin(6.6*t)
 return {
  neck:-.175*e+.125*h,head:.075*e+.035*h-.05*pull,chest:-.022*e+.012*h,pitch:-.022*e,sink:-.008*e,tuck:-.02*e+.02*h,
  ears:both(-.35*e-.25*pull),step:-.20*e+.30*h,jaw:.12*e+.55*pull,nostril:.75*e+.25*h,heave:e,clamp:.15*e,flag:.25*h,swish:.75*h*lash
 }
}

// ---- What is going on now ----------------------------------------------------------
const lists=['ears','curl','rest','picks','reaches'] as const
export function add(m:Mood,p:Part,w=1){
 if(w)for(const k in p){
  const v=p[k as keyof Mood]
  if(Array.isArray(v))(m[k as typeof lists[number]]).forEach((_,i,a)=>{a[i]+=w*v[i]})
  else (m as unknown as Record<string,number>)[k]+=w*(v as number)
 }
}
// Several at once may not ask for more than a neck can give.
const within=(x:number,a:number,b:number)=>{
 const m=(a+b)/2,h=(b-a)/2,u=(x-m)/h,s=.7,d=Math.abs(u)
 return d<=s?x:m+Math.sign(u)*h*(s+(1-s)*Math.tanh((d-s)/(1-s)))
}
export function bounded(m:Mood){
 m.neck=within(m.neck,-.80,.46);m.head=within(m.head,-.42,.48);m.bend=within(m.bend,-.82,.82);m.face=within(m.face,-.54,.54)
 m.ears=m.ears.map(x=>clip(x,-1,1));m.step=clip(m.step,-.2,.6)
 for(const k of ['jaw','nostril','white','heave','puff','clamp','flag'] as const)m[k]=clip(m[k])
 return m
}
export type Told=Detail&{type:number,tick:number,index?:number,value?:number,limb?:number,approach?:number[],u?:number,v?:number}
const lasts:Record<number,number>={[H.Spook]:1.4,[H.Stumble]:1.8,[H.Slip]:.9,[H.Buck]:1.3,[H.Refusal]:1.7,[H.Rattle]:.6,[H.Rail]:.6,[H.RunOut]:1.9}
// From the events of a ride and the tick. s is its state, of which only rides from
// revision 22 on tell of a look, of strength and of heat.
export function moodAt(events:readonly Told[],tick:number,s:Float32Array,revision:number,clock=tick/120,alive?:(m:Mood,free:number)=>void):Readonly<Mood>{
 const m=blank(),now=revision>=22;let any=false,landed=Infinity,looked:Told|undefined,before:Told|undefined
 // The latest of each kind and limb is enough: what is older has faded.
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120
  if(t<0)continue
  if(e.type===H.Landing&&landed===Infinity)landed=t
  if(e.type===H.Look){if(!looked)looked=e;else before??=e}
  if(t>12)break
  if(t>(lasts[e.type]??0))continue
  const v=e.value??0,side=e.side??0,limb=e.limb??-1
  if(e.type===H.Spook)add(m,spook(t,v,side||1))
  else if(e.type===H.Stumble)add(m,stumble(t,v,limb))
  else if(e.type===H.Slip)add(m,slip(t,v,limb,side))
  else if(e.type===H.Buck)add(m,buck(t,v,e.tick%2?1:-1,revision>=37))
  else if(e.type===H.Refusal&&!side)add(m,stop(t,now?1:.8,revision>=strides&&e.approach?halt(t,e.approach[0],e.approach[2]??9):undefined))
  else if(e.type===H.RunOut){
   // Past it, or caught: a refusal follows, and he comes back.
   const past=events.find(q=>q.type===H.Refusal&&q.tick>=e.tick&&q.tick<=tick),end=past?(tick-past.tick)/120:t-1.2
   add(m,runOut(smooth(t/.24)*(1-smooth(end/.55)),side||1))
  }else if(e.type===H.Rattle||e.type===H.Rail)add(m,flinch(t,e.type===H.Rail?.9:.55,limb>=0&&limb%2===0,now&&e.type===H.Rattle?limb:-1))
  any=true
 }
 // Over a fence every neck does the same: what stays is taken off and comes back.
 // Up a bank he goes off again before all of it is back.
 // Over a log at a gallop the flight is half a second long, and a neck that he carried high in front of water fell by 30 cm in eight ticks.
 const free=s[19]>=0?(1-smooth(s[19]/(revision>=strides?Math.max(.23,.17/Math.max(.3,s[43])):.23)))*(revision>=strides?smooth((landed-s[19]*s[43])/.42):1):smooth(landed/.42)
 if(now){
  // The core has often done with a small thing before he has: the start in his neck takes three quarters of a second, whatever it was.
  const how=revision>=26?steady(s,St.LookHow):s[St.LookHow],since=looked?(tick-looked.tick)/120:9
  if((how>0||revision>=26&&since<.9)&&free>0){
   // He has not done with the one thing when he sees the next: his neck comes away from the first while it goes to the second.
   const on=revision>=26&&before&&since<.3?smooth(since/.3):1;any=true
   add(m,look(since,how,looked?.value??how),free*on);if(on<1)add(m,look((tick-before!.tick)/120,how,before!.value??how),free*(1-on))
  }
  const empty=clip((.46-s[St.Tank])/.34),hot=clip(((revision>=26?steady(s,St.Heat):s[St.Heat])-.40)/.45)
  if(empty||hot){add(m,state(clock,empty,hot,s[St.Hand]),free);m.heave=Math.max(m.heave,smooth(empty));any=true}
 }
 if(alive){alive(m,free);any=true}
 // A peck on landing goes through everything his ears are doing (web/jump/peck.ts).
 const fear=now?scared(tick,events):undefined
 if(fear){m.ears=m.ears.map((e,i)=>e+(fear.ears[i]-e)*fear.much);m.lid+=(fear.lid-m.lid)*fear.much;m.white=Math.max(m.white,fear.white);m.nostril=Math.max(m.nostril,fear.nostril);m.heave=Math.max(m.heave,fear.heave);m.puff=Math.max(m.puff,fear.puff);any=true}
 return any?bounded(m):calm
}

// ---- Who fills it in -------------------------------------------------------------
// Every horse that is made carries one of these in userData.way of its root. follow is
// asked before every pose, so that the first picture after a seek is right as well.
// A tool or a study that has no game around it puts its own ride into `ride`. seed is a
// number of the horse for its small habits, ease is 1 for a horse at leisure in the yard.
// told is the ride on the picture, for the rider's side of its events. fallen says where in
// the world a rider who has come off is, and for how many seconds: for cameras and light.
// changed is the time since the canter last changed its lead, in seconds, earlier since the change before that one.
// early is how many metres before the spot he left the ground for the jump that he is in.
// opens is how far his rider opens the hand on one side over a fence, -1 to the left to 1. went is the last
// tick at which he was seen going (life.ts). gasp is how many breaths he has taken since the finish (afterwards.ts).
export type Rode={events:readonly Told[],c:Course,version:number,steps?:readonly {tick:number,input:readonly number[]}[]}
// back is how the place under the saddle moves with the stride, filled in by every pose: rise up,
// push forward and across to the right in metres; roll (right side sinks), side (the back is bent
// under him, hollow on the right), turn (nose to the left) and tilt (nose up) in radians. All of it
// is in the matrix that carries the saddle already; hips and loin of a rider need it in numbers.
export type Back={rise:number,push:number,roll:number,side:number,turn:number,across:number,tilt:number}
// The rider on foot beside the horse: his joints in the world, where the irons hang, where he
// holds each rein, and what his face does. See web/career/last/afoot.ts.
export type Afoot=(frame:import('../people/ride-fall').Frame,clock:number)=>{body:import('../people/ride-fall').Body,irons:import('three').Matrix4[],reins:import('three').Vector3[],sag?:number,flat?:readonly number[],gaze?:number,raise?:number,face?:Partial<import('../people/ride-face').Face>}
// What a horse in the row of a prize-giving has about him: how much more the day is than he can stand still through, the
// seconds since the stand last went up, and something that comes up to him: how far to his left it is, in radians, and
// how much he wants to see it, 0 to 1.
export type Row={thrill:number,rung:number,to?:number,keen?:number}
// learns is 1 while the player has not found the beat of the leg yet, and loud what of it the last leg was answered with (aids.ts).
 // crossed: the fence that he has just landed behind.
// body: how much of his bones comes from his own weight (falls.ts), 0 as drawn to 1 all of it.
// fell: his horse, as long as it is going down under him.
export type Way={crossed?:number,felt?:import('../feel').Weight,surge?:number,push?:number,fell?:import('../people/ride-fall-horse').Mount,crash?:import('../ride/crash').Crash,falling?:import('./falls').Falling,footed?:import('../ride/footing').Footed,landed?:import('../ride/footing').Footed,body?:number,learns?:number,loud?:number,back:Back,form:Readonly<Form>,lately?:Readonly<Form>,manner:Readonly<Style>,mood:Readonly<Mood>,ride?:Rode,seed?:number,ease?:number,changed?:number,earlier?:number,opens?:number,touched?:number,early?:number,runs?:number,braked?:number,stood?:number,square?:Feet,went?:number,rose?:{tick:number,had:number},gasp?:number,told?:Rode,row?:Row,fallen?:{at:import('three').Vector3,since:number,now?:number},afoot?:Afoot,follow?:(s:Float32Array,revision:number,clock:number)=>void}
// How hard the horse on the picture is blowing out just now, for the ear (Impacts.blows).
export const puffOf=(actor?:{root:import('three').Object3D}):number=>(actor?.root.userData.way as Way|undefined)?.mood.puff??0
// And how hard his flanks go, from 0 as ever to 1.
export const heaveOf=(actor?:{root:import('three').Object3D}):number=>(actor?.root.userData.way as Way|undefined)?.mood.heave??0
// How many breaths he has taken since the finish, for whoever has them heard: the last number of breathing() in coat.ts.
export const gaspOf=(actor?:{root:import('three').Object3D}):number|undefined=>(actor?.root.userData.way as Way|undefined)?.gasp
// The rider's hand on his neck: metres between the palm and the skin, and 1 while it is somewhere else.
export const palmOf=(actor?:{root:import('three').Object3D}):number=>(actor?.root.userData.palm as number|undefined)??1
const waiting:((way:Way,course?:Course)=>void)[]=[]
export const onHorse=(f:(way:Way,course?:Course)=>void)=>{waiting.push(f)}
export const meet=(way:Way,course?:Course)=>{for(const f of waiting)f(way,course)}
