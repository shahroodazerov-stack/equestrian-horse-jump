// What the horse does to the rider when something goes wrong. The horse moves away and
// the body stays where it was: that one sentence is all of a spook, a buck or a stop.
//
// The same way as web/horse/reactions.ts: pure functions of the seconds since the event,
// its strength from 0 to 1 and its side. ride-pose.ts adds the sum to the quiet seat.
// Below .3 only somebody who rides sees it, above .7 the crowd gasps.
//
// What a body does, from falling off and from not falling off:
//  unseated  the seat slips off the middle, that shoulder drops, the hand grabs mane. The
//            other knee is drawn up and hooks over the saddle. The eyes stay level as long
//            as they can. Then two or three strides of shuffling back.
//  spook     the horse is gone to one side, the body hangs over the place where it was.
//  buck      first the loin rounds and takes it. The seat flies up, the shoulders forward.
//            Then hands up, shoulders back, legs in front: the second one is expected.
//  stumble   the reins pull the arms out and the rider down after them, then he sits back.
//  stop      onto the neck, over the pommel, both arms round it, and slowly down again.
//  run-out   left behind over the shoulder that the horse did not take.
import {clip} from '../mesh'
import {bell,type Told} from '../horse/reactions'
import {steady} from '../horse/gait-change'
import {Happens as H,St} from '../../content/ride-events'

// Metres and radians, in the frame of the horse. Right is above nought.
export type Jolt={
 ahead:number,across:number,rise:number // the seat over the saddle
 pelvis:number,chest:number             // they lean further forward
 tip:number,bend:number                 // the trunk hangs over to that side, the chest alone
 turn:number                            // the chest turns, left above nought
 nod:number,tilt:number,face:number     // the head: up, right ear down, to the left
 hold:number[]                          // left and right hand grab mane, 0 to 1
 reach:number,raise:number              // both hands pulled forward, both hands up
 foot:number[][]                        // left and right boot: forward, up, out
 grip:number                            // knees and heels clamp
 slack:number                           // the reins hang through
}
export const blank=():Jolt=>({ahead:0,across:0,rise:0,pelvis:0,chest:0,tip:0,bend:0,turn:0,nod:0,tilt:0,face:0,hold:[0,0],reach:0,raise:0,foot:[[0,0,0],[0,0,0]],grip:0,slack:0})
type Part=Partial<Jolt>
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// The two hands or feet, given for the side to which he falls and for the other one.
const sides=<T>(side:number,low:T,high:T)=>side>0?[high,low]:[low,high]

// ---- One at a time ---------------------------------------------------------------
export function unseated(t:number,a:number,side:number):Part{
 const go=bell(t-.05,.27,.05,.50),late=bell(t-.07,.26,.16,.75),work=bell(t-.34,.18,.30,.80)
 // He shuffles back in the beat of the canter.
 const beat=Math.sin(2*Math.PI*(t-.34)/.62)*work
 return {
  across:side*a*(.085*go+.030*work+.012*beat),rise:a*(-.012*go+.016*Math.max(0,beat)),ahead:a*(.050*go+.030*late),
  tip:side*a*(.27*go+.08*work-.05*beat),bend:side*a*(.17*go-.15*work),pelvis:a*(.08*go+.10*late),chest:a*(.16*go+.32*late),turn:-side*.16*a*go,
  nod:a*(.07*go-.05*late),tilt:side*a*(.02*go+.13*late),
  hold:sides(side,clip(1.5*a)*bell(t-.03,.17,.55,.45),clip(1.1*a)*bell(t-.09,.18,.30,.40)),
  foot:sides(side,[-.03*a*late,-.012*a*go,.035*a*go],[-.085*a*go-.03*a*late,.085*a*go,.030*a*go]),grip:a*late,slack:.6*a*late
 }
}
// side is where the horse goes.
export function spook(t:number,a:number,side:number):Part{
 const go=bell(t-.02,.22,.04,.40),back=bell(t-.38,.22,.06,.45),off=-side
 return {
  across:off*a*(.080*go-.022*back),rise:.010*a*go,ahead:-.012*a*go,tip:off*a*(.32*go-.11*back),bend:off*a*(.10*go-.10*back),
  pelvis:-.04*a*go+.05*a*back,chest:a*(.03*go+.20*back),turn:side*.14*a*go,tilt:off*.02*a*go,nod:.06*a*go,
  hold:sides(off,.75*a*bell(t-.06,.16,.18,.40),0),raise:.030*a*go,
  foot:sides(off,[.03*a*go,-.010*a*go,.055*a*go],[-.05*a*go,.055*a*go,.015*a*go]),grip:.8*a*go
 }
}
export function buck(t:number,a:number):Part{
 const hump=bell(t,.14,.04,.20),thrown=bell(t-.12,.18,.04,.27),back=bell(t-.36,.25,.12,.55)
 return {
  pelvis:a*(-.22*hump+.36*thrown-.27*back),chest:a*(.13*hump+.70*thrown-.40*back),rise:a*(.018*hump+.085*thrown),ahead:a*(-.02*hump+.05*thrown-.03*back),
  nod:a*(-.20*hump-.10*thrown+.10*back),reach:a*(.05*hump+.13*thrown-.02*back),raise:a*(.03*thrown+.075*back),
  hold:[.25*a*thrown,.25*a*thrown],foot:[0,1].map(()=>[a*(-.07*thrown+.115*back),a*(.045*thrown+.01*back),.02*a*thrown]),grip:a*thrown,slack:.35*a*thrown
 }
}
// It lasts as long as the forehand of the horse is down, see stumble there: d seconds. The nose of the horse is lowest at
// about .35 of a second. From a value of .45 on it is as good as on the sand, and nobody is a little frightened then.
//
// The reins pull his arms out and the trunk goes after them. The hand on the side of the leg that gave way goes into the
// mane and props him there, the other one lets the leather run and comes up. He looks down for the horse. When it is on
// its feet again he looks up first, sits back behind his heels, and takes the mane hand to the rein in the second stride.
export function stumble(t:number,a:number,side=1):Part{
 const d=.34+.5*a,u=t/d,down=bell(u-.06,.42,.12,.60),after=bell(u-.74,.45,.20,1.1),much=.30*a+.70*smooth(a/.45)
 const prop=clip(1.35*much)*bell(t-.05,.17,d+.10,.62),free=much*bell(t-.09,.20,Math.max(.05,d-.32),.34),look=bell(t-.07,.20,.18,.34),up=bell(t-d-.02,.24,.30,.55)
 return {
  pelvis:much*(.20*down-.13*after),chest:much*(.60*down-.22*after),ahead:much*(.055*down-.02*after),rise:.024*much*down,reach:much*(.20*down-.05*after),raise:much*(-.03*down+.05*after),
  tip:side*.075*much*down,bend:side*.05*much*down,across:side*.018*much*down,
  nod:much*(-.47*look+.13*up),hold:sides(side,prop,.30*free),foot:sides(side,[much*(-.045*down+.085*after),.012*much*down,.012*much*down],[much*(-.060*down+.085*after),.030*much*down,.008*much*down]),grip:.8*much*down,slack:.30*much*up
 }
}
export function stop(t:number,a:number,side=0):Part{
 const go=bell(t-.04,.29,.28,.95),late=bell(t-.80,.40,.25,.60),hug=bell(t-.10,.20,.62,.70)
 return {
  ahead:.200*a*go,rise:a*(.065*go+.012*Math.sin(9*t)*late),pelvis:.42*a*go,chest:a*(.62*go+.06*late),reach:0,across:side*.03*a*go,tip:side*.10*a*go,bend:side*.07*a*go,
  nod:a*(.20*go+.06*late),tilt:side*.05*a*go,hold:[a*hug,a*bell(t-.07,.19,.70,.60)],foot:[[-.17*a*go,.075*a*go,.030*a*go],[-.14*a*go,.055*a*go,.030*a*go]],grip:a*go,slack:.9*a*hug
 }
}
// how runs as runOut of the horse does. side is where the horse goes.
export function runOut(how:number,side:number):Part{
 const off=-side
 return {
  across:off*.085*how,tip:off*.34*how,bend:off*.06*how,chest:.18*how,ahead:.03*how,turn:side*.12*how,tilt:off*.05*how,hold:sides(off,.8*how,.15*how),
  foot:sides(off,[.02*how,-.010*how,.05*how],[-.06*how,.07*how,.02*how]),grip:how
 }
}
export function slip(t:number,a:number,side:number):Part{
 const go=bell(t,.10,.06,.34)
 return {across:side*.028*a*go,tip:side*.12*a*go,bend:-side*.06*a*go,chest:.10*a*go,raise:.02*a*go,grip:.5*a*go}
}
// What stays between the events: how much is left of the balance, and where he hangs.
export function hanging(seat:number,lean:number):Part{
 const low=smooth((.72-seat)/.55),over=Math.sign(lean)*smooth((Math.abs(lean)-.16)/.84)
 return {
  pelvis:.12*low,chest:.36*low,ahead:.045*low,rise:-.004*low,across:.062*over,tip:.20*over,bend:.05*over,tilt:.09*over,nod:.05*low,
  hold:[clip(.80*low+.5*Math.max(0,-over)*low),clip(.80*low+.5*Math.max(0,over)*low)],
  foot:[[-.050*low,.020*low+.045*Math.max(0,over),.01*low],[-.050*low,.020*low+.045*Math.max(0,-over),.01*low]],grip:low,slack:.35*low
 }
}

// ---- What is going on now ----------------------------------------------------------
function add(m:Jolt,p:Part){
 for(const k in p){
  const v=p[k as keyof Jolt] as number|number[]|number[][]
  if(k==='foot')(v as number[][]).forEach((f,i)=>f.forEach((x,j)=>{m.foot[i][j]+=x}))
  else if(k==='hold')(v as number[]).forEach((x,i)=>{m.hold[i]=1-(1-m.hold[i])*(1-clip(x))})
  else (m as unknown as Record<string,number>)[k]+=v as number
 }
}
// Several at once still leave a body that can do it.
const within=(x:number,a:number,b:number)=>{
 const m=(a+b)/2,h=(b-a)/2,u=(x-m)/h,s=.6,d=Math.abs(u)
 return d<=s?x:m+Math.sign(u)*h*(s+(1-s)*Math.tanh((d-s)/(1-s)))
}
export function bounded(m:Jolt){
 m.across=within(m.across,-.150,.150);m.tip=within(m.tip,-.62,.62);m.bend=within(m.bend,-.30,.30);m.ahead=within(m.ahead,-.10,.24);m.rise=within(m.rise,-.03,.13)
 m.pelvis=within(m.pelvis,-.36,.62);m.chest=within(m.chest,-.58,.95);m.turn=within(m.turn,-.35,.35);m.tilt=within(m.tilt,-.30,.30);m.nod=within(m.nod,-.52,.35)
 m.reach=within(m.reach,-.10,.26);m.raise=within(m.raise,-.06,.12);m.grip=clip(m.grip);m.slack=clip(m.slack)
 m.foot.forEach(f=>{f[0]=within(f[0],-.22,.18);f[1]=within(f[1],-.05,.14);f[2]=within(f[2],-.05,.10)})
 return m
}
const lasts:Record<number,number>={[H.Unseated]:1.7,[H.Spook]:1.4,[H.Buck]:1.5,[H.Stumble]:2.2,[H.Refusal]:2.2,[H.RunOut]:1.9,[H.Slip]:.7}
// How fast the balance comes back (seatBack in sim/tuning.h) and how fast he comes to the
// middle again (sit() in ride22.cpp).
const SEAT=.52,LEAN=.9
// Three blows in one tick push him over as far as it goes, and then nothing says any more how he sat before. Not farther over to the other side than this.
const other=.25
// The core takes the balance away in one tick. A body needs a fifth of a second for it:
// seat and lean as they would be without the last blow, handed over to what they are.
// From 37 on his weight is a part of the physics, and a landing takes some of it in one tick without a word: his hips and his head were thrown over in the picture of the touch.
// There he comes after it within a sixth of a second, whatever it was.
export function balanceAt(events:readonly Told[],tick:number,s:Float32Array,revision=0){
 if(revision>=37)return {seat:steady(s,St.Seat),lean:steady(s,St.Lean)}
 let seat=s[St.Seat],lean=s[St.Lean],back=0,tilt=0
 // From riding 37 on the event says how he sat before it, in u and v. What came after it is then known too, and nothing is guessed.
 let sits=seat,leans=lean,after=0
 // A landing can take it twice in the same tick, and then both of them come little by little: with the last one alone he fell 3 cm in that tick.
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120
  if(t<0||e.type!==H.Unseated)continue
  if(t>.3)break
  const much=(e.value??0)/1.7,left=1-smooth((t+1/120)/.26)
  if(e.v){
   sits=1-(1-sits)*Math.exp(SEAT*(t-after));leans*=Math.exp(LEAN*(t-after));after=t
   seat+=left*(e.v-sits);lean+=left*((e.u??0)-leans);sits=e.v;leans=e.u??0;continue
  }
  // Undo what has come back since, then the blow.
  const then=Math.min(1,1-(1-s[St.Seat])*Math.exp(SEAT*t)+back),is=s[St.Lean]*Math.exp(LEAN*t),end=Math.sign(is),far=Math.abs(is)>.98
  const held=(x:number)=>far?end*Math.min(1,Math.max(-other,end*x)):clip(x,-1,1),was=held(is+tilt),lost=Math.min(1,then+much)-then,went=held(was-(e.side||1)*much*1.7)-was
  seat+=left*lost;lean+=left*went;back+=lost;tilt+=went
 }
 return {seat,lean}
}
// How much of him goes by his own weight, from riding 37 on: all of him from the moment in which the horse stops, bucks or jumps aside,
// and the drawn seat again when that is over.
export function thrownAt(events:readonly Told[],tick:number,revision:number){
 let much=0;if(revision<37)return much
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120
  if(t<=0)continue
  if(t>3)break
  if(e.type!==H.Unseated&&e.type!==H.Spook&&e.type!==H.Buck&&e.type!==H.RunOut&&(e.type!==H.Refusal||e.side))continue
  much=Math.max(much,smooth(t/.15)*(1-smooth((t-lasts[e.type]+.1)/.5)))
 }
 return much
}
// Undefined when nothing is the matter, and then nobody touches the seat.
// by: how much of him goes by its own weight already (ride-carried.ts). Then only what he does himself is left of a stumble or a slip.
const happens=['pelvis','chest','ahead','rise','across','tip','bend'] as const
const left=(p:Part,by:number)=>{if(by)for(const k of happens)if(p[k])p[k]=p[k]!*(1-by);return p}
export function joltAt(events:readonly Told[],tick:number,s:Float32Array,revision:number,by=0):Jolt|undefined{
 const m=blank(),now=revision>=22;let any=false
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],t=(tick-e.tick)/120
  if(t<=0)continue
  if(t>12)break
  if(t>(lasts[e.type]??0))continue
  const v=e.value??0,side=e.side??0
  if(e.type===H.Unseated)add(m,left(unseated(t,v,side||1),by))
  else if(e.type===H.Spook)add(m,left(spook(t,v,side||1),by))
  else if(e.type===H.Buck)add(m,left(buck(t,v),by))
  else if(e.type===H.Stumble)add(m,left(stumble(t,v,(e.limb??1)<2?-1:1),by))
  else if(e.type===H.Slip)add(m,left(slip(t,v,side||(((e.limb??0)<2)?-1:1)),by))
  else if(e.type===H.Refusal&&!side)add(m,left(stop(t,now?.85:.7,e.tick%2?1:-1),by))
  else if(e.type===H.RunOut){
   const past=events.find(q=>q.type===H.Refusal&&q.tick>=e.tick&&q.tick<=tick),end=past?(tick-past.tick)/120:t-1.2
   add(m,left(runOut(smooth(t/.24)*(1-smooth(end/.55)),side||1),by))
  }else continue
  any=true
 }
 if(now){
  const {seat,lean}=balanceAt(events,tick,s,revision)
  if(seat<.72||Math.abs(lean)>.16){add(m,hanging(seat,lean));any=true}
 }
 return any?bounded(m):undefined
}

// ---- The irons ---------------------------------------------------------------------
// free: how far the boot is out of the iron, since: seconds since it went, found: seconds
// since it came back.
export type Iron={free:number,since:number,found:number}
const none:readonly Iron[]=[0,1].map(()=>Object.freeze({free:0,since:Infinity,found:Infinity}))
// His horse goes down with him: the boots come out as soon as the saddle goes from under him.
export const slipsOut=(t:number):readonly Iron[]=>t<.22?none:[0,1].map(()=>({free:smooth((t-.22)/.16),since:t-.22,found:Infinity}))
export function ironsAt(events:readonly Told[],tick:number,s:Float32Array,revision:number):readonly Iron[]{
 if(revision<22)return none
 const lost=s[St.Irons];let any=lost>0
 // Whoever has come off has left both.
 if(s[St.Down]>0){const e=[...events].reverse().find(e=>e.type===H.RiderFall&&e.tick<=tick),t=e?(tick-e.tick)/120:s[St.Down];return [0,1].map(()=>({free:smooth(t/.16),since:t,found:Infinity}))}
 const out=[-1,1].map((side,i)=>{
  let since=Infinity,found=Infinity
  for(let k=events.length-1;k>=0;k--){
   const e=events[k],t=(tick-e.tick)/120
   if(t<0||e.side!==side)continue
   if(e.type===H.StirrupFound&&since===Infinity&&found===Infinity)found=t
   if(e.type===H.StirrupLost){since=t;break}
  }
  const gone=since<Infinity&&found===Infinity||!!(lost&1<<i)&&found===Infinity
  const free=gone?smooth(Math.min(1,since/.20)):found<.42?1-smooth(found/.42):0
  if(free)any=true
  return {free,since:since===Infinity?9:since,found}
 })
 return any?out:none
}
