// How he goes off. The core tips the trunk up about the saddle, and at a big fence that puts the croup
// down to 1.20 m, with stifle and hock shut like those of a dog that sits. The forelegs of a real
// horse do not only leave the ground, they throw the forehand up from it: the withers never sink once they
// rise, and the croup stays a good hand higher over hind legs that are bent and not folded.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Metres that the trunk is higher than in the core. On the ground it follows the last stride, phase, and how far he
// is prepared: every one of them ends at 1 as he goes off, however far from the fence that is, so the flight takes
// over without a step. time is the seconds since then, below nought on the ground. It is over before the hind legs
// are long, or they would lose the ground too soon.
// Who does not go off after all, because he says no or takes another short stride, comes down again over the beginning of the
// next one: the croup fell by 21 cm from one picture to the next.
const last=(phase:number,from:number)=>smooth((phase-from)/(1-from))+1-smooth(phase/.30)
// The stride of the core stands still from the tick on in which he goes off. The wave that it sends through his back does not: it runs out.
// Shares of a stride, rate: strides a second.
export const coasts=(rate:number,time:number)=>time<0?0:rate*.03*(1-Math.exp(-time/.03))
// In the air the core lets go of the preparation in a fifth of a second at most. This is what it was as he went off, ready is
// the state in the air. Once that is at nought nobody can tell any more: whatever hangs on it has to be over by then.
// Who goes off half ready was still getting ready in the tick before, by five of these a second. That runs out as well: his withers were on their
// way up by 5 mm a tick and in the next one on their way down by 9, and the nose turned with them by 2 degrees.
export const was=(ready:number,time:number)=>ready>0?Math.min(1,ready+5*(time+1/120)+.10*(1-Math.exp(-Math.max(0,time+1/120)/.02))):0
// Share that is left of it at time seconds: it goes from `from` on and is over at `to`, or earlier if the core has let go before. A
// horse that went off a little unready lost 1.5 cm of his forehand in one tick. The less time there is, the earlier it begins.
export function ebbs(ready:number,time:number,to:number,from=0){
 const end=Math.min(to,time+ready/5),begins=Math.min(from,.4*end)
 return ready>0?1-smooth((time-begins)/Math.max(1e-4,end-begins)):0
}
// In a short, quick last stride it begins earlier, or withers and head would be thrown up and stopped again within a tenth of a second.
// Shares of a stride, rate: strides a second.
const earlier=(rate:number)=>.25*Math.max(0,Math.min(1.2,rate-3.3))
// To the second fence of a double the core tips him up ever faster, and at .131 it goes over into the slower turn of the flight within
// one tick: his head was stopped by 11 mm there. He leans into it a little and lets go of it again in the air. Radians down in front.
export const leans=(pitch:number,time:number)=>.005*smooth((pitch-.09)/.04)*(1-smooth(time/.12))
// One more short, quick stride before the fence takes half the time of the others, and the core lets the trunk down as far in it as in a
// long one: up again he was thrown by 25 cm within a tenth of a second. Metres of that which he keeps. height: of the trunk in the core.
const hurries=(rate:number)=>smooth((rate-3)/1.2)
export const crouches=(height:number,phase:number,rate:number)=>height<0?.4*height*height/(.06-height)*hurries(rate)*(1-smooth((phase-.55)/.35)):0
export const rears=(ready:number,phase:number,time:number,rate=3)=>time<0?.128*last(phase,.58-earlier(rate))*smooth((ready-.35)/.55):.128*smooth((was(ready,time)-.35)/.55)*ebbs(ready,time,.19,.055)+.085*smooth(time/.095)*(1-smooth((time-.055)/.135))
// He sits down before he goes: from behind that is the only thing of the last stride that one sees. The quarters come down early, as the hind
// feet reach under him, wait there until both stand, and come up with the push, so that it has a way to go. In the core they are high until
// then and drop within a tenth of a second, and at the bottom of that he needs less of it. A gallop has no time for it, and is low anyway. 0 to
// 1, time below nought on the ground, speed in metres a second.
const sunk=(ready:number)=>smooth((ready-.48)/.38)-.46*smooth((ready-.70)/.30)
export const squats=(ready:number,time:number,speed:number)=>(1-smooth((speed-6)/2))*(time<0?sunk(ready):sunk(was(ready,time))*ebbs(ready,time,.17,.025))
// The neck comes up while the forelegs throw up the forehand, and goes ahead again as soon as the hind legs push:
// so it stays a hand's breadth over the line of his back, and he does not go off like a horse that rears. In radians, down.
const pushes=(ready:number,phase:number,rate=3)=>last(phase,.50-.5*earlier(rate))*smooth((ready-.40)/.45)
export const stretches=(ready:number,phase:number,time:number,rate=3)=>.20*(time<0?pushes(ready,phase,rate):went(ready,time))
// How much of all that there was as he went off. Now and then he goes off without having got ready at all, and then there is nothing
// to let go of: croup and head fell by 5 cm in that tick.
const went=(ready:number,time:number)=>smooth((was(ready,time)-.40)/.45)*ebbs(ready,time,.19)
// A horse that is strung out or runs on the forehand goes with a low neck. He cannot leave the ground like that: as he gets ready he takes
// it up, and most of what the reins and his balance took off it since `neck` comes back. Behind the first fence of a double he went to the
// second with his neck as low as his back.
export function raises(m:{neck:number},neck:number,ready:number,time:number){
 if(m.neck<neck)m.neck+=(neck-m.neck)*.75*(time<0?smooth((ready-.10)/.75):smooth((was(ready,time)-.10)/.75)*ebbs(ready,time,.20,.08))
}
// Now and then he gets ready, and then one more short stride fits in after all. The core tips his forehand up by .8 degrees a tick while he gets
// ready and down again just as fast, until nothing is left: head and croup turned round by 2 cm from one tick to the next. Radians that he stands
// higher in front than that, ticks after he let go: he comes over the top and down in one bow. ready: how far he had got.
const TIPS=.0142,LASTS=20
export function settles(ready:number,ticks:number){
 const u=ticks/LASTS,top=TIPS*24*Math.min(.5,ready);if(u<=0||u>=1)return 0
 return top*(1+2*u)*(1-u)**2+TIPS*LASTS*u*(1-u)**2-Math.max(0,top-TIPS*ticks)
}
// How much of the neck that he carries between two fences is there: none from the push until he has landed, for over a
// fence he makes himself long, and all of it again when he canters on. landing: seconds since the forefeet touched.
export const carries=(ready:number,phase:number,air:boolean,landing:number,time=Infinity)=>air?1-smooth(time/.19)-went(ready,time):(1-pushes(ready,phase))*smooth((landing-.12)/.5)
// How much of the push is there in his neck. At eight metres a second he reaches with it, low and long, and for the jump he takes most of that back.
export const ups=(ready:number,phase:number,air:boolean,time:number)=>air?went(ready,time):pushes(ready,phase)
// Metres that the trunk is higher on top of that in a steep jump, close under the fence and out of a slow canter: the
// more he stands up in front, the farther the croup would go down behind the saddle, and he would sit after all.
export const keeps=(pitch:number,time:number)=>time<0?0:.14*smooth((pitch-.26)/.24)*smooth(time/.10)*(1-smooth((time-.17)/.20))
// Radians that the neck gives way when it stands too steep against the ground for a jump: from 43 degrees on less and
// less of it is let through, and 54 it never reaches. stands: the angle that it would have.
const free=.88,room=.17
export function bows(stands:number,ready:number,air:boolean,time:number){
 const over=stands-free,got=smooth(((air?was(ready,time):ready)-.25)/.55),w=air?Math.max(got,smooth(time/.12))*(1-smooth((time-.10)/.30)):got
 return over>0?w*(over-room*Math.tanh(over/room)):0
}
