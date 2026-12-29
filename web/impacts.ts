import {plough} from './sound/plough'
import type {Rails} from './rail-motion'
import {inWater} from '../content/country'
import {carriageHeight} from './carriage'
import {margin} from './verge'
import {breathing} from './coat'
import type {Lungs} from './sound/lungs'
import type {Tread} from './sound/tread'
import type {Gate,Course} from '../content/courses'
import {atHome} from '../content/home'
import type {RideEvent} from './sim'
import {Answers,biggest} from './sound/answers'
import {smooth} from './sound/place'
import {doubtOf} from './ride/doubt'
import {swings} from './feel'
import type {Own} from './horse/own-feet'
import {St,Happens as H} from '../content/ride-events'
import {mix as shuffle} from './sound/takes'
import {Beats,Ear,against,between,fading,going,leap,strain,tense,together,told} from './sound/ear'
import {bridge,road,spread} from './sound/surface'

// The course of a lesson does not say that it stands on the sand at home.
const sandy=(c:Course)=>c.mode===1||!!c.circuit?.sand||atHome(c)
// A landscape draws its own river. Older tracks have a pool at two jumps.
export function water(g:Gate,c:Course){return c.mode===2&&!c.land&&(g.num===11||g.num===26)&&g.k}
export function wet(c:Course,x:number,v:number){
 if(c.land)return inWater(c,x,v)
 return c.g.some(g=>(water(g,c)||g.k===2)&&Math.abs((x-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0])<g.w*.5+(g.k===2?0:3)&&
 (x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]>=0&&(x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]< (g.k===2?g.l:14))
}
// The pole centre drops to one radius above the ground. The loss at first
// impact leaves enough energy for at most one audible rebound.
export function fall(g:Gate,plane:number){
 const rest=g.h-(!plane&&g.l?.11:0),height=Math.max(0,rest-.055)
 const impact=Math.sqrt(height/4.905),velocity=9.81*impact
 const rebound=velocity*.215
 return {rest,height,impact,velocity,rebound,end:impact+2*rebound/9.81}
}
export function polePose(f:ReturnType<typeof fall>,t:number){
 const drop=Math.min(f.height,4.905*t*t),after=t-f.impact
 const bounce=after<=0?0:Math.max(0,after*(f.rebound-4.905*after))
 return {y:f.rest-drop+bounce,tilt:Math.min(drop,f.height-drop)*.4,slide:.35*(1-Math.exp(-3*t))}
}
export const timbres=['grass','sand','earth','water','wood','cup','pole','scuff','leather','buckle','breath'] as const
export type Timbre=typeof timbres[number]
export type Hit={tick:number,kind:Timbre,level:number,sample:number,pan:number,limb:number,rate:number,light?:boolean,turf?:boolean,grassMix?:number,rolling?:boolean,yielding?:number,
 // For the recorded takes in web/sound: how hard, whether the rail comes down,
 // which rail of the two, which bounce of the pole and what it lands on.
 force?:number,down?:boolean,back?:boolean,nth?:number,last?:boolean,on?:'grass'|'sand',met?:boolean,flat?:boolean,wet?:number,base?:'bridge'|'road',spread?:1|2,cut?:number,
 // A breath that is something else, how hard the horse is working, 0 to 1, and
 // tack that takes the weight of a landing.
 how?:How,work?:number,landed?:boolean,
 // How a canter goes, see sound/ear.ts: the push under a hind foot, the weight on
 // a forefoot, and the hurry in all four. `good` is how well an aid or a jump was.
 // The step of the canter: the outside hind, the pair after it, the leading foreleg.
 beat?:1|2|3,
 deep?:number,dull?:number,hard?:number,good?:number,
 // Whose breath it is, see sound/lungs.ts. Without it, that of the horse you ride.
 lungs?:Lungs,
 // How much of the effort one hears in it, 0 to 1.
 rough?:number,tread?:Tread,
 // Seconds after its tick: the ride ends before a thing has fallen, or a foot is drawn a little later.
 late?:number}
// What one kind can be besides itself. Of the breath a snort, a grunt and a short
// blow at something he has seen. Of the leather the saddle under a rider who is
// thrown about, and an iron that swings. Of the ground two feet that scrape
// sideways, one that slides, a step that goes wrong, the push of a take-off, the
// weight of a landing, and the rider himself. Of the wood a hard blow that leaves
// the rail where it is, and a tap on one that is already on its way down.
// What the rider does: the saddle that comes up under him, his leg on the girth and
// his hand on the rein. And the long breath of a horse who is pleased.
// Of a pole that really moves: the leg that hits it, each time it drops back into its cups,
// the slip over their edge, and what it strikes on its way down.
export type How='snort'|'draw'|'strain'|'grunt'|'huff'|'heave'|'swing'|'scrape'|'skid'|'stagger'|'push'|'land'|'body'|'fell'|'struck'|'rap'|'tap'|'lift'|'leg'|'rein'|'caught'|'sit'|'blow'|'air'|'loose'|'plough'|'brace'|'plunge'|'hit'|'seat'|'over'|'clack'|'cluck'|'pat'|'slap'
type Listener={u:number,v:number,rightX:number,rightV:number}
export function space(l:Listener,x:number,v:number,near:boolean){
 const dx=x-l.u,dv=v-l.v,d=Math.hypot(dx,dv)
 return {gain:1/Math.hypot(1,Math.max(0,d-7)/(near?19:13)),
  pan:Math.min(1,Math.max(-1,(dx*l.rightX+dv*l.rightV)/Math.max(near?5:3,d)))*(near?.42:.82)}
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
// How loud each thing of revision 22 is, as [least, and more at full value]. The
// levels of the takes themselves are in sound/layers.ts.
const strength={
 look:[.032,.056],
 spook:{snort:[.05,.05],scrape:[.08,.09],heave:[.035,.05]},
 chip:[.028,.045],
 runout:{scrape:[.12,0],heave:[.07,0]},
 stumble:{stagger:[.08,.3],scrape:[.03,.1],grunt:[.01,.05],swing:[.018,.05]},
 slip:[.05,.14],plunge:[.12,.16],plough:{ground:[.06,.16],seat:[.03,.06]},
 lost:[.075,0],found:[.03,0],
 unseated:{heave:[.035,.085],swing:[.022,.045]},
 fall:{heave:[.12,0],swing:[.08,0],body:[.21,0]},
 // A horse who goes down: his weight on the ground, and the breath that it presses out of him.
 down:{ground:[.10,.26],grunt:[.05,.05]},
 // The whole horse against a fence that does not give.
 struck:[.30,0],
 buck:{grunt:[.03,.045],heave:[.04,.065],ring:[.004,.006]},
 cluck:[.016,.022],pat:[.030,.040],lift:[.004,.022],leg:[.03,.05],rein:[.012,.03],
 strain:[.007,.048],air:[.012,.03],shaken:[.02,.05],
 caught:[.02,.06],sit:[.025,.055]
}
// The rider leaves the saddle and is on the ground this much later, in seconds.
// Between two ticks, so that rounding never makes it none or two.
const fallen=.504
// How heavily a fence is jumped, 0 for a small one to 1 for the wall of a Grand Prix.
const effort=(g?:Gate)=>g?.k?clamp((g.h+.3*g.l-.85)/1.1):0
// He canters easily between the lines and sits down before a fence. In dB, by the
// seconds to the take-off.
const gather=(left:number)=>2*(1-smooth(.3,1.3,left))-2.6*smooth(1.2,2.8,left)
// Across the country the gallop between two fences lasts half a minute. The hooves step back
// there, and wind, breath and birds come forward. From four seconds before the next fence on
// they come back, and that is how one hears that it is near. 0 at a fence to 1 far out.
export const openness=(since:number,left:number)=>Math.min(smooth(1.2,4.2,since),smooth(1.8,4.2,left))
const roams=(open:number)=>1.2-6.2*open
export const horizon=.096
// Fit a late batch into a bounded window. Keep offsets at full precision when
// the contacts fit. Never predict a contact that the simulation has yet to make.
export function offsets(batch:Hit[],tick:number){
 if(!batch.length)return []
 const first=batch[0].tick,span=(batch[batch.length-1].tick-first)/120
 const head=Math.max(0,.024-(tick-first)/120)
 const scale=span>horizon?horizon/span:1
 return batch.map(h=>head+(h.tick-first)/120*scale)
}
// Quarter steps across the metre where the worn line gives way to
// standing grass. Sample at the planted shoe, including for toe-off.
function pasture(c:Course,x:number,v:number){
 return c.mode===2?Math.round(4*margin(c)(x,v))/4:0
}
// Keep adjacent contacts and the next stride on different recordings.
// Distribute heavy and light takes across four sets. Shuffle the limbs
// within a set, advancing on the simulation clock so a seek needs no
// prior feet. Skip a set occasionally to break lock with a steady trot.
const hoofTakes=[6,11,9,12,13,10,1,14,0,8,7,3,5,4,15,2]
export function hoofTake(tick:number,limb:number){
 // A 47-tick window is shorter than one gallop stride. An odd
 // multiplier permutes all four limbs without duplicating a take.
 const slot=Math.floor(tick/47),set=(slot+(slot>>3))&3
 const n=Math.imul(slot+17,2654435761),bits=Math.imul(n^(n>>>16),0x85ebca6b)
 const index=(limb*((bits>>>8)|1)+(bits>>>24))&3
 return hoofTakes[set*4+index]
}
export class Impacts{
 hits:Hit[]=[]
 answers=new Answers()
 // 0 for dry ground to 1 for standing wet. The weather sets it.
 wetness=0
 private feet:(RideEvent|undefined)[]=[]
 private last=new Map<Timbre,number>()
 private air=0
 private touch=-Infinity
 private lastBreath=-Infinity;private puffed=-Infinity
 private sat=-Infinity
 private collection=false
 // The blow a rail had last, and when an empty iron swings against the girth.
 private struck={index:-1,plane:-1,tick:-Infinity}
 private swing:number[]=[]
 // The poles of this ride, and the feet that have touched one a moment ago.
 private poles?:Rails
 private brushed:{tick:number,index:number,plane:number}[]=[]
 private listener?:Listener
 private ear=new Ear()
 // How good the jump was that he is in the air over.
 private leap?:number
 // Whether this ride says it itself, what is still to come of this jump, and the last long breath.
 private says=false
 private after:{tick:number,how:'air'|'puff'|'blow'|'chew'}[]=[]
 private blew=-Infinity
 private nosed=-Infinity
 private puffs=0
 // For somebody who gives his own legs and has not found the third beat yet, that step
 // stands out from the other two and the saddle creaks clearer with it. See Beats.
 teaches?:()=>boolean
 readonly beats=new Beats()
 private get lesson(){return this.teaches?.()?this.beats.need:0}
 listen(l?:Listener){this.listener=l}
 clear(){this.puffed=-Infinity;this.blown=0;this.open=this.heave=0;this.high=0;this.clapped=-Infinity;this.stirs=60;this.spoke=-Infinity;this.poles=undefined;this.brushed=[];this.answers.clear();this.ear.clear();this.leap=undefined;this.says=false;this.after=[];this.blew=this.nosed=-Infinity;this.puffs=0;this.feet=[];this.hits.length=0;this.last.clear();this.collection=false;this.swing=[];this.struck={index:-1,plane:-1,tick:-Infinity};this.air=0;this.touch=this.sat=this.lastBreath=-Infinity}
 private add(kind:Timbre,s:Float32Array,x:number,v:number,level:number,limb=-1,speed=1,turf=false,more?:Partial<Hit>){
  const tick=s[0],hash=(Math.imul(tick+limb*13+17,2654435761)>>>0)
  const light=s[4]<3.85
  const count=kind==='breath'?4:kind==='grass'||kind==='earth'||kind==='sand'?16:6
  // Mix high and low bits. A steady cadence previously selected the
  // same few takes as the period and the variant count shared factors.
  const scheduled=kind==='grass'||kind==='sand'
  let sample=scheduled?hoofTake(tick,limb):((hash^(hash>>>16)^(hash>>>9))>>>0)%count
  const start=kind==='breath'&&!light&&hash%7===0?4:0
  if(!scheduled&&start+sample===this.last.get(kind))sample=(sample+1+(hash>>>5)%(count-1))%count
  sample+=start
  this.last.set(kind,sample)
  const point=this.listener||{u:s[1],v:s[2],rightX:Math.cos(s[3]),rightV:-Math.sin(s[3])}
  const {gain,pan}=space(point,x,v,limb>=0)
  this.hits.push({kind,tick,limb,pan,sample,light,turf,level:gain*level*(.948+.104*(hash&255)/255),rate:speed*(.975+.05*((hash>>>8)&255)/255),...more})
 }
 // Somebody lays an end of a pole into its cup, `x` and `v` on the course.
 cupped(s:Float32Array,x:number,v:number){this.add('cup',s,x,v,.11,-1,.94,false,{force:.25})}
 // Something of revision 22, `side` of the horse. A stumble, a lost iron and a
 // rider thrown about often share a tick and an iron: it rings once, for the
 // hardest of them.
 private say(kind:Timbre,how:How,s:Float32Array,[least,more]:readonly number[],value=0,side=0,o:Partial<Hit>={}){
  if(kind==='breath')this.puffed=s[0]
  const p=this.listener,right=p?p.rightX*Math.cos(s[3])-p.rightV*Math.sin(s[3]):1
  this.add(kind,s,s[1],s[2],least+more*clamp(value),-1,1,false,{how,...o,...(side?{pan:.45*side*right}:{})})
  const h=this.hits[this.hits.length-1],had=this.hits.find(x=>x!==h&&x.tick===h.tick&&x.kind===kind&&x.how===how)
  if(had){this.hits.pop();if(h.level>had.level)Object.assign(had,h)}
 }
 event(e:RideEvent&{side?:number},c:Course,s:Float32Array,horse=0){
  this.answers.event(e,c,s)
  const side=e.side??0,on=sandy(c)?'sand' as const:'grass' as const
  if(e.type===12)this.touch=e.tick
  if(e.type===1){
   const own=(e as Partial<Own>).own
   if(own===undefined&&!(s[15]&(1<<e.limb)))return
   this.feet[e.limb]=e
   const mix=pasture(c,e.u,e.v)
   const kind=wet(c,e.u,e.v)?'water':sandy(c)?'sand':c.mode===2&&mix<1?'earth':'grass'
   const landing=e.impression?.landing||s[19]>.7
   const speed=clamp(Math.abs(e.value)/9)
   // Separate a light walk from a driving hind foot and a receiving
   // forefoot. Retain the actual onset, even on a near-synchronous pair.
   const gallop=clamp((s[4]-4.1)/3.7),lead=(s[8]>0)===(e.limb>=2)
   const support=e.limb%2?1+.12*gallop*(lead?1:-1):.79+.15*speed
   // Weight transfers to the outside on a turn. The trailing hind
   // gathers under the body and the leading hind carries the push.
   // Preserve the exact tick and receiving load of the landing.
   const turn=Math.max(-1,Math.min(1,s[14]))
   const outside=(e.limb>=2?-1:1)*turn
   const push=e.limb%2?0:(lead?.082:-.111)
   const supportShift=landing?1:1+gallop*(push+.114*outside-.067*clamp(s[13]))
   // A long horse comes down from farther up: a heavier and deeper beat than that of a short one.
   const swing=landing?1:swings(s)
   const load=swing**.7*(.074+.143*speed)*(landing?1.59:1)*support*supportShift*(own===undefined?1:.75+.35*own)
   const fore=!!(e.limb%2)
   const pace=kind==='water'?.95+speed*.11:.85+speed*.11+(fore?.029:-.046)+(lead?.013:-.013)-.16*(swing-1)
   // Neighbouring contacts sample similar firmness. Two scales in
   // course coordinates avoid a fixed timbre at steady stride length.
   const firm=.57*Math.sin(1.73*e.u+.91*e.v)+.43*Math.sin(4.27*e.u-3.81*e.v)
   const change=(kind==='sand'?.52:kind==='water'?0:1)*firm
   this.add(kind,s,e.u,e.v,load*(kind==='water'?1:.81+.12*speed)*(1+.092*change),e.limb,
    pace-(landing?.085:0)+.048*change-.017*outside*gallop)
   const foot=this.hits[this.hits.length-1]
   if(e.impression?.late)foot.late=e.impression.late
   if(s[6]>=3&&(c.mode===0||c.mode===3)&&c.g.length>1&&!landing){
    const g=s[20]>0&&s[20]===s[24]?c.g[s[20]]:undefined
    foot.level*=10**(gather(g?.k?Math.max(0,s[21]-2)/Math.max(3,s[4]):9)/20)
   }
   if(c.mode===2&&s[6]>=3&&!landing)foot.level*=10**(roams(this.open=this.wide(c,s))/20)
   if(!landing&&kind!=='water')this.carry(foot,s,fore,lead)
   if(s[6]>=3&&!landing){const n=this.lesson;if(n)if(fore&&lead){foot.level*=10**(6*n/20);foot.deep=Math.max(foot.deep??0,.9*n)}else foot.level*=10**(-2.5*n/20)}
   if(kind==='earth'&&mix>0)foot.grassMix=mix
   if(kind!=='water'){
    if(this.wetness>0)foot.wet=clamp(this.wetness)
    if(bridge(c,e.u,e.v))foot.base='bridge';else if(road(c,e.u,e.v))foot.base='road'
    else if(c.mode===2){const n=spread(c,e.u,e.v);if(n)foot.spread=n}
   }
   const softGround=kind==='earth'?mix:kind==='water'?0:1
   if(!landing&&softGround&&(s[6]===1||s[6]===2)){
    // A trotting diagonal takes weight together, but each hoof lands
    // on a different patch. At a walk the load passes one foot at a time.
    const ground=.59*Math.sin(.62*s[1]+1.33*s[2])+.41*Math.sin(3.07*s[1]-2.02*s[2])
    const share=s[6]===2?.46:.28
    const bearing=share*ground+(1-share)*firm
    // Restore the half decibel lost as the heel settles. Fade the
    // response across the grass at the edge of a packed track.
    foot.level*=(1+.06*softGround)*Math.sqrt(1+.81*bearing*softGround)
    foot.yielding=softGround*clamp((fore?.56:.68)+(s[6]===1?.06:-.06)-.36*firm)
   }
   if(!landing&&s[6]>=3&&kind!=='water'){
    // Sample the ground beneath the start of this stride. In a straight
    // run all four feet share a patch, even after a seek. As the horse
    // reaches lower more of the load comes onto the receiving forefoot.
    const travel=s[9]*s[7],u=s[1]-travel*Math.sin(s[3]),v=s[2]-travel*Math.cos(s[3])
    const balance=.37*Math.sin(.79*u+.63*v)-2.4*carriageHeight(c.circuit?.mount??horse)-.11*clamp(s[13])
    // The leading hind pushes into the receiving fore. At a canter they
    // share a beat. As they separate the weight can fall on either shoe
    // of each pair, depending on the give along that stretch of ground.
    const split=s[6]===4,drive=fore!==lead
    const patch=fore?Math.sin(.67*u+.87*v):Math.sin(1.67*u-1.93*v)
    const grip=split?Math.min(.73,.24+.78*patch):.18
    const bearing=(1+(fore?1:-1)*balance)*(1+(drive?1:-1)*grip)
    const spread=split?(lead?.96:1.16):1
    foot.level*=1+gallop*(spread*Math.sqrt(bearing)-1)
    if(split&&bearing<.8&&(kind==='grass'||kind==='sand'))foot.rolling=true
   }
   if(e.limb===1||landing){
    // Two forelegs land one after the other, but the rider sits down once.
    const landed=!!landing&&e.tick-this.sat>40
    if(landed)this.sat=e.tick
    this.add('leather',s,s[1],s[2],load*(landing&&!landed?.05:.084),e.limb,1,false,{landed})
   }
   if(e.limb===3&&this.loose(s)){
    // Once in every stride, and in half of them once more.
    const h=shuffle(e.tick*5+3)
    this.swing=[e.tick+8+h%16,...((h>>>6)%100<52?[e.tick+36+(h>>>14)%17]:[])]
   }
   if(e.limb===3&&s[6]>=2){
    // A bit that he leans on, and everything that hangs loose when he hurries.
    const pull=against(s)
    this.add('buckle',s,s[1],s[2],.0021*(1+2.2*pull+1.6*going(s).rush),e.limb)
   }
   // At a canter the gut swings with the stride and works the lungs like a
   // bellows: out as the leading foreleg takes the weight, once in every stride.
   if(s[6]>=3&&e.limb===(s[8]>0?3:1)&&e.tick-this.lastBreath>=30){
    this.exhale(s,!!landing,this.near(c,s))
    // The neck goes down with that foreleg, and there the reins take what he pulls.
    const {all,side}=strain(s);if(all>.12&&!landing)this.say('leather','strain',s,strength.strain,all,side,{force:all})
   }
   // And in as the hind feet come under him and the belly swings back. For the last stride before a fence he holds it.
   if(s[6]>=3&&e.limb===(s[8]>0?0:2)&&!landing&&s[19]<0&&e.tick-this.lastBreath>=20&&!(s[St.Left]>=0&&s[St.Left]<.7))this.inhale(s)
  }else if(e.type===3){
   // Up and over something wide. Not over every oxer, or it would be a tick.
   const g=c.g[e.index],mass=g?g.h+.6*g.l:0
   this.says||=together(s)>0
   if((!this.says||together(s)<.7)&&g?.k===1&&g.l>.8&&mass>=1.75&&(e.index===biggest(c)||shuffle(e.tick)%5<2))this.nose(s,.021+.03*clamp(mass-1.6),{how:'grunt'})
   // Two hind feet that push as one, or one after the other and too late.
   const good=this.leap=this.says?together(s):leap(e.jump)
   if(g?.k)this.flight(s,good)
   if(g?.k)this.say('scuff','push',s,good===undefined?[.045,.14]:[.045+.03*good,.14],effort(g),0,{on,good})
  }else if(e.type===12){
   const g=c.g[e.index]
   // Into the pond: his whole weight throws up a wall of water, and there is no ground to hear.
   const dives=wet(c,s[1]+.9*Math.sin(s[3]),s[2]+.9*Math.cos(s[3]))
   if(g?.k&&dives)this.say('water','plunge',s,strength.plunge,clamp((s[4]-3)/4)*.6+.4*effort(g))
   else if(g?.k&&g.k!==2)this.say('scuff','land',s,[.05,.2],effort(g),0,{on,good:this.leap})
   if(g?.k)this.down(s,g)
  }else if(e.type===H.Jumped&&!s[St.Down]){
   // A stride behind the fence. With a rider on the ground nobody asks.
   const {mouth,seat}=between(e.jump)
   if(mouth>0){this.say('leather','caught',s,strength.caught,mouth);if(mouth>.3)this.say('breath','huff',s,strength.look,mouth)}
   if(seat>0)this.say('leather','sit',s,strength.sit,seat)
  }else if(e.type===7){
   this.nose(s,.05,{how:'snort'})
   // At speed he slides up to the fence on his hocks, and stands with a jolt.
   // Who ducks out has a side and canters on, and who is stopped behind the fence has nowhere to slide to.
   const g=c.g[e.index],p=g&&!e.side&&c.mode!==1?plough(s[4],(g.p[0]-s[1])*g.d[0]+(g.p[1]-s[2])*g.d[1]):undefined
   if(p){this.say('scuff','plough',s,strength.plough.ground,p.hard,0,{on,late:p.long,force:p.hard});this.say('leather','brace',s,strength.plough.seat,p.hard,0,{late:p.long})}
  }
  // He has one breath: the one of this stride goes into it.
  else if(e.type===H.Look){this.say('breath','huff',s,strength.look,e.value);this.lastBreath=s[0]}
  // Something beside the track, and he jumps away from it.
  else if(e.type===H.Spook){
   const f=strength.spook
   this.say('breath','snort',s,f.snort,e.value);this.say('scuff','scrape',s,f.scrape,e.value,side,{on});this.say('leather','heave',s,f.heave,e.value,-side)
  }
  // A big oxer has already pushed one out of him in this very tick.
  else if(e.type===H.Chip)this.say('breath','grunt',s,strength.chip,e.value)
  else if(e.type===H.RunOut){
   const f=strength.runout
   this.say('scuff','scrape',s,f.scrape,0,side,{on});this.say('leather','heave',s,f.heave,0,-side)
  }else if(e.type===H.Stumble){
   const f=strength.stumble,at=e.limb>1?.5:-.5,land=this.hits.findIndex(h=>h.tick===e.tick&&h.how==='land')
   // This is how he landed, not a second thing beside it.
   if(land>=0)this.hits.splice(land,1)
   this.say('scuff','stagger',s,f.stagger,e.value,at,{on});this.say('scuff','scrape',s,f.scrape,e.value,at,{on})
   this.say('breath','grunt',s,f.grunt,e.value);this.say('leather','swing',s,f.swing,e.value,at)
  }else if(e.type===H.Solid&&c.g[e.index])this.say('scuff','struck',s,strength.struck,0,0,{on,met:c.g[e.index].k===3||!c.g[e.index].k,flat:c.g[e.index].k===5})
  else if(e.type===H.Slip)this.say('scuff','skid',s,strength.slip,e.value,side,{on})
  else if(e.type===H.StirrupLost)this.say('leather','swing',s,strength.lost,0,side)
  // The foot is home: leather, and nothing rings any more.
  else if(e.type===H.StirrupFound){if(!this.loose(s))this.swing=[];this.say('leather','heave',s,strength.found,0,side)}
  else if(e.type===H.Unseated){
   const f=strength.unseated
   this.say('leather','heave',s,f.heave,e.value,side);this.say('leather','swing',s,f.swing,e.value,side)
  }else if(e.type===H.RiderFall){
   const f=strength.fall
   this.say('leather','heave',s,f.heave,0,side);this.say('leather','swing',s,f.swing,0,side)
  }else if(e.type===H.Eliminated&&s[St.Down]>0&&s[St.Down]<fallen)this.ground(s,c,fallen-s[St.Down])
  else if(e.type===H.Buck){
   const f=strength.buck
   this.say('breath','grunt',s,f.grunt,e.value);this.say('leather','heave',s,f.heave,e.value)
   this.add('buckle',s,s[1],s[2],f.ring[0]+f.ring[1]*clamp(e.value))
  }else if(e.type===5&&this.poles?.free){
   if(!this.brushed.some(b=>b.index===e.index&&b.plane===e.plane))this.brushed.push({tick:e.tick,index:e.index,plane:e.plane})
  }else if(e.type===5){
   const g=c.g[e.index],d=e.plane?g.l:0,x=g.p[0]+g.d[0]*d,v=g.p[1]+g.d[1]*d
   // A rail comes down from 3 cm of overlap on. Above that most blows lie within
   // the next 12.
   const down=s[64+e.index]===(e.plane?e.tick:-e.tick),force=clamp(down?(e.value-.03)/.12:e.value/.03)
   const how:Partial<Hit>={limb:e.limb,force,down,back:!!e.plane}
   // From 22 on every foot tells of every rail it is too low for, up to a metre
   // below, and most of them come too late: the pair before them has thrown it.
   if(told(s)){
    const t=s[64+e.index],was=this.struck,again=was.index===e.index&&was.plane===e.plane&&e.tick-was.tick<=3
    const off=!!t&&!down&&t>0===!!e.plane,age=e.tick-Math.abs(t)
    // Two feet of a pair are one blow, unless only the second one was enough.
    if(again&&(!down||was.tick===e.tick&&this.hits.some(h=>h.tick===e.tick&&h.kind==='cup')))return
    this.struck={index:e.index,plane:e.plane,tick:e.tick}
    // The rail falls half a metre in three tenths of a second. Then it is gone.
    if(off&&age>14)return
    if(off)how.how='tap'
    // Most knocks lie between 3 and 13 cm, and a wreck goes far beyond.
    else if(down)how.force=1-Math.exp(-Math.max(0,e.value-.03)/.09)
    // Too hard for a rub, but this one stays in its cups.
    else if(!down&&e.value>.04){how.how='rap';how.force=clamp((e.value-.03)/.2)}
   }
   this.add('wood',s,x,v,.09+.19*clamp(e.value/.065),-1,1,false,how)
   if(how.down)this.add('cup',s,x,v,.154,-1,1,false,how)
  }
 }
 // From riding 26 on the ride only says that a leg touched a pole. What that did to it, how
 // often it drops back into its cups and whether it slips out of them is what one sees, and
 // so it is what one hears. The stand draws its breath by how far the pole goes.
 private hung(c:Course,s:Float32Array,rails:Rails){
  const put=(kind:Timbre,fence:number,plane:number,across:number,level:number,more:Partial<Hit>)=>{
   const g=c.g[fence],d=plane?g.l:0;this.add(kind,s,g.p[0]+g.d[0]*d+g.d[1]*across,g.p[1]+g.d[1]*d-g.d[0]*across,level,-1,1,false,{back:!!plane,...more})
  }
  for(const j of rails.jolts(s[0])){
   const flat=j.flat?{flat:true}:{},at=j.side*1.6
   if(j.by==='leg'){
    const force=1-Math.exp(-j.speed/.45)
    put('wood',j.fence,j.plane,at,.09+.19*force,{how:'hit',force,...flat})
    if(this.brushed.some(b=>b.index===j.fence))this.answers.sway(force,c,s)
    this.brushed=this.brushed.filter(b=>b.index!==j.fence)
   }else if(j.by==='cup'){const force=1-Math.exp(-j.speed/.3);put('cup',j.fence,j.plane,at,.06+.17*force,{how:'seat',force,...flat})}
   else put('wood',j.fence,j.plane,at,.07+.05*Math.min(3,j.speed),{how:'clack',force:Math.min(1,j.speed/3),...flat})
  }
  // It has hardly felt that one.
  this.brushed=this.brushed.filter(b=>s[0]-b.tick<5||(put('wood',b.index,b.plane,0,.1,{how:'hit',force:.1}),false))
 }
 // A jump that came together is quiet: his breath once, the leather that stretches, and
 // nothing else until he is down.
 private flight(s:Float32Array,good=0){
  this.after=!this.says||good<.45?[]:[{tick:s[0]+13,how:'puff'},{tick:s[0]+46,how:'air'}]
 }
 // Behind a good one he blows out, not each time. Behind a bad one the tack falls back on
 // him, and over a big fence it knocks the air out of him.
 private down(s:Float32Array,g:Gate){
  this.after=[];if(!this.says)return
  const good=this.leap??0,h=shuffle(s[0]*7+5)
  // However well it came together, half a ton comes down: it presses the air out of him, and girth and flaps take the weight.
  const big=effort(g);if(big>.3&&good>.25){this.say('leather','heave',s,[.012,.026],big);if(h%3)this.nose(s,.010+.014*big,{how:'grunt'})}
  if(good>.7&&s[0]-this.blew>1800&&h%5<3){this.after=[{tick:s[0]+62+h%30,how:'blow'}];return}
  if(good>.25)return
  const bad=1-good/.25
  this.add('buckle',s,s[1],s[2],.008+.009*bad,-1,1,false,{how:'loose'})
  this.say('leather','heave',s,strength.shaken,bad*(.5+.5*effort(g)))
  if(effort(g)>.45&&h%3===0)this.nose(s,.02+.02*bad,{how:'grunt'})
 }
 // The three beats of a canter. Which of them is the heavy one tells how he goes.
 private carry(foot:Hit,s:Float32Array,fore:boolean,lead:boolean){
  const g=going(s),asked=fore||lead?0:this.ear.answer()
  // One rides by these three: the hind foot that comes under him is deep and has no edge, the two
  // feet after it are one soft step, and the leading foreleg is the clear one that ends the stride.
  if(told(s)&&s[6]===3){
   foot.beat=fore===lead?fore?3:1:2
   foot.level*=[1.12,.80,1.26][foot.beat-1]
   if(foot.beat===1&&!g.heavy)foot.deep=.5
  }
  // Before he falls out of it the three beats get alike, flat and without a spring, and the toes trail behind. And
  // who doubts the fence sucks back: there is no push under him any more.
  const fades=fading(s),holds=Math.max(fades,tense(s)*(doubtOf(s)>.1?1:0))
  if(holds){foot.deep=(foot.deep??0)*(1-holds);if(foot.beat!==2)foot.level*=1-.38*fades;if(fore)foot.dull=.7*fades}
  if(!g.drive&&!g.heavy&&!g.rush)return
  foot.level*=10**((fore?3.2*g.heavy*(lead?1:.4)-1.8*g.drive:2.6*g.drive*(lead?.5:1)-3.8*g.heavy)/20)
  if(fore)foot.dull=Math.max(foot.dull??0,g.heavy*(lead?1:.45))
  // Before a fence the push grows stride by stride.
  else foot.deep=clamp((foot.beat===1?.3*smooth(.5,.1,g.heavy):0)+g.drive*(lead?.4:.8)+.35*asked+(!lead&&s[St.Left]>=0&&s[St.Left]<3.4?.2*g.drive:0))*(1-holds)
  foot.hard=g.rush;foot.rate*=1-(fore?.05*g.heavy:.03*g.drive)+.05*g.rush
 }
 // How far he is out in the open, see openness().
 open=0
 private wide(c:Course,s:Float32Array){
  const g=c.g[s[24]];if(!g?.k)return openness((s[0]-this.touch)/120,9)
  return openness((s[0]-this.touch)/120,Math.max(0,Math.hypot(g.p[0]-s[1],g.p[1]-s[2])-2)/Math.max(3,s[4]))
 }
 private ground(s:Float32Array,c:Course,late=0){this.say('scuff','body',s,strength.fall.body,0,.6*Math.sign(s[St.DownSide]),{on:sandy(c)?'sand':'grass',late})}
 // Blow after blow, as his body comes down (horse/falls.ts), each when the picture shows it. Of the first hard one he groans.
 private blown=0
 lands(s:Float32Array,c:Course,blows:readonly {hard:number}[]){
  if(blows.length<this.blown)this.blown=0
  for(;this.blown<blows.length;this.blown++){
   const i=this.blown,{hard}=blows[i]
   this.say('scuff','fell',s,strength.down.ground,hard,0,{on:sandy(c)?'sand':'grass',force:hard,limb:i&3,back:!!(i&4)})
   if(hard>.45&&blows.findIndex(b=>b.hard>.45)===i)this.say('breath','grunt',s,strength.down.grunt,hard,0,{late:.05})
  }
 }
 // An iron without a foot in it, and both of them without a rider.
 private loose(s:Float32Array){return s[St.Down]>0?3:s[St.Irons]|0}
 // A sound from the nostrils, 1.3 m ahead of the saddle.
 private nose(s:Float32Array,level:number,more:Partial<Hit>,pitch=1){if(more.how&&more.how!=='draw')this.nosed=s[0];this.add('breath',s,s[1]+1.3*Math.sin(s[3]),s[2]+1.3*Math.cos(s[3]),level,-1,pitch,false,more)}
 // A course costs breath. The last fences of a long one can be heard.
 private spent(s:Float32Array){return clamp(told(s)?Math.max(.9*smooth(.7,.08,s[St.Tank]),.5*smooth(.95,.62,s[St.Tank]))+.2*s[30]/14:1.5*s[12]+.45*s[30]/14)}
 private heave=0
 private inhale(s:Float32Array){
  // A start is still going out of him: he draws no breath into it.
  if(!told(s)||s[0]>=this.puffed&&s[0]-this.puffed<20)return
  const work=Math.max(clamp((s[4]-1)/8),s[6]<3?.85*this.heave:0),need=clamp(.5*work+.5*this.spent(s)+.35*tense(s))
  this.nose(s,.009+.020*need,{how:'draw',work:need},.94+.12*need)
 }
 // He stands and the round has not begun. That is where one meets him: nothing else makes a sound, so one hears
 // him breathe, chew on the bit, shift his weight and scrape with a hoof, one of them every three seconds.
 private waits(s:Float32Array){return told(s)&&s[25]<0&&s[4]<.25&&!(s[St.Down]>0)}
 private stirs=60
 private fidget(s:Float32Array,c:Course){
  if(!this.waits(s)){this.stirs=s[0]+100;return}
  if(s[0]<this.stirs)return
  const h=shuffle(s[0]*5+11),side=h&8?1:-1;this.stirs=s[0]+230+h%200
  switch((h>>>9)%4){
   case 0:this.add('scuff',s,s[1]+.7*Math.sin(s[3]),s[2]+.7*Math.cos(s[3]),.05,side>0?3:1,.9,!sandy(c));break
   case 1:this.say('leather','lift',s,[.019,.03],(h>>>5)%16/16,side);break
   default:this.add('buckle',s,s[1]+1.2*Math.sin(s[3]),s[2]+1.2*Math.cos(s[3]),.007,-1,1.05,false,{how:'loose'});this.after.push({tick:s[0]+26+h%14,how:'chew'})
  }
 }
 // The last three strides to a fence, 0 before them to 1 in front of it. The rider holds his own breath
 // there, and hears that of the horse above everything else.
 private near(c:Course,s:Float32Array){
  const g=c.g[s[24]];if(!told(s)||!g?.k||s[6]<3||s[19]>=0||c.mode===1)return 0
  return 1-smooth(1.65,2.1,Math.max(0,Math.hypot(g.p[0]-s[1],g.p[1]-s[2])-2)/Math.max(3,s[4]))
 }
 private exhale(s:Float32Array,down=false,near=0){
  const work=Math.max(clamp((s[4]-1)/8),s[6]<3?.85*this.heave:0)
  // Keep the exhale locked to the falling rib cage, but vary the
  // pressure across consecutive strides. A tucked head over a rail
  // damps the puff, with a stronger release on the recovery stride.
  const t=s[0]/120
  const cycle=.51*Math.sin(2.38*t+.52*Math.sin(1.63*t))+.33*Math.cos(4.81*t+.17)+.16*Math.sin(8.22*t)
  const airTime=s[19]>=0&&!down
  const landing=down?1:airTime?0:clamp(1-(s[0]-this.touch)/62)
  // Whoever is about to say no breathes hard and short, strides before he says it.
  const spent=this.spent(s),no=tense(s)
  const pressure=.8+.31*cycle+.29*landing-(airTime?.24:0)+.42*spent+.55*no
  const pitch=.89+.264*work+.057*Math.sin(3.56*t)+.038*cycle
  // A fence takes his breath, so it comes back hard with the first foot on the ground.
  const loud=(this.waits(s)?2.8:1)*(1+(1.35-.35*spent)*near)*(down&&told(s)?1.5:1)
  this.nose(s,(.019+.024*work)*pressure*loud,{work:clamp(.55*work+.45*spent+.25*landing+.4*no),...(told(s)?{rough:clamp(1.25*spent-.1+.25*landing)}:{}),...(no>.45?{how:'huff' as const}:{})},pitch)
  this.lastBreath=s[0]
 }
 // The rider has no voice in a ride, but a tongue. He clicks it where a leg alone might not be enough: at a horse
 // who doubts, whose canter dies under him, or who stands and shall go.
 private spoke=-Infinity
 private cluck(s:Float32Array){
  const need=Math.max(clamp(3*doubtOf(s)),fading(s),s[6]<2?.5:0)
  if(!told(s)||need<.3||s[19]>=0||s[St.Down]>0||s[0]>=this.spoke&&s[0]-this.spoke<300)return
  this.spoke=s[0];this.say('leather','cluck',s,strength.cluck,need,0,{late:.03})
 }
 // The hand on his neck in the picture: metres between the palm and the skin (palm in web/people/ride-pose.ts).
 // How high it was since it last lay there: a clap from high up is the louder one.
 private high=0
 private clapped=-Infinity
 pats(s:Float32Array,palm:number){
  if(palm>.02)this.high=Math.max(this.high,Math.min(.1,palm))
  else if(palm<=.012&&this.high){
   this.say('leather','pat',s,strength.pat,this.high/.1);this.high=0
   // Clapped twice, he answers: half a second later he blows through his nostrils.
   if(s[0]-this.clapped<150){this.after.push({tick:s[0]+60,how:'blow'});this.clapped=-Infinity}else this.clapped=s[0]
  }
 }
 // What he blows out in the picture (puff in horse/reactions.ts): before the bell, at something that he looks at, on a long rein behind the
 // finish. What an event or the ear of the rider has just let him say he does not say twice.
 // `heave` is how hard his flanks go in the same picture, and he is heard to breathe as fast as they do.
 blows(s:Float32Array,puff:number,heave=0){
  this.heave=heave
  const starts=puff>.3&&this.puffs<=.3;this.puffs=puff;if(!starts||s[St.Down]>0||s[0]>=this.nosed&&s[0]-this.nosed<150)return
  this.blew=s[0];this.nose(s,.012+.040*clamp(puff),{how:puff>.75?'snort':'blow'})
 }
 step(c:Course,s:Float32Array,rails?:Rails){
  this.answers.step(c,s);this.fidget(s,c)
  this.poles=rails;if(rails?.free)this.hung(c,s,rails)
  while(this.after.length&&s[0]>=this.after[0].tick){
   const {how}=this.after.shift()!;if(s[St.Down]>0)break
   if(how==='air')this.say('leather','air',s,strength.air,this.leap)
   else if(how==='puff')this.nose(s,.03,{work:.35},.88)
   else if(how==='chew')this.add('buckle',s,s[1]+1.2*Math.sin(s[3]),s[2]+1.2*Math.cos(s[3]),.005,-1,1.12,false,{how:'loose'})
   else{this.blew=s[0];this.nose(s,.034,{how:'blow'})}
  }
  // Standing, at a walk and at a trot he breathes in his own time, with the rib
  // cage. A seek starts with an empty history, so it cannot emit a partial breath.
  const air=breathing(s[0]/120,s[7],s[4],this.heave)
  if(s[6]<3&&this.air>=.35&&air<.35&&s[0]-this.lastBreath>=47)this.exhale(s)
  // Out of breath one hears it go in as well.
  if(s[6]<3&&this.heave>.35&&this.air<-.1&&air>=-.1&&s[0]-this.lastBreath>=22)this.inhale(s)
  this.air=air
  if(this.swing.length){
   const irons=this.loose(s)
   if(!irons)this.swing=[]
   else if(this.swing.includes(s[0])){
    const h=shuffle(s[0]*3+1),side=irons===3?(h&1?1:-1):irons===1?-1:1
    this.say('leather','swing',s,[.026,.026],((h>>>4)%64)/63,side)
   }
  }
  for(const a of this.ear.step(s)){
   if(a.kind==='lift')this.say('leather','lift',s,strength.lift,Math.min(1,a.at+.7*this.lesson)*(1-.6*going(s).rush))
   else if(a.kind==='leg'){this.cluck(s);this.beats.hear(a.good??0);this.say('leather','leg',s,c.mode===2?strength.leg.map(v=>v*(1-.45*this.open)):strength.leg,a.at,0,{good:a.good})}
   else if(a.kind==='rein')this.say('leather','rein',s,strength.rein,a.at,a.side)
   else if(a.kind==='doubt'){this.nose(s,.07,{how:'huff'});this.lastBreath=s[0];this.say('leather','caught',s,strength.caught,.35)}
   else if(a.kind==='ease'){if(s[0]-this.blew>600)this.nose(s,.03,{how:'blow'});this.blew=s[0];this.after=this.after.filter(x=>x.how!=='blow')}
   else this.say('breath','huff',s,strength.look,a.at)
  }
  // Half a second after he has left the saddle.
  if(s[St.Down]>=fallen&&s[St.Down]-1/120<fallen)this.ground(s,c)
  if(!this.collection&&s[13]>.27)this.add('leather',s,s[1],s[2],.083,0,.84)
  this.collection=s[13]>.19
  for(let i=0;i<4;i++){
   const e=this.feet[i]
   if(!e||s[15]&(1<<i))continue
   this.feet[i]=undefined
   // Release noise follows actual support loss. Steering and hind propulsion
   // are proxies for disturbed surface, not a measurement of hoof sliding.
   if(wet(c,e.u,e.v))continue
   // A hind foot that only trails along is dragged out of the ground.
   const force=clamp(Math.abs(s[14])*.54+Math.abs(s[4])*(i%2?.027:.076*(1+.8*going(s).heavy)))
   if(force>.09){
    const sand=sandy(c)
    const mix=pasture(c,e.u,e.v)
    // At low speed the hoof rolls off its toe and brushes loose
    // material even with very little drive. Ease out on tight turns.
    const turf=c.mode===0||c.mode===3?1:mix
    const low=!e.impression?.landing&&(s[6]===1||s[6]===2)
    const brush=low?clamp((force-.09)*32)*(1-force)*(sand?.35:.75*turf):0
    this.add('scuff',s,e.u,e.v,(force+brush)*(sand?.059:.031)*(told(s)&&s[6]===3&&s[19]<0?.5+.7*fading(s):1),i,sand?.78:1.08,!sand&&turf===1)
    if(!sand&&mix>0&&mix<1)this.hits[this.hits.length-1].grassMix=mix
   }
  }
  if(c.mode===1||c.mode===2)return
  for(let i=0;i<c.g.length;i++){
   const t=s[64+i],age=s[0]-Math.abs(t)
   if(!t||age<1||age>240)continue
   const g=c.g[i],p=t>0?1:0,on=sandy(c)?'sand' as const:'grass' as const
   // Every second front rail of an oxer meets a pole on its way down, and one in
   // five of the others. The motion does not know of it: only the ear does.
   const met=!rails?.free&&shuffle(Math.abs(t))%10<(!p&&g.l>.01?5:2)
   if(rails?.free&&age===1)this.add('cup',s,g.p[0]+g.d[0]*(p?g.l:0),g.p[1]+g.d[1]*(p?g.l:0),.16,-1,1,false,{how:'over',force:.6,back:!!p})
   const motion=rails?.get(t)
   if(motion){
    const sand=sandy(c)
    for(const hit of motion.sounds)if(hit.age===age){
     const d=(p?g.l:0)+hit.advance
     const x=g.p[0]+g.d[0]*d+g.d[1]*hit.across
     const v=g.p[1]+g.d[1]*d-g.d[0]*hit.across
     // One end comes down first and throws the other one, and that is the harder blow.
     const n=motion.sounds.indexOf(hit),hard=hit.speed<4?hit.speed:4+.35*(hit.speed-4)
     this.add('pole',s,x,v,.077*hard*(sand?.74:1),-1,(hit===motion.sounds[0]?1:1.13)*(sand?.89:1),false,
      {nth:rails!.free&&hit.speed>3.5?0:n,last:!!hit.rolls,on,met,back:!!p,...((hit as {flat?:boolean}).flat?{flat:true}:{})})
     if(hit.wet&&!hit.rolls)this.add('water',s,x,v,.05*hard,-1,1,false,{how:'slap',back:!!p})
    }
    continue
   }
   const f=fall(g,p)
   const first=age===Math.ceil(f.impact*120)
   if(!first&&!(age===Math.ceil(f.end*120)&&f.rebound>.79))continue
   const d=(p?g.l:0)+polePose(f,age/120).slide
   const sand=sandy(c)
   const level=(first?.077*f.velocity:.092*f.rebound)*(sand?.74:1)
   this.add('pole',s,g.p[0]+g.d[0]*d,g.p[1]+g.d[1]*d,level,-1,(first?1:1.13)*(sand?.89:1),false,{nth:first?0:1,last:!first||f.rebound<=.79,on,met,back:!!p})
  }
 }
}

// The audio device can fall behind wall time under load. Follow
// its measured rate to keep receiving beats evenly spaced instead
// of resetting the whole lead every time the two clocks drift apart.
export class FootClock{
 private latest=-Infinity
 private lastTick=0
 private anchor=0
 private stamp=0
 private rate=1
 private worst=.012
 // `quick` for a rider who is on the horse now. A recorded sheet of times has the fixed lead.
 constructor(private quick=false){}
 reset(){this.latest=-Infinity;this.rate=1;this.worst=.012}
 times(list:Hit[],tick:number,now:number){
  if(!list.length)return []
  if(this.latest===-Infinity){
   this.anchor=tick
   this.stamp=now
  }else if(tick-this.anchor>=45){
   const elapsed=(tick-this.anchor)/120
   const observed=Math.min(1.03,Math.max(.82,(now-this.stamp)/elapsed))
   this.rate+=.48*(observed-this.rate)
   this.anchor=tick
   this.stamp=now
  }
  const first=list[0].tick,last=list[list.length-1].tick
  const span=(last-first)*this.rate/120
  // Only as much lead as the pictures need: a hoof that is told late in one of them must not lose its place
  // in the stride. On a quick machine the step follows the foot a hundredth of a second sooner.
  const age=(tick-first)/120;this.worst=Math.max(age,this.worst-(this.worst-age)*.02)
  const due=(this.quick?Math.max(.010,Math.min(.024,this.worst+.005)):.024)-age*this.rate
  const gap=(first-this.lastTick)*this.rate/120
  const ideal=this.latest-now+gap
  // Small corrections across several hits preserve the accent on
  // short pairs. Keep the original lead for an on-time device.
  const trim=Math.max(-.012,Math.min(.012,(due-ideal)*.06))
  const target=Number.isFinite(ideal)?ideal+trim:due
  const head=Math.min(horizon,Math.max(.003,this.latest-now+.0005,Math.min(horizon-span,target)))
  const scale=span>0?Math.min(1,(horizon-head)/span):1
  const schedule=list.map(h=>now+head+(h.tick-first)*this.rate*scale/120)
  this.latest=schedule[schedule.length-1]
  this.lastTick=last
  return schedule
 }
}

// Anchor successive frames on the audio clock. A long display stall may
// leave a previous batch pending. Never let later contacts overtake it.
export class BeatClock{
 private epoch?:number
 private latest=-Infinity
 reset(){this.epoch=undefined;this.latest=-Infinity}
 times(list:Hit[],tick:number,now:number){
  if(!list.length)return []
  const delta=offsets(list,tick),span=delta[delta.length-1]-delta[0]
  const first=list[0].tick/120
  this.epoch??=now+.024-tick/120
  let head=this.epoch+first-now
  if(head<.003||head+span>horizon){
   head=Math.max(.003,delta[0]);this.epoch=now+.024-tick/120
  }
  head=Math.min(horizon,Math.max(this.latest-now+.0005,head))
  const scale=span>0?Math.min(1,(horizon-head)/span):1
  const schedule=delta.map(d=>now+head+(d-delta[0])*scale)
  this.latest=schedule[schedule.length-1]
  return schedule
 }
}

// Let a delayed breath or tack sound catch up on its own. Only the
// actual foot contacts should influence the spacing of a diagonal.
export class RideClock{
 private feet:FootClock
 constructor(quick=false){this.feet=new FootClock(quick)}
 private effects=new BeatClock()
 reset(){this.feet.reset();this.effects.reset()}
 times(list:Hit[],tick:number,now:number){
  const feet:Hit[]=[],effects:Hit[]=[]
  const contact=(h:Hit)=>h.how!=='plunge'&&h.how!=='slap'&&(h.kind==='grass'||h.kind==='earth'||h.kind==='sand'||h.kind==='water')
  for(const h of list){
   if(contact(h))feet.push(h)
   else effects.push(h)
  }
  const strikes=this.feet.times(feet,tick,now),other=this.effects.times(effects,tick,now)
  let i=0,j=0
  return list.map(h=>contact(h)?strikes[i++]:other[j++])
 }
}
