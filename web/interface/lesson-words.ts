// Everything Hanneke Boswinkel says in the saddle. One thing at a time, about
// the next thing to do. A name in braces is an aid on the player's own keys or
// controller. When a line is due stands in lesson.ts.
import {tr} from '../../content/text'
import {between} from '../../content/lessons'
import type {Judged,Why} from './verdict'
// What she can see from the middle of the ring.
export type View={
 horse:string,look:string    // the name, and how one looks around with this device
 gait:number,canter:boolean,in:number      // seconds in this gait
 started:boolean,next:number,last:number   // number of the next fence, and of the last one
 strides:number              // to the take-off, Infinity while the fence is not in line
 ready:boolean               // now is the moment
 landed:number               // seconds since the last landing
 turn:-1|0|1                 // the line bends to the left or right within a stride or two
 far:number                  // metres to the next bend
 fit:-1|0|1                  // his stride wants to be shorter (below 0) or longer, or fits
 alone:boolean               // nobody asked for the last jump
 rich:boolean                // the riding of revision 22, with power and distances
}
// A count has to come on its stride. A hand that is to stay closed over a fence
// keeps its line in the air. Everything else stands long enough to be read.
export type Line=string|{now:string}|{stay:string}
const n=(k:number)=>[tr`One.`,tr`Two.`,tr`Three.`][k-1]
// From revision 22 on the spots lie a stride apart, and somebody has to make the
// strides fit. This is the only place where the two ridings are told apart.
const fit=(v:View)=>!v.fit||v.turn?'':v.fit>0?tr`Too far away. Hold {long}.`:tr`Too close. Hold {short}.`
// The hand alone brings the balance back and costs pace, and then the next distance is short.
const bend=(v:View)=>v.rich?tr`Hold {up} and {collect} through the turn.`:tr`Hold {collect} through the turn.`
const both=()=>tr`Hold {up} and {collect} together. Leg and hand.`
export const lines:((v:View)=>Line)[]=[
 // Walk and canter
 v=>v.gait===0?tr`{up} Walk on.`:
  v.gait===1?v.in<4.4?v.look:tr`{up} Trot.`:
  v.gait===2?v.in<2.4?tr`Trot. Two beats.`:tr`{up} Canter.`:
  !v.started?v.in<5?tr`Canter. Three beats. ${v.horse} keeps to the track.`:v.in<12?tr`{left} {right} Try the reins.`:'':
  v.next===1?v.strides<9?tr`{jump} when the front feet reach the white mark.`:tr`A pole. Sit still.`:
  v.next===2?v.landed<5?v.alone?tr`${v.horse} went alone. Next time you ask.`:tr`You asked, ${v.horse} jumped. Now a low fence.`:v.strides<7?tr`{jump} at the white mark.`:'':
  tr`Through the flags.`,
 // Straight and turn
 v=>!v.canter?tr`{up} Canter.`:!v.started?tr`{left} {right} Now you steer.`:v.next>v.last?tr`Through the flags.`:
  v.turn?v.turn>0?tr`Turn {right}. Stay on the line.`:tr`Turn {left}. Stay on the line.`:v.strides<14?tr`Look at the middle of the fence.`:tr`Straight on. Look for number ${v.next}.`,
 // The canter that fits
 v=>!v.canter?tr`{up} Canter.`:v.next>v.last?tr`Through the flags.`:v.next===1?v.started?tr`Keep this canter.`:'':
  v.strides<3.4&&!v.turn?tr`Let go. {jump} at the mark.`:v.landed<2.4?tr`A turn costs balance. Get ready.`:both(),
 // Finding the distance
 v=>{
  if(!v.canter)return tr`{up} Canter.`
  if(v.next>v.last)return tr`Through the flags.`
  if(v.ready)return {now:tr`{jump} Now.`}
  if(fit(v))return fit(v)
  if(v.strides<3.3)return {now:n(Math.max(1,Math.min(3,Math.ceil(v.strides-.3))))}
  return v.strides<14?tr`Count the strides to the mark.`:v.turn?'':tr`Look for number ${v.next}.`
 },
 // Lengthen and collect
 v=>{
  if(!v.canter)return tr`{up} Canter.`
  if(v.next>v.last)return tr`Through the flags.`
  const pair=Math.ceil(v.next/2),inside=v.next%2===0
  if(pair===1)return inside?tr`Count. It should be six.`:tr`Two poles, ${between} metres. Count the strides.`
  if(pair===2)return inside||v.strides<7?{stay:tr`Hold {collect} until the second pole.`}:tr`The same distance again. Now seven short strides.`
  return inside||v.strides<7?{stay:tr`Hold {long} until the second pole.`}:tr`And once more. Now five long ones.`
 },
 // Two fences, counted
 v=>{
  if(!v.canter)return tr`{up} Canter.`
  if(v.next>v.last)return tr`Through the flags.`
  if(v.next===2)return v.landed<1.1?tr`Sit up. Count to five.`:''
  if(v.next===4)return v.landed<1.1?tr`Sit up. Count to four.`:''
  if(v.turn)return bend(v)
  if(fit(v))return fit(v)
  return v.next===1?tr`Five strides from one to two.`:v.next===3?tr`Now four strides, from three to four.`:tr`This one is wide. Hold {up}.`
 },
 // A combination
 v=>{
  if(!v.canter)return tr`{up} Canter.`
  if(v.next>v.last)return tr`Through the flags.`
  if(v.turn)return bend(v)
  if(fit(v))return fit(v)
  return v.next===1?tr`One to warm up.`:v.next===2?tr`Two strides inside. Look at the second fence.`:v.next===3?tr`{jump} for the first.`:v.next===4?tr`One stride inside. Look at the second fence.`:tr`{jump} for the first.`
 },
 // A first course
 v=>{
  if(!v.canter)return tr`{up} Canter.`
  if(v.next>v.last)return tr`Through the flags.`
  if(!v.started)return tr`Seven jumps. Follow the numbers.`
  if(v.turn)return bend(v)
  if(v.next===4)return v.landed<1.6?tr`Sit up. Five strides.`:''
  if(fit(v))return fit(v)
  if(v.next===5)return tr`Two strides inside.`
  return v.next===7?tr`The last one. Keep this canter.`:''
 }
]
// What each lesson is there for. It stands at the edge of the picture and fills
// while one rides.
export const goals=[tr`Walk, trot, canter, jump`,tr`In the middle, three times`,tr`Out of the turn in balance`,tr`Ask on the last stride`,tr`Six, seven and five strides`,tr`Five strides, then four`,tr`In and out, twice`,tr`Seven jumps, nothing falls`]
// What happened, and what to try. First the numbers, then one instruction.
export function wrong(j:Judged|undefined,why:Why|'past'|'order'|'lost',fence:string,horse:string,rich=false,way:-1|0|1=0):string{
 const cm=j?.off===undefined?0:Math.round(Math.abs(j.off)*100),side=j?.side??0,wide=Math.abs(side).toFixed(1)
 switch(why){
  case 'past':return tr`You rode past number ${fence}. Turn sooner.`
  case 'order':return tr`Number ${fence} comes first. Follow the numbers.`
  case 'lost':return way?way>0?tr`Number ${fence} is waiting. Turn {right} and look for it.`:tr`Number ${fence} is waiting. Turn {left} and look for it.`:tr`Number ${fence} is waiting. Look for it first, then turn.`
  case 'early':case 'stride':return j?.early?tr`${j.early.toFixed(1)} s too soon. Wait for the mark.`:tr`Too soon. Wait for the mark.`
  case 'aid':case 'late':return tr`Too late. Ask one beat sooner.`
  case 'unasked':return tr`Nobody asked. {jump} on the last stride.`
  case 'turn':return rich?tr`The turn took the balance. Leg and hand, until you are straight.`:tr`The turn took the balance. Hold {collect} until you are straight.`
  case 'landing':case 'balance':return rich?tr`The canter was flat. Hold {up} and {collect} before the fence.`:tr`The canter was flat. Hold {collect} before the fence.`
  case 'impulsion':return tr`No power in it. Hold {up} and {collect} in the turn.`
  case 'line':return side<0?tr`${wide} m left of the middle. Look at the middle while you turn.`:tr`${wide} m right of the middle. Look at the middle while you turn.`
  case 'angle':return tr`You came at a slant. Ride deeper into the turn.`
  case 'slow':case 'spread':return tr`Too slow. Hold {up} out of the turn.`
  case 'fast':case 'heat':return tr`Too fast. Hold {collect}.`
  case 'deep':return cm?tr`${cm} cm too close. Hold {short} six strides out.`:tr`Too close. Hold {short} six strides out.`
  case 'long':return cm?tr`${cm} cm too far away. Hold {long} six strides out.`:tr`Too far away. Hold {long} six strides out.`
  case 'sight':case 'trust':return tr`${horse} was looking at it. Hold {up} when the ears go forward.`
  default:return tr`That happens. The same again.`
 }
}
export const offMiddle=(j:Judged)=>wrong(j,'line',j.fence,'')
export const counted=(rode:number,asked:number)=>rode>asked?tr`${rode} strides. I asked for ${asked}. Longer.`:tr`${rode} strides. I asked for ${asked}. Shorter.`
export const unbalanced=(percent:number,rich:boolean)=>rich?tr`${percent} percent power. Leg and hand, all through the turn.`:tr`${percent} percent balance. Hold both, all through the turn.`
// After the second time something is taken off the rider's hands, once.
export const lent={
 line:(horse:string)=>tr`Hands still. ${horse} takes the line this time.`,
 ask:(horse:string)=>tr`${horse} jumps without you this time. Feel when.`,
 all:(horse:string)=>tr`Hands still. ${horse} does this one alone. Feel it.`
}
// What is different when the rider changes how much the horse does.
export const eased={
 all:(horse:string)=>tr`${horse} keeps the line and jumps alone. You set the pace.`,
 some:(horse:string)=>tr`You ride. ${horse} helps after the second mistake.`,
 none:(horse:string)=>tr`You ride. ${horse} does only what you ask.`
}
export const afterStop=()=>tr`Hold {down} to step back, then canter at it again.`
