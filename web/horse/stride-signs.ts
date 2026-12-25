// How a stride looks from behind when he is ridden so or so: what goes up, what stays, what
// knocks. aids.ts says how much of each there is; here is what it does in the course of one stride of the
// canter. A rider reads this with his seat, the player with his eyes, so each of them is a movement
// and not a picture that stands still.
//  bound    collected: the forehand comes up like a wave that breaks. Withers and rider are carried up
//           over the moment in the air and hang there, the croup stays level under them.
//  knock    on the forehand: the pair runs on flat, hardly up and down, and with each forefoot that comes
//           down in front the rump is thrown up behind the saddle.
//  jolt     against the hand: a tight back does not swing. Each hind foot sends its blow up through the croup.
//  reach    flow: loin and hips close as both hind feet reach under him and open again to the end.
//  flick    the tail of a horse that is cross: once to one side, sharply, back, and a pause.
// Phase nought is the first hind foot. The first forefoot comes down with the second hind foot at .25, the
// leading one at .5, and from .85 on nothing touches the ground. All of it is a wave of the phase
// or of the clock and nothing is remembered.
import {clip} from '../mesh'
const {cos,PI}=Math,smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// A hill once in every stride with its top at this share of it, the narrower the higher the power.
const hill=(phase:number,top:number,power:number)=>(.5+.5*cos(phase-2*PI*top))**power
// The leading forefoot leaves the ground at .85. Before that a withers that rises pulls the leg out of him.
export const bound=(phase:number)=>hill(phase,.99,3.4)
export const knock=(phase:number)=>.55*hill(phase,.33,7)+hill(phase,.62,6)
export const jolt=(phase:number)=>hill(phase,.055,16)+.8*hill(phase,.31,16)
export const reach=(phase:number)=>cos(phase)
// Two strokes to a round, not alike and not evenly apart: a hard one, a short rest, a smaller one to the other side
// and then a longer rest. The muscle throws the dock over in a tenth of a second and takes it back in
// two; what hangs from it comes by itself and late (tail-ropes.ts). side is where it goes, -1 to 1, open how far the
// ends fly apart behind it, still how quiet he holds it between two strokes.
const stroke=(t:number,at:number)=>{const x=t-at;return smooth(x/.09)*(1-smooth((x-.12)/.13))-.30*smooth((x-.20)/.10)*(1-smooth((x-.32)/.16))}
export function flick(t:number){
 const long=1.46,n=Math.floor(t/long),x=t-n*long,odd=Math.sin(n*12.9898+4.1)*43758.5453,late=.10*(odd-Math.floor(odd)),way=(n&1)?-1:1
 const one=stroke(x,.05),two=stroke(x,.72+late)
 const fly=(at:number)=>smooth((x-at-.05)/.12)*(1-smooth((x-at-.30)/.26))
 return {side:way*(one-.80*two),open:Math.max(fly(.05),.8*fly(.72+late)),lift:Math.max(0,one)+.8*Math.max(0,two)}
}
