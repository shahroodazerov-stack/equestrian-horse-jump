// What a horse does when nothing happens: a tail for a fly, an ear for the rider, a snort,
// a shake of the head, a yawn, a hind leg at rest. Everything comes from the clock and the
// number of the horse. The clock is cut into stretches of so many seconds, and a die with
// a number for each stretch says when in it something happens, to which side and whether at
// all. So two pictures of one moment agree, and no two horses do the same together.
//
// Every standing horse outside a ride does this already (feature.ts). Whoever puts a horse
// into the yard says once, after pair(...), whose habits it has and that it is at leisure:
//   Object.assign(actor.way,{seed:record.id,ease:1,manner:styleOf(mountOf(record),record.id)})
// ease is 1 for a horse with nothing to do and 0 for one that is held or ridden: that one
// does not doze and does not yawn. Up to 2.6 s on the clock it stands still, so a portrait
// drawn at a fixed early moment stays as it is.
import {clip} from '../mesh'
import {Happens as H,St} from '../../content/ride-events'
import {afterwards,gasps} from './afterwards'
import {answer,kept,neckAfter,ridden as aided} from './aids'
import {formAt,good} from './jump-form'
import {country} from './field-form'
import {runsOut,since as strides,slack} from '../jump/landing'
import {halt,type Halt} from '../jump/stop'
import {raises} from '../jump/takeoff'
import {aims,sent} from '../jump/aims'
import {freed,goesOn,jabbed} from '../jump/together'
import {asking,manage,wanted} from './pace-change'
import {digs,gathers,lands} from './weight'
import {upright} from '../jump/peck'
import {uneven} from './odd'
import {bit,box,restless} from './restless'
import {count} from '../show/ring/box'
import {earsAfter,earsOver,since as earsSince} from './ears-fence'
import {says} from './ears-say'
import {resting,settles,squared} from './feet-square'
import {onTheRein,opens,ringForm,wears,worn} from './ring-form'
import {thanks} from './thanks'
import {since as wearySince,wearies,wearyOf} from './weary'
import {scared} from '../jump/peck'
import {breathing} from '../coat'
import {sight,sightsOf} from './sights'
import {quartersOf} from './stride-behind'
import {strideOf} from './style-table'
import {schooled} from './schooled'
import {busyWith,changeOf,readiness,slowed,steady,stillThere,watch} from './gait-change'
import {unsure} from './doubt'
import {fights,offended} from './temper'
import {add,bell,blank,bounded,moodAt,type Mood,type Rode,type Way} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+1.7)*43758.5453;return x-Math.floor(x)}
// The stretch we are in: seconds since the thing began (below nought before it) if it
// takes `takes` seconds, and two throws of the die for how it goes.
function turnOf(t:number,every:number,takes:number,seed:number,kind:number){
 const x=t/every+die(seed,kind),n=Math.floor(x)
 return {age:(x-n)*every-die(seed+kind,n)*(every-takes),a:die(seed+kind+.31,n),b:die(seed+kind+.73,n),n}
}
// Over to one side, back across and home.
const switched=(age:number,side:number)=>side*(bell(age,.24,.03,.36)-.62*bell(age-.40,.26,.02,.46))
function snort(m:Mood,age:number,w:number){
 const wide=bell(age,.22,.55,.45),out=bell(age-.24,.09,.42,.40)
 m.nostril+=w*wide;m.puff+=w*out*(.86+.14*Math.sin(75*age));m.neck-=w*.055*out;m.head+=w*.05*wide;m.lid+=w*.35*out
}
export function idle(t:number,seed:number,free=1):Readonly<Mood>{
 const m=blank(),awake=smooth((t-2.6)/1.2)
 if(!awake)return m
 // One hind leg rests for most of a minute, then the other or none. He dozes meanwhile.
 const span=47,x=t/span+.35*die(seed,9),n=Math.floor(x),which=n?Math.floor(die(seed+4.2,n)*2.99):2,age=(x-n)*span
 const rest=which<2?free*bell(age-1.5,1.3,span-7.5,1.3):0,doze=rest*smooth((age-5)/6)*(1-smooth((age-span+9)/2.5))
 if(rest){
  m.rest[which]=rest
  m.roll+=(which?1:-1)*.075*rest;m.sink+=.012*rest;m.tuck+=.035*rest;m.bank+=(which?1:-1)*.012*rest
  m.neck-=.15*doze;m.lid+=.42*doze;m.ears[0]-=.30*doze;m.ears[1]-=.22*doze
 }
 const fly=turnOf(t,7.3,1.5,seed,1);if(fly.a>.22)m.swish+=(.40+.55*fly.b)*switched(fly.age,fly.a>.6?1:-1)*awake
 // An ear goes to a sound behind him.
 const heard=turnOf(t,6.1,2.7,seed,2);m.ears[heard.a>.5?1:0]-=(.30+.35*heard.b)*bell(heard.age,.17,.5+1.5*heard.b,.30)*awake
 // Something at the other end of the yard: head up, both ears on it.
 const seen=turnOf(t,29,5,seed,3),stare=bell(seen.age,.55,2+1.6*seen.b,.9)*awake
 if(seen.a>.3&&stare){const side=seen.a>.65?1:-1;m.neck+=.13*stare;m.head+=.03*stare;m.bend+=side*.20*stare;m.face+=side*.15*stare;m.lid-=.2*stare;for(const i of [0,1])m.ears[i]=m.ears[i]*(1-stare)+.9*stare}
 const blow=turnOf(t,33,1.6,seed,4);snort(m,blow.age,awake*(.6+.4*blow.a))
 // Flies on the face: ears and forelock fly about, the nose stays where it is.
 const shake=turnOf(t,43,1.9,seed,5),on=bell(shake.age,.22,.50,.60)*awake
 if(shake.a>.3&&on){const w=Math.sin(19*shake.age),late=Math.sin(19*shake.age-1);m.tilt+=.15*on*w;m.face+=.05*on*late;m.neck-=.10*on;m.ears[0]+=on*(-.35+.40*late);m.ears[1]+=on*(-.35-.40*late);m.lid+=.7*on;m.bank+=.012*on*late}
 const tired=turnOf(t,88,6,seed,6),gape=free*awake*bell(tired.age,1.2,1.9,.9)
 if(tired.a>.35&&gape){
  // The jaw goes sideways as well. Eyes shut, ears out, neck long.
  m.jaw+=gape;m.neck+=.07*gape;m.head+=.17*gape;m.tilt+=.13*gape*Math.sin(2.1*tired.age);m.lid+=.8*gape;m.nostril+=.4*gape
  for(const i of [0,1])m.ears[i]=m.ears[i]*(1-gape)-.55*gape
 }
 return bounded(m)
}
// A horse that stands and has no ride behind it: at home in the lane with nothing on his mind (ease 1), or with somebody
// on his back in the row of the prize-giving, where a hot one cannot keep his feet still.
export function stands(t:number,{seed=0,ease=0,manner,row}:Pick<Way,'seed'|'ease'|'manner'|'row'>):Readonly<Mood>{
 const m=idle(t,seed,ease) as Mood;if(ease<1)restless(m,t,seed,clip(manner.fret+(row?.thrill??0)),1-ease,9,row?.rung)
 // Somebody walks up to him with something that shines. He turns his head to it, and the ear on that side is there first.
 const keen=row?.keen??0
 if(keen){const to=Math.max(-1.1,Math.min(1.1,row!.to??0));m.bend=m.bend*(1-keen)+.26*to*keen;m.face=m.face*(1-keen)+.20*to*keen;m.neck+=.045*keen;m.nostril+=.35*keen;m.lid-=.15*keen;for(const i of [0,1]){const e=keen*(i===(to>0?0:1)?1:.65);m.ears[i]=m.ears[i]*(1-e)+.95*e}}
 return bounded(m)
}
// The same in a ride, laid over what he feels. w takes it off over a fence. s is the state
// of the core: what has been spent so far (12) heaves in his flanks once he walks.
// c is the ring he is in, since riding 26: then what he looks at is there. stood is how long he has been standing, rung
// how long ago the bell was.
export type Where={c:Rode['c'],stood:number,rung:number,gasp?:number}
export function ridden(m:Mood,t:number,seed:number,s:Float32Array,w:number,{look,jig,fret=0,sways=0}:{look:number,jig:number,fret?:number,sways?:number}={look:0,jig:0},where?:Where){
 const v=s[4],still=1-clip(v/.6),slow=1-clip((v-1.7)/1.6),canter=clip((v-3.6)/1.2),prep=where?clip(readiness(s,26)):clip(s[36])
 const blown=smooth((s[12]-.10)/.30)*slow
 // And in the last third of a round already he fills himself with every stride. Up to riding 25 the first of it was seen at the walk.
 const works=where?.6*smooth((s[12]-.10)/.30)*(1-slow)*canter:0
 m.heave=Math.max(m.heave,blown,works);m.nostril+=.55*blown+.40*works;m.neck-=.10*blown*(1-.5*still)
 // From behind his flanks are the edge of a wide belly, and nobody saw them go. What one sees there is that all of him breathes: the croup rocks
 // and the dock lifts with every breath.
 if(where&&blown){const air=breathing(t,s[7],v,blown,.80,where.gasp);m.tuck-=.045*blown*air;m.flag+=.34*blown*air;m.up+=.011*blown*air}
 if(still){
  const q=idle(t+3,seed,0)
  for(const k of ['neck','head','bend','face','tilt','bank','nostril','puff','lid','swish'] as const)m[k]+=w*still*q[k]
  for(const i of [0,1])m.ears[i]+=w*still*q.ears[i]
  // The man with the watch counts (web/show/ring/box.ts); a picture or a test can set box.go itself.
  const called=count.go<0?box.go:count.go
  if(where)restless(m,t,seed,fret,w*still,where.stood,where.rung,called<0||where.c.mode!==2?1e3:(called-s[0])/120)
 }
 if(where&&slow)bit(m,t,seed,.8*w*slow*(1-still)*(1-smooth(prep/.3)))
 // One ear goes back to the rider who takes him together, but not in front of a fence.
 const ask=turnOf(t,4.7,2.6,seed,2),aid=w*(1-still)*(1-smooth(prep/.4))*(.22+.36*smooth((s[13]-.35)/.5))
 m.ears[ask.a>.5?1:0]-=aid*bell(ask.age,.16,.6+1.4*ask.b,.26)
 // The leg closes for the take-off. Some horses at some fences answer with the tail.
 // Which fence it was he knows a little longer than the core: in the tick of a no the tail leapt back by 25 cm.
 const had=where?stillThere(s,26):{s,left:1},cross=die(seed+.9,had.s[20]+.5);if(cross>.55)m.swish+=w*had.left*(cross>.78?1:-1)*.55*smooth(prep/.3)*smooth((1-prep)/.45)
 const fly=turnOf(t,9.1,1.5,seed,1);if(fly.a>.4)m.swish+=w*(1-prep)*(1-still)*(.55-.30*canter)*switched(fly.age,fly.b>.5?1:-1)
 const there=where&&sightsOf(where.c).length>0
 if(there){
  // In a ring it is something that is there, and he keeps his eyes on it while he goes by (sights.ts).
  const {on,to,far}=sight(where.c,s,t,seed,look,still),a=w*on*(1-smooth(prep/.3))*(1-.72*canter),turn=Math.max(-1.25,Math.min(1.25,to)),near=1-smooth(far/14)
  if(a){m.bend+=.24*turn*a;m.face+=.17*turn*a;m.neck+=(.075-.05*near)*a;m.head+=.03*a;m.tilt-=.035*turn*a;m.nostril+=.25*a*near;m.lid-=.15*a;const first=to>0?0:1;for(const i of [0,1]){const e=a*(i===first?1:.72);m.ears[i]=m.ears[i]*(1-e)+.9*e}}
 }
 // One horse looks at everything there is on the way, another at nothing: the neck goes over to
 // it and both ears with it, most of all at the walk and never on the way to a fence.
 const calmly=w*(1-still)*(1-smooth(prep/.3)),seen=turnOf(t,7.7,3.3,seed,7),stare=!there&&seen.a<look?calmly*(1-.75*canter)*bell(seen.age,.38,.7+1.5*seen.b,.8):0
 if(stare){const side=seen.b*7%1>.5?1:-1;m.bend+=side*.19*stare;m.face+=side*.15*stare;m.neck+=.075*stare;m.head+=.03*stare;for(const i of [0,1])m.ears[i]=m.ears[i]*(1-stare)+.85*stare}
 // A hot one that may not go throws its head up against the hand.
 const toss=turnOf(t,8.9,1,seed,8);if(toss.a<.7*jig){const a=calmly*jig*(1-.6*canter)*bell(toss.age,.13,.03,.42);m.neck+=.11*a;m.head+=.14*a;m.jaw+=.3*a;m.ears[0]-=.4*a;m.ears[1]-=.4*a}
 // A back that swings has a tail that swings with it, once to each side in every stride. It hangs still in front of a fence, on a hard hand and as
 // soon as something has offended her: whoever rides her sees in it whether she is content.
 if(where&&sways)m.swish+=w*sways*.70*(1-smooth(Math.abs(m.swish)/.6))*smooth((v-1.2)/1.2)*(1-smooth(prep/.35))*(1-smooth(m.clamp/.45))*(1-smooth(steady(s,St.Against)/.4))*Math.cos(2*Math.PI*s[7])
 // In the canter he blows the dust out with the beat.
 const blow=turnOf(t,17,1.6,seed,4);if(blow.a>.35)snort(m,blow.age,w*(1-still)*(1-prep)*.7)
 return bounded(m)
}
const lastOf=(events:Rode['events'],type:number,tick:number)=>{for(let i=events.length-1;i>=0;i--)if(events[i].type===type&&events[i].tick<=tick)return events[i]}
// Height of the fence he has just jumped.
function over(events:Rode['events'],tick:number,c:Rode['c']){const l=lastOf(events,H.Landing,tick);return l?c.g[l.index??0]?.h??1:1}
// What the waves of the stride have to know of the rider's wishes (gaitsOf in gait-trunk.ts):
// asked and stop say how far the last wish for another gait and a refusal have come, ran that
// he cantered up to it, and left how many strides there were still to go.
// held is a refusal at speed: jump/stop.ts.
export type Going=Way&{asked?:number,stop?:number,ran?:boolean,left?:number,held?:Halt}
// All of it for one moment of a ride, from its events and the clock alone. Nothing but the
// end of a halt (way.went) is remembered between two pictures, so forwards, backwards and slowly give the same horse.
// turn is how fast he goes round, evened out where somebody has it so (Run.leanAt): the core's own shakes with every hand.
// looks is where his rider looks, in radians to the right (Run.lookAt).
export function follow(way:Way,ride:Rode,s:Float32Array,clock=s[0]/120,turn=s[32],looks=0){
 const {events,c,version,steps}=ride;way.told=ride;way.opens=0;const change=watch(way,events,s,version);way.square=c.mode===1?undefined:squared(events,s,version);if(change)change.square=way.square
 way.form=version<22?good:formAt(events,s[0],i=>c.g[i]?.h??1,s[St.Tank],freed(s,version))
 const ago=(type:number,nth=0)=>{let i=events.length-1;while(i>=0&&(events[i].type!==type||events[i].tick>s[0]||nth-->0))i--;return i<0?Infinity:(s[0]-events[i].tick)/120}
 way.changed=ago(H.LeadChange);way.earlier=ago(H.LeadChange,1)
 // What the clock of the ground lacks after a landing: jump/landing.ts.
 // In the air: the seconds between the landing before and this take-off.
 way.early=s[19]>=0&&version>=strides?Math.max(0,lastOf(events,H.TakeOff,s[0])?.jump?.off??0):0;way.lately=undefined;way.touched=0;way.crossed=undefined;way.runs=0;way.braked=0;way.stood=Infinity;let left:number|undefined
 if(version>=strides&&s[19]>=0){const off=lastOf(events,H.TakeOff,s[0]),l=off&&lastOf(events,H.Landing,off.tick);if(l){way.stood=(off.tick-l.tick)/120;left=l.index;if(way.stood<.36)way.lately=formAt(events,l.tick,i=>c.g[i]?.h??1,s[St.Tank],freed(s,version))}}
 if(version>=strides&&s[19]<0){const l=lastOf(events,H.Landing,s[0]),off=l&&lastOf(events,H.TakeOff,l.tick);if(off){way.crossed=l.index;way.touched=slack(off.tick,l.tick,s[43]);if(c.mode===2){const flew=off.jump?.forward??0;way.runs=runsOut(s[4],flew,ago(H.Landing));way.braked=version<32?0:Math.max(0,flew-s[4])/2}}}
 // How long he has stood. The core does not tell, so the last picture of him going does,
 // and one from another moment of the ride says nothing.
 const waited=way.went===undefined?9:(s[0]-way.went)/120
 if(s[4]>.05){if(waited>.3)way.rose={tick:s[0],had:waited};way.went=s[0]}else if(way.went!==undefined&&s[0]<way.went)way.went=undefined
 const stood=way.went!==undefined&&s[0]>=way.went?(s[0]-way.went)/120:9
 // Whoever was fidgeting when he is sent on ends that within his first step: his head fell by 10 cm in the tick in which he set off.
 if(way.rose&&s[0]<way.rose.tick)way.rose=undefined
 // And while he steps his feet together he has no other in the air (feet-square.ts).
 const fidgets=Math.min(way.square?Math.max(0,way.square.age-way.square.all):9,version<26||c.mode===1?9:resting(events,s),Math.max(stood,way.rose&&s[4]>.05?Math.min(1.4,way.rose.had)-(s[0]-way.rose.tick)/40:0))
 // The last step before a halt runs out of him, and the next fence is the one that he goes to (gait-change.ts).
 const due=s[24],raw=s
 const refusal=lastOf(events,H.Refusal,s[0]);s=slowed(s,version,version>=26&&refusal?{since:(s[0]-refusal.tick)/120,was:refusal.approach?.[0]??0}:undefined)
 // Up to 22 the speed alone says which gait it is.
 const feet=way as Going
 const refused=ago(H.Refusal);let fast=0
 feet.asked=version<23?0:asking(steps,s[0],refused);feet.stop=0;feet.held=undefined
 if(version>=23&&refused<1.7){
  const e=events.filter(e=>e.type===H.Refusal&&e.tick<=s[0]).at(-1)!,[v=0,,far=9]=e.approach??[]
  // Asked for a canter he may still have been trotting, and then it is the trot that runs out: his foreleg and the face of his rider went over by five centimetres.
  // Metres to the best spot over the length of a stride at a slow canter.
  // He may have found his canter again a second later: then its swing comes back as it went. Who was asked for a canter and
  // came at a walk did not run. Once he stands and is sent on, the walk comes in by itself, not all of it in the tick in which this ends.
  feet.stop=Math.max(1e-6,smooth(refused/.22)*(1-smooth((refused-1.1)/.6)));const {fell,struck,sure}=changeOf(raw,version),trots=version>=26&&!!sure&&(s[6]===3?struck<refused:fell>refused+.05),ran=wanted(ride,e.tick)>=3&&(version<26||v>2&&!trots);feet.ran=ran&&(version<26||refused<1.1);feet.left=refused<.5?Math.max(0,far-1.6)/Math.max(1.5,v/1.6):undefined;fast=ran?v:0
  if(version>=strides&&c.mode!==2&&!e.side&&ran)feet.held=halt(refused,v,far)
 }
 // Whose turn it is not has his eyes once it is near, and the right one lets go of them.
 // Out of a tight turn he may go off over it a sixth of a second after he has seen it: his head turned by six degrees in the tick of the take-off.
 const there=busyWith(s,version),other=there.s[24]===due?0:s[19]>=0?version<26?1:there.left:there.left*smooth((9-there.s[21])/4)
 {const end=version>=26?ago(H.Finish):Infinity;way.gasp=end<600?gasps(end):undefined}
 const weary=version>=wearySince&&c.mode!==1?wearyOf(events,s,c):0
 way.mood=moodAt(events,s[0],s,version,clock,(m,free)=>{
  // What a look or a fright has laid into them already, and later how cross he is: that comes before anything his ears have to say.
  const felt=[...m.ears];let cross=0
  manage(m,s,free,{next:c.mode===1?undefined:c.g[due],other,steps,changed:way.changed,earlier:way.earlier,stopped:refused,stood,ran:fast,version})
  country(m,s,free,{c,landed:ago(H.Landing),version,runs:way.runs,flies:changeOf(s,version).flies,left,after:way.stood})
  // What it weighs: before the fence, behind it and in the corners (weight.ts).
  // Up a step of a bank he is off again before the landing is over, and it runs out in the air.
  // On which lead he landed: he may have changed it since, and the sway after a landing does not turn round with it.
  const on=(t:number)=>s[8]*((way.changed??9)<t-.004?-1:1)*((way.earlier??9)<t-.004?-1:1)
  const up=(c.mode!==2||version>=strides)&&s[19]>=0,to=(s[19]-1)*s[43],stays=up&&version>=strides&&(way.stood??9)<.4,flying=up&&!stays,land=flying?to:stays?way.stood!+s[19]*s[43]:ago(H.Landing)+(way.touched??0);gathers(m,s,free,c,version,refused,feet.left,way.early);lands(m,s,land,flying?c.g[s[46]||s[24]]?.h??1:over(events,s[0],c),version,c.mode!==2||version>=strides,on(land),upright(s[0],events));if(stays)lands(m,s,to,c.g[s[46]||s[24]]?.h??1,version)
  // Who goes off half a second after a landing, and not ready for it, still has that one in his neck: it went up by three degrees in the tick of the take-off.
  else if(up&&version>=26&&(way.stood??9)<1.3&&s[19]*s[43]<.15){const left_=blank();const was=way.stood!+s[19]*s[43];lands(left_,s,was,c.g[left??-1]?.h??1,version,true,on(was));add(m,left_,1-smooth(s[19]*s[43]/.15))}
  goesOn(m,s,land,version);if(c.mode!==2)jabbed(m,s,version);if(version>=strides&&c.mode===0&&s[St.Down]<=0&&(flying||land<.5))way.opens=aims(m,sent(steps,s[0],looks),free,flying?s[19]*s[43]:-1,land);digs(m,s,free*(version<26?1:1-(feet.stop??0)),turn,version);if(c.mode!==1)ringForm(m,s,free*(1-(feet.stop??0)),version,c.mode===2,events);if(c.mode===0){wears(m,s,free*(1-(feet.stop??0)),version);opens(m,s,version,land)}if(c.mode!==1)quartersOf(m,s,free,version,strideOf(way.manner).croup);else schooled(m,s,free,version)
  const riderless=s[St.Down]>0
  // Whoever finds the beat with this very leg still sees all of its answer: what he has learned counts from the next one on.
  if(way.loud===undefined||s[St.Leg]<.02)way.loud=way.learns??0
  if(!riderless){const neck=m.neck;aided(m,s,version,free,clock,events,neckAfter(steps,s,version,turn));if(version>=strides)raises(m,neck,readiness(s,version),up?s[19]*s[43]:-1);answer(m,s,version,steps,free,way.seed??0,way.manner.lash,way.loud,c.mode!==1);const calm_=[...m.ears];offended(m,s,free,events,steps,version,way.seed??0,way.manner,c.mode!==1);cross=Math.max(0,Math.min(calm_[0]-m.ears[0],calm_[1]-m.ears[1]));if(version>=25){fights(m,s,free,way.manner);unsure(m,s,version,free,clock,way.seed??0)}kept(m)}
  // With his nose at the sand a stumble has his neck, and nothing else pulls at it.
  if(!riderless&&c.mode!==1&&weary)wearies(m,weary,free*(1-(scared(s[0],events)?.much??0))*smooth((s[4]-1)/2),readiness(s,version),c.mode===0?worn(s):0)
  if(!riderless&&c.mode===0)onTheRein(m,s,free,version,flying?way.stood??9:land)
  ridden(m,clock,way.seed??0,s,riderless?0:free,way.manner,version>=26?{c,stood:fidgets,rung:c.circuit&&c.g.length>2?Math.min(s[0]/120,ago(H.Start)):1e3,gasp:way.gasp}:undefined)
  settles(m,way.square,free)
  uneven(m,s,free,clock,way.seed??0,c,version)
  afterwards(m,events,s,free,way.seed??0,way.manner.jig,way.manner.glad)
  // One thing at a time has his ears (ears-say.ts), and
  let locked=0;if(!riderless)locked=says(m,s,{c,version,steps,events,clock,seed:way.seed??0,manner:way.manner,free,felt,cross,raw,weary,land:flying?9:way.stood!==Infinity&&up?way.stood!:ago(H.Landing)+(way.touched??0)}).fence
  if(!riderless)thanks(m,raw,{c,version,steps,events,manner:way.manner,free,clock})
  // last of all, for over a fence nothing else moves them, what the jump does with them.
  if(version>=earsSince&&c.mode===0&&!riderless){
   const of=(k=0)=>({fence:k,seed:way.seed??0,high:c.g[k]?.h??1,pricks:way.manner.ears}),down=lastOf(events,H.Landing,s[0])
   if(up)earsAfter(m,way.stood!+to+s[43],of(left),(1-smooth((to+s[43])/.08))*(1-locked*smooth((way.stood!-.75)/.3))),earsOver(m,to+s[43],to,of(lastOf(events,H.TakeOff,s[0])?.index));else if(down)earsAfter(m,ago(H.Landing),of(down.index),1-locked*smooth((ago(H.Landing)-.75)/.3))
  }
 })
}
