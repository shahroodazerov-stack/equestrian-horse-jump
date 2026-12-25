// What his ears do between take-off and landing. Everything else that he hears and feels is taken off there and comes back
// afterwards (free in reactions.ts), and for a second and a half they stood forward like glass, in the one moment in which a lens looks at him from
// in front. In photographs they are never alike twice: out and back while he pushes, on the landing as soon as he sees it, and as
// often as not one of them with his rider. They go back once more while the forelegs take the weight, then one is ahead
// at the next fence and the other still behind.
// By eye, from photographs. A function of time and of which fence it is, so a replay shows the same horse.
import {clip} from '../mesh'
import {bell} from './reactions'
import type {Mood} from './reactions'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+5.3)*43758.5453;return x-Math.floor(x)}
export const since=26
// fence is any number that belongs to this jump, high how high it is in metres, seed the horse and pricks his style (-1 to 1).
export type Jump={fence:number,seed:number,high:number,pricks:number}
const dice=({fence,seed,high}:Jump)=>({own:die(seed+.7,fence)>.5?1:0,b:die(fence+2.1,seed),c:die(seed*1.7+fence,9.2),effort:clip(.55+.45*(high-.8)/.7)})
// land is how long since he touched down in seconds, below nought until he does. The ear that listens to the rider goes
// first, and only out to the side: both of them flat is a horse who is angry (tests/horse/aids.test.ts).
function bears(m:Mood,land:number,o:Jump){
 const {own,effort}=dice(o)
 for(const i of [0,1]){const listens=i===own?1:0;m.ears[i]+=bell(land+.06-.03*listens,.10,.12+.08*effort,.22)*Math.min(0,(listens?-.44:-(.55+.38*effort)*(1-.2*o.pricks))-m.ears[i])}
}
// up is how long he has been in the air, land how long until he comes down, below nought.
export function earsOver(m:Mood,up:number,land:number,o:Jump){
 const {own,b,c,effort}=dice(o),push=bell(up,.10,.03+.04*b,.15),sees=smooth((up-.15)/.15)*(1-smooth((land+.13)/.13))
 for(const i of [0,1]){
  m.ears[i]+=push*(-(.45+.30*effort)*(1-.35*o.pricks)-(i?.10:0)*b-m.ears[i])
  // In two jumps out of five one of them stays with the rider.
  m.ears[i]+=sees*((i===own&&c<.4?-.35-.2*b:.62+.25*o.pricks+.1*b)-m.ears[i])
 }
 bears(m,land,o)
}
// On the ground again. w is one, and goes to nought where he is off again before it is over.
export function earsAfter(m:Mood,land:number,o:Jump,w=1){
 if(land>1.6||!w)return
 const {own,b,c}=dice(o),was=[...m.ears],behind=smooth((land-.20)/.14)*(1-smooth((land-.75-.5*b)/.30))*(c<.85?1:.3),ahead=smooth((land-.24)/.12)*(1-smooth((land-.95)/.45))
 // Whose rider fell into his mouth there has both ears back and his mouth open, and keeps them so.
 const calm=1-smooth((m.jaw-.20)/.35)
 for(const i of [0,1])m.ears[i]+=i===own?behind*Math.min(0,-.52-.15*b+.2*o.pricks-m.ears[i]):calm*ahead*(.70+.15*o.pricks-m.ears[i])
 bears(m,land,o);for(const i of [0,1])m.ears[i]=was[i]+w*(m.ears[i]-was[i])
}
