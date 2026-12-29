// The rider does what the player does. From version 25 of the riding on, the state says where he
// sits (Weight), when he uses the leg (Leg), what each hand feels (ReinL, ReinR) and whether the
// horse pulls (Against). Here those numbers move a body that has mass: every aid is a spring
// with its own speed, seat first, then shoulders, then the hand. ride-look.ts keeps the
// springs for every tick with the ride, so that a replay and a step back show the same.
//
// What the eye of a trainer looks for, and what is made of it:
//  leg         both calves close, the heel goes down and back, the loin braces for a moment
//  sitting up  hips under, loin tall, shoulders back and down, elbows to the ribs, fists shut
//  forward     the hip closes, the seat leaves the leather, the hands go up along the neck
//  one rein    that fist turns in and comes back to the hip, the other one gives
//  he pulls    arms drawn straight, shoulders forward, feet braced. Let go, he falls back
//  left behind the horse goes and he does not: shoulders back, arms stretched to the bit, feet
//              in front, down on the cantle, and two strides until he has found his seat
//  other lead  weight over to the new side, shoulders and look go there, the outer leg back behind the girth
//  too early   on the neck before the horse has left the ground, lower leg behind him
//  on the neck still folded when the forefeet land: he props himself on both hands
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import {shapeAt} from './ride-shape'
const {sin,cos,max,min,PI}=Math,dt=1/120
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
const bell=(t:number,up:number,down:number)=>t<=0?0:t<up?smooth(t/up):1-smooth((t-up)/down)

// ---- Springs ---------------------------------------------------------------------
// How quick each part of him is (radians a second) and how well damped. Below 1 it swings on.
const springs={
 calf:[39,.67],heel:[30,.9],loin:[30,.85],        // the leg aid
 hips:[34,.95],chest:[25,.80],                  // where he sits, -1 to 1
 fold:[17,.90],                                 // the same over a fence, where the way is long
 left:[34,.95],right:[34,.95],                  // what each hand holds
 takes:[30,.90],both:[8.5,.90],                  // a half-halt: hands at once, and the back grows after them. Not once a stride with every squeeze
 yields:[8.5,.90],                              // both hands give: he goes with them
 turns:[15,.80],side:[41,.80],                  // the hand that steers, and which of the two legs it was, right above nought
 swaps:[21,.78],                                // the other lead, asked for with the right leg above nought
 pull:[13,.9],loose:[11,.6],                    // the horse against the hand, and when he lets go
 perch:[7.5,.9],                                // up in the stirrups or down in the saddle, a third for each notch
 early:[15,.85],behind:[13,.62],arms:[12,.9],prop:[21,.8],thrown:[17,.80], // what goes wrong at a fence
 // What he does by himself, see ride-shape.ts. Every small correction of the hand stays out of it. Forward the shoulders go
 // first and the hips come after them, down it is the other way round, and nobody stops dead where he wants to be.
 room:[7.2,.60],leans:[9.5,.70],waits:[12,.72],grows:[8,.60],into:[4.8,.75]
} as const
type Part=keyof typeof springs
const parts=Object.keys(springs) as Part[]
// Where they lie in the list of ride-look.ts: first what the last tick was, then place and speed of each.
const FROM=10,OLD=13,SPRINGS=FROM+OLD
const [ON,WAS_W,WAS_L,WAS_R,WAS_LEG,TAP,LATE,SOON,SINCE,ASKED,OUTER,LED,WORST]=Array.from({length:OLD},(_,i)=>FROM+i)
export const aidsLength=SPRINGS+2*parts.length
// The fold that goes with the horse, as the riding counts it (fold() in sim/ride25.cpp).
const right=(x:number)=>.8*ramp(x,.02,.34)*(1-ramp(x,.66,.98))
// From version 26 on the rider is a body of their own (sim/world/rider.h), and the number says
// how far that body is from where it stands in balance: nought is over the stirrups, folded as
// it should be, and not upright. A hand's breadth behind it is nobody's mistake (allows in
// interface/verdict.ts begins at .86) and looks like a rider who folds a little less. Only what
// the game calls left behind looks left behind.
// He is nearly always found behind when the horse is half way up and the fold has begun. It does not go back into an
// upright seat, that looked like a choice: it stops, the seat falls on the cantle, and over the top the horse pulls him along.
// And it is so altogether or not at all: half an arm and half a back looked like somebody who does not know how to ride.
const lost=(w:number)=>ramp(-w,.80,.92)
const goes=(x:number)=>.8*ramp(x,-.07,.26)*(1-ramp(x,.66,.98)) // with the forehand that comes up, and not after it
// left: seconds to the landing. His body in the riding may hang behind until shortly before it (from 33 on), and he sat bolt upright as the
// first hoof came down. He has to have the horse again by then, so that goes by the time that he has left.
const over=(w:number,x:number,left:number)=>goes(x)-.17*ramp(-w,.45,.90)-.27*ramp(-w,.80,1)*ramp(left,.15,.40)+.45*ramp(w,.24,1)
// At the landing the horse stops under him and his weight goes on ahead: he takes it in knees and
// hands and opens up. Who lies on the neck there is .9 and more ahead.
const lands=(w:number,since:number)=>w>0?w*(1-.42*(1-ramp(w,.70,1))*(1-ramp(since,.30,.80))):w
// said: what the player does at this tick (Controls in web/sim.ts). The riding lets the hands follow a key over half a second, takes the turn
// out of the balance and only counts that there was a leg. His body knows at once what it is asked for, and with which leg.
export function trackAids(a:number[],s:Float32Array,said?:readonly number[]){
 if(!s[St.Aids])return
 const l=s[St.ReinL],r=s[St.ReinR],leg=s[St.Leg],x=s[19],air=x>=0,before=!a[ON],body=s[St.Aids]>1,w=!body?s[St.Weight]:air?over(s[St.Weight],x,(1-x)*max(.4,s[43])):lands(s[St.Weight],a[SINCE])
 if(before){a[ON]=1;a[WAS_W]=w;a[WAS_L]=l;a[WAS_R]=r;a[WAS_LEG]=leg;a[TAP]=a[SINCE]=9;for(const k of parts)a[SPRINGS+2*parts.indexOf(k)]=k==='left'?l:k==='right'?r:k==='perch'?s[St.Perch]/3:0}
 // In the air the number has another meaning, and nobody moves because of that.
 if(body&&air===a[SINCE]>0)a[WAS_W]=w
 // A muscle knows where it is going before the weight has got there: that is why one sees the
 // key in the same picture.
 const lead=(i:number,now:number,much:number,lo:number)=>{const v=(now-a[i])/dt;a[i]=now;return min(1,max(lo,now+much*v))}
 const weight=lead(WAS_W,w,.085,-1),hand=[lead(WAS_L,l,.10,0),lead(WAS_R,r,.10,0)]
 // A tap closes the calf for a tenth and a half of a second. Where the leg is ridden for him it
 // only breathes with the stride.
 a[TAP]=leg>a[WAS_LEG]+.05&&leg>.9?0:min(9,a[TAP]+dt);a[WAS_LEG]=leg
 // A leg has weight. It is there within four hundredths, and it lets go over more than a tenth: when it went all at once, the
 // knee jumped forward by a finger's breadth from one picture to the next.
 const helped=a[TAP]>1&&leg>0?leg*(.22+.30*(.5+.5*cos(2*PI*(s[7]-.95))))*ramp(a[TAP],1,1.2):0,press=max(helped,ramp(a[TAP],-.03,.012)*(1-ramp(a[TAP],.12,.29)))
 // Over a fence. The riding tells how the fold was when it is over, the body has to know now.
 if(air&&a[SINCE]>0){a[SINCE]=0;a[LATE]=0;a[SOON]=body?ramp(s[St.Weight],.30,.90):clip((w-.30)/.6)}
 if(!air)a[SINCE]=min(9,a[SINCE]+dt)
 const total=max(.4,s[43]),gap=air?max(0,right(x)-max(0,w)-.20):0
 // From 26 on the number says it itself. It comes at once and goes away as he gets hold of the horse again.
 if(air&&body)a[LATE]=max(lost(s[St.Weight])*ramp((1-x)*total,.10,.30),a[LATE]-dt*(x>.5?2.6:.6));
 else if(air&&x<.72)a[LATE]=min(1,a[LATE]+dt*gap/(.27*total));else if(!air)a[LATE]=max(0,a[LATE]-.95*dt)
 // How late he was over this fence at the worst. The landing pays him back for it, when he has long got hold of the horse again.
 a[WORST]=air?max(x<.1?0:a[WORST],a[LATE]):a[SINCE]>1.2?0:a[WORST]
 const near=!air&&s[6]>=3&&s[21]>0&&a[SINCE]>.5?1-ramp(s[21],4.5,8.5):0
 // The other lead is one press of a key, and the horse does it with the end of the stride. He asks until then, and a moment longer.
 if((said?.[5]??0)&16&&s[6]>=2){a[ASKED]=.75;a[OUTER]=(a[LED]||s[8])>0?1:-1}
 else a[ASKED]=max(0,(a[LED]*s[8]<0?min(a[ASKED],.14):a[ASKED])-dt)
 a[LED]=s[8]
 const squeeze=air?0:clip(said?said[3]:(min(l,r)-.5)/.42)*(1-clip(1.4*s[St.Against]))*(1-clip(w))
 const to:Record<Part,number>={
  calf:press,heel:press,loin:press,hips:weight,chest:weight,fold:air||a[SINCE]<.5?w:max(0,w),left:hand[0],right:hand[1],
  yields:air?0:clip((.40-max(l,r))/.22),takes:squeeze,both:smooth((squeeze-.25)/.65),
  turns:said&&!air?clip(said[0],-1,1):0,side:said&&(said[8]||said[9])?clip(said[9]-said[8],-1,1):a[SPRINGS+2*parts.indexOf('side')],
  swaps:a[ASKED]>0?a[OUTER]:0,pull:s[St.Against],loose:0,perch:s[St.Perch]/3,
  early:air?a[SOON]*(1-ramp(x,.30,.72)):clip((w-.30)/.6)*near,
  // The push goes through him before the riding has counted it as a mistake. But whoever answers it
  // a sixth of a second later is right, and so he is let off as soon as his weight begins to go.
  behind:body?a[LATE]*(air?1:.8):air?clip(1.9*max(0,.8*ramp(x,.11,.32)-max(0,weight)-.13)*(1-ramp(x,.42,.62))+a[LATE]):a[LATE],arms:a[LATE],
  prop:clip((w-.25)/.5)*(air?ramp(x,.78,.94):a[SINCE]<.8?1-ramp(a[SINCE],.40,.75):0),
  // After it the landing throws him on the neck. A spring, because in a double the next push comes in the middle of it.
  thrown:air?0:a[WORST]*ramp(a[SINCE],-.02,.10)*(1-ramp(a[SINCE],.26,.62)),
  ...shapeAt(s,a[SINCE],a[SPRINGS+2*parts.indexOf('into')])
 }
 parts.forEach((k,i)=>{
  const [quick,damped]=springs[k],p=SPRINGS+2*i
  // Whoever has leaned against it falls back when it is gone.
  const aim=k==='loose'?clip(-a[SPRINGS+2*parts.indexOf('pull')+1]*.75-.12):to[k]
  a[p+1]+=(quick*quick*(aim-a[p])-2*damped*quick*a[p+1])*dt;a[p]+=a[p+1]*dt
 })
}
export type Aids=Record<Part,number>&{since:number}
// Undefined for a ride without real aids. lag: how far the picture lies before the last tick.
export function aidsOf(a:readonly number[],lag=0):Aids|undefined{
 if(!a[ON])return undefined
 const out={since:a[SINCE]-lag*dt} as Aids;parts.forEach((k,i)=>{out[k]=a[SPRINGS+2*i]-lag*dt*a[SPRINGS+2*i+1]})
 return out
}

// ---- Six people do the same -------------------------------------------------------
// How much of each he shows. seat: hips. trunk: shoulders. fist: hands. calf. wide: elbows go out
// with it instead of in.
// Elena does it with the seat: hips under, hands where they were. Marcus does it with the hands: they come
// to his belt and his elbows out, the trunk hardly moves. Marta is stiff in the loin: hers comes from
// the shoulders, which go back, and the heel comes up.
type Way={seat:number,loin:number,trunk:number,fist:number,calf:number,heel:number,wide:number}
const ways:readonly Way[]=[
 {seat:1.40,loin:1.12,trunk:.84,fist:.70,calf:.92,heel:1.1,wide:-.020},
 {seat:.66,loin:.95,trunk:.84,fist:1.20,calf:1.18,heel:.9,wide:.004},
 {seat:.52,loin:.68,trunk:1.12,fist:.92,calf:1.05,heel:.35,wide:-.012},
 // Halvard asks once and softly. Luana does everything at once. Valentin does what stands in the book.
 {seat:1.05,loin:1,trunk:.80,fist:.72,calf:.84,heel:1.05,wide:-.016},
 {seat:.92,loin:1.08,trunk:1,fist:1.06,calf:1.12,heel:.8,wide:-.004},
 {seat:1.02,loin:.82,trunk:.92,fist:.92,calf:.94,heel:1.12,wide:-.020}
]
// ---- What the body makes of it -------------------------------------------------------
// Metres and radians on top of the seat of the gait. Forward and up are above nought.
export type Answer={
 pelvis:number,chest:number,ahead:number,lift:number,head:number
 across:number,tilt:number                  // beside the neck instead of in it
 turn:number                                // the shoulders open to the hand that takes, right above nought
 sway:number                                // one shoulder lower than the other, right above nought
 shoulders:[number,number]                  // forward, up
 foot:[number,number,number],sole:number,toe:number // forward, up, out; heel down; toe out
 // What only the leg does that he uses, and how much of it is the left one and the right one. into: the calf in the horse's side.
 calf:{foot:[number,number,number],sole:number,toe:number,into:number},legs:[number,number]
 hand:[number,number][],turned:number[]     // each hand forward and up, and how far the fist turns in
 elbow:number[],back:number                 // out, and behind the ribs
 grip:[number,number],hangs:[number,number] // closed fist, and a rein that hangs
 swaps:number,outer:[number,number]         // the other lead: how much of him goes over, right leg above nought, and how far each leg goes behind the girth
 prop:number,hug:number,give:number,stretch:number // hands on the neck: at the withers, half way up
}
const EASY=.46
// beats: how much of the beat of the stride is in his pull.
export function answerOf(a:Aids,who:number,phase:number,air:number,canter:number,bend=0,beats=1):Answer{
 const h=ways[who]??ways[0],ground=1-air
 const hold=[a.left,a.right],takes=hold.map(x=>clip((x-EASY-.04)/.46)),gives=hold.map(x=>clip((.36-x)/.36)),both=min(takes[0],takes[1])
 const e=clip(a.early),b=clip(a.behind,0,1.15),n=clip(a.prop,0,1.1),p=clip(a.pull,0,1.1),q=max(0,a.loose)
 // Two hands that take ask for the seat as well: a half-halt without it is only pulling. He grows
 // tall and stands a hand's breadth behind the upright, no more: who lies back only leans on them.
 // In the trot he sits nearer to the upright anyway.
 const up=(x:number)=>ground*(max(0,-x)+.45*both*(1-.7*p)*(1-max(0,x))),seated=.68+.32*canter,sitH=seated*min(1,up(a.hips)),sitC=seated*min(1,up(a.chest))
 const fH=ground*max(0,a.hips)*(1-n),fC=ground*max(0,a.chest)*(1-n)
 // The back works against a horse that pulls, once a stride: the neck takes his shoulders along,
 // one before the other, and he takes them back.
 const swing=(.4+.6*canter)*beats,work=p*sin(phase-.6)*swing,saw=p*(sin(phase+.5)+.35*sin(2*phase+who))*swing
 // Whoever was left behind comes down behind the movement and is thrown after it.
 const thrown=ground*min(1,b*1.6)*bell(a.since-.13,.17,.34)
 // From behind the boots go under the quarters when the calves close. What one sees of a leg is the toe
 // that turns out, the elbows that lift a little, and the boot that springs off the horse afterwards.
 const calf=h.calf*a.calf,heel=a.heel,one=max(.90,min(1.15,h.fist)) // a single rein is as big with all three
 // One hand alone comes back past the ribs with its elbow, and that shoulder with it: from behind
 // nothing else of it can be seen. Both together stay close, and so does the outside hand that
 // guards the shoulder through a turn.
 const guards=[max(0,bend),max(0,-bend)].map(x=>1-.75*clip(1.8*x)),alone=takes.map((t,i)=>clip(t-1.1*takes[1-i])*guards[i]),apart=alone[1]-alone[0]
 const elbow=takes.map((_,i)=>(h.wide-.020)*max(sitC,both)+(who===1?.040*both:0)+.094*one*alone[i]-.016*alone[1-i]+.018*h.calf**3*max(0,calf)-.004*p+.060*b+.028*n+.050*e+.012*gives[i])
 return {
  pelvis:-.23*h.seat*sitH+.26*fH-.075*h.loin*a.loin-.24*p-.05*work-.08*q-.42*b+.16*thrown+.26*e+.18*n,
  chest:-.33*h.trunk*sitC+.48*fC-.065*h.trunk*a.loin+.10*p+.15*work-.34*q-.90*b+.52*thrown+.44*e+.30*n,
  ahead:.018*sitH-.030*fH+.010*a.loin-.035*p-.095*b+.075*e+.075*n,
  lift:-.010*sitH+.046*fH-.004*a.loin+.040*e+.038*n-.052*air*b-.012*thrown,
  head:.05*sitC+.12*fC-.06*p-.09*work-.10*b+.10*thrown-.10*e+.12*n,
  across:.030*e,tilt:.16*e,turn:.143*one*apart+.095*saw,sway:.060*p*sin(phase-.9)*swing+.050*one*apart,
  shoulders:[-.030*sitC+.055*p+.024*work+.012*fC+.040*b,(who===0?-.014:-.030)*sitC+.012*a.loin+.030*p+.006*b+.022*n],
  foot:[.022*sitH+.095*p+.190*b-.190*e-.085*n,.050*b+.075*e+.030*n,.022*b+.014*p+.008*e],sole:h.heel*.06*sitH+.05*fH+.10*p+.06*b-.34*e-.18*n,toe:-.06*b,
  calf:{foot:[-.071*calf,-.006*calf,-(calf>0?.054:.26)*calf],sole:h.heel*.17*heel,toe:(calf>0?.40:.15)*calf,into:.022*clip(calf)},legs:[1-1.15*max(0,a.side)+.10*max(0,-a.side),1-1.15*max(0,-a.side)+.10*max(0,a.side)],
  hand:takes.map((t,i)=>[h.fist*(-.060*t*(1-.35*p)-.018*sitC)-.046*one*alone[i]+.140*p+.040*gives[i]+.036*alone[1-i]+.055*work+.036*fC,h.fist*(.014*t+.010*sitC)-.012*p+.035*fC+.055*b*(.4+.6*ramp(a.since<.6?a.since+.4:0,.4,.5))] as [number,number]),
  turned:takes.map(t=>h.fist*.34*t),elbow,back:.060*max(sitC,both)-.02*p,
  grip:hold.map((x,i)=>clip(.62+.75*(takes[i])-.55*gives[i]+.25*p+.3*b-.25*n)) as [number,number],hangs:gives.map(x=>x*(1-b)) as [number,number],
  swaps:(.75+.25*h.seat)*a.swaps,outer:[h.calf*max(0,-a.swaps),h.calf*max(0,a.swaps)],
  prop:n,hug:e,give:max(.42*fC,.95*e),stretch:clip(a.arms)
 }
}
