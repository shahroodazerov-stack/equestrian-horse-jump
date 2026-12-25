// How he goes off. The core tips the trunk up about the saddle, and at a big fence that puts the croup
// down to 1.20 m, with stifle and hock shut like those of a dog that sits. The forelegs of a real
// horse do not only leave the ground, they throw the forehand up from it: the withers never sink once they
// rise, and the croup stays a good hand higher over hind legs that are bent and not folded.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Metres that the trunk is higher than in the core. On the ground it follows the last stride, phase, and how far he
// is prepared: every one of them ends at 1 as he goes off, however far from the fence that is, so the flight takes
// over without a step. time is the seconds since then, below nought on the ground. It is over before the hind legs
// are long, or they would lose the ground too soon. Who says no is not prepared, and nothing of it is left.
export const rears=(ready:number,phase:number,time:number)=>time<0?.128*smooth((phase-.58)/.42)*smooth((ready-.35)/.55):(.128+.045*smooth(time/.055))*(1-smooth((time-.055)/.135))
// The neck comes up while the forelegs throw up the forehand, and goes ahead again as soon as the hind legs push:
// so it stays a hand's breadth over the line of his back, and he does not go off like a horse that rears. In radians, down.
const pushes=(ready:number,phase:number)=>smooth((phase-.50)/.50)*smooth((ready-.40)/.45)
export const stretches=(ready:number,phase:number,time:number)=>.235*(time<0?pushes(ready,phase):1-smooth(time/.19))
// How much of the neck that he carries between two fences is there: none from the push until he has landed, for over a
// fence he makes himself long, and all of it again when he canters on. landing: seconds since the forefeet touched.
export const carries=(ready:number,phase:number,air:boolean,landing:number)=>air?0:(1-pushes(ready,phase))*smooth((landing-.12)/.5)
