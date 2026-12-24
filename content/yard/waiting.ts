// What is said in the eleven months: by the vet, who has cold hands and little
// time, and by whoever stands beside the mare. Only what can be seen or felt.
import {counted,tr} from '../text'
import type {Hour} from '../../web/yard/waiting'

type Line=(n:string)=>string
// The way in, as it hangs in the yard.
export const ways:Record<Hour,Line>={
 scan:n=>tr`The vet is with ${n}`,
 heart:n=>tr`The vet is with ${n} again`,
 sex:n=>tr`One more look at ${n}`,
 hand:n=>tr`A hand for ${n}`,
 watch:n=>tr`Who sits up with ${n}?`
}
// On the board and in the list of what waits.
export const waits:Record<Hour,Line>={
 scan:n=>tr`The vet is here with the grey box and wants to look at ${n}.`,
 heart:n=>tr`Four weeks. The vet would like to hear a heart in ${n}.`,
 sex:n=>tr`The vet is at ${n} again. He can see now what it will be.`,
 hand:n=>tr`${n} stands broadside in the door and looks at her own flank.`,
 watch:n=>tr`The udder of ${n} is full. It will be one of these nights.`
}
export const after=(w:number)=>counted(w,'week')+' '+tr`after the covering`
// --- The grey picture ---------------------------------------------------------------
export const scan={
 begins:(n:string)=>tr`The light in the box is off, so that he can see something. ${n} finds it dull.`,
 hint:{mouse:()=>tr`Move the picture from side to side. If you see something dark, stay there.`,touch:()=>tr`Draw the picture from side to side. If you see something dark, stay there.`,keys:()=>tr`Go from side to side with the arrows. If you see something dark, stay there.`,pad:()=>tr`Go from side to side with the stick. If you see something dark, stay there.`},
 seek:()=>tr`Let the vet look`,
 there:(mm:number)=>tr`There. ${mm} millimetres, round as a coin and black as a well. That is all of it.`,
 other:(mm:number)=>tr`“Do not stop,” says the vet. On the other side there is a second one, ${mm} millimetres.`,
 none:(n:string)=>tr`Left, right, and once more from the beginning. Grey. ${n} has been on a journey, and that was all.`,
 one:(n:string)=>tr`${n} is in foal. The vet wipes his arm and says he would not buy a pram yet.`,
 two:(n:string)=>tr`Two. Nobody cheers. A mare can feed one, and if both stay, ${n} will most likely lose them both.`,
 late:()=>tr`Two hearts, and four weeks. “It would have been easier the last time,” says the vet, and does not say it twice.`,
 pinch:()=>tr`One of them goes, today`,pinches:()=>tr`Two fingers and one second. He has done it a hundred times.`,
 pinchLate:()=>tr`One of them has to go`,pinchesLate:()=>tr`At this age it goes well as often as not.`,
 leave:()=>tr`Wait two weeks`,leaves:()=>tr`Sometimes one of them gives up by itself. Not often enough to like it.`,
 pinched:(n:string)=>tr`He turns away from the screen, nobody says anything, and it is over. One ring. ${n} has not even stopped chewing.`,
 lost:(n:string)=>tr`One goes, and the other does not want to stay alone. ${n} is empty. The fee is paid for the season, and she will be in season again soon.`,
 waited:()=>tr`The vet writes a date on the door, large, and underlines it.`,
 on:()=>tr`Good`,shut:()=>tr`Then we know`
}
export const heart={
 begins:(n:string)=>tr`Four weeks. The dark place has grown, and on its floor lies something the size of a bean.`,
 there:()=>tr`There. In the middle of the bean a dot goes on and off, two and a half times a second. It has no legs yet and is in a hurry already.`,
 gone:()=>tr`One ring. The other has given up by itself, and the vet breathes out before anybody else does. And in this one there is a dot that goes on and off.`,
 end:(n:string)=>tr`${n} has a heart too many. She shifts her weight and waits for the hay.`
}
export const sex={
 begins:()=>tr`A head, a back like a string of beads, and four legs that do not know where to go. All of it as long as your thumb and forefinger can span.`,
 asks:()=>tr`“I can see what it is,” says the vet. “Do you want to know?”`,
 yes:()=>tr`Tell me`,no:()=>tr`Not a word`,
 filly:()=>tr`“A filly.” He draws a circle round something on the screen that could be anything.`,
 colt:()=>tr`“A colt.” He draws a circle round something on the screen that could be anything.`,
 kept:()=>tr`He grins and switches it off. For ten months he will grin like that, and it means nothing.`,
 known:(filly:boolean)=>filly?tr`It is going to be a filly, says the vet.`:tr`It is going to be a colt, says the vet.`,
 unknown:()=>tr`The vet knows what it is. You did not want to.`
}
// --- The hand -----------------------------------------------------------------------------
export const hand={
 begins:(n:string)=>tr`Eight months. ${n} is as wide as she is good-natured.`,
 hint:{mouse:()=>tr`Low on the flank, in front of the stifle. Lay your hand there, hold the button, and keep still.`,touch:()=>tr`Low on the flank, in front of the stifle. Lay your finger there and keep still.`,keys:()=>tr`Low on the flank, in front of the stifle. Go there with the arrows, hold Space, and keep still.`,pad:()=>tr`Low on the flank, in front of the stifle. Go there with the stick, hold the trigger, and keep still.`},
 warm:()=>tr`Warm. Under it goes her breath, and under that nothing yet.`,
 moved:()=>tr`Not so much. Whoever lives in there waits until it is quiet.`,
 turns:()=>tr`Something large turns over.`,
 kick:()=>tr`There.`,
 again:()=>tr`And there. That was a foot, and it was meant for you.`,
 end:(n:string)=>tr`${n} looks round at you as if you had started it.`,
 failed:(n:string)=>tr`It is too dark in the box to see anything. But you do not need to see: something kicks against your hand, twice, and ${n} looks round.`,
 on:()=>tr`Leave her to her hay`,skip:()=>tr`Let her be`
}
// --- The nights ------------------------------------------------------------------------------
export const nights={
 title:(n:string)=>tr`Who sits up with ${n}?`,
 signs:(n:string)=>tr`The udder is full, there is wax on both teats, and since noon ${n} has not wanted anybody near her hay. It will be one of these nights, and it will be at two in the morning.`,
 // What she thinks of company at night. Whoever has groomed her knows it.
 proud:(n:string)=>tr`${n} likes to be alone with important things. Mares can wait with it until the yard is quiet, and she is one who would.`,
 dear:(n:string)=>tr`${n} calls when you go. On the last nights she has not wanted to let you out of the door.`,
 you:()=>tr`You do, in the straw`,youSays:()=>tr`With a blanket and a thermos. If you go to a show this week, nobody sits there.`,
 camera:()=>tr`A camera over the door`,cameraSays:(price:string)=>price?tr`${price}, and it stays. It wakes you wherever you are.`:tr`It hangs there already. It wakes you wherever you are.`,
 alone:()=>tr`Nobody. She knows how it is done`,aloneSays:()=>tr`Her mother had nobody either. In the morning you open the door and see.`,
 chosen:{you:(n:string)=>tr`You carry the camp bed over. ${n} looks at it, then at you, and goes on chewing.`,camera:(n:string)=>tr`A small red light over the door of ${n}. She has looked at it once, and that will do.`,alone:(n:string)=>tr`You turn the lamp low, tell ${n} good night and shut the door, not quite.`} as Record<'you'|'camera'|'alone',Line>,
 told:{you:()=>tr`You sit with her at night.`,camera:()=>tr`The camera watches over her at night.`,alone:()=>tr`At night she is left in peace.`} as Record<'you'|'camera'|'alone',()=>string>,
 good:()=>tr`Good night`
}
// --- The morning after --------------------------------------------------------------------------
export const morning={
 way:(n:string)=>tr`Two of them in the box of ${n}`,
 found:{1:(n:string)=>tr`Half past six. ${n} stands in the first sun with her nose down, and behind her there are four more legs. Dry, fed, and quite sure that it has always lived here.`,
  2:(n:string)=>tr`The groom rang at the wrong moment, between two classes. When you come home ${n} stands in the box with her nose down, and behind her there are four more legs.`,
  3:(n:string)=>tr`Six nights on the camp bed. On the seventh you went for coffee, eleven minutes there and back. ${n} looks at you over the door, very calm, and behind her there are four more legs.`} as Record<1|2|3,Line>,
 asks:(filly:boolean)=>filly?tr`What is she called?`:tr`What is he called?`,
 name:()=>tr`Name`,yes:()=>tr`That is the name`,later:()=>tr`Not yet`,
 named:(n:string)=>tr`${n}. The ears turn, as if it had been waiting for somebody to say so.`,
 missed:()=>tr`Its first night belongs to the two of them. Nobody saw it.`,
 done:()=>tr`Let them be`
}
// On the frame of the picture, where a machine writes such things.
export const machine={depth:(cm:number)=>tr`${cm} cm`,size:(mm:number)=>tr`${mm} mm`,left:()=>tr`LEFT`,right:()=>tr`RIGHT`,rate:(n:number)=>tr`${n} a minute`}
