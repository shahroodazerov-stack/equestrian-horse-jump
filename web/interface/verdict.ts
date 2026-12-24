// From one jump to one word and one cause. The riding of revision 22 says both
// itself, in the report of the jump. For older rides they are worked out from
// what the simulation wrote down at the take-off, with its own figures (launch
// in sim/ride.cpp). What is not known is left out.
import {label,type Course} from '../../content/courses'
import {Happens,causeOf,type Call,type Cause,type Jump} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import type {Ride} from '../vault'
import {say} from '../../content/text'

export type Word='deep'|'right'|'long'|'rail'|'stop'|'out'|'water'|'hit'|'lucky'
export const words:Record<Word,string>={deep:'Deep',right:'Right',long:'Long',rail:'Rail',stop:'Stop',out:'Run-out',water:'Water',hit:'Hit',lucky:'Lucky'}
// Every cause of content/ride-events.ts, some of them split by how it came
// about. First what it was, then what to do instead.
export type Why=Cause|'deep'|'long'|'turn'|'landing'|'angle'|'spread'|'early'|'stride'|'late'|'unasked'|'leg'|'behind'|'ahead'|'mouth'
export const whys:Record<Why,[string,string]>={
 none:['',''],
 distance:['The distance was wrong','Shorten or lengthen earlier, six strides out.'],
 deep:['Too close','Shorten six strides out, so that the last one fits.'],
 long:['Too far away','Ride forward to it, or wait one more stride.'],
 impulsion:['No power in the canter','Leg and hand together before the turn.'],
 balance:['Balance lost','Sit up and hold before the fence.'],
 turn:['Balance lost in the turn','Sit up in the turn.'],
 landing:['Not back after the last fence','Sit up as soon as you land.'],
 line:['Off the middle','Look for the middle while you are still turning.'],
 angle:['At an angle','Ride deeper into the turn, then straight.'],
 fast:['Too much pace','Sit up and wait.'],
 slow:['Not enough pace','Ride forward out of the turn.'],
 spread:['Too slow for the spread','Ride forward to an oxer.'],
 tired:['No strength left','Ride the first half quieter.'],
 aid:['The aid came at the wrong moment','Ask on the last stride.'],
 early:['Asked too soon','Wait for the last stride.'],
 stride:['Asked a stride too soon','Wait for the last stride.'],
 late:['Asked too late','Ask as the front feet reach the spot.'],
 unasked:['Nobody asked','Ask on the last stride.'],
 ground:['The ground gave way','Hold the canter together on soft ground.'],
 height:['At the limit of the horse','Meet it exactly. There is nothing to spare.'],
 sight:['The horse was looking','Leg on the moment the ears go forward.'],
 trust:['The horse did not trust it','Give the horse one easy fence first.'],
 leg:['No leg in the last stride','Keep the leg on until he is up.'],
 behind:['Left behind in the air','Fold as his shoulders come up.'],
 ahead:['On his neck too soon','Wait until he leaves the ground.'],
 mouth:['Caught him in the mouth','Give both reins over the fence.'],
 rider:['You were not in the saddle','Sit still for three strides, then ride.'],
 heat:['Too hot to wait','Soften the hand before the turn, not in it.'],
 touch:['Only a touch','Change nothing.']
}
export const phrase=(w:Why)=>say(whys[w][0])
export const instead=(w:Why)=>say(whys[w][1])

export type Judged={
 index:number,fence:string,tick:number,word:Word,why:Why
 faults:number      // that this fence cost
 good:boolean       // nothing to say about it
 call?:Call         // where the horse left the ground
 off?:number        // metres from the best spot, below 0 too close
 pace?:number       // metres a second at take-off
 balance?:number
 side?:number       // metres off the middle, above 0 to the right
 early?:number      // seconds the aid came before it could count in full
 fore?:number       // metres to spare, below 0 it touched
 hind?:number
 impulsion?:number
 touched?:number    // metres below the clean line
 behind?:boolean    // the back rail
 saved?:boolean
 fold?:number       // from version 25 on: left behind (below 0), ahead of him, or with him
 mouth?:number      // how hard the hand caught him in the air
 lift?:RideEvent,fault?:RideEvent
}
const faulty:number[]=[Happens.Rail,Happens.Refusal,Happens.Water,Happens.Solid]
// A leg this far under the clean line takes the rail with it. The clean line
// lies 46 mm above the rail, the rail falls from 15 mm.
export const falls=.031
// Which take-off a fault or a landing belongs to: the last one at that fence.
export const liftOf=(events:readonly RideEvent[],e:RideEvent)=>{
 for(let i=events.length-1;i>=0;i--){const q=events[i];if(q.type===Happens.TakeOff&&q.index===e.index&&q.tick<=e.tick)return q}
}
const within=(e:RideEvent,lift:RideEvent)=>e.index===lift.index&&e.tick>=lift.tick&&e.tick<lift.tick+200

// Seconds the horse is in the air, from revision 5 to 21.
const air=(g:Course['g'][number])=>g.k===2||g.k===6?.87+.03*g.l:.79+.208*(g.h-.8)+.041*g.l
// Time runs back from the take-off: how the rider held the horse.
function before(ride:Pick<Ride,'steps'|'events'>,tick:number,span=480){
 let bend=0,push=0,ticks=0
 for(let i=ride.steps.length-1,end=tick;i>=0&&end>tick-span;i--){
  const {tick:from,input}=ride.steps[i]
  if(from>=end)continue
  const n=end-Math.max(from,tick-span)
  bend+=Math.abs(input[0])*n;push+=Math.max(0,Math.min(1,input[1]+input[2]))*n;ticks+=n;end=from
 }
 const landed=ride.events.filter(e=>e.type===Happens.Landing&&e.tick<tick).at(-1)
 return {bend:bend/Math.max(1,ticks),push:push/Math.max(1,ticks),landed:landed?(tick-landed.tick)/120:Infinity}
}
// The aid that made this take-off: seconds left of it when he went.
function request(ride:Pick<Ride,'steps'>,lift:RideEvent,part:number){
 let help=1,asked=-1
 for(let i=ride.steps.length-1;i>=0;i--){
  const q=ride.steps[i];if(q.tick>lift.tick)continue
  if(asked<0&&help===1)help=q.input[6]
  if(q.input[5]&8){asked=q.tick;break}
  if(q.tick<lift.tick-140)break
 }
 // Guided asks by itself, and inside a combination so does the horse.
 return help===0||part>1||asked<0?.86:1.02-(lift.tick-asked+1)/120
}
export type Share={why:Why,part:number}
// The parts the simulation adds up to the risk at take-off, largest first.
export function shares(ride:Pick<Ride,'steps'|'events'|'fatigue'>,c:Course,lift:RideEvent){
 const g=c.g[lift.index],[speed,balance,dist,side,danger]=lift.approach!
 const left=request(ride,lift,g.part),early=Math.max(0,.52-left),pull=g.k===2||g.k===6
 const reach=speed*air(g)*.496,spot=pull?Math.max(1.66,reach-g.l*.5):reach-g.l*.5
 const {bend,push,landed}=before(ride,lift.tick)
 const list:Share[]=[
  // Up to 21 the horse always waits for the spot. Too close means a late aid.
  {why:'late',part:1.46*Math.max(0,spot-dist-.09)},
  {why:early>.28?'stride':'early',part:.96*early},
  {why:push>.5?'fast':ride.fatigue>.5?'tired':bend>.12?'turn':landed<2.5?'landing':'balance',part:.66*(1-balance)},
  {why:'line',part:.42*Math.abs(side)/g.w},
  {why:g.l?'spread':'slow',part:.16*Math.max(0,5.6-speed)},
  {why:'tired',part:.12*ride.fatigue}]
 // What is left over is the slant, which nobody wrote down.
 const rest=danger-list.reduce((n,q)=>n+q.part,0)
 if(danger<.78&&rest>.02)list.push({why:'angle',part:rest})
 return {list:list.sort((a,b)=>b.part-a.part),off:dist-spot,early,spot}
}
// Revision 22 names its cause. Here it only gets the words that fit how it
// came about.
function named(j:Partial<Jump>,g:Course['g'][number],ride:Pick<Ride,'steps'|'events'|'version'>,tick:number):Why{
 const c=j.cause??'none'
 if(c==='distance')return j.call==='long'?'long':j.call==='deep'?'deep':c
 if(c==='slow'&&g.l)return 'spread'
 // From 25 on nobody asks for the jump, but a leg in the last stride still brings his
 // hind feet under him.
 if(c==='aid'&&ride.version>=25)return 'leg'
 if(c==='aid')return j.aid==null?'unasked':j.aid>.45?'stride':j.aid>0?'early':'late'
 if(c==='balance'){const {bend,landed}=before(ride,tick);return bend>.12?'turn':landed<2.5?'landing':c}
 return c
}
// How far his body may be from the horse's before it is worth a word.
export const allows={fold:.35,mouth:.35}
export const near=.12 // Within a hand nobody would call it anything but right.
const enough=.2      // Below this risk all four feet have room left over.
// One take-off, or a stop in front of the fence, with everything after it.
export function judge(ride:Pick<Ride,'steps'|'events'|'fatigue'|'version'>,c:Course,at:RideEvent):Judged{
 const g=c.g[at.index],events=ride.events
 const out:Judged={index:at.index,fence:label(g).replace(' • wide',''),tick:at.tick,word:'right',why:'none',faults:0,good:false}
 if(at.type===Happens.Refusal){
  out.word=at.side?'out':'stop';out.fault=at;out.faults=at.value
  const cause=causeOf(at)
  out.why=cause!=='none'?named({cause,aid:null},g,ride,at.tick):({pace:'slow',line:'line',angle:'angle',request:'unasked'} as const)[at.decision as 'pace']??'none'
  // Somebody did ask, only too late to go.
  if(out.why==='unasked'&&ride.version>=25)out.why='leg'
  if(out.why==='unasked'&&ride.steps.some(q=>q.input[5]&8&&q.tick>at.tick-90&&q.tick<=at.tick+12))out.why='late'
  if(at.approach){out.pace=at.approach[0];out.balance=at.approach[1];out.side=at.approach[3]}
  return out
 }
 out.lift=at
 const after=events.filter(e=>within(e,at)),told=after.find(e=>e.type===Happens.Jumped)?.jump??at.jump
 const touch=after.filter(e=>e.type===Happens.Rattle).sort((a,b)=>b.value-a.value)[0],fault=after.find(e=>faulty.includes(e.type))
 if(at.approach){out.pace=at.approach[0];out.balance=at.approach[1];out.side=at.approach[3]}
 if(touch){out.touched=touch.value;out.behind=touch.plane===1}
 if(told){
  out.call=told.call??'right';out.off=told.off;out.pace=told.forward??out.pace;out.balance=told.balance??out.balance
  out.impulsion=told.impulsion;out.saved=told.saved
  if(told.fold!==undefined)out.fold=told.fold;if(told.mouth!==undefined)out.mouth=told.mouth
  // At the take-off nobody knows yet how much room there will be. The horse says 9.
  if((told.fore??9)<9)out.fore=told.fore;if((told.hind??9)<9)out.hind=told.hind
  if(told.aid&&told.aid>0)out.early=told.aid
  out.why=named(told,g,ride,at.tick)
  // What the body of the rider did in the air is told where nothing else was to blame.
  const body:Why|undefined=(told.mouth??0)>allows.mouth?'mouth':(told.fold??0)<-allows.fold?'behind':(told.fold??0)>allows.fold?'ahead':undefined
  if(body&&['none','rider','height','leg'].includes(out.why))out.why=body
 }else if(at.approach&&ride.version>=5){
  const {list,off,early}=shares(ride,c,at),danger=at.approach[4]
  out.off=Math.abs(off)<.005?0:off;out.call=off<=-near?'deep':off>=near?'long':'right'
  if(early>.02)out.early=early
  if(danger>=enough||fault||touch)out.why=list[0].part>.04?list[0].why:fault||touch?'height':'none'
  else if(out.call==='deep')out.why='late'
 }
 if(fault){
  out.fault=fault;out.faults=events.filter(e=>faulty.includes(e.type)&&within(e,at)).reduce((n,e)=>n+(e.type===Happens.Solid?0:e.value),0)
  out.word=fault.type===Happens.Rail?'rail':fault.type===Happens.Water?'water':fault.type===Happens.Solid?'hit':'stop'
  if(fault.type===Happens.Water&&(out.why==='none'||out.why==='height'))out.why='slow'
 }else if(touch||out.saved)out.word='lucky'
 else out.word=out.call??'right'
 out.good=out.word==='right'&&out.why==='none'
 return out
}
// The whole round, one entry for each time the horse left the ground or would
// not, in the order in which it happened.
export function round(ride:Ride,c:Course=ride.c):Judged[]{
 return ride.events.filter(e=>c.g[e.index]?.k&&(e.type===Happens.TakeOff||e.type===Happens.Refusal&&!ride.events.some(q=>q.type===Happens.TakeOff&&q.index===e.index&&q.tick<=e.tick&&e.tick<q.tick+200))).map(e=>judge(ride,c,e))
}
