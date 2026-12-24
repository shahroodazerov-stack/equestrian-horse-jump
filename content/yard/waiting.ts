// The eleven months. The vet says what he finds, what can go wrong and what can be
// done. Everything else here is a label.
import {counted,tr} from '../text'
import type {Hour} from '../../web/yard/waiting'

type Line=(n:string)=>string
// The way in, as it hangs in the yard.
export const ways:Record<Hour,Line>={
 scan:n=>tr`Scan: ${n}`,
 heart:n=>tr`Heartbeat scan: ${n}`,
 sex:n=>tr`Sexing scan: ${n}`,
 hand:n=>tr`Feel the foal: ${n}`,
 watch:n=>tr`Foaling watch: ${n}`
}
// On the board and in the list of what waits.
export const waits:Record<Hour,Line>={
 scan:n=>tr`${n}: pregnancy scan due.`,
 heart:n=>tr`${n}: heartbeat scan due.`,
 sex:n=>tr`${n}: the vet can see the sex now.`,
 hand:n=>tr`${n}: the foal can be felt.`,
 watch:n=>tr`${n}: udder full. Set a foaling watch.`
}
export const after=(w:number)=>counted(w,'week')+' '+tr`after covering`
// The one large figure while a mare is in foal. She carries for about 340 days.
export const day={now:(n:number)=>tr`Day ${n}`,of:()=>tr`of 340`}
// --- The scan ------------------------------------------------------------------------
export const scan={
 hint:{mouse:()=>tr`Move left and right. Stop on a dark spot.`,touch:()=>tr`Drag left and right. Stop on a dark spot.`,keys:()=>tr`Arrows left and right. Stop on a dark spot.`,pad:()=>tr`Stick left and right. Stop on a dark spot.`},
 seek:()=>tr`Let the vet do it`,
 there:(mm:number)=>tr`One, ${mm} mm.`,
 other:()=>tr`A second one on the other side.`,
 none:()=>tr`Not in foal. In season again in a week.`,
 one:(mm:number,month:string)=>tr`In foal. One, ${mm} mm. Due in ${month}.`,
 two:()=>tr`Twins. If both stay she will probably lose both.`,
 late:()=>tr`Still twins, both with a heartbeat.`,
 pinch:()=>tr`Remove one today`,odds:(n:number)=>tr`${n} of 100 go well`,
 leave:()=>tr`Wait two weeks`,leaves:(n:number)=>tr`${n} of 100 lose one on their own`,
 pinched:()=>tr`One left.`,
 lost:()=>tr`Both lost. She can be covered again, fee paid.`,
 waited:()=>tr`Next scan in two weeks.`,
 on:()=>tr`OK`
}
export const heart={
 there:()=>tr`Heartbeat, 150 a minute.`,
 gone:()=>tr`One left. Heartbeat, 150 a minute.`
}
export const sex={
 begins:()=>tr`The sex can be seen today.`,
 yes:()=>tr`Tell me`,no:()=>tr`Do not tell`,
 filly:()=>tr`Filly.`,
 colt:()=>tr`Colt.`,
 kept:()=>tr`Not told.`,
 known:(filly:boolean)=>filly?tr`Vet: filly.`:tr`Vet: colt.`
}
// --- The hand ------------------------------------------------------------------------
export const hand={
 hint:{mouse:()=>tr`Hold the button low on the flank.`,touch:()=>tr`Hold low on the flank.`,keys:()=>tr`Arrows to the lower flank. Hold Space.`,pad:()=>tr`Stick to the lower flank. Hold the trigger.`},
 moved:()=>tr`Keep still.`,
 end:()=>tr`The foal kicked.`
}
// --- The nights ----------------------------------------------------------------------
export const nights={
 title:(n:string)=>tr`Foaling watch: ${n}`,
 signs:()=>tr`Udder full, wax on the teats. Foals within days.`,
 // What she thinks of company at night decides whether she waits until you are out.
 proud:()=>tr`Prefers to be alone. May wait until you are out.`,
 dear:()=>tr`Calmer with you there.`,
 you:()=>tr`You`,youSays:()=>tr`not if you are at a show`,
 camera:()=>tr`Camera`,cameraSays:(price:string)=>price||tr`installed`,
 alone:()=>tr`No watch`,nobody:()=>tr`you are told in the morning`,
 told:{you:()=>tr`Watch: you.`,camera:()=>tr`Watch: camera.`,alone:()=>tr`No watch.`} as Record<'you'|'camera'|'alone',()=>string>
}
// --- The morning after -----------------------------------------------------------------
export const morning={
 way:(n:string)=>tr`${n} has foaled`,
 found:{1:n=>tr`${n} foaled overnight.`,2:n=>tr`${n} foaled while you were at the show.`,3:n=>tr`${n} foaled while you were out of the barn.`} as Record<1|2|3,Line>
}
// On the frame of the picture, where a machine writes such things.
export const machine={size:(mm:number)=>tr`${mm} mm`,left:()=>tr`LEFT`,right:()=>tr`RIGHT`,rate:(n:number)=>tr`${n} a minute`}
