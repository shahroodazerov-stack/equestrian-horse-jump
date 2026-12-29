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
import {liftOf} from './stride-behind'
import {Happens,St} from '../../content/ride-events'
import {gaitsOf} from './gait-trunk'
import {AWAY,LONG,changeOf,readiness,steady} from './gait-change'
import {bell,type Mood} from './reactions'
import {bound,flick,jolt,knock,reach} from './stride-signs'
import {galloping} from './field-form'
import {gathered,taught} from './schooled'
import {left as leftAfter} from '../jump/peck'

// Where the core keeps them. St in content/ride-events.ts gets the same names with version 25.
export const Aid={Flow:156,ReinL:157,ReinR:158,Leg:159,Weight:160,Frame:161,Forehand:162,Hang:163,Against:164,Beat:165} as const
export const since=25
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// A player glances for a third of a second at a horse as high as his thumb while he looks at the next
// fence. So half an aid shows three quarters of its sign already, and what is left is for the extreme.
const strong=(x:number)=>.92*smooth(x/.72)+.08*clip(x)
const add=(m:Mood,w:number,p:Partial<Record<keyof Mood,number>>)=>{if(w)for(const k in p)(m as unknown as Record<string,number>)[k]+=w*p[k as keyof Mood]!}
const ears=(m:Mood,x:number)=>{m.ears[0]+=x;m.ears[1]+=x}

// The core counts his rhythm at the end of the stride after a fence and all at once. He
// feels it over the next one: this takes back what the last good fence gave and lets it come.
// A rail that falls takes more than half of it away in one tick, and mane, tail and step went with it: that runs out over half a second (steady).
type Counted={type:number,tick:number,limb?:number,value?:number,jump?:{off?:number,fore?:number,hind?:number,landed?:number,fold?:number,mouth?:number}}
export function rhythm(s:Float32Array,events:readonly Counted[]=[]){
 let i=events.length-1;while(i>=0&&(events[i].type!==Happens.Jumped||events[i].tick>s[0]))i--
 const now=s[Aid.Flow],e=events[i],t=e?(s[0]-e.tick)/120:9;if(!e?.jump||t>.7)return now
 const {off=0,fore=0,hind=0,landed=1,fold=1,mouth=1}=e.jump,far=Math.abs(off),gap=Math.min(fore,hind)
 const kept=gap<0?.75:far>.9?.6:far>.55||landed<.42?.85:0,gain=.20+.16*smooth((.35-far)/.23)+(Math.abs(fold)<.15&&mouth<.15?.08:0)
 const before=clip(kept?now/kept:(now-gain)/(1-gain));return before+(now-before)*smooth(t/.7)
}
// Seconds since he last touched behind a fence.
const landed=(s:Float32Array,events:readonly Counted[]=[])=>{let i=events.length-1;while(i>=0&&(events[i].type!==Happens.Landing||events[i].tick>s[0]))i--;return i<0?9:(s[0]-events[i].tick)/120}
// The hand. .5 is a rein that is held and says nothing. A hard one bends him from the withers:
// the head comes out beside the leg of the rider, low, and the body goes on straight.
// In a turn the outside rein holds his shoulder and does not bend him: there it only lets the neck
// stand straighter. The inside one alone pulls the neck round, and that is what one should see.
// Without the outside rein he looks into the turn and goes on outwards: the neck is bent far too much
// to the inside, the shoulder falls out of the turn over the outside foreleg and the quarters come in.
// loose says how much of that there is, above nought in a turn to the right, by the same sum as the core
// (shoulders in step()). Where the game holds the hands he always has the rein.
export type Pull={one:number,both:number,loose:number}
export function pulls(s:Float32Array,turn=s[32],[left,right]:readonly number[]=[clip(s[Aid.ReinL]),clip(s[Aid.ReinR])]):Pull{
 const hardL=smooth((left-.50)/.36),hardR=smooth((right-.50)/.36),apart=hardL-hardR,corner=s[4]*turn/9.81
 const inside=(right-left)*Math.sign(corner),held=clip(.30+1.1*s[13]-(inside>0?.80:.75)*inside)
 return {one:apart*(corner*apart>0?1-.85*smooth(Math.abs(corner)/.20):1),both:Math.min(hardL,hardR),loose:Math.sign(corner)*smooth((Math.abs(corner)-.07)/.24)*smooth((.62-held)/.52)}
}
// From 26 on the neck is a part of the body that the core itself bends, below nought to the left (St.Bend, 171),
// and the controls are other ones. Then it is that bend that is shown, with nothing worked out again.
const bentBy=(s:Float32Array,turn:number):Pull=>{
 const bend=steady(s,St.Bend)||0,corner=s[4]*turn/9.81,in_=bend*Math.sign(corner),loose=smooth((Math.abs(corner)-.07)/.24)*smooth((in_-.22)/.30)
 return {one:clip(-bend/.55,-1,1)*(1-loose),both:pulls(s,turn).both,loose:Math.sign(corner)*loose}
}
// A hand goes from nothing to all in a tenth of a second and back. Forty kilos of neck do not: they
// start late, swing over and arrive. Without this the head jumped 6 degrees a tick at the moment the
// rider let go. The jaw and the ears answer at once (answer), so nothing of it is lost for his hand.
// The state has only the rein of this tick, so the controls of the last second say what it was: each
// of them counts as much as two springs in a row have taken it in by now. That is the same picture
// forwards and backwards. The numbers are those of reins() in the core. Where the game rides the
// hands, or nobody kept the controls, the rein of the state has to do.
export function neckAfter(steps:Steps|undefined,s:Float32Array,version:number,turn=s[32]):Pull{
 if(version>=26)return bentBy(s,turn)
 let i=(steps?.length??0)-1;while(i>=0&&steps![i].tick>s[0])i--
 if(version<since||i<0)return pulls(s,turn)
 if(Math.floor(steps![i].input[6]/6)%2)return {...pulls(s,turn),loose:0}
 const tau=9,taken=(age:number)=>1-(1+age/tau)*Math.exp(-age/tau),slack=.55*Math.max(0,s[Aid.Weight]);let one=0,both=0,loose=0,had=0
 for(;i>=0&&had<1;i--){
  const age=s[0]-steps![i].tick,now=i&&age<150?taken(age):1,w=now-had,q=steps![i].input;had=now;if(!w)continue
  const soft=.42*(1-.9*slack)+.5*clip(q[3])*(1-.8*slack),by=.22*clip(q[0],-1,1)+.4*clip(q[2],-1,1),p=pulls(s,turn,[clip(soft-by),clip(soft+by)]);one+=w*p.one;both+=w*p.both;loose+=w*p.loose
 }
 return {one,both,loose}
}
// free is nought over a fence, where the jump has the body, t the clock in seconds.
export function ridden(m:Mood,s:Float32Array,version:number,free:number,t:number,events?:readonly Counted[],pull:Pull=pulls(s)){
 if(version<since)return
 // Who goes a piaffe is gathered, though he goes nowhere.
 const go=Math.max(smooth(s[4]/1.1),gathered(s,version)),w=free*go,phase=2*Math.PI*s[7],held=clip(s[Aid.ReinL]),right=clip(s[Aid.ReinR])
 // The middle of the frame is how this horse goes when nobody asks for more.
 // One who fights the hand is hollow and not long, though the core calls both strung out.
 // In a dressage test .32 is a horse whom nobody gathers, and no fault: he walks and trots so (riding 29).
 // And who walks or trots into the ring on riding 26 has .22 and .33 where a canter has .50, and does not hang his neck for it.
 // A gallop is long and on the forehand by nature: the core calls .36 and .45 there what a good canter has at .50 and .10.
 // Measured from the canter every gallop looked strung out and lay on the hand.
 const goes=version<26?undefined:changeOf(s,version).share,low=goes?.45-.22*(goes[0]+goes[1])-.12*goes[2]:.45
 // Who has been on his nose gets up first (jump/peck.ts).
 const lies=leftAfter(s[0],events)
 const run=version<26?0:galloping(s[4]),side_=steady(s,Aid.Hang),f=steady(s,Aid.Frame)+.14*run,ahead=clip((steady(s,Aid.Forehand)-.40*run)/(1-.40*run)),against=steady(s,Aid.Against),round=w*smooth((f-.50)/.25),long=w*smooth(!taught(s,version)?(low-f)/.29:(.30-f)/.20)*(1-.85*smooth(against*1.3))*lies.body,heavy=w*strong(ahead)*lies.body,hang=(.35+.65*smooth((s[4]-1.5)/3.2))*w*Math.sign(side_)*smooth(Math.abs(side_)/.9),cross=free*(.35+.65*go)*strong(against),flow=w*strong(version<26?rhythm(s,events):Math.max(rhythm(s,events),steady(s,Aid.Flow)))
 // The bound of the canter: how high he stands over the ground just now, -1 to 1, from the core
 // itself (state[16] less state[17]). What goes into the croup alone cannot pull a foreleg out.
 // Whatever beats with the stride goes out before the gait changes and comes in after it.
 const runs=gaitsOf(s,version),leaps=runs.canter,steps_=runs.trot+runs.walk,rises=(s[16]-liftOf(s,version,landed(s,events)))/.075
 // It comes to its end softly: into a fence he goes deeper than that, and where it was cut off the croup jumped by 16 mm in a tick.
 const high=rises/Math.sqrt(Math.sqrt(1+rises**4))
 // Three of these signs hold the croup still while the back goes up and down, and every horse has a little of one of them: at a good canter
 // in Paris it had 7 to 13 cm left and at the trot 3.5, where real ones have 16 to 24 and 8 to 10. From 26 on they take a third of that.
 // Only who is collected as far as it goes keeps the level croup: good riders of today have .7 between two fences and .85 in one stride out of ten.
 const still_=version<26||taught(s,version)?1:.35,level=Math.max(still_,smooth((f-.70)/.10))
 // Collected. He goes up more and on less: with every stride withers and rider are carried up in front of a croup that
 // stays level, and hang there for a moment (stride-signs.ts). The tail stands off him in one quiet arch, the neck
 // grows straight up out of the withers in front of his rider. A bend to one side would be the sign of a rein.
 const flexed=(1-smooth((-s[4]*s[32]/9.81-.02)/.12))*(1-strong(against)),up_=leaps*bound(phase)
 // At speed he stays round and carries it lower and farther out, up to riding 25 the best ridden horse went fastest with the highest neck.
 // And at the canter between two fences neck and head do two thirds of it from 26 on: the mouth came 21 cm nearer to the hand, and no rein does that.
 const ring=version<26||taught(s,version)?0:1,flat=ring*steady(s,LONG)*(1-run),two=1-.3*ring*leaps*(1-run)*steady(s,AWAY)
 add(m,round,{neck:(.315*two-.11*strong(against)-.045*up_)*(1-.65*flat),head:-.42*two*(1-.5*flat),chest:.015,up:.014+.046*up_,pitch:.028-.019*strong(against)+.030*up_,tuck:.105*(1-.5*flat),sink:(.084+.045*high*level)*(1-.6*flat),arch:.014,step:.60*(1-.5*flat),under:.085,ahead:-.045,bounce:.08,crest:.036,flag:.60,still:.4,bend:-.030*flexed,face:.040*flexed})
 ears(m,-.18*round)
 // Strung out. No spring in him: he goes flat and low over the ground, neither up nor down, neck and head sink out of
 // sight before the rider, the hind feet are left behind and drag out from under the tail, which is a dead rope between the quarters.
 // With the rider up off his back the neck does not sink as far: his hands go forward with it, and there they end.
 // Not so at the walk: on a long rein he walks with a back that swings more than ever, and the tail swings with it.
 const fast=1-runs.walk
 add(m,long,{neck:-.240+.110*clip(s[Aid.Weight]),head:.270,chest:-.040,up:-.095,pitch:-.006,tuck:-.200,sink:.012+.085*high*still_,arch:-.006,step:-.30,under:-.12,trail:.17,ahead:.085,bounce:-.20,crest:-.010,clamp:.55*fast,lilt:-.60*fast*still_})
 m.curl[0]-=.25*long;m.curl[2]-=.25*long
 // On the forehand. He runs away downhill, flat and hasty: withers and rider have sunk in front and hardly go up and
 // down any more, the croup stands higher than the saddle cloth through the whole of the stride, and every forefoot that
 // comes down in front of it throws it up once more against the rider's back, tail and all.
 const thud=leaps*knock(phase)+steps_*(.5-.5*Math.cos(2*phase-.4))
 add(m,heavy,{neck:-.330-.040*thud,head:.130,chest:-.050-.015*thud,up:-.130-.012*thud,pitch:-.140-.035*thud,tuck:-.050-.070*thud,sink:-.066+.026*high*still_*leaps-.040*thud,step:-.30,under:-.030,bounce:-.42,crest:-.006,clamp:.45*(1-clip(thud)),flag:.30*clip(thud)})
 const nods=lies.neck/lies.body-1;if(nods)m.neck-=nods*(.330*heavy+.240*long),m.head+=nods*(.130*heavy+.270*long)
 // Above nought to the right. His legs stay where they are under one side and the trunk tips over them like a table with a
 // short leg: the farther up, the farther over, so the rider hangs out most. That hip sinks, the back is bent and
 // hollow over it, and only the tail hangs plumb, because it knows nothing of all this. The whole pair moved over by a foot would
 // be a camera that slips. Every horse of the core hangs by up to .55 when nobody takes the reins up,
 // and lets go of it within a stride when somebody does: so this one alone comes in later than the others. The neck is held straight in front of him, or it would be the sign of a rein.
 const g=hang
 // He hangs for whole seconds of a round, at the canter, where a body leans as far as the turn asks for and no further: with
 // three times as much he went 11 degrees over on a straight line and stood up in the turn to the other side.
 add(m,g,{bank:.085,aside:.030,bend:.20,face:.05,tilt:.10,swing:-.105,yaw:-.080,roll:.035})
 add(m,Math.abs(g),{neck:-.035,head:.055,up:-.034,jaw:.14,step:-.08})
 m.ears[g>0?1:0]-=.35*Math.abs(g)
 if(cross){
  // The jaw is never still. Two slow beats that do not fit each other.
  const work=.62+.38*Math.sin(5.1*t+1.3*Math.sin(1.9*t)),side=Math.tanh(3.2*Math.sin(2.3*t+.8*Math.sin(.71*t)))
  // He carries his head where the hand cannot reach it: poll and ears stand beside the head of
  // his rider, first on one side and then on the other. Behind him the hind legs are short and quick.
  add(m,cross,{neck:.420,head:.30+.05*work,chest:.016*(1-round),up:-.022,pitch:.008*(1-round),tuck:-.125,arch:-.020,crest:-.040,jaw:.55+.35*work,step:.30,under:-.105,bounce:-.30,lilt:-.80,sink:(.012+.034*high)*leaps-.030*leaps*jolt(phase),white:.45,nostril:.35,bend:.52*side,face:.29*side,tilt:-.22*side,swing:-.045*side,yaw:-.03*side})
  // His tail says it like that of any cross horse: a sharp stroke to one side, back, a rest, another one. The ends come
  // last and fly apart. One that went round and round without a rest was a scarf in the wind.
  const f=flick(t);m.swish+=cross*1.75*f.side;m.open+=cross*1.5*f.open;m.flag+=cross*(.10+.26*f.lift);m.clamp+=cross*.22*(1-clip(f.lift+f.open));ears(m,-1.0*cross)
 }
 const {one,both,loose}=pull,lost=w*smooth((.42-Math.max(held,right))/.42)
 // One hard rein. Head and neck come round to it until eye, cheek and rein stand beside the rider, the
 // quarters step out to the other side and the tail goes with them. He stays upright: that tells it from one who hangs.
 // The lens of the game stands half a metre to the right of him, so what he does to the left has the
 // rider in front of it: there the neck goes farther round, and the quarters fall out more.
 const left=smooth(one*3);add(m,free*one,{bend:.62+.14*left,face:.42+.08*left,tilt:-.14-.05*left,swing:.105+.050*left,yaw:.050+.015*left,roll:-.030})
 add(m,free*Math.abs(one),{head:-.020,jaw:.22,neck:-.115,up:-.036})
 // The other fault of the hand: see Pull. The quarters go the other way than under one hard rein.
 const fell=w*loose,near=smooth(-loose*3);add(m,fell,{bend:-.50-.10*near,face:-.30-.06*near,tilt:.10,swing:.135,yaw:.060,aside:-.13,roll:.02});add(m,Math.abs(fell),{neck:-.050,jaw:.14,up:-.012})
 add(m,free*both,{neck:.065,head:-.135,jaw:.13,chest:.012,step:.06})
 add(m,lost,{neck:-.055,head:.105})
 const spring=.5+.5*(leaps*Math.cos(phase+.6)+steps_*Math.cos(2*phase+.6))
 // Back and quarters swing through: the whole broad rump rolls and goes over from one side to the other, once in
 // every stride and as even as a bell, and the hind feet step on into the prints of the forefeet. The tail is
 // carried and no more: it falls from the dock in an arch, open, and hangs into the swing of the back.
 // Before a fence the croup belongs to the jump, as in quartersOf.
 const bell_=Math.sin(phase-.6),free_=1-.6*round,dips=1-smooth((readiness(s,version)-.35)/.5)
 add(m,flow,{neck:.045+.03*spring,head:.02,up:-.004*round-.022*(1-round),step:.40*(1-.4*round),bounce:.08*(1-.95*round),sink:-(version<26?.055*high:.050*Math.tanh(rises/2))*(1-round)*dips,flag:.36*free_,open:.9,mane:1.1,nostril:.20,lid:-.12,tuck:.03+.012*leaps*reach(phase),under:.10-.05*round,
  swish:.56*Math.sin(phase+.4),roll:.010*bell_,yaw:-.012*Math.sin(phase-.2),aside:.014*bell_,swing:-.020*Math.sin(phase-.2),lilt:.14*free_})
 // First one ear goes back to the rider and forward again, a moment later the other, over and over. And now and
 // then, as he lands on the forefeet, he blows softly through the nose.
 const turn=(t%2.7+2.7)%2.7,one_=bell(turn-.15,.16,.24,.26),two_=bell(turn-1.35,.16,.34,.26),blow=bell((t%7.9+7.9)%7.9-1,.12,.30,.55)
 m.ears[0]+=flow*(.85-1.35*one_-.35*two_);m.ears[1]+=flow*(.85-.30*one_-1.35*two_);m.puff+=.40*flow*blow;m.nostril+=.35*flow*blow;m.neck-=.030*flow*blow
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
export type Tap={t:number,beat?:number,news?:number}
type Steps=readonly {tick:number,input:readonly number[]}[]
// How well a tap long ago met the stride, by the same rule as legs() in the core. The core
// keeps it for the last one only, and a new tap must not change what the old one did.
const met=(s:Float32Array,t:number,nags:boolean)=>{const half=s[6]===2?.5:1,rate=Math.max(.6,s[10]),p=((s[7]-t*s[10])%half+2*half)%half,to=(half-p)/rate,from=p/rate;return (1-.85*clip((Math.min(Math.abs(to-.17),from+.17)-.08)/.16))*(nags?.4:1)}
// What the core said of a tap while it was the last one. As soon as the next one comes, only the
// guess of met() is left, and where the two do not agree his neck fell 6 degrees in one tick.
// Nought it says only of a leg that it does not count, over a fence: that is no kick.
const said=new WeakMap<object,Map<number,number>>()
// The two legs of the last second and a half, as pressing() in the core counts them: a leg is told when it lets go, or after .15 seconds if it stays.
// One that is held for longer says nothing new. next is when the one after it begins.
export const ownBody=26
// Who has a leg on him with every stride keeps him going with it, and that is no news to him: his croup would never come to rest.
const newsOf=(since:number)=>.22+.78*smooth((since-.9)/.9)
function pressed(steps:Steps,last:number,tick:number){
 // From one whole tick to the next: a picture lies between two of them. Counted from there the leg was told in steps, a tick late, and what had been said of it was lost in every picture.
 const out:{at:number,next:number}[]=[],from=Math.floor(tick)-420;let i=last;while(i>0&&steps[i].tick>from)i--
 if(i<0)return out
 const press=[steps[i].input[8]>0?99:0,steps[i].input[9]>0?99:0];let told=press[0]+press[1]>0,given=told
 for(let t=Math.max(from+1,steps[i].tick);t<=tick;t++){
  while(i<last&&steps[i+1].tick<=t)i++
  for(const k of [0,1]){
   const on=steps[i].input[8+k]>0
   if(on&&!press[k]&&(!k||!press[0]||press[0]>14)){told=given=false;if(out.length)out[out.length-1].next=Math.min(out[out.length-1].next,t)}
   press[k]=on?press[k]+1:0;given||=on
  }
  const on=Math.max(press[0],press[1])
  if(given&&!told&&(!on||on>=18)){told=true;out.push({at:t,next:1e9})}
 }
 return out
}
// The aids of the last second and a half: so long he is cross about a kick.
// legs is false in the dressage: that keeps the look it has.
export function heard(steps:Steps|undefined,s:Float32Array,version:number,legs=true):Heard{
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
  // From 26 on he has two legs of his own, and nobody listened to them: he went on waiting for the one old key, and in a whole ride no leg was answered.
  const own=legs&&version>=ownBody?pressed(steps,i,tick):[]
  if(own.length){
   let known=said.get(steps);if(!known)said.set(steps,known=new Map())
   // How good it was stands in the state from the tick on in which it is told, until the next one begins or it has been held for too long.
   // Whoever comes in later, as a replay does that begins at the landing, was not told. A guess from the stride of now turned over with the stride,
   // and his nose went up by six centimetres in one tick for a leg that had been a good one. So nothing is held against it.
   for(const [k,{at,next}] of own.entries()){if(!known.has(at)&&tick>=at&&tick<Math.min(next,at+60)&&s[Aid.Beat]>0)known.set(at,s[Aid.Beat]);if(tick-at<170)h.leg.push({t:(tick-at)/120,beat:known.get(at),news:k?newsOf((at-own[k-1].at)/120):1})}
   h.leg.sort((a,b)=>a.t-b.t)
  }
 // A ride without its controls still shows the leg in the state. It fades within a stride,
 // so what is left of it tells how long ago it was.
 }else if(version>=since&&s[Aid.Leg]>.04)h.leg.push({t:.5*(1-clip(s[Aid.Leg])),beat:s[Aid.Beat]})
 return h
}
// seed is the number of the horse: every one has an ear of his own for the rider. lashes is how
// much of his answer to a kick is tail (temper.ts has the rest of it).
export function answer(m:Mood,s:Float32Array,version:number,steps:Steps|undefined,free:number,seed:number,lashes=1,learns=0,legs=true){
 if(version<22)return
 const h=heard(steps,s,version,legs),far=1-.6*smooth(clip(s[36])/.6),own=seed%2?1:0,w=free
 // Of two aids in a row the stronger answer counts, so that a new one does not cut off the old one.
 const top=(list:number[],after:number,a:number,b:number,c:number)=>{let x=0;for(const t of list)x=Math.max(x,bell(t-after,a,b,c));return x}
 if(version>=26)softly(m,s,h,w,far,own,top)
 if(h.leg.length){
  // The leg: skin first, then the ear, then the hind leg that is just coming forward.
  const leg=h.leg.map(q=>q.t),on=(...q:[number,number,number,number])=>top(leg,...q),fresh=(q:{news?:number})=>Math.max(q.news??1,learns),hind=h.leg.reduce((x,q)=>Math.max(x,fresh(q)*bell(q.t-.02,.10,.14,.30)),0),ear=w*far*h.leg.reduce((x,q)=>Math.max(x,(.5+.5*fresh(q))*bell(q.t-.008,version<26?.036:.09,.18,.32)),0)
  m.twitch+=on(.008,.030,.030,.13)-.45*on(.11,.05,.02,.12);m.under+=w*.030*hind;m.step+=w*.10*hind;m.tuck+=w*.045*hind;m.up+=w*.005*hind;m.flag+=w*.16*on(.020,.06,.05,.30)
  m.ears[own]-=.95*ear;m.ears[1-own]-=.20*ear
  // On the beat it was easy for him: he blows softly and looks ahead. Off the beat it was a
  // kick, and the tail says so.
  let puff=0,open=0,ahead=0,lash=0,shut=0,flat=0,back=0,push=0,lifts=0,hollow=0
  for(const q of h.leg)if(q.beat!==undefined){
   const {t,beat}=q,news=fresh(q)
   const good=w*smooth((beat-.55)/.35),bad=w*smooth((.42-beat)/.34),at=(after:number,a:number,b:number,c:number)=>bell(t-after,a,b,c),blow=at(.13,.06,.09,.28),looks=at(.30,.14,.30,.40)
   push=Math.max(push,news*good*at(.02,.09,.10,.30));lifts=Math.max(lifts,news*good*at(.01,.12,.10,.36));hollow=Math.max(hollow,bad*at(.02,.11,.05,.24));puff=Math.max(puff,news*good*blow);open=Math.max(open,news*good*(blow+.5*looks));ahead=Math.max(ahead,good*looks)
   lash+=bad*(at(.05,.13,.02,.22)-.55*at(.27,.16,.02,.30));shut=Math.max(shut,bad*at(0,.06,.10,.25));flat=Math.max(flat,bad*at(.02,version<26?.05:.09,.22,.35));back=Math.max(back,bad*at(.03,version<26?.05:.09,.20,.35))
  }
  // His tail does not lash out in front of a fence: in the tick of the take-off it flew over by 10 cm.
  const minds=version<26||!legs?1:1-.85*smooth(clip(readiness(s,version))/.6)
  // From behind his ears are hidden by the rider. There it is the croup that sits under the
  // leg and pushes, and the root of the tail that comes up with it.
  m.tuck+=.055*push;m.sink+=.012*push;m.up+=.010*push;m.flag+=.34*push;m.step+=.10*push;m.bounce+=.05*push
  // None of that could be seen from there: the croup moved by three millimetres (what a first lesson showed nobody). The hind leg that comes forward is
  // set down farther under him and the croup goes up over it, all within one stride, and before a fence it belongs to the jump. At the walk
  // it is smaller, and whoever has not found the beat yet sees it twice as large. A leg off the beat only makes his back hollow and his head come up: nothing pushes.
  // Only where the ride keeps its controls: the state knows the last leg alone, and with the next one the answer to it was gone in one tick.
  if(version>=26&&legs&&steps?.length){
   const loud=(1+learns)*(1-.8*smooth(clip(readiness(s,version))/.6)),{share}=changeOf(s,version),up=lifts*loud*(1-.4*share[1]-.2*share[2]),dull=hollow*loud
   m.up+=.018*up;m.pitch-=.026*up;m.under+=.045*up;m.step+=.10*up
   m.tuck-=.060*dull;m.arch-=.010*dull;m.neck+=.045*dull;m.head+=.030*dull;m.under-=.020*dull;m.step-=.08*dull
  }
  m.puff+=.42*puff;m.nostril+=.45*open;m.neck-=.022*puff;m.ears[0]+=.55*ahead;m.ears[1]+=.55*ahead
  m.swish+=(own?1:-1)*(.30+.55*lashes)*clip(lash*minds,-1,1);m.clamp+=.25*shut;m.ears[own]-=.35*flat;m.ears[1-own]-=.45*back
 }
 // The hand: the jaw lets go first and the poll a moment after it, to the side of that rein.
 for(const [list,side] of [[h.left,1],[h.right,-1]] as const)if(list.length){
  const poll=w*top(list,.022,.065,.09,.34)
  m.head-=.030*poll;m.face+=side*.055*poll;m.tilt-=side*.020*poll
  if(version<26){m.jaw+=.26*w*top(list,.010,.035,.06,.24);m.ears[side>0?0:1]-=.80*w*far*top(list,.010,.038,.16,.30)}
 }
}
// A half-halt touches both reins, and a good rider gives one in every other stride. He has one mouth for the two of them and chews with his lips
// shut. One ear goes to the hand, that of the stronger rein, and the other stays on the next fence: both ears back and a mouth that stands open
// are the horse who fights, and up to riding 25 the best ridden one looked like that in a quarter of his round, more often than under a beginner.
function softly(m:Mood,s:Float32Array,h:Heard,w:number,far:number,own:number,top:(list:number[],after:number,a:number,b:number,c:number)=>number){
 const reins=[h.left,h.right],legs=h.leg.map(q=>q.t),calm=w*far*(1-strong(steady(s,Aid.Against)))
 m.jaw+=.10*w*Math.max(...reins.map(l=>top(l,.010,.035,.06,.24)))
 // Which of the two he turns to changes in one tick when a second rein comes, and no ear is that quick: it is the mean of the last ten ticks.
 const goes=[0,0],was=[...m.ears];let leg=0
 for(let k=0;k<10;k++){
  const late=k/120,hears=reins.map(l=>top(l,.010+late,.038,.16,.30)),kick=top(legs,.008+late,.036,.18,.32),first=hears.map((x,i)=>x*(i===own?1.15:1));leg+=kick/10
  for(const i of [0,1])goes[i]+=hears[i]*smooth((first[i]/(first[0]+first[1]+1e-6)-.46)/.10)*(1-(i===own?.5:.85)*kick)/10
 }
 for(const i of [0,1]){const other=Math.max(goes[1-i],i===own?0:leg);m.ears[i]+=calm*other*(1-goes[i])*Math.max(0,.45-was[i])-.80*w*far*goes[i]}
}
// A bent neck, a raised one and one with the throat out can come together. What no vertebra can
// do is held off by bounded() in reactions.ts; here only what this file has added of its own.
export function kept(m:Mood){m.crest=clip(m.crest,-.045,.045);m.under=clip(m.under,-.13,.11);m.bounce=clip(m.bounce,-.45,.26);return m}
