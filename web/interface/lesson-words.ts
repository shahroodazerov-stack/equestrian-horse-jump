// Everything Hanneke Boswinkel says in the saddle. One thing at a time, about
// the next thing to do. A name in braces is an aid on the player's own keys or
// controller. When a line is due stands in lesson.ts.
import {tr} from '../../content/text'
import {between} from '../../content/lessons'
import type {Judged,Why} from './verdict'
// What she can see from the middle of the ring.
export type View={
 back?:number   // how often the ride went back
 horse:string,look:string    // the name, and how one looks around with this device
 legs:boolean                // the rider's own legs bring the horse into a trot and a canter
 fell:boolean                // he was in canter and is not any more
 gait:number,canter:boolean,in:number      // seconds in this gait
 started:boolean,next:number,last:number   // number of the next fence, and of the last one
 strides:number              // to the take-off, Infinity while the fence is not in line
 landed:number               // seconds since the last landing
 turn:-1|0|1                 // the line bends to the left or right within a stride or two
 far:number                  // metres to the next bend
 ahead:-1|0|1                // the way of that bend, however far it is
 asks?:-1|0|1                // where he is asked to turn while the horse knows the way, and
 yours?:boolean              // whether he has just done it
 round?:{leg:number,both:number,rein:number,pull:number} // legs and hands in this turn, once he is in it
 over:number                 // radians that he has turned more than that bend, below 0 for less
 rest:number,both:boolean    // metres of it that are left, and whether the rein belongs to it already
 turned:boolean              // the turn he comes out of was ridden as it should be
 fit:-1|0|1                  // his stride wants to be shorter (below 0) or longer, or fits
 beats:number,idle:number    // legs that met his stride, and seconds since the last leg
 asked:number                // legs since he went into this gait
 missed:boolean              // the last one came between two strides
 power:number,balance:number,against:number // his canter, and how much he leans on the hand
 took:number,gave:number     // seconds both reins are held, and since they were let go
}
// A count has to come on its stride. A hand that is to stay closed over a fence
// keeps its line in the air. Everything else stands long enough to be read.
export type Line=string|{now:string}|{stay:string}
// How to make the strides fit, once both the leg and the hands have been taught.
const fit=(v:View)=>!v.fit||v.turn?'':v.fit>0?v.legs?tr`Too far off. {jump}, longer.`:tr`Too far off. Hold {up}.`:tr`Too close. {down} and {collect}.`
const between_=()=>tr`Off the beat. Wait for the third one.`
// One leg changes nothing that can be seen, so she says that it was right and not yet enough. The
// next one brings something new, namely what one can feel of him by then, and after the third she is quiet.
const felt:Record<number,Line[]>={
 1:[{now:tr`He felt that. {jump} And again.`},{now:tr`His steps get longer. Again.`},{now:tr`Now he pushes from behind. Again.`}],
 2:[{now:tr`His back swings under you. Again.`},{now:tr`He gathers himself. Again.`},{now:tr`Nearly. Once more.`}]
}
const again=(v:View):Line|undefined=>v.legs&&v.asked&&v.idle<1.3?felt[v.gait]?.[Math.round(v.asked)-1]??'':undefined
export const waits=(horse:string)=>tr`${horse} waits for your legs. {jump} Canter.`
const canter=(v:View)=>!v.legs?tr`{up} Canter.`:v.fell?waits(v.horse):tr`{jump} Squeeze once in each stride, until he canters.`
// Two lessons are about stride and seat. There the horse keeps the line whenever nobody steers.
const alone_=(v:View)=>tr`${v.horse} steers this time.`
// A half-halt: the hand closes, and what counts is that it opens again.
const halt=(v:View,ask:boolean):Line|undefined=>v.against>.3?{now:tr`Let go. ${v.horse} leans on you.`}:v.took>.3?{now:tr`And let go.`}:v.took?{now:tr`Hold {collect}.`}:v.gave<1.8?{now:tr`Light. Hands still.`}:ask?tr`Hold {collect} for one stride.`:undefined
export const lines:((v:View)=>Line)[]=[
 // Walk and canter
 // One key from the halt into the canter: the legs. Whoever does nothing hears it in another
 // way, and then once more.
 v=>v.gait===0?v.legs?v.in<6?tr`{jump} Squeeze with your legs, and he walks on.`:v.in<14?tr`Press {jump} once, and he walks on.`:tr`${v.horse} is waiting for you. {jump} Squeeze.`:v.in<6?tr`{up} Walk on.`:v.in<14?tr`Hold {up}, and he walks on.`:tr`${v.horse} is waiting for you. Hold {up}.`:
  v.gait===1?again(v)??(v.in<4.4?v.look:v.legs?tr`{jump} Squeeze once in each stride, until he trots.`:tr`{up} Trot.`):
  v.asks?{now:v.asks>0?tr`{right} Turn right.`:tr`{left} Turn left.`}:
  v.gait===2?v.yours?tr`That turn was yours.`:v.next===2&&v.landed<1.7?tr`Your first jump.`:v.fell&&v.legs?canter(v):v.in<2.4?tr`Trot, two beats.`:again(v)??canter(v):
  v.next>v.last?tr`Through the flags.`:
  v.yours?tr`That turn was yours.`:
  v.next===1&&v.strides<7?v.legs?tr`The first fence. {jump} Squeeze, until he jumps.`:tr`The first fence. Sit still, he jumps.`:
  v.next===2&&v.landed<2.6?tr`Your first jump.`:
  v.strides<4?'':
  v.next===1&&v.in<2&&!v.fell?tr`Canter, three beats.`:!v.legs?'':
  // On the way to the next fence there is time to hear what it is all for.
  v.landed>=4&&v.landed<8.5&&v.idle<2.2&&v.next<4&&v.next>1?v.next===2?tr`In Paris they count the same three beats.`:tr`A glass roof, and the whole stand goes quiet.`:
  // From the second fence on she only speaks when nothing comes any more.
  v.next>1&&v.beats>=3?v.idle>2.2?tr`{jump} Again, once a stride.`:'':
  v.beats>=3?v.idle>1.4?tr`{jump} Again, once a stride.`:tr`That was the beat.`:v.missed?between_():tr`{jump} Squeeze on every third beat.`,
 // Straight and turn
 v=>!v.canter?canter(v):!v.started?tr`{left} {right} You steer now.`:v.next>v.last?tr`Through the flags.`:
  v.turn?v.turn>0?tr`Turn {right}.`:tr`Turn {left}.`:v.strides<14?tr`Look at the middle of the fence.`:tr`Straight on. Look for ${v.next}.`,
 // Leg in the beat
 v=>!v.canter?canter(v):v.next>v.last?tr`Through the flags.`:v.missed?between_():
  v.landed<1.2?tr`The turn took the power.`:!v.legs?tr`One squeeze a stride.`:v.power<.5||v.idle>2?tr`{jump} Squeeze on every third beat.`:tr`Good canter. Keep it.`,
 // Round the leg
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  const left=v.ahead<0,r=v.round
  // She says it early: it has to be read, and the leg has to be there when the turn begins.
  if(v.ahead&&v.far<9&&v.rest>7&&v.next>1&&!isFinite(v.strides)){
   if(!v.legs)return left?tr`Hold {long}, the outside rein.`:tr`Hold {short}, the outside rein.`
   if(r&&r.pull>.25&&r.pull>r.rein)return {now:left?tr`Leave {short}. {latL} turns.`:tr`Leave {long}. {latR} turns.`}
   if(r&&r.leg&&v.over>.3)return {now:tr`Enough. {jump} Both legs.`}
   if(!r?.leg)return !v.both?left?tr`{left} with {latL}, once a stride.`:tr`{right} with {latR}, once a stride.`:left?tr`{left} with {latL}, once a stride. Hold {long}.`:tr`{right} with {latR}, once a stride. Hold {short}.`
   if(!v.both)return left?tr`{latL} again, once a stride.`:tr`{latR} again, once a stride.`
   if(r.rein<.3)return {now:left?tr`Hold {long} as well.`:tr`Hold {short} as well.`}
   return left?tr`Both. {latL} once a stride, hold {long}.`:tr`Both. {latR} once a stride, hold {short}.`
  }
  if(v.ahead&&v.far<24&&v.next>1&&!isFinite(v.strides))return !v.both?left?tr`Left turn. Left leg alone, {latL}.`:tr`Right turn. Right leg alone, {latR}.`:left?tr`Left turn. Left leg {latL}, then right rein {long}.`:tr`Right turn. Right leg {latR}, then left rein {short}.`
  if(v.turned)return tr`${v.horse} turned round your leg. Look for ${v.next}.`
  return v.missed?between_():v.legs&&(v.power<.5||v.idle>2)?tr`Straight. {jump} Both legs again.`:tr`Look for ${v.next}.`
 },
 // Take and give
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(v.strides<2.5)return v.took?{now:tr`Let go before the fence.`}:tr`Hands still.`
  if(v.missed)return between_()
  if(v.legs&&v.power<.45&&!v.took&&v.gave>.5)return tr`{jump} Squeeze first.`
  return halt(v,v.balance<.78||v.turn!==0)??(v.legs&&v.idle>2.2?tr`{jump} Squeeze on the third beat.`:v.turn?'':tr`Look for ${v.next}.`)
 },
 // Shorter and longer
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(!v.started&&!v.back)return alone_(v)
  const pair=Math.ceil(v.next/2),inside=v.next%2===0
  if(pair===1&&v.legs&&v.idle>1.1&&(inside||v.strides<9))return {stay:tr`{jump} Again, once a stride.`}
  if(pair===1)return inside?tr`Six strides.`:tr`Two poles, ${between} m. Count the strides.`
  if(!v.legs&&(inside||v.strides<7))return {stay:pair===2?tr`Hold {down}. {collect}, and let go.`:tr`Hold {up}.`}
  // A hand in every stride keeps him short, and the leg with it keeps him cantering. One that
  // stays closed he leans on.
  if(pair===2)return inside||v.strides<7?{stay:v.against>.3?tr`Let go. ${v.horse} leans on you.`:tr`{collect} and give, once a stride. {jump} with it.`}:tr`${between} m again. Seven short strides.`
  return !inside&&(v.landed<2.6||!v.legs)?tr`${between} m again. Five long strides.`:!inside&&v.landed<6?tr`Longer reins, {reinOut} twice.`:v.missed&&!inside?between_():{stay:tr`{jump} longer, once a stride.`}
 },
 // Go with him
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(!v.started&&!v.back)return alone_(v)
  if(v.strides<.9)return {stay:tr`Hold {up} in the air.`}
  if(v.landed<1.2)return tr`Sit up.`
  return v.strides<8?tr`Hold {up} as ${v.horse} takes off.`:''
 },
 // A combination
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(v.legs&&v.landed<1.5&&(v.next===3||v.next===5))return tr`{jump} Squeeze now.`
  if(v.turn||v.took)return halt(v,true)??''
  if(v.missed)return between_()
  if(v.legs&&v.power<.5&&v.strides<14)return tr`{jump} Squeeze, up to the fence.`
  if(fit(v))return fit(v)
  return v.next===1?tr`Single fence first.`:v.next===2?tr`Two strides inside. Look at the second fence.`:v.next===4?tr`One stride inside. Look at the second fence.`:''
 },
 // A first course
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(!v.started)return tr`Seven jumps, by number.`
  if(v.turn||v.took)return halt(v,true)??''
  if(v.next===4)return v.landed<1.6?tr`Sit up. Five strides.`:''
  if(v.legs&&v.power<.5&&v.strides<14)return tr`{jump} Squeeze. No power yet.`
  if(fit(v))return fit(v)
  if(v.next===5)return tr`Two strides inside.`
  return v.next===7?tr`Last fence. Keep this canter.`:''
 }
]
// What each lesson is there for. It stands at the edge of the picture and fills
// while one rides.
export const goals=[tr`Walk, trot, canter, jump`,tr`Three fences in the middle`,tr`Power out of three turns`,tr`Three turns, leg and rein`,tr`Pull and let go, four times`,tr`24 m in six, seven, five`,tr`Six fences, hands forward`,tr`Two doubles`,tr`Seven jumps clear`]
// What happened, and what to try. First the numbers, then one instruction.
export function wrong(j:Judged|undefined,why:Why|'past'|'order'|'lost',fence:string,horse:string,way:-1|0|1=0):string{
 const cm=j?.off===undefined?0:Math.round(Math.abs(j.off)*100),side=j?.side??0,wide=Math.abs(side).toFixed(1)
 switch(why){
  case 'past':return tr`Past ${fence}. Turn sooner.`
  case 'order':return tr`${fence} comes first.`
  case 'lost':return way?way>0?tr`Next is ${fence}. Turn {right}.`:tr`Next is ${fence}. Turn {left}.`:tr`Next is ${fence}. Look for it.`
  case 'turn':return tr`Off balance after the turn. {collect} before it, and let go.`
  case 'landing':case 'balance':return tr`Off balance. {collect} six strides before it, and let go.`
  case 'impulsion':return tr`No power. {jump} once a stride, out of the turn.`
  case 'behind':return tr`You leaned forward too late. Hold {up} at the take-off.`
  case 'ahead':return tr`You leaned forward too soon. Wait for the take-off.`
  case 'mouth':return tr`You pulled the reins in the air. Hold {up} there.`
  // A hand's breadth is no side.
  case 'line':return Math.abs(side)<.15?tr`Look at the middle while you turn.`:side<0?tr`${wide} m left of the middle. Look at the middle while you turn.`:tr`${wide} m right of the middle. Look at the middle while you turn.`
  case 'narrow':return tr`He ran past. Be straight for the last three strides.`
  case 'angle':return tr`Crooked. Ride the turn wider.`
  case 'slow':case 'spread':return tr`Too slow. {jump} out of the turn, and {up}.`
  case 'fast':case 'heat':return tr`Too fast. Sit back with {down}.`
  case 'deep':return cm?tr`${cm} cm too close. {down} and {collect} six strides before it.`:tr`Too close. {down} and {collect} six strides before it.`
  case 'wide':case 'inside':return cm?tr`${cm} cm too close. {jump} once a stride, and ride forward to it.`:tr`Too close. {jump} once a stride, and ride forward to it.`
  case 'long':return cm?tr`${cm} cm too far off. {up} and {jump} six strides before it.`:tr`Too far off. {up} and {jump} six strides before it.`
  case 'sight':case 'trust':return tr`${horse} was looking at it. {jump} when the ears go forward.`
  default:return tr`The same again.`
 }
}
export const offMiddle=(j:Judged)=>wrong(j,'line',j.fence,'')
export const counted=(rode:number,asked:number)=>rode>asked?tr`${rode} strides. ${asked} was the plan. Longer.`:tr`${rode} strides. ${asked} was the plan. Shorter.`
// Legs and hands in a turn to the left (below 0) or to the right.
export const noLeg=(way:number)=>way<0?tr`No leg in the turn. {latL} once a stride, all the way round.`:tr`No leg in the turn. {latR} once a stride, all the way round.`
export const straightOn=(way:number)=>way<0?tr`Both legs send him straight. In the turn {latL} alone.`:tr`Both legs send him straight. In the turn {latR} alone.`
export const noRein=(way:number)=>way<0?tr`He drifted wide. Hold {long} through the turn.`:tr`He drifted wide. Hold {short} through the turn.`
export const heavyRound=(way:number,fence:string)=>way<0?tr`Off balance at the end of the turn. Hold {long} until you see ${fence}.`:tr`Off balance at the end of the turn. Hold {short} until you see ${fence}.`
export const pulled=(way:number)=>way<0?tr`You pulled him round. Leave {short}, {latL} turns.`:tr`You pulled him round. Leave {long}, {latR} turns.`
export const powerless=()=>tr`No power out of the turn. {jump} once a stride.`
export const heavy=(leant:boolean)=>leant?tr`You held on. One stride, then let go.`:tr`Off balance. {collect} in the turn for one stride, and let go.`
// After the second time something is taken off the rider's hands, once.
export const lent={
 line:(horse:string)=>tr`${horse} steers this time.`,
 ask:(horse:string)=>tr`${horse} jumps alone this time.`,
 all:(horse:string)=>tr`${horse} does this one alone.`
}
// What is different when the rider changes how much the horse does.
export const eased={
 all:(horse:string)=>tr`${horse} steers and jumps alone. You set the pace.`,
 some:(horse:string)=>tr`You ride. ${horse} helps after two mistakes.`,
 none:(horse:string)=>tr`You ride. ${horse} does only what you ask.`
}
export const afterStop=()=>tr`Hold {down} to step back, then canter on.`
