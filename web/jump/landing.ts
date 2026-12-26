// How he comes down. The riding core has the path of the body and the four hooves on the ground;
// between the fence and the first stride away the picture makes of it what one sees when half a
// ton lands on one leg and then on the other.
//
//  the reach   over the rail the forelegs are folded under the chest. They open forward, like a
//       hand that wants to catch something, and swing back again just before they touch, so that
//       the hoof hardly moves over the ground when it arrives. A leg that only drops, straight
//       under the shoulder, is the undercarriage of an aeroplane.
//  the stand   first the trailing one, nearly upright, then the leading one half a metre farther
//       on. For a moment both stand like an A under him.
//  the prop    a foreleg that carries does not bend in the knee. It gives in the fetlock, in the
//       elbow, and between blade and ribs. So the trunk is still high when the first hoof is
//       down, and sinks over the next tenth of a second.
// Pure functions of the time from the first touch, in seconds: below nought he is in the air.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
// From this riding on the forefeet of a landing come down one after the other without a jump.
export const since=25
// The second foot arrives this much later than the first. The core sets it down after two or three hundredths of
// a second already, and in a slow film both are one blow. A real horse has the trunk on the first leg alone for a moment.
export const AFTER=.052
const TOLD=.022
// And begins to leave it behind under him a little before that.
const GLIDES=.018
// So its print, its sound and the sand it throws are due this many seconds after the step of the core.
export const LATER=AFTER-TOLD
// Metres that the leading foot stands farther on than the core has it.
const APART=.20
// Seconds before the touch in which the leg opens forward and comes back.
const OPENS=.30
// Up at a third of the way, back at the end as fast as the ground comes along under him.
const swing=(u:number)=>u<=0||u>=1?0:6.75*u*(1-u)**2
// How long a forefoot of a landing stands, by the metres that the core lets him go over it.
const stands=(speed:number)=>TOLD+.92/Math.max(3.5,speed)
// How much this forefoot is the leading one, 0 to 1. ahead is how far it is in front of the other one. The
// lead counts on the ground. In the air a horse can choose the other one for the next bend, and the lead only
// says so when he has landed. But the legs know earlier: up to a fifth of a second before the touch
// they come down side by side, and then the core lets the leading one fall behind less.
export const leads=(air:boolean,lead:number,side:number,ahead:number)=>air?smooth(.5+ahead/.10):Number(side*lead>0)
// How far this forefoot is in front of the print of the first one, landing seconds after that touched. The core puts the first one down there.
// speed is the mean since then: the water slows him down bit by bit from riding 32 on (braked in life.ts), and with the speed of the moment the
// leading foot slid on by 10 cm. Before that it took all of it in the first tick.
export const apart=(x:number,speed:number,landing:number)=>x+speed*landing-.699
// Seconds from the touch, below nought in the air, on the clock of the riding core: it puts the first foot down in a whole tick, up to a hundredth
// of a second after it reached the ground. On the clock of the fall the hoof stood still under him for that one tick, and slid on by 5 cm.
export const told=(tick:number,incoming:number)=>(tick-Math.ceil(tick-120*incoming-.0005))/120
// Metres forward for this forefoot. time counts from the touch of the first one, speed in metres a second,
// leading as above. foot is the height of the leading one in the core once the first one stands. In one landing out of four
// the core sets it down two ticks later and nine centimetres farther on, and says so only then: it goes on evenly to that place.
// ahead: metres that the core has this foot in front of the print of the first one (apart). Once in two hundred landings, at full speed on another
// lead than he took off, it puts it down 45 cm farther on by itself: then the picture adds less, or he would stand with his forelegs spread.
export function reaches(time:number,speed:number,leading:number,foot=0,ahead=0){
 if(time<=-OPENS-TOLD||time>.6)return 0
 const left=leading*GLIDES-time
 // Where the core has it down already it only sinks. As fast back as he goes forward, so that the hoof is put down and not pushed along.
 const far=OPENS/6.75*Math.min(6.9,Math.max(3.5,speed))*.92
 // Lifted again it goes forward, three centimetres for each one up.
 // Off the ground again it swings past that place in any case. Counted there, the picture dropped what it had put on in two ticks of the swing.
 const wide=Math.max(0,ahead-3*foot*ramp(time,.06,.10)-.26),spared=wide*wide/(wide+.09)*(1-ramp(time,stands(speed),stands(speed)+.05))
 const stays=leading*Math.max(0,APART*ramp(time,-.24,-.02)-spared)*(1-ramp(time,stands(speed),stands(speed)+.13))
 const still=time>=0&&time<.06?.65*leading*Math.min(foot,.15)*ramp(time,0,.025):0
 return Math.max(far*swing(left/OPENS),still)+stays
}
// The ground under a forefoot that the picture has put way metres farther on than the core, from x: how high it lies there, and how much it has
// risen. A slope rises, and the foot with it. The edge of a step does not: it runs past under a hoof that is already over the top, and
// with it the hoof was thrown up by ten centimetres and down again in two ticks. So it counts as far as the whole way and its end rise alike.
export function onto(ground:(x:number)=>number,x:number,way:number){
 const there=ground(x+way),all=there-ground(x),end=way<.01?all:(there-ground(x+way-.08))/.08*way
 const rise=all*end>0?Math.sign(all)*Math.min(Math.abs(all),Math.abs(end)):0,step=ramp(Math.abs(rise)/(way+.05),.18,.36)
 return {under:there-rise*(1-step),rise:rise*(1-step)}
}
// Metres that the second foot is still higher than the core has it: it comes down as fast as he falls, and to the same place.
// foot is the height in the core, seconds the length of the whole jump.
export function late(time:number,foot:number,seconds:number,leading:number){
 if(!leading||time<=-.16||time>=AFTER)return 0
 return leading*ramp(time,-.16,-.015)*Math.max(0,3.9*seconds*(AFTER-time)-foot)
}
// How far the knee is locked, 0 to 1. high is the height of the hoof. It opens before the hoof is lifted, which comes later in a slow
// landing and sooner for the first foot than for the leading one: still locked, it was thrown forward by 11 cm in the tick of the lift. It opens
// over the first fourteen centimetres of the way up: he is low over that leg by then, and within seven the knee folded in two ticks.
export function props(time:number,high:number,leading:number,speed=5){
 // At a gallop it stands so short that the knee was open by twenty degrees while the hoof still carried.
 const until=stands(speed)-(1-leading)*.22/Math.max(3.5,speed),fast=ramp(speed,7,8.8),end=until+.04+.02*fast
 if(time<-.12||time>end)return 0
 const left=leading*AFTER-time
 return (left>0?1-ramp(left,.01,.10):1-ramp(high,.004,.14))*(1-ramp(time,until-.03+.03*fast,end))
}
// Metres by which the trunk is still higher than the core has it: it leans on two straight legs.
// size is how big the jump was, 0 to 1.
// Only until the second foot stands too: held up for a tenth of a second longer the withers stopped at 1.68 m, as high as at the top of a stride, and both forelegs
// stood like columns under a horse that weighed nothing (found by the critic).
// It comes with the last sixth of a second of the flight: begun later, it stopped his fall in the air, with five times his weight and before a foot was on the ground.
export const holds=(time:number,size:number)=>(.075+.05*size)*ramp(time,-.16,.08)*(1-ramp(time,.03,.17))
// How deep he goes into the two forelegs, 0 to 1: the chest drops between the shoulder blades and the elbows close, while knee and hoof stay. Deepest an eighth of a
// second after the touch, 23 cm below where he was in it. He comes up again as the hind feet take over.
export const loads=(time:number,size:number)=>size*ramp(time,.02,.14)*(1-ramp(time,.12,.29))
// The load goes from foot to foot and he sways after it: ribs first over the trailing forefoot, then over the leading one, half a stride later the hips in the same order.
// Above nought to the side of his lead. This is what one sees of it from behind.
const push=(t:number,up:number,down:number)=>ramp(t,0,up)*(1-ramp(t,up,up+down))
export const sways=(time:number,size:number)=>({ribs:size*(.055*push(time-.05,.075,.13)-.045*push(time,.05,.07)),hips:size*.06*(push(time-.26,.09,.17)-push(time-.16,.08,.11)),over:size*.025*push(time-.05,.13,.38)})
// The first stride away is lower than the ones after it: he has not got his balance back. Metres.
export const low=(time:number,size:number)=>.045*size*push(time-.34,.19,.29)
// He touches between two ticks, and the clock of the ground starts at nought in the one after: up to a
// hundredth of a second would be lived twice, and trunk and hooves would hesitate. Here is what that clock lacks, from
// the tick of the take-off, that of the landing and the seconds of the flight.
export const slack=(off:number,land:number,seconds:number)=>Math.min(1/120,Math.max(0,(land-off)/120-seconds))
// And the core lets the trunk stand still for that long, in the middle of tipping forward: for one picture the croup
// fell by 25 mm instead of 9 and the head hung in the air. Radians that he tips farther, below nought, until he is caught.
// lacks: what the clock lacks. since: seconds since the tick of the landing. speed: a slow, steep jump turns quicker.
export const tips=(lacks:number,since:number,speed:number)=>-lacks*(.85+.15*Math.max(0,5.7-speed))*(1-ramp(since,0,.24))
// In water the core takes three metres a second from him in the tick in which he lands. What his neck, his face and his back do goes by
// how fast he is, and they all changed at once: the nose jumped by 25 mm. Metres a second by which he still looks faster, a third of a second long.
export const runsOut=(speed:number,flew:number,landing:number)=>Math.max(0,flew-speed)*(1-ramp(landing,0,.34))
// The leading forefoot of a landing leaves the ground again after a tenth of a second and has an eighth of one for its way forward, half of what a stride has.
// Lifted as high as in a stride the knee was thrown up and stopped dead. He swings it through low there: the share of the lift that he saves.
export const lowAway=(time:number)=>.6*ramp(time,.03,.09)*(1-ramp(time,.30,.42))
