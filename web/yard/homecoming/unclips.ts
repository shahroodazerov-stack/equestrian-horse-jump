// The rope comes off where he belongs and not before: he stands in his box and looks at you, one hand goes up along
// the rope to the snap under his chin and opens it, and what was fast to him lies in that hand. Then he shakes his head.
// No picture in here, only what happens when.
import {clip} from '../../mesh'
import {ease} from '../loose'

const {PI,sin,min}=Math
// Seconds since you stand there with him.
export const undoing={goes:.55,there:1.30,click:1.62,shakes:1.84,down:2.75,gone:3.05} as const
// `grip`: how far the hand has come to the snap. `draws`: how far it has come back with it. `press`: the thumb on the
// slide. `gone`: how far both hands have sunk out of the picture.
export function unclips(u:number){
 const k=undoing
 return {grip:ease((u-k.goes)/(k.there-k.goes)),press:ease((u-k.there)/.16)*(1-ease((u-k.click-.05)/.25)),off:u>=k.click,draws:ease((u-k.click-.10)/.75),gone:ease((u-k.down+.75)/.85)}
}
// Three and a half times from side to side with loose ears, as they all do when nothing hangs there any more.
export function headshake(u:number){
 const long=.95,on=ease(u/.16)*(1-ease((u-long+.42)/.42)),wave=(late:number)=>sin(2*PI*3.7*u-late)*on
 return {bend:[-.06*on,.10*wave(.7),.44*wave(0),.12*on,0] as [number,number,number,number,number],on:min(1,clip(on))}
}
