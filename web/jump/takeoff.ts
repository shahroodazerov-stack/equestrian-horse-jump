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
export const rears=(ready:number,phase:number,time:number)=>time<0?.115*smooth((phase-.58)/.42)*smooth((ready-.35)/.55):(.115+.045*smooth(time/.055))*(1-smooth((time-.055)/.135))
