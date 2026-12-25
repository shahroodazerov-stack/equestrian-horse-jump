// The shape of a horse over a fence, from three strides before to one after, and
// what a good and a bad take-off do to it. The riding core has the body's path and
// the four hooves, and judges them. Everything between is made here.
//
// Time runs in seconds from the moment the forehand leaves the ground. Both arcs of
// the game fit: up to revision 21 the hind feet leave after about a seventh of the
// arc, from 22 on after a push of 0.20 s. flight is the part of the way between the
// last hind foot and the first forefoot, 0 to 1.
import {clip} from '../mesh'
import type {Jump} from '../../content/ride-events'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
const g=9.81

// ---- Clock ---------------------------------------------------------------------
const OLD=.145 // share of the old arc that had passed when the last hind foot left
// From 23 on every push has a length of its own, and the state tells it (told, Dev.Push of the core).
export const pushFor=(revision:number,duration:number,told=0)=>revision<22?OLD*duration:revision<23||!(told>.1)?Math.min(.20,.36*duration):Math.min(told,.42*duration)
// The older poses count in shares of the arc. This gives them the share at which the
// same thing happened in the old arc, so that take-off, crest and landing meet. It
// is a smooth, rising curve through the last touch of the hind feet.
export function jumpClock(arc:number,duration:number,revision:number,told=0){
 if(revision<22||arc<=0||arc>=1||duration<=0)return arc
 const b=pushFor(revision,duration,told)/duration,a=OLD,s0=a/b,s1=(1-a)/(1-b),m=2*s0*s1/(s0+s1)
 const cubic=(t:number,h:number,y0:number,y1:number,m0:number,m1:number)=>{const t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*h*m0+(3*t2-2*t3)*y1+(t3-t2)*h*m1}
 return arc<b?cubic(arc/b,b,0,a,s0,m):cubic((arc-b)/(1-b),1-b,a,1,m,s1)
}

// ---- How it went ---------------------------------------------------------------
// Each from 0 to 1. All at nought is a good jump from the right spot.
export type Form={
 deep:number   // too close: steep, short in the neck, forelegs late and hanging
 long:number   // too far: flat, stretched, forelegs reaching
 tired:number  // low and slow, hind legs trailing
 over:number   // far higher than needed: rounder, tighter, the quarters thrown up
 free:number   // 1 everything came together, -1 nothing did: jump/together.ts
}
export const good:Readonly<Form>=Object.freeze({deep:0,long:0,tired:0,over:0,free:0})
// Which number comes from where:
//  deep   Jumped or TakeOff .jump.off below 0, all of it at 0.70 m too close; at least
//         .5 after the event Chip if that was 0.30 m or more
//  long   .jump.off above 0, all of it at 0.80 m too far; at least .5 after such a LongSpot
//  tired  state St.Tank from .45 down to .10, and .jump.impulsion below .35
//  over   .jump.up against the speed that this fence needs, all of it at 1 m/s more.
//         A horse that has just touched a rail (Rattle, Rail) adds .4 for one fence
// A take-off already carries off, up and impulsion, so the form is known in time.
export function formOf(jump:Partial<Jump>|undefined,tank=1,height=1,shy=false,free=0):Form{
 const off=jump?.off??0,need=Math.sqrt(2*g*Math.max(.3,height-.35)),up=jump?.up??need
 return {
  deep:Math.max(clip(-off/.7),0),long:clip(off/.8),
  tired:clip(Math.max((.45-tank)/.35,(.35-(jump?.impulsion??1))/.35)),
  over:clip(up-need-.15+(shy?.4:0)),free
 }
}

// The same for any moment of a ride or a replay, from what has happened up to it.
// Take-off 3, rail touched 5, rail down 6, a short stride put in 22, one left out 23.
// Rides before 22 tell nothing of this and get a good jump.
type Told={type:number,tick:number,index?:number,value?:number,jump?:Partial<Jump>}
export function formAt(events:readonly Told[],tick:number,height:(gate:number)=>number,tank=1,free=0):Form{
 let i=events.length-1
 while(i>=0&&(events[i].tick>tick||events[i].type!==3))i--
 if(i<0||!events[i].jump)return good
 const e=events[i];let shy=false,short=0,left=0
 for(let k=i-1;k>=0&&events[k].type!==3;k--)shy||=events[k].type===5||events[k].type===6
 // The core tells of a short stride or of one left out in the tick of the take-off, right
 // after it. The one of the fence before is none of this jump's business.
 for(let k=Math.max(0,i-4);k<events.length&&k<i+5;k++){
  const {type,tick:at,index,value}=events[k]
  if(at>tick||Math.abs(at-e.tick)>40||index!==e.index)continue
  // A horse that fits one in and still comes right shows nothing: its value is metres.
  if(type===22)short=.5*clip((value??1)/.30);if(type===23)left=.5*clip((value??1)/.30)
 }
 const f=formOf(e.jump,tank,height(e.index??0),shy,free)
 return {...f,deep:Math.max(f.deep,short),long:Math.max(f.long,left)}
}

// ---- Which horse ---------------------------------------------------------------
// What belongs to the horse and not to this one jump. style-table.ts has the horses.
export type Manner={
 round:number   // how far the back rounds: 1 as today, .5 flat, 1.4 a basket
 tight:number   // how close the forelegs fold: 0 as the core has them, 1 up to the chest
 twist:number   // the quarters turn to one side over the rail, -1 left to 1 right
 fling:number   // how far the hind legs open behind: 1 as today
}
export const plain:Readonly<Manner>=Object.freeze({round:1,tight:0,twist:0,fling:1})
// Up to the highest point one could tell the six apart, and from there on all of them were one horse in six colours. But that is where
// real ones differ most: one drops his neck to the rail, one lets a knee hang, one clicks his heels up behind.
export type Top={
 stretch:number // radians that the neck goes down to the rail with the nose out, below 0 he holds it up
 flex:number    // radians that the nose comes in while he does it
 basket:number  // how much rounder the back is there than all the rest of him says
 kicks:number   // the croup is thrown up behind the withers on the way down, 0 to 1
 hangs:number   // how far the knee of the foreleg that he will land on first points at the ground, 0 to 1
 throws:number  // both forelegs go out to the ground as soon as they are over, 0 to 1
 holds:number   // or stay folded up to the last moment, 0 to 1
 heels:number   // the hooves fly up behind as soon as the last rail is past, 0 to 1
 trails:number  // the hind legs stay out behind him, long and straight, 0 to 1
 tucks:number   // or folded under his belly from the ground up until the forehand is down, 0 to 1
 aside:number   // both hind legs are carried to one side over the rail, -1 left to 1 right
}
// Over a fence the six were told apart by their necks alone: backs, knees and hind legs were nearly the same on all of them. So what a
// horse has of its own counts half as much again. Rides from before the new landing look as they did, and never ask for this.
export const bold=({round,tight,twist,fling,top}:Manner&{top?:Partial<Top>}):Manner&Partial<Top>=>({round:Math.max(.2,1+1.5*(round-1)),tight:1.4*tight,twist,fling:Math.max(.2,1+1.5*(fling-1)),...top})
// And what this one jump adds to it runs into a limit, or a round horse on a good day folds up like a hedgehog.
const most=(x:number)=>x<1.6?x:1.6+1.1*Math.tanh((x-1.6)/1.1)

export type Shape={
 pitch:number,neck:number,head:number   // turns, up is above 0
 chest:number,tuck:number,arch:number   // front of the back, pelvis, and the loin in metres
 roll:number,yaw:number                 // of the pelvis against the ribs
 sink:number                            // of the quarters
 lift:number                            // of the forearms, as a share by which the foot curls less
}
const still:Shape={pitch:0,neck:0,head:0,chest:0,tuck:0,arch:0,roll:0,yaw:0,sink:0,lift:0}

// The last strides before the fence: strides to take-off, or Infinity. The neck goes
// down and out in the stride before the last and comes up again with the forehand.
// over is 0 at the landing before and 1 a quarter of a second after it.
export function approachShape(strides:number,ready:number,over=1):Shape{
 const low=over*ramp(strides,2.9,1.7)*ramp(strides,.10,.75),sit=ramp(ready,.70,1)
 if(!low&&!sit)return {...still}
 return {...still,pitch:-.014*low,neck:-.135*low,head:.066*low,tuck:.135*sit,sink:.022*sit,arch:.006*sit}
}
// In the air and over the landing. since and until are seconds from the start of the
// push and to the first forefoot, below nought after it. ready is how well the horse
// was prepared for the take-off, sits how much of that his quarters show: up a step he is off again before he has them under him.
export function jumpShape(since:number,until:number,push:number,ready:number,form:Form=good,manner:Manner&Partial<Top>=plain,sits=1):Shape{
 const whole=since+until,flight=clip((since-push)/Math.max(.2,whole-push)),{deep,long,tired,over}=form,free=Math.max(0,form.free),stiff=Math.max(0,-form.free)
 // Quarters down until the last part of the push, then everything opens.
 const sit=sits*ramp(ready,.70,1)*(1-smooth((since-.18*push)/(.80*push))),open=smooth((since-.35*push)/(.65*push))*(1-smooth(flight/.30))
 // Round over the rail. A flat, tired or late jump has less of it.
 const crest=smooth((flight-.02)/.42)*smooth((.93-flight)/.42),round=most(manner.round*(1-.90*long)*(1-.65*tired)*(1+.50*over+.15*deep)*(1+.60*free-.45*stiff))+(manner.basket??0)*(1-.8*long)*(1-.5*tired)
 // The quarters open out behind while the forelegs already look for the ground.
 const kick=smooth((flight-.52)/.26)*smooth((until+.05)/.18)*manner.fling*(1-.75*tired)*(1+.8*over)*(1-.4*long)*(1+.35*free-.40*stiff)
 // Head and neck come up against the weight that falls on the forehand.
 const catching=smooth((.15-until)/.16)*smooth((.34+until)/.30)
 // The neck of his own begins when the forehand is up and ends where it has to come back.
 const down=(manner.stretch??0)*smooth((flight-.02)/.38)*smooth((until+.06)/.30)*(1-.8*deep)*(1-.6*long)
 const rise=smooth(since/(.9*push))*smooth((.62-flight)/.55),fall=smooth((flight-.45)/.45)*smooth((until+.22)/.22)
 return {
  pitch:rise*(.21*deep-.17*long-.055*tired+.05*over)+fall*(-.14*deep+.13*long+.05*tired-.05*over)-.17*(manner.kicks??0)*smooth((flight-.36)/.34)*smooth((until+.11)/.20),
  neck:.250*catching+crest*(.24*deep+.01*long-.19*tired+.05*over-.40*(manner.round-1)-.21*free+.15*stiff)+.02*rise*long-down,
  head:-.150*catching+crest*(-.17*deep+.33*long+.05*tired-.06*over+.17*(manner.round-1)+.10*free-.09*stiff)+.22*rise*long+.75*down-(manner.flex??0)*smooth((flight-.02)/.38)*smooth((until+.06)/.30),
  chest:-.085*crest*round,
  tuck:.135*sit-.060*open+.090*crest*round-.095*kick,
  arch:.006*sit+.034*crest*round,
  roll:.26*manner.twist*crest*flight,yaw:.17*manner.twist*crest*flight,
  sink:.022*sit,
  // Up to the horizontal with the push, a tight horse higher. Over the rail the trunk comes down between the
  // forelegs: there the foot curls more instead, or the elbow would shut.
  lift:.17*smooth((since-.5*push)/(.9*push))*smooth((.42-flight)/.34)*(1-.8*deep)*(1-.4*tired)*(1-.5*long)*(1+.6*Math.max(manner.tight,Math.min(1,manner.tight+.6*free)))-.20*smooth((flight-.12)/.30)*smooth((.86-flight)/.30)
 }
}
// Metres along the ride from a point on the ground to the nearest rail. The core counts
// a fence as jumped only when the horse is over its front rail. Until then the fence
// under him is the one still to come, so both are asked.
type Rail={p:readonly number[],d:readonly number[],l:number}
export function railGap(gates:readonly (Rail|undefined)[],x:number,z:number){
 let gap=99
 for(const g of gates)if(g){
  const u=x-g.p[0],v=z-g.p[1],along=u*g.d[0]+v*g.d[1],across=Math.abs(u*g.d[1]-v*g.d[0])
  gap=Math.min(gap,Math.hypot(Math.max(0,-along,along-g.l),Math.max(0,across-4)))
 }
 return gap
}
// The fence whose rail that is: how high it is, how many metres are left to its last rail, and whether that lies behind this point already.
export function railOf<G extends Rail&{h:number}>(gates:readonly (G|undefined)[],x:number,z:number){
 let gap=99,past=false,left=99,gate:G|undefined
 for(const g of gates)if(g){const along=(x-g.p[0])*g.d[0]+(z-g.p[1])*g.d[1],far=Math.hypot(Math.max(0,-along,along-g.l),Math.max(0,Math.abs((x-g.p[0])*g.d[1]-(z-g.p[1])*g.d[0])-4));if(far<gap){gap=far;past=along>g.l/2;left=g.l-along;gate=g}}
 return {past,left,gate}
}
// Hooves belong to the core. Only where a foot is well away from every rail may the
// picture move it a little: gap is the distance to the nearest rail along the ride,
// foot the height the core gives it, side 1 for the leading foreleg. Returned are
// metres forward and up, and a share by which the foot curls more.
export function hoofForm(fore:boolean,gap:number,foot:number,flight:number,form:Form=good,manner:Manner=plain){
 const free=smooth((gap-.25)/.45)*smooth(foot/.30)
 if(!free)return {x:0,y:0,curl:0}
 const {deep,long,tired,over}=form,tight=Math.max(manner.tight,Math.min(1,manner.tight+.6*Math.max(0,form.free))),early=smooth((flight+.12)/.16)*smooth((.55-flight)/.30),late=smooth((flight-.45)/.2)*smooth((1-flight)/.18)
 if(fore)return {x:free*early*(.32*long-.10*deep),y:free*(early*(-.27*deep-.01*long-.12*tired+.07*over)+.09*early*tight),curl:free*early*(-.45*deep-.42*long-.2*tired+.20*tight+.1*over)}
 return {x:free*late*(-.14*(manner.fling-1)-.06*tired),y:free*late*(-.13*tired+.08*over+.12*(manner.fling-1)),curl:free*late*(-.2*tired+.15*over)}
}
