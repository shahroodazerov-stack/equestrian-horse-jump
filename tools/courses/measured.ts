// Where the fences of a real course stood: the middle of each in metres of the game (x to the right of a
// rider who comes in, z towards the gate), and the way it was ridden, in degrees from the far end to the right.
// A place that nobody measured is null, and the fence goes where there is room for it.
// `rail` is how close to the boards the way goes, `begin` start and halt before the first fence. `hands` says round
// which hand one comes out of a fence and into the next line, L or R for both, where the plan has the way drawn in, and - where it goes straight on.
import {grass} from './measured-grass'
export type Measured={at:([x:number,z:number,degrees:number]|null)[],rail:number,begin:[number,number],hands?:string}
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
 dash332:{rail:2,begin:[7.5,6.5],at:[[1.3,5.3,231],[-16,25.3,2],[-15.2,3.1,2],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74]]},
 // La Baule, Grand Prix of 9 June 2024, course by Grégory Bodo. Off the map that was handed out, laid over the air photo with the pond, the two
 // liverpools and the boards as marks. The water jump is dug in and measured in the air photo itself.
 masters313:{rail:3,begin:[12,7],at:[
  [-24.2,-29.7,0],[-11.7,-26.3,215],[-6.1,2.3,128],[20.5,23.2,131],[10.7,32.1,359],[15.7,4.8,20],[18.7,-3,20],[21.1,-9.5,20],[5.1,-35.4,290],[17.6,-40.5,171],
  [9.8,-11.9,194],[-7.8,16.6,237],[4.4,46.4,71],[22.2,39.5,69],[33.7,7.4,0],[33.7,-2,0],[33.7,-25.8,0]]},
 // The same fences in another order, and the oxer that is only built for the jump-off of the Grand Prix first.
 gp313m:{rail:3,begin:[14,7],at:[
  [-20.7,9.1,0],[-24.2,-29.7,0],[17.6,-40.5,171],[9.8,-11.9,194],[10.7,32.1,179],[33.7,7.4,0],[33.7,-2,0],[33.7,-25.8,0],[-11.7,-26.3,215],[-6.1,2.3,128],
  [20.5,23.2,131],[15.7,4.8,20],[18.7,-3,20],[21.1,-9.5,20],[5.1,-35.4,290]]},
 // Rotterdam, Grand Prix of 25 June 2023, course by Quintin Maertens and Louis Konickx, off their plan. Its outline of the ring was laid
 // on that of the air photo, corner on corner, and lies within two metres of it everywhere.
 masters317:{rail:2.2,begin:[12,6],at:[
  [-28,11.4,79],[4.2,21.1,130],[-18.2,35.6,310],[-29,37.9,17],[-23.1,18.3,17],[-1.6,2.3,79],[10.1,.1,79],[19.2,-1.6,79],[26.1,29.4,229],[-5.8,32.5,297],[-29.5,20,297],
  [-26.9,49.1,100],[-.1,41.7,31],[14.5,18,31],[19.1,10.4,31],[40,28.5,182]]},
 // Nations Cup of 20 June 2025, course by Bart Vonck, off his plan in the same way.
 gp317m:{rail:2.2,begin:[10,6],at:[
  [16.2,22.2,306],[-20.9,13.8,257],[-8.6,33.9,42],[11.4,12.1,42],[20.7,35.1,232],[-6,44.8,270],[-27.3,43.2,272],[-24.4,21.6,92],[-11.1,22.4,92],[10,34.6,184],[30.8,15.2,326],
  [2.3,2.7,258],[-6.9,4.6,258],[-16,6.4,258],[-38.1,29,210]]}
}
