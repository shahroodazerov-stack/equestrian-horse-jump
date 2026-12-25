// How he goes off. The core tips the trunk up about the saddle, and at a big fence that puts the croup
// down to 1.20 m, with stifle and hock shut like those of a dog that sits. The forelegs of a real
// horse do not only leave the ground, they throw the forehand up from it: the withers never sink once they
// rise, and the croup stays a good hand higher over hind legs that are bent and not folded.
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// Metres that the trunk is higher than in the core. strides are those to the take-off, time the seconds since it.
// It is over before the hind legs are long, or they would lose the ground too soon.
export const rears=(strides:number,time:number)=>(.115*smooth((.32-strides)/.34)+.045*smooth(time/.055))*(1-smooth((time-.055)/.135))
