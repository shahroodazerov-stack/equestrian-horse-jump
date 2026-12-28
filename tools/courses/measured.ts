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
// `rail` is how close to the boards the way goes, `begin` start and halt before the first fence.
// `hands` says which way he turns to the second line and to each one after it, L or R, where the plan shows it.
export type Measured={hands?:string,at:[x:number,z:number,degrees:number][],rail:number,begin:[number,number]}
export const measured:Record<string,Measured>={
 dash332:{rail:2,begin:[7.5,6.5],at:[[1.3,5.3,231],[-16,25.3,2],[-15.2,3.1,2],[13.1,10.3,183],[11.6,36.9,183],[-4,40.9,74]]},
 // Geneva, 10 to 13 December 2026, read off the drawings of the plans the course builders published for each
 // class: where the poles are drawn, on a ring of 55 by 95 m. See arenas/real/geneva/venue.md.
 masters308:{hands:'RLLRRLLRRL',rail:2.4,begin:[7.5,6],at:[[.5,31.3,335],[14.6,-.5,66],[2.4,-27.4,255],[-13.1,-23.1,255],[-16.7,8.2,151],[-12.9,15.5,151],[-4.8,41.6,174],[-15.4,33.9,48],[1.1,19,48],
  [8,-4.7,0],[8.2,-15.9,0],[-10.8,.7,111],[10.9,24.3,160],[14,32.6,160],[17.3,41.9,160],[9.7,40.1,69],[20.5,11,355],[18.3,-14.9,355]]},
 gp308s:{hands:'LLRRRRLLLR',rail:2.4,begin:[7,5],at:[[-14.5,26,180],[4.5,54.2,110],[.3,43.8,220],[-21.5,30.2,0],[-21.5,17.7,0],[-19.3,-11.2,15],[7.4,-1.3,180],[.2,32.1,220],[22.3,34.4,0],[22.7,9.9,0],[22.7,1.3,0],[-3.5,-22.2,285],[-9.7,10.9,110],[13.1,40.2,165]]},
 gp308m:{hands:'LRRLLLRRR',rail:2.4,begin:[7,5],at:[[-21.6,2.9,177],[9.4,23.4,90],[10,48.3,261],[-10.6,51.5,261],[-7.1,43,165],[18.2,40.1,8],[19.4,31.5,8],[21.1,18.4,8],[13.5,-14.4,308],[-.3,-25.7,308],[-14.7,-2.2,138],[1.1,28.9,175],[1.8,37.3,175],[-20,39.4,357],[-8.3,14.8,55],[14.7,-1.2,55]]},
 challenge308:{hands:'RLLLRLRRL',rail:2.4,begin:[7,5],at:[[20.1,-3.7,180],[-3.9,28.3,258],[-.7,52.2,80],[11.2,50.1,80],[24.1,19.5,0],[6.7,17.9,154],[16.3,37.6,154],[-13.3,40.4,0],[-16.9,10.6,350],[-20.3,-7,350],[-2.1,-25.1,110],[5.7,-22.2,110],[13.7,-19.3,110],[10.9,7.5,259],[-9,20.5,217]]},
 masters308s:{hands:'LRLLLRR',rail:2.4,begin:[7,5],at:[[-23.4,34.6,180],[-5.8,34.2,332],[8.4,5.1,75],[8.1,-25.9,292],[-17.7,-4.9,174],[-16.5,7.3,174],[-13.4,41.2,174],[11.1,24.3,331],[24,20.2,180],[5.6,51.1,248]]},
 dash308:{hands:'RLR',rail:2.4,begin:[7,5],at:[[4.5,45,210],[-11.9,28.6,46],[8.2,6.8,46],[14.2,.9,46],[13.6,-10.7,145],[24.2,25,180]]},
 // Doha, 18 to 21 February 2026, off the plans of Uliano Vezzani, on a ring of 80 by 120 m. They are drawings and no
 // pictures of drawings: where the feet of every wing stand can be read out of the file to the centimetre.
 masters307:{hands:'RLLRRRLLR',rail:2.4,begin:[7,5],at:[[-35.5,18.8,0],[-35.5,-11.3,0],[-12,-32.7,102],[-11.9,-49.7,250],[-23.8,-14.2,135],[-1.9,10.4,139],[4.4,17.6,139],[13.1,27.6,139],[-4,54.3,270],[-22.6,21.2,20],[-1,-7.2,55],[5.3,-11.6,55],[24.8,-28,40],[2.4,-39,144],[20.6,-15.6,148],[27,26.6,180]]},
 gp307s:{hands:'LLRLLRRL',rail:2.4,begin:[7,5],at:[[-15.7,-48.6,240],[-35.5,-12.5,180],[-14,19.9,128],[-22.1,20.9,50],[-10.4,-9,5],[-8.6,-30.5,4],[-8,-38.6,4],[-14.7,-24.7,95],[13,-21.7,98],[34.6,8.3,175],[35.6,19.8,175],[36.4,28.8,175],[11.9,40.8,290],[-16.8,32.5,290],[-9.5,52.3,90],[13,52.3,90]]},
 gp307m:{hands:'RLLRRRLLR',rail:2.4,begin:[7,5],at:[[27.5,-30,183],[14.7,7.3,225],[35,12.3,0],[8.5,-20.7,280],[16.3,-32.5,150],[10.4,-5.9,221],[4.9,0.5,221],[-16.6,17.2,240],[-8.8,44.8,100],[10.6,48.3,100],[14.7,19.4,315],[-8.5,-4.4,316],[-16,-12.2,316],[-22,-18.4,316],[-14,-46.7,75],[13.8,-51.1,75]]},
 challenge307:{hands:'LRRRLLRRRL',rail:2.4,begin:[7,5],at:[[-14.1,-51.7,255],[-22.5,-20.1,160],[-10.9,16.8,164],[-37,20,0],[-23,-5.1,55],[5.6,-25.2,54],[-7.2,-31.7,178],[0.2,-4.6,150],[6,5.3,150],[-0.3,39.8,235],[-7.6,44.9,235],[-16.5,24.8,90],[15.8,33.1,120],[36,8.7,0]]},
 masters307s:{hands:'LRRRLRRRL',rail:2.4,begin:[7,5],at:[[-35,-13.8,180],[-35,19.5,180],[-12.6,30.4,30],[9.6,10.8,74],[8.4,28.9,305],[-2,-5.4,0],[-4.2,-34,345],[-6.4,-42.2,345],[-17.8,-26.3,99],[9.8,-17.6,120],[30.5,16.5,162],[33,24.3,162],[20.3,18.8,30],[31,-9.8,15]]},
 dash307:{hands:'RLRRRL',rail:2.4,begin:[7,5],at:[[-35.5,18.8,0],[-15.7,-15,45],[-23.8,-14.2,135],[4.4,17.6,139],[-10.5,27.3,345],[-1,-7.2,55],[5.3,-11.6,55],[-11.9,-49.7,250]]}
}
