// Everything Hanneke Boswinkel says in the saddle. One thing at a time, about
// the next thing to do. A name in braces is an aid on the player's own keys or
// controller. When a line is due stands in lesson.ts.
import {tr} from '../../content/text'
import {between} from '../../content/lessons'
import type {Judged,Why} from './verdict'
// What she can see from the middle of the ring.
export type View={
 horse:string,look:string    // the name, and how one looks around with this device
 legs:boolean                // his legs alone bring the horse into a trot and a canter
 fell:boolean                // he was in canter and is not any more
 gait:number,canter:boolean,in:number      // seconds in this gait
 started:boolean,next:number,last:number   // number of the next fence, and of the last one
 strides:number              // to the take-off, Infinity while the fence is not in line
 landed:number               // seconds since the last landing
 turn:-1|0|1                 // the line bends to the left or right within a stride or two
 far:number                  // metres to the next bend
 fit:-1|0|1                  // his stride wants to be shorter (below 0) or longer, or fits
 beats:number,idle:number    // legs that met his stride, and seconds since the last leg
 missed:boolean              // the last one came between two strides
 power:number,balance:number,against:number // his canter, and how much he leans on the hand
 took:number,gave:number     // seconds both reins are held, and since they were let go
}
// A count has to come on its stride. A hand that is to stay closed over a fence
// keeps its line in the air. Everything else stands long enough to be read.
export type Line=string|{now:string}|{stay:string}
// How to make the strides fit, once both the leg and the hands have been taught.
const fit=(v:View)=>!v.fit||v.turn?'':v.fit>0?v.legs?tr`Too far away. {jump}, longer.`:tr`Too far away. Hold {up}.`:tr`Too close. {down} and {collect}.`
const between_=()=>tr`Not there. Wait for the third beat.`
const canter=(v:View)=>!v.legs?tr`{up} Canter.`:v.fell?tr`He waits for your leg. {jump} Canter.`:tr`{jump} Both legs, again and again. Canter.`
// A half-halt: the hand closes, and what counts is that it opens again.
const halt=(v:View,ask:boolean):Line|undefined=>v.against>.3?{now:tr`Let go. He leans on you.`}:v.took>.3?{now:tr`And let go.`}:v.took?{now:tr`Hold {collect}.`}:v.gave<1.8?{now:tr`Light. Leave him alone.`}:ask?tr`Hold {collect} for one stride.`:undefined
export const lines:((v:View)=>Line)[]=[
 // Walk and canter
 v=>v.gait===0?tr`{up} Walk on.`:
  v.gait===1?v.in<4.4?v.look:v.legs?tr`{jump} Both legs, again and again. Trot.`:tr`{up} Trot.`:
  v.gait===2?v.fell&&v.legs?canter(v):v.in<2.4?tr`Trot. Two beats.`:canter(v):
  !v.started?v.in<2&&!v.fell?tr`Canter. Three beats.`:!v.legs?'':v.beats>=3?v.idle>1.4?tr`{jump} Again, once a stride.`:tr`That was his beat.`:v.missed?between_():tr`{jump} Leg, on every third beat.`:
  v.next===1?v.strides<9?tr`A pole. Sit still.`:'':
  v.next===2?v.landed<5?tr`${v.horse} jumps by himself.`:v.legs&&v.strides<9?tr`{jump} Leg, on every third beat.`:'':
  tr`Through the flags.`,
 // Straight and turn
 v=>!v.canter?canter(v):!v.started?tr`{left} {right} Now you steer.`:v.next>v.last?tr`Through the flags.`:
  v.turn?v.turn>0?tr`Turn {right}. Stay on the line.`:tr`Turn {left}. Stay on the line.`:v.strides<14?tr`Look at the middle of the fence.`:tr`Straight on. Look for number ${v.next}.`,
 // Leg in the beat
 v=>!v.canter?canter(v):v.next>v.last?tr`Through the flags.`:v.missed?between_():
  v.landed<1.2?tr`The turn took his power.`:!v.legs?tr`He pushes himself. Once in every stride.`:v.power<.5||v.idle>2?tr`{jump} Leg, on every third beat.`:tr`He pushes. Keep that.`,
 // Take and give
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(v.strides<2.5)return v.took?{now:tr`Let go before the fence.`}:tr`Hands still.`
  if(v.missed)return between_()
  if(v.legs&&v.power<.45&&!v.took&&v.gave>.5)return tr`{jump} Leg first.`
  return halt(v,v.balance<.78||v.turn!==0)??(v.legs&&v.idle>2.2?tr`{jump} Leg, on the third beat.`:v.turn?'':tr`Look for number ${v.next}.`)
 },
 // Shorter and longer
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  const pair=Math.ceil(v.next/2),inside=v.next%2===0
  if(pair===1)return inside?tr`Count. It should be six.`:tr`Two poles, ${between} metres. Count the strides.`
  // A hand in every stride keeps him short, and the leg with it keeps him cantering. One that
  // stays closed he leans on.
  if(!v.legs&&(inside||v.strides<7))return {stay:pair===2?tr`Sit back, hold {down}. {collect}, and give.`:tr`Forward, hold {up}.`}
  if(pair===2)return inside||v.strides<7?{stay:v.against>.3?tr`Let go, he leans. Then {collect} and give.`:tr`{collect} and give, in every stride. {jump} with it.`}:tr`The same distance again. Now seven short strides.`
  return !inside&&(v.landed<2.6||!v.legs)?tr`And once more. Now five long ones.`:!inside&&v.landed<6?tr`Longer reins, {reinOut} twice.`:v.missed&&!inside?between_():{stay:tr`{jump} longer, in every stride.`}
 },
 // Go with him
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(v.strides<.9)return {stay:tr`Hold {up}. Go with him.`}
  if(v.landed<1.2)return tr`Sit up.`
  return v.strides<8?tr`Hold {up} while he is in the air.`:''
 },
 // A combination
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(v.legs&&v.landed<1.5&&(v.next===3||v.next===5))return tr`{jump} Leg, at once.`
  if(v.turn||v.took)return halt(v,true)??''
  if(v.missed)return between_()
  if(v.legs&&v.power<.5&&v.strides<14)return tr`{jump} Leg, up to the fence.`
  if(fit(v))return fit(v)
  return v.next===1?tr`One to warm up.`:v.next===2?tr`Two strides inside. Look at the second fence.`:v.next===4?tr`One stride inside. Look at the second fence.`:''
 },
 // A first course
 v=>{
  if(!v.canter)return canter(v)
  if(v.next>v.last)return tr`Through the flags.`
  if(!v.started)return tr`Seven jumps. Follow the numbers.`
  if(v.turn||v.took)return halt(v,true)??''
  if(v.next===4)return v.landed<1.6?tr`Sit up. Five strides.`:''
  if(v.legs&&v.power<.5&&v.strides<14)return tr`{jump} Leg. No power yet.`
  if(fit(v))return fit(v)
  if(v.next===5)return tr`Two strides inside.`
  return v.next===7?tr`The last one. Keep this canter.`:''
 }
]
// What each lesson is there for. It stands at the edge of the picture and fills
// while one rides.
export const goals=[tr`Walk, trot, canter, leg, jump`,tr`In the middle, three times`,tr`Out of the turn with power`,tr`Light in the hand, four times`,tr`Six, seven and five strides`,tr`With him over the fence`,tr`In and out, twice`,tr`Seven jumps, nothing falls`]
// What happened, and what to try. First the numbers, then one instruction.
export function wrong(j:Judged|undefined,why:Why|'past'|'order'|'lost',fence:string,horse:string,way:-1|0|1=0):string{
 const cm=j?.off===undefined?0:Math.round(Math.abs(j.off)*100),side=j?.side??0,wide=Math.abs(side).toFixed(1)
 switch(why){
  case 'past':return tr`You rode past number ${fence}. Turn sooner.`
  case 'order':return tr`Number ${fence} comes first. Follow the numbers.`
  case 'lost':return way?way>0?tr`Number ${fence} is waiting. Turn {right} and look for it.`:tr`Number ${fence} is waiting. Turn {left} and look for it.`:tr`Number ${fence} is waiting. Look for it first, then turn.`
  case 'turn':return tr`Heavy on your hand after the turn. {collect} before it, and let go.`
  case 'landing':case 'balance':return tr`Heavy on your hand. {collect} six strides out, and let go.`
  case 'impulsion':return tr`No power. {jump} once a stride, out of the turn.`
  case 'behind':return tr`Left behind. Hold {up} as he goes up.`
  case 'ahead':return tr`On his neck before he went. Wait for him.`
  case 'mouth':return tr`Your hand caught him in the mouth. Hold {up} in the air.`
  case 'line':return side<0?tr`${wide} m left of the middle. Look at the middle while you turn.`:tr`${wide} m right of the middle. Look at the middle while you turn.`
  case 'angle':return tr`You came at a slant. Ride deeper into the turn.`
  case 'slow':case 'spread':return tr`Too slow. {jump} out of the turn, and {up}.`
  case 'fast':case 'heat':return tr`Too fast. Sit back with {down}.`
  case 'deep':return cm?tr`${cm} cm too close. {down} and {collect} six strides out.`:tr`Too close. {down} and {collect} six strides out.`
  case 'long':return cm?tr`${cm} cm too far away. {up} and {jump} six strides out.`:tr`Too far away. {up} and {jump} six strides out.`
  case 'sight':case 'trust':return tr`${horse} was looking at it. {jump} when the ears go forward.`
  default:return tr`That happens. The same again.`
 }
}
export const offMiddle=(j:Judged)=>wrong(j,'line',j.fence,'')
export const counted=(rode:number,asked:number)=>rode>asked?tr`${rode} strides. I asked for ${asked}. Longer.`:tr`${rode} strides. I asked for ${asked}. Shorter.`
export const powerless=()=>tr`No power out of the turn. {jump} once a stride.`
export const heavy=(leant:boolean)=>leant?tr`You held on, so he leaned on you. One stride, then let go.`:tr`Heavy in front. {collect} in the turn, one stride, let go.`
// After the second time something is taken off the rider's hands, once.
export const lent={
 line:(horse:string)=>tr`Hands still. ${horse} takes the line this time.`,
 ask:(horse:string)=>tr`${horse} does it alone this time. Watch when.`,
 all:(horse:string)=>tr`Hands still. ${horse} does this one alone.`
}
// What is different when the rider changes how much the horse does.
export const eased={
 all:(horse:string)=>tr`${horse} keeps the line and jumps alone. You set the pace.`,
 some:(horse:string)=>tr`You ride. ${horse} helps after the second mistake.`,
 none:(horse:string)=>tr`You ride. ${horse} does only what you ask.`
}
export const afterStop=()=>tr`Hold {down} to step back, then canter at it again.`
