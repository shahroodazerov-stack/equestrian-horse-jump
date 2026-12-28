// Where the fences of a real course stood: the middle of each in metres of the game (x to the right of a
// rider who comes in, z towards the gate), and the way it was ridden, in degrees from the far end to the right.
// `rail` is how close to the boards the way goes, `begin` start and halt before the first fence. `hands` says round
// which hand one comes out of a fence and into the next line, L or R for both, where the plan has the way drawn in, and - where it goes straight on.
import {grass} from './measured-grass'
export type Measured={at:[x:number,z:number,degrees:number][],rail:number,begin:[number,number],hands?:string}
export const measured:Record<string,Measured>={...grass,
 // Paris, 2 December 2026, course by Gregory Bodo. Read off one photo of the ring taken during the class, see
 // arenas/real/paris/venue.md. Number blocks can be read at 1, 2, 5, 6, 7, 9, 10, 11 and 12A, the others
 // follow from the flags. The wall with the letters stood in the middle and was not part of the first round.
 masters332:{rail:2,begin:[7.5,6.5],at:[
  [1.3,5.3,231],[-10.4,36.9,166],[-.3,32,319],[-6,26.4,319],[-6.7,-6.0,17],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74],
  [6.3,18.8,354],[5.3,8.0,354],[3.9,-4.4,354],[-8.0,5.4,149],[-.6,18.1,153],[3,45.7,184],[-16.1,34.9,2],[-15.8,25.3,2],[-15.2,3.1,2]]},
 // The same fences in another order. They may have moved a little: there is time to carry them between two classes.
 gp332s:{rail:2,begin:[7.5,5],at:[[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74],[6.3,18.8,354],[5.3,7.6,354],[-8,5.4,149],[-.6,18.1,153],[3,45.7,184],[-16,25.3,2],[-15.2,3.1,2]]},
 gp332m:{rail:2,begin:[7.5,5],at:[[-15.2,3.1,182],[-15.8,25.3,182],[-16,34.6,182],[3,45.7,4],[-.6,18.1,333],[-8,5.4,329],[5.3,8,174],[6.3,18.8,174],[-10.4,36.9,346],[-6.7,-6,17],[13.1,10.3,183],[11.6,36.9,183]]},
 challenge332:{rail:2,begin:[8,6],at:[[-8,5.4,149],[-.6,18.1,153],[3,45.7,184],[-16.1,34.9,2],[-15.8,25.3,2],[-15.2,3.1,2],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74],[6.3,18.8,354],[5.3,8,354],[3.9,-4.4,354],[-10.4,36.9,166],[-.3,32,319],[-6,26.4,319]]},
 masters332s:{rail:2,begin:[7.5,6.5],at:[[1.3,5.3,231],[-10.4,36.9,166],[-.3,32,319],[-6.7,-6,17],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74],[6.3,18.8,354],[5.3,7.6,354]]},
 night332:{rail:2,begin:[7.5,5],at:[[13.1,10.3,183],[11.6,36.9,183],[-16,25.3,2],[-15.2,3.1,2],[8,20,176],[-9.6,36.9,2],[-8.6,10,2],[-.6,6,166]]},
 dash332:{rail:2,begin:[7.5,6.5],at:[[1.3,5.3,231],[-16,25.3,2],[-15.2,3.1,2],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74]]}
}
