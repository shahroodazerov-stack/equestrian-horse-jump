// What a jump of revision 22 and up tells its rider: at take-off how he met the
// distance, afterwards what the fence was worth, and why a rail fell.
import {tr} from '../../content/text'
import {causeOf,Happens,type Cause,type Jump} from '../../content/ride-events'
import type {Mark} from '../show'
import type {RideEvent} from '../sim'

// 3 is on the spot, 0 is where even a good horse is in trouble.
export function distance(j:Partial<Jump>):Mark&{metres:string}{
 const off=j.off??0,far=Math.abs(off)
 if(far<.18)return {label:tr`Perfect`,grade:3,metres:''}
 if(far<.36)return {label:tr`Good`,grade:2,metres:''}
 return {label:off<0?tr`Deep`:tr`Long`,grade:far<.72?1:0,metres:tr`${far.toFixed(1)} m`}
}
// The reason in two or three words. Nothing for a good jump.
export const because=(cause:Cause,off=0):string=>({
 none:'',distance:off<0?tr`Too deep`:tr`Too far away`,impulsion:tr`No power`,balance:tr`Out of balance`,line:tr`Crooked`,
 fast:tr`Too fast`,slow:tr`Too slow`,tired:tr`Tired horse`,aid:tr`Aid off the spot`,ground:tr`Lost his grip`,height:tr`Too big for him`,
 sight:tr`Looked at it`,trust:tr`Lost trust`,rider:tr`Rider out of balance`,heat:tr`Too strong in the hand`,touch:tr`Touched it`
})[cause]
// And what to do about it, as a sentence for the results.
export const advice=(cause:Cause,off=0):string=>({
 none:tr`Nothing was wrong with the ride. Horses have legs, and legs touch rails.`,
 distance:off<0?tr`He came too close and had no room to fold. Shorten earlier, or leave the pace alone.`:tr`He had to stand off too far. Ride forward a few strides sooner and the gap closes.`,
 impulsion:tr`The canter was empty. Leg on in the turn, hands closed, and he has something to jump with.`,
 balance:tr`He was on his forehand. Collect in the turn, not in front of the fence.`,
 line:tr`The jump was crooked. Leave more room in the turn and come straight to the middle.`,
 fast:tr`Too fast, so the jump went long and flat. Sit up three strides before.`,
 slow:tr`Too slow for this fence. Build the canter before you see the distance.`,
 tired:tr`He was tired. Every fight with the pace costs strength that is missing here.`,
 aid:tr`Your leg came away from the spot. Ask in the last stride, as his front feet come down.`,
 ground:tr`The ground gave way. Ride a wider turn and a quieter pace on it.`,
 height:tr`The fence asked for all he has. It only goes with a full canter from the right spot.`,
 sight:tr`He did not like the look of it. Keep your leg on from the turn, and keep him in front of it.`,
 trust:tr`He had stopped believing you. A few quiet fences bring that back.`,
 rider:tr`You were behind the movement. Give him a stride to find you after the landing.`,
 heat:tr`He had taken over. Circle, breathe, and do not pull all the way to the fence.`,
 touch:tr`He had touched it before and minded.`
})[cause]
// The mark for a whole jump, from its report one stride later.
export function markOf(e:RideEvent):Mark{
 const j=e.jump??{},cause=causeOf({cause:e.cause}),d=distance(j)
 const grade=e.value>.8&&d.grade===3?3:e.value>.6&&d.grade>1?2:1
 return {grade,label:grade>1?grade===3?tr`Perfect`:tr`Good`:because(cause,j.off)||(d.grade>1?tr`Good`:d.label)}
}
// Why it went wrong at a fence. The horse decides at take-off what a jump will
// be worth, so the reason is known before the rail has reached the ground.
export function whyAt(events:RideEvent[],miss:RideEvent):{cause:Cause,off:number}{
 const jump=miss.type===Happens.Refusal?undefined:events.filter(e=>e.type===Happens.TakeOff&&e.index===miss.index&&e.tick<=miss.tick).at(-1)?.jump
 return {cause:jump?.cause??causeOf(miss),off:jump?.off??0}
}
