// The Grand Prix of four grass shows, read off the plans that the builders put up beside the ring. The rail and what
// stands in the ring for good were laid over each other first (web/arena/real/, content/small.ts), then the middle of every
// fence was read and the way its arrow points. Fences closer than their distance rides are drawn a little too near on
// most plans, so that lay.ts moves them apart. Words as in measured.ts.
import type {Measured} from './measured'
export const grass:Record<string,Measured>={
 // Aachen, 6 July 2025, first round. Builder Frank Rothenberger. The plan is squeezed at the end of the gate, so
 // pond, box and hedges were used as marks.
 masters301:{rail:5.6,begin:[7,7],hands:'- RR RR LL LL LL RR RR LL LL -',at:[
  [48,-9.5,190.7],[41.7,27.3,190.7],[17.4,23.6,1.1],[23.8,-12.2,24.8],[28.1,-22.5,24.8],[31.7,-30.7,24.8],[20.7,-66.5,292.2],
  [-18.9,-29.7,194.6],[-22.2,-18,194.6],[-16.1,11.1,138.5],[-2.3,39.8,180],[-12.7,35,59.8],[8,25.5,59.8],[11.2,-14.7,324.8],
  [-3.1,-35.6,324.8],[-50.9,-31.7,180],[-50.9,0,180],[-50.9,10.7,180]]},
 // Calgary, 13 September 2026, first round. Builder Leopoldo Palacios, plan 1:800.
 masters302:{rail:4,begin:[12,7],hands:'LL RR RR - RR LL LL RR',at:[
  [2.9,32.4,126.5],[13.3,15.1,311.6],[-1.3,2.2,311.6],[-0.7,-18.6,208.8],[-13,4.7,208],[-17,12.3,208],[-41.6,-0.4,35.3],
  [-34.4,-31.6,2.5],[-34.1,-39.9,2],[-33.5,-56.7,2],[4.4,-83.1,107],[26.3,-76.4,107],[18.9,-72.7,194.3],[27.2,-45.5,141.2],
  [34.6,-36.3,141.2],[39.9,-30.1,138.5],[42.7,2.1,199.5]]},
 // Hamburg, 16 May 2026. Builders Olaf Petersen and Steffen Bühling.
 masters314:{rail:4,begin:[6.5,15],hands:'RR RR LL RR - LL RR RR LL',at:[
  [20.5,-23.6,131.2],[37.9,10.5,180],[9.7,15,353.5],[-8.3,-15.4,299.2],[-17.2,-20.3,299.2],[-37.5,-31.7,299.2],[-22.6,-37.7,196.8],
  [-28.6,-0.9,180],[-28.7,27.1,180],[6.8,35.6,42.4],[16,49.3,270],[-8.1,18.9,13.7],[-5.8,10.4,13.7],[-3.1,-1.2,13.7],
  [3.2,-27.4,13.7],[-8.8,-60.2,292.2],[-27.8,-68,292.2]]},
 // St. Gallen, 7 June 2026, first round. Builders Gérard Lachat and Reto Ruflin.
 masters316:{rail:3.2,begin:[10,8],hands:'LL RR - RR - LL - RR RR LL LL',at:[
  [-24.4,8.3,90],[18.4,-8.2,35.7],[52.7,-1.9,180],[52.7,31.5,180],[20.2,51.5,282.1],[5.7,48.3,282.1],[-5,46.1,282.1],
  [-37.8,26.9,311.1],[-35.2,42.3,44.2],[-18.8,25.5,44.2],[-11.1,-7.1,0],[6.9,-43,74],[3.4,-28.6,329.2],[-35.7,-30.7,205.9],
  [-48.6,-4.1,205.9],[-52.8,4.5,205.9],[-49.3,41.2,146.3]]}
}
