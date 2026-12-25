// How a hoof arrives in the canter and the gallop. The riding core swings it forward with the horse and holds it there until it
// touches: so it comes down with his full speed over the ground, and stands still in the next tick. At every single
// footfall fetlock, knee and hock changed their way by six centimetres from one hundred-and-twentieth to the next, and one saw a leg that is put
// down like a post. A horse draws the hoof back in the last moment before it touches, so that the ground takes it over
// gently, and what is left of the speed lets it slide into its print: five centimetres in a canter, up to eight at a gallop.
// The print stays where the core has it. Only the way there is different.
import {clip} from '../mesh'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Metres that he touches short of his print, for each metre a second.
const SHORT=.0082
// Metres that the hoof is still behind the place of the core. x is where it is, .699 under the shoulder and -.80 under the hip, high its height
// over the ground, stood the ticks since it touched, below nought while it swings. flew: ticks since the take-off, below nought on the ground. The hind foot that
// comes down when he is in the air already is drawn back by the core itself, faster than the ground goes. The faster he goes the higher up it begins.
export function arrives(fore:boolean,x:number,high:number,speed:number,stood:number,flew=-1,gallop=0){
 // Where it touched, or where it is now: a hoof that comes down under him, late in a change of lead, stands where the core puts it.
 const from=x+Math.max(0,stood)*speed/120,all=SHORT*Math.min(9,speed)*smooth(fore?(from-.62)/.25:(from+.86)/.30),top=fore?.09+.03*gallop:.12+.04*gallop
 if(stood>=0)return flew>stood+.5?0:all*(1-clip(stood/(7+gallop)))**2
 return high>=top?0:all*(1-clip(flew/3))*(1-Math.max(0,high)/top)**2
}
// He changes his lead just as a hind foot is about to touch. The core takes that foot up again and swings it on, and draws the other one, that was
// on its way forward, back to the ground: both turned round within three ticks, and the hocks with them. For a twelfth of a second each goes on
// a little the way that it was going. Metres ahead of where the core has it, since: ticks since the change, about: whether it is the foot that was coming down.
const LONG=9
export const carriesOn=(about:boolean,speed:number,since:number)=>since<=0||since>=LONG?0:(about?-.0075:.0055)*Math.min(8,speed)*since*(1-since/LONG)**2
