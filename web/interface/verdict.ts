// From one jump to one word and one cause. The riding of revision 22 says both
// itself, in the report of the jump. For older rides they are worked out from
// what the simulation wrote down at the take-off, with its own figures (launch
// in sim/ride.cpp). What is not known is left out.
import {logCosts} from '../nature/fence-names'
import {label,type Course} from '../../content/courses'
import {Happens,causeOf,type Call,type Cause,type Jump} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import type {Ride} from '../vault'
import {say,tr} from '../../content/text'

export type Word='deep'|'right'|'long'|'rail'|'log'|'stop'|'out'|'water'|'hit'|'lucky'
export const words:Record<Word,string>={deep:'Too close',right:'Good take-off',long:'Too far off',rail:'Rail down',log:'Log gave way',stop:'Stopped',out:'Ran out',water:'In the water',hit:'Hit it',lucky:'Touched it'}
// Every cause of content/ride-events.ts, some of them split by how it came
// about. First what it was, then what to do instead.
export type Why=Cause|'deep'|'long'|'turn'|'landing'|'angle'|'spread'|'early'|'stride'|'late'|'unasked'|'leg'|'behind'|'ahead'|'mouth'|'wide'|'inside'|'narrow'
export const whys:Record<Why,[string,string]>={
 none:['',''],
 distance:['Bad take-off','Make the last six strides shorter or longer.'],
 deep:['Too close','Make the last six strides shorter.'],
 wide:['Too close to a wide fence','Ride forward to it.'],
 inside:['Too close in the combination','Ride forward into it.'],
 long:['Too far off','Make the last six strides longer, or fit in one more.'],
 impulsion:['No power','Squeeze and pull before the turn, then let go.'],
 balance:['Off balance','Pull both reins three strides before it, then let go.'],
 turn:['Unbalanced in the turn','Sit back before you turn.'],
 landing:['Flat after the last fence','Sit back as soon as you land.'],
 line:['Off the middle','Look at the fence while you turn.'],
 narrow:['Crooked at a narrow fence','Be straight for the last three strides.'],
 angle:['At an angle','Ride the turn wider.'],
 fast:['Too fast','Sit back and slow down.'],
 slow:['Too slow','Squeeze more out of the turn.'],
 spread:['Too slow for the width','Squeeze more before a wide fence.'],
 tired:['Tired','Ride the first half slower.'],
 aid:['Asked at the wrong time','Ask on the last stride.'],
 early:['Asked too soon','Wait for the last stride.'],
 stride:['Asked a stride too soon','Wait for the last stride.'],
 late:['Asked too late','Ask one beat sooner.'],
 unasked:['No squeeze','Squeeze on the last stride.'],
 ground:['Soft ground','Take shorter strides there.'],
 height:['High for this horse','Ride it the same again.'],
 sight:['Looking at it','Squeeze when the ears go forward.'],
 trust:['Did not trust it','Jump an easy one first.'],
 leg:['A lower jump without your leg','Keep squeezing until he takes off.'],
 behind:['Left behind','Lean forward as he takes off.'],
 ahead:['Leaned forward too soon','Wait until the horse leaves the ground.'],
 mouth:['Pulled the reins in the air','Loosen both reins over the fence.'],
 rider:['Out of the saddle','Sit still for three strides, then ride on.'],
 heat:['Too hot','Loosen the reins before the turn.'],
 touch:['Only a touch','Change nothing.'],
 leaning:['Over the neck at a stop','Wait until the horse leaves the ground.']
}
export const phrase=(w:Why)=>say(whys[w][0])
export const instead=(w:Why)=>say(whys[w][1])

// For somebody whose horse chooses the distance by himself, as on the first night. Half of all
// jumps are a little near or far then, and no key of his would have changed that: a fence that
// stayed up is clear. What he has is the leg. Scripted beginners who gave it in every stride and
// on the beat had none of 96 wide fences down, those who left out two of three had 17.
const distances:Why[]=['wide','inside','deep','long','distance']
export type Told={one:string,why?:string,next?:string,plain?:boolean}
export function kindly(j:Judged,leg:boolean):Told{
 const far=distances.includes(j.why),mine=!leg?undefined:j.why==='leg'?tr`Keep squeezing until take-off`:j.why==='fast'?tr`Leave out one squeeze`:undefined
 if(j.fault){
  const why=j.why==='wide'?phrase('spread'):far||j.why==='none'?'':phrase(j.why),next=mine?mine+'.':!leg?'':j.why==='wide'?instead('spread'):far?tr`Squeeze once a stride, on the beat.`:instead(j.why)
  return {one:say(words[j.word]),why,next}
 }
 if(j.word==='lucky')return {one:tr`Just over`}
 if(j.why==='behind')return {one:phrase('behind'),next:instead('behind')}
 return mine?{one:mine}:{one:j.good?say(words.right):tr`Clear`,plain:true}
}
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
// Too close to a wide fence, or between the two of a combination, the horse of riding 30
// has too little canter, and to shorten him makes it worse. Riders who came .4 m/s
// quicker had 9 of 100 wide fences down, those who came as much slower had 24. Whoever is
// this quick already, in metres a second, has the canter and has to wait.
const forward=6.2
// So wide is a fence that a horse can run past, in metres. Across the country nearly all who ran
// out did it at one of these, and it was settled ten metres before: of those who were within .6 m
// of the middle there two of 100 ran past, of those further off one in three and more.
const slim=2.5
// Revision 22 names its cause. Here it only gets the words that fit how it
// came about.
function named(j:Partial<Jump>,g:Course['g'][number],ride:Pick<Ride,'steps'|'events'|'version'>,tick:number):Why{
 const c=j.cause??'none'
 if(c==='distance'&&j.call==='deep'&&g.k===1&&ride.version>=30&&(j.forward??9)<forward){if(g.part>1)return 'inside';if(g.l)return 'wide'}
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
const wide=.4        // From here on everybody sees that it was the spot.
const enough=.2      // Below this risk all four feet have room left over.
// One take-off, or a stop in front of the fence, with everything after it.
export function judge(ride:Pick<Ride,'steps'|'events'|'fatigue'|'version'>,c:Course,at:RideEvent):Judged{
 const g=c.g[at.index],events=ride.events
 const out:Judged={index:at.index,fence:label(g).replace(' • wide',''),tick:at.tick,word:'right',why:'none',faults:0,good:false}
 if(at.type===Happens.Refusal){
  out.word=at.side?'out':'stop';out.fault=at;out.faults=at.value
  const cause=causeOf(at)
  if(cause==='line'&&at.side&&g.w<slim&&ride.version>=25)out.why='narrow'
  else out.why=cause!=='none'?named({cause,aid:null},g,ride,at.tick):({pace:'slow',line:'line',angle:'angle',request:'unasked'} as const)[at.decision as 'pace']??'none'
  // Somebody did ask, only too late to go.
  if(out.why==='unasked'&&ride.version>=25)out.why='leg'
  if(out.why==='unasked'&&ride.steps.some(q=>q.input[5]&8&&q.tick>at.tick-90&&q.tick<=at.tick+12))out.why='late'
  // Who fell off over it hears about that, and not why the horse stopped.
  if(events.some(e=>e.type===Happens.RiderFall&&causeOf(e)==='leaning'&&e.tick>=at.tick&&e.tick<at.tick+120))out.why='leaning'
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
  // A take-off from far away throws him behind the horse. If the rail stays up, that is what he felt and what one sees,
  // and going with the horse helps at the next one as well.
  else if(body==='behind'&&!fault&&['long','distance'].includes(out.why))out.why=body
  // A rail that fell half a stride from the right spot did not fall because it is high.
  if(out.why==='height'&&fault&&Math.abs(told.off??0)>=wide)out.why=told.off!<0?'deep':'long'
 }else if(at.approach&&ride.version>=5){
  const {list,off,early}=shares(ride,c,at),danger=at.approach[4]
  out.off=Math.abs(off)<.005?0:off;out.call=off<=-near?'deep':off>=near?'long':'right'
  if(early>.02)out.early=early
  if(danger>=enough||fault||touch)out.why=list[0].part>.04?list[0].why:fault||touch?'height':'none'
  else if(out.call==='deep')out.why='late'
 }
 if(fault){
  out.fault=fault;out.faults=events.filter(e=>faulty.includes(e.type)&&within(e,at)).reduce((n,e)=>n+(e.type===Happens.Solid?0:e.value),0)
  out.word=fault.type===Happens.Rail?fault.value===logCosts?'log':'rail':fault.type===Happens.Water?'water':fault.type===Happens.Solid?'hit':'stop'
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
