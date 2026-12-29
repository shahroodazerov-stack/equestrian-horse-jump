// Pots that a real show puts elsewhere than at its fences: along the boards, beside the gate, round the clock. They
// are the plants of the florist of the place (fence-plants.ts, by role) and go into the same two meshes, so they cost
// no draw of their own. Per site: role, the place, how large, and how far inside the boards; without the last it
// stands exactly where it says.
import type {Course} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import type {Foot,Plant,Role} from '../fence-feet'
import {lot} from '../lived'
import {bedding} from '../shanghai-sand'
import {edge} from './ringside'
import {roomFor} from './room'
import {realCourse} from './stage'
type Row=readonly [role:Role,x:number,z:number,size:number,by?:number,up?:number,yaw?:number,load?:number]
const rows:Record<number,readonly Row[]>={
 // Aachen: begonias and ferns in threes at the foot of the boards under the main stand, two dark pots with tall leaves where one rides in.
 1:[
  ['tall',45.2,59,1.05,.62],['mass',44.0,59,1.1,.6],['tall',57.4,59,1.0,.62],['mass',58.6,59,1.05,.6],
  ['mass',32.4,60,1.0,.52],['low',31.2,60,1.35,.42],['filler',33.6,60,1.0,.44],['low',11.3,60,1.4,.42],['mass',10.2,60,1.05,.5],['filler',9.0,60,.95,.46],
  ['mass',-9.8,60,1.0,.52],['low',-11.0,60,1.3,.42],['filler',-31.2,60,1.05,.44],['mass',-32.3,60,1.1,.52],['low',-33.6,60,1.4,.42],['mass',-51.4,60,1.0,.5],['filler',-52.5,60,.9,.46],
  // Long troughs hang on the front of the white stand between its stairs, green with a little red and white in it.
  ...Array.from({length:54},(_,i):Row=>[i%5===3?'mass':i%2?'low':'filler',72.04,21-54+10.8*(1+Math.floor(i/6))+(i%6-2.5)*1.08,i%5===3?.86:1.12,undefined,1.66])
 ],
 // Calgary: yellow and red baskets at both sides of the tower gate and at the ends of the green wall.
 2:[
  ['mass',-1.6,60,1.1,.62],['spill',-2.8,60,1.2,.55],['low',-3.9,60,1.3,.45],['mass',10.2,60,1.05,.62],['low',11.2,59.6,1.35,.5],['shrub',12.4,59.2,1.0,.55],
  ['mass',-53.3,24,1.0,.5],['low',-53.3,25.2,1.35,.42],['filler',-53.3,22.8,1.0,.46],['mass',54.4,-24,1.05,.5],['low',54,-22.8,1.3,.42],['shrub',-50,-52,1.05,.55],['low',-49.4,-53.4,1.3,.45],['mass',-22.4,-95.6,1.0,.5],['filler',-21.6,-96.8,1.0,.46]
 ],
 // Dublin: hydrangeas in half barrels beside the way in and before the pocket of the band.
 3:[
  ['shrub',24.0,60,1.15,.6],['mass',22.8,60,1.05,.55],['low',21.7,60,1.35,.45],['shrub',35.6,60,1.1,.6],['mass',36.8,60,1.0,.55],
  ['mass',-36,2.2,1.0,.5],['low',-36,3.4,1.3,.42],['shrub',-36,-52.4,1.05,.52],['mass',-36,-53.6,1.0,.5],['low',40.4,-20.4,1.35,.42],['mass',40.4,-21.6,1.0,.5],['shrub',40.4,-88.4,1.05,.52],['low',40.4,-87.2,1.3,.42]
 ],
 // Hickstead: young firs in tubs at the way in, heather between them.
 10:[
  ['tall',3.4,59,1.15,.65],['tall',4.9,59,.92,.7],['low',4.2,59,1.3,.42],['tall',16.4,59,1.05,.65],['tall',17.8,59,1.2,.7],['low',17.1,59,1.35,.42],
  ['tall',-43,8,1.0,.6],['low',-43,9.1,1.3,.42],['tall',60.6,-2,1.05,.6],['filler',60.4,-.8,1.0,.45],['tall',61.4,-30,.95,.6],['low',61.4,-28.8,1.3,.42]
 ],
 // Hamburg: baskets of marguerites and lavender on both sides of the gate, tubs before the houses of the sponsors.
 14:[
  ['tall',-12.4,60,1.05,.62],['mass',-13.6,60,1.1,.58],['low',-14.8,60,1.35,.44],['tall',1.2,60,1.0,.62],['mass',2.4,60,1.05,.58],['low',3.6,60,1.4,.44],
  ['shrub',42.6,-6.4,1.05,.52],['low',42.6,-5.2,1.3,.42],['mass',42.6,24,1.0,.5],['filler',42.6,25.2,1.0,.44],['shrub',-53,16,1.1,.52],['low',-53,17.2,1.35,.42],['mass',-53,-26,1.0,.5],['mass',-53,-8.6,1.05,.5],['low',-53,-7.4,1.3,.42]
 ],
 // St. Gallen: white bowls of geraniums, two and three together, by the clock, by the parasol and along the bank.
 16:[
  ['low',43.6,60,1.5,.48],['mass',42.3,60,1.05,.55],['low',54.6,60,1.45,.48],['mass',55.8,60,1.1,.55],
  ['low',59.2,14.6,1.5,.46],['low',59.2,16.0,1.35,.5],['mass',58.4,-3.8,1.0,.5],['low',58,-5.2,1.45,.46],['low',-64,6,1.5,.46],['mass',-64,7.4,1.05,.52],['low',-64,-21,1.4,.46],['mass',12,-54,1.0,.52],['low',13.4,-54,1.5,.46],['low',-26,-54,1.45,.46]
 ],
 // Monaco: white pots touching one another in twos and threes along the boards of the harbour side, two large ones of
 // roses where one rides in, a ring of them at the foot of the clock.
 6:[
  ['shrub',-21.6,1.5,1.06,.42],['low',-21.2,2.7,1.5,.40],['shrub',-17.9,11.2,1.1,.42],['shrub',-17.3,12.3,.98,.44],['low',-16.8,13.3,1.45,.40],['shrub',-12.6,24.2,1.12,.42],['low',-12.1,25.3,1.5,.42],['shrub',-7.7,37.4,1.02,.42],['shrub',-7.2,38.5,1.10,.46],['low',-3.6,49.4,1.5,.42],['shrub',-3.2,50.6,1.06,.42],
  ['tall',4.6,57.6,1.0,.5],['mass',6.2,57.4,1.15,.62],['tall',15.7,57.2,1.0,.5],['mass',14.2,57.3,1.1,.62],
  ['shrub',-5.6,-14.6,.92],['low',-4.9,-14.1,1.3],['shrub',-4.1,-14.0,.98],['low',-3.3,-14.2,1.4],['shrub',-2.6,-14.8,.9],['filler',-2.4,-15.7,.9],['filler',-5.9,-15.6,.86],
  ['shrub',24.6,2.6,1.04,.42],['low',24.8,3.8,1.4,.40],['shrub',27.7,29.4,1.08,.42],['low',27.9,30.6,1.5,.42],['shrub',29.0,42.5,1.0,.42]
 ],
 // Rio: the same pots as at the fences, areca palms, red ti and ferns, put down along the white rail wherever a hand was free.
 23:[
  ['filler',-32.3,34.6,1.16,0.61],['shrub',-32.3,35.3,0.92,0.55],['filler',-32.3,36.0,1.07,0.46],
  ['tall',-32.3,22.6,1.00,0.48],['filler',-32.3,23.5,0.95,0.46],['low',-32.3,24.2,1.19,0.53],
  ['filler',-32.0,0.6,1.03,0.45],['shrub',-32.0,1.3,1.03,0.56],
  ['shrub',-31.2,-11.8,1.11,0.51],['filler',-31.2,-11.0,1.03,0.54],['low',-31.2,-10.4,1.16,0.46],
  ['filler',28.4,-2.8,1.11,0.55],['shrub',28.4,-2.2,1.04,0.47],
  ['tall',30.9,9.2,0.97,0.59],['filler',30.9,10.1,0.97,0.46],
  ['filler',33.0,24.6,1.01,0.54],['shrub',33.0,25.3,0.97,0.51],['filler',33.0,26.0,1.02,0.58],
  ['filler',34.4,42.2,1.00,0.46],['low',34.4,42.9,1.27,0.59],['filler',34.4,43.5,1.07,0.61],
  ['filler',-22.6,60.0,1.16,0.47],['shrub',-21.9,60.0,0.91,0.51],['filler',-21.2,60.0,1.13,0.56],
  ['tall',-8.4,60.0,1.08,0.61],['filler',-7.5,60.0,1.17,0.57],['shrub',-6.9,60.0,1.11,0.51],
  ['filler',4.2,60.0,0.96,0.52],['filler',4.8,60.0,1.16,0.61],['low',5.4,60.0,1.11,0.54],
  ['shrub',13.8,60.0,1.02,0.59],['filler',14.5,60.0,1.04,0.60],['tall',15.1,60.0,0.98,0.60]
 ],
 // Wellington: sword ferns and hydrangeas in grey tubs before the lit boards, never evenly, and a pair of palms where one rides in.
 19:[
  ['filler',-39.3,33.0,1.10,0.58],['shrub',-39.3,33.6,1.01,0.51],['filler',-39.3,34.4,1.01,0.47],
  ['filler',-39.3,14.6,1.01,0.50],['shrub',-39.3,15.2,0.92,0.50],['filler',-39.3,15.9,1.08,0.48],['low',-39.3,16.5,1.13,0.54],['filler',-39.3,17.1,1.11,0.58],
  ['filler',-39.3,-8.4,0.97,0.57],['filler',-39.3,-7.7,1.04,0.56],['shrub',-39.3,-7.1,1.10,0.59],
  ['filler',-39.3,-29.6,1.17,0.48],['shrub',-39.3,-29.0,1.06,0.58],['filler',-39.3,-28.2,0.98,0.55],
  ['filler',-27.4,-50.1,1.11,0.44],['filler',-26.8,-50.1,1.06,0.46],['shrub',-26.1,-50.1,1.01,0.51],['filler',-25.4,-50.1,1.15,0.60],
  ['filler',-8.6,-50.1,0.95,0.51],['shrub',-8.0,-50.1,1.06,0.49],['filler',-7.3,-50.1,1.01,0.51],['low',-6.7,-50.1,1.20,0.49],
  ['filler',12.8,-50.2,0.96,0.48],['filler',13.5,-50.2,1.12,0.46],['shrub',14.0,-50.2,1.01,0.56],['filler',14.7,-50.2,1.05,0.49],
  ['shrub',26.2,-50.3,0.94,0.49],['filler',26.9,-50.3,0.97,0.55],['filler',27.6,-50.3,1.10,0.45],
  ['filler',39.0,-30.4,1.09,0.44],['shrub',39.0,-29.8,1.04,0.61],['filler',39.0,-29.0,1.08,0.55],
  ['filler',39.6,-12.7,0.99,0.53],['filler',39.6,-12.1,1.12,0.56],['low',39.6,-11.5,1.13,0.53],['filler',39.6,-10.9,0.98,0.50],
  ['shrub',40.0,-1.6,0.96,0.60],['filler',40.0,-0.8,1.17,0.56],
  ['filler',40.2,22.4,1.01,0.53],['shrub',40.2,23.0,1.01,0.45],['filler',40.2,23.8,0.98,0.52],['filler',40.2,24.5,1.06,0.60],
  ['filler',40.4,40.2,1.05,0.51],['filler',40.4,40.8,1.03,0.52],['shrub',40.4,41.5,1.11,0.46],
  ['filler',27.2,60.0,1.07,0.51],['filler',27.8,60.0,1.03,0.50],
  ['filler',-14.4,60.0,1.08,0.51],['shrub',-13.8,60.0,0.96,0.62],
  ['filler',-26.2,60.0,1.17,0.47],['filler',-25.6,60.0,1.07,0.57],['low',-24.9,60.0,1.31,0.55],
  ['tall',10.4,60.0,1.05,0.55],['filler',11.3,60.0,1.11,0.59],
  ['filler',0.4,60.0,0.98,0.49],['tall',1.0,60.0,1.00,0.45]
 ],
 // Miami Beach: ferns in black nursery pots, set close along the boards on both sides of the arch and thinner round the ring, with
 // hydrangeas in square grey ones between them.
 20:[
  ['filler',-16.8,59.0,1.15,0.56],['filler',-16.1,59.0,1.15,0.49],['shrub',-15.5,59.0,1.10,0.60],['filler',-14.8,59.0,0.98,0.51],['low',-14.1,59.0,1.11,0.50],['filler',-13.4,59.0,1.05,0.48],
  ['filler',-10.9,59.0,1.15,0.50],['shrub',-10.3,59.0,1.04,0.59],['filler',-9.5,59.0,0.96,0.54],['filler',-9.0,59.0,0.97,0.47],
  ['filler',-5.2,59.0,1.01,0.56],['filler',-4.6,59.0,0.97,0.44],['shrub',-3.9,59.0,1.09,0.48],['filler',-3.2,59.0,0.95,0.56],['filler',-2.6,59.0,0.98,0.56],['low',-2.0,59.0,1.20,0.47],['filler',-1.3,59.0,1.07,0.52],
  ['filler',1.1,59.0,1.16,0.60],['shrub',1.8,59.0,1.12,0.54],['filler',2.5,59.0,0.97,0.55],
  ['filler',8.0,59.0,1.05,0.62],['filler',8.7,59.0,0.97,0.60],
  ['filler',17.4,59.0,1.10,0.50],['filler',18.1,59.0,1.17,0.54],
  ['filler',-20.0,40.5,0.96,0.56],['shrub',-20.0,41.1,1.00,0.50],['filler',-20.0,41.8,1.12,0.46],
  ['filler',-20.0,27.3,0.96,0.56],['filler',-20.0,27.9,0.96,0.44],['low',-20.0,28.5,1.21,0.44],
  ['shrub',-20.0,1.8,1.05,0.53],['filler',-20.0,2.5,1.02,0.46],
  ['filler',-20.0,-13.6,1.03,0.48],['shrub',-20.0,-13.0,0.95,0.49],['filler',-20.0,-12.3,1.15,0.56],['filler',-20.0,-11.6,0.95,0.47],
  ['filler',-14.6,-23.0,1.04,0.59],['shrub',-13.9,-23.0,0.97,0.51],['filler',-13.2,-23.0,1.10,0.46],
  ['filler',-7.9,-23.0,1.15,0.51],['filler',-7.2,-23.0,1.04,0.59],['low',-6.6,-23.0,1.11,0.54],['filler',-6.0,-23.0,1.16,0.57],
  ['filler',1.6,-23.0,1.16,0.54],['shrub',2.3,-23.0,1.06,0.47],['filler',3.0,-23.0,1.14,0.46],['filler',3.7,-23.0,0.95,0.57],
  ['shrub',9.3,-23.0,0.99,0.55],['filler',10.0,-23.0,1.03,0.49],
  ['filler',20.0,24.8,1.10,0.60],['filler',20.0,25.4,1.14,0.51],
  ['filler',20.0,-13.1,1.13,0.61],['shrub',20.0,-12.5,1.09,0.50]
 ],
 // New York: the same ferns, white and blue hydrangeas, most of them under the house at the gate and before the tent.
 21:[
  ['filler',-12.3,59.0,0.98,0.56],['shrub',-11.7,59.0,1.01,0.48],['filler',-10.9,59.0,1.13,0.53],
  ['filler',-9.6,59.0,1.00,0.44],['filler',-9.0,59.0,1.08,0.45],
  ['filler',-1.7,59.0,1.00,0.48],['shrub',-1.1,59.0,1.12,0.57],['filler',-0.3,59.0,1.09,0.45],['low',0.3,59.0,1.21,0.46],
  ['filler',6.1,59.0,1.03,0.47],['filler',6.8,59.0,0.97,0.61],['shrub',7.4,59.0,1.02,0.50],
  ['filler',14.4,59.0,0.99,0.45],['shrub',15.1,59.0,0.95,0.58],['shrub',15.8,59.0,1.11,0.60],['filler',16.5,59.0,1.12,0.54],
  ['filler',20.0,49.0,0.97,0.53],['shrub',20.0,49.7,0.94,0.61],['filler',20.0,50.4,1.04,0.51],
  ['filler',20.0,33.6,1.03,0.62],['filler',20.0,34.2,0.95,0.46],
  ['shrub',20.0,17.2,1.12,0.53],['filler',20.0,17.9,1.07,0.57],['filler',20.0,18.5,1.09,0.54],
  ['filler',20.0,-3.1,0.99,0.47],['shrub',20.0,-2.5,1.10,0.50],
  ['filler',20.0,-16.4,1.02,0.46],['low',20.0,-15.8,1.29,0.58],['filler',20.0,-15.2,1.10,0.56],
  ['filler',-20.0,52.4,1.17,0.51],['shrub',-20.0,53.1,1.11,0.55],
  ['filler',-20.0,19.1,1.06,0.51],['filler',-20.0,19.7,1.15,0.47],['shrub',-20.0,20.3,1.08,0.58],
  ['filler',-20.0,-14.7,1.14,0.45],['shrub',-20.0,-14.1,0.96,0.52],
  ['filler',-15.2,-23.0,0.96,0.50],['shrub',-14.5,-23.0,1.12,0.57],['filler',-13.8,-23.0,1.00,0.61],
  ['filler',-4.4,-23.0,1.11,0.45],['filler',-3.8,-23.0,1.14,0.58],['shrub',-3.1,-23.0,1.03,0.52],['filler',-2.4,-23.0,1.14,0.50],
  ['filler',8.3,-23.0,1.01,0.58],['shrub',8.9,-23.0,1.05,0.61],['filler',9.6,-23.0,1.08,0.56],
  ['filler',13.1,-23.0,1.08,0.49],['filler',13.7,-23.0,1.17,0.60]
 ],
 // Mexico City: before the north gallery and along the tables in the east, where the grass meets the boards.
 22:[
  ['filler',-37.4,-57.0,1.17,0.47],['shrub',-36.8,-57.0,1.12,0.47],['filler',-36.1,-57.0,1.10,0.50],['low',-35.5,-57.0,1.14,0.61],['filler',-34.8,-57.0,1.08,0.61],
  ['filler',-27.1,-57.0,1.16,0.57],['shrub',-26.5,-57.0,1.09,0.55],['filler',-25.8,-57.0,0.99,0.59],['filler',-25.2,-57.0,1.16,0.58],
  ['filler',-11.6,-57.0,1.08,0.57],['filler',-11.0,-57.0,1.00,0.61],['shrub',-10.3,-57.0,1.07,0.61],['low',-9.6,-57.0,1.12,0.59],['filler',-8.9,-57.0,0.99,0.45],
  ['filler',3.4,-57.0,0.95,0.61],['shrub',4.0,-57.0,1.01,0.51],['filler',4.8,-57.0,1.16,0.50],
  ['filler',17.9,-57.0,1.08,0.49],['filler',18.5,-57.0,1.07,0.52],['low',19.2,-57.0,1.22,0.46],['filler',19.9,-57.0,1.03,0.52],
  ['filler',30.8,-57.0,1.16,0.61],['shrub',31.4,-57.0,0.99,0.46],['filler',32.2,-57.0,0.98,0.54],
  ['filler',41.0,-39.0,1.02,0.50],['shrub',41.0,-38.4,0.91,0.54],['filler',41.0,-37.6,1.09,0.48],
  ['filler',41.0,-14.3,0.96,0.51],['filler',41.0,-13.6,1.16,0.52],['low',41.0,-13.0,1.21,0.53],['filler',41.0,-12.3,1.17,0.57],
  ['filler',41.0,11.2,1.11,0.56],['shrub',41.0,11.8,1.07,0.59],['filler',41.0,12.6,1.16,0.44],
  ['filler',41.0,33.7,1.09,0.50],['low',41.0,34.3,1.26,0.52],['filler',41.0,34.9,0.95,0.61],['shrub',41.0,35.5,0.93,0.48],
  ['filler',22.4,60.0,1.15,0.47],['shrub',23.0,60.0,0.92,0.52],['filler',23.7,60.0,1.02,0.57],['filler',24.4,60.0,1.14,0.45],
  ['filler',6.9,60.0,1.14,0.45],['low',7.5,60.0,1.21,0.51],['filler',8.2,60.0,1.11,0.52],
  ['filler',-9.3,60.0,1.00,0.49],['shrub',-8.7,60.0,1.05,0.47],['filler',-7.9,60.0,1.09,0.45],
  ['filler',-24.6,60.0,1.08,0.45],['filler',-24.0,60.0,0.95,0.58],['shrub',-23.4,60.0,1.04,0.62],['filler',-22.6,60.0,1.00,0.54],
  ['shrub',-36.2,60.0,0.98,0.60],['filler',-35.4,60.0,0.95,0.51]
 ],
 // Saint-Tropez: red clay with white hydrangeas at both ends of the steps under the screen, bay trees cut to a ball in the corners.
 28:[
  ['tall',-3.4,-15,1.02,.46],['mass',-4.6,-15,1.1,.50],['low',-2.5,-15,1.3,.38],['tall',6.4,-15,1.0,.46],['mass',7.7,-15,1.05,.5],['low',5.5,-15,1.35,.38],['shrub',9.0,-15,1.0,.44],
  ['tall',-15.4,-14.3,1.04,.5],['shrub',-14.0,-15,1.05,.45],['low',-12.9,-15,1.3,.38],['tall',15.4,-14.3,1.0,.5],['shrub',13.9,-15,.95,.45],
  ['tall',-9.2,60,1.0,.5],['mass',-7.9,60,1.1,.52],['low',-6.9,60,1.4,.40],['tall',-16,58.6,1.04,.5],['shrub',-16,57.2,1.0,.45],['shrub',16,58.2,1.05,.45],['mass',16,56.9,1.0,.5]
 ],
 // Cascais: cones and pillars in white pots at the way in and before the white steps, drums of small flowers between them.
 29:[
  ['tall',11.6,60,1.06,.52],['mass',10.5,60,1.0,.5],['tall',18.4,60,1.02,.52],['mass',19.6,60,1.06,.5],['low',20.6,60,1.35,.4],
  ['tall',-7.4,59.9,1.0,.5],['low',-6.3,60,1.4,.4],['shrub',-5.1,60,.95,.45],['low',-3.9,60,1.3,.4],['mass',-1.2,60,.96,.5],['low',0.0,60,1.4,.4],['tall',1.5,60,1.04,.5],
  ['shrub',33.7,1.0,1.0,.45],['low',33.8,2.2,1.3,.4],['shrub',34.4,26.0,1.0,.45],['shrub',33.0,-22.0,1.05,.45],['mass',-23.4,-44.0,1.0,.5],['low',-22.2,-45.2,1.3,.4]
 ],
 // Falsterbo: black cubes with geraniums and white petunias in a line on the grass beside the arch, roses on stems at the trainers' steps.
 18:[
  ['low',-37.9,47.0,1.5],['low',-37.7,48.3,1.4],['shrub',-37.8,49.7,1.0],['low',-37.6,51.0,1.5],['low',-37.8,52.4,1.45],
  ['tall',-31.3,57.2,1.05],['mass',-30.5,57.9,1.1],['tall',-24.0,57.3,1.0],['mass',-23.9,58.4,1.0],
  ['tall',-28.6,-68.5,1.0,.6],['mass',-29.9,-68.5,1.1,.6],['tall',-21.9,-68.5,1.0,.6],['low',-20.8,-68.5,1.4,.5],['mass',22.6,-68.5,1.05,.6],['tall',23.9,-68.5,1.0,.6],
  ['shrub',45.1,2.0,1.0,.55],['low',45.1,3.3,1.4,.5],['shrub',44.9,-22.0,1.05,.55],['mass',41.0,40.6,1.0,.6]
 ],
 // Barcelona: long green trays at the gate, at the foot of the clocks and before the wide steps of the club.
 31:[
  ['mass',-27.0,60,1.1,.5],['low',-25.7,60,1.5,.4],['mass',-24.4,60,1.05,.5],['mass',-34.6,59.4,1.0,.6],
  ['low',31.6,-53.2,1.6],['mass',32.9,-52.9,1.1],['low',34.2,-53.4,1.5],['mass',27.8,57.3,1.05],['low',28.9,56.9,1.5],
  ['tall',34.7,-4.9,1.05,.55],['mass',34.6,-3.6,1.1,.5],['low',34.5,-2.4,1.5,.4],['tall',33.9,14.6,1.05,.55],['mass',34.0,13.3,1.1,.5],['low',34.1,12.1,1.5,.4]
 ],
 // Vejer: white boxes at both pillars of the gate, before the letters under the screen and along the white hall.
 30:[
  ['mass',-20.6,58.9,1.1],['low',-21.6,58.2,1.4],['tall',-12.2,60,1.0,.55],['mass',-11.0,60,1.1,.5],['low',-9.9,60,1.4,.4],
  ['low',-31.6,-5.2,1.5],['mass',-31.5,-3.4,1.0],['low',-31.6,-1.2,1.45],['low',-31.5,1.4,1.5],['mass',-31.6,3.6,1.05],['low',-31.5,5.4,1.4],
  ['mass',35.6,-10.4,1.05,.5],['low',35.6,-9.0,1.4,.4],['mass',35.6,20.2,1.1,.5],['low',35.6,21.5,1.5,.4],['low',35.6,34.8,1.4,.4],['mass',-3.4,-100.8,1.1,.55],['low',-2.1,-100.4,1.4,.45],['mass',10.8,-96.6,1.05,.55]
 ]
}
// And out in the ring, where the course of the day leaves room: a dozen pots carried together by two people in a hurry. Where
// they stand, in the order in which the place likes it, how many of them, how far from the way of the round, and the pots from
// the middle of the heap in metres. `stays` is what stands round a thing that never moves.
type Pot=readonly [role:Role,x:number,z:number,size:number,load?:number,up?:number]
// `what` is what stands in the middle of it: the place builds that itself.
type Heaps={at:readonly (readonly [number,number])[],n:number,clear?:number,stays?:true,what?:string,pots:readonly Pot[]}
// Pots in a ring: how many, how far out, which, and of what load of the nursery. Some are missing where the gardener ran out, and
// `door` is the way in, an angle from the long side of the ring towards the gate. `odd` is how far from round the bed is: they were set down by hand.
const around=(n:number,r:number,roles:readonly Role[],seed:number,o:{load?:number,size?:readonly [number,number],door?:number,odd?:number}={}):Pot[]=>Array.from({length:n},(_,i)=>(i+.5*(lot([i,seed,2])-.5))/n*2*Math.PI).flatMap((a,i):Pot[]=>{const q=(r+.16*(lot([i,seed,3])-.5))*(1+(o.odd??0)*(Math.sin(2*a+1.1)+.55*Math.sin(3*a+.4)+.35*Math.sin(5*a+2))),[low,high]=o.size??[.92,1.16];return lot([i,seed,1])<.10||o.door!==undefined&&Math.cos(a-o.door)>.93?[]:[[roles[i%roles.length],q*Math.cos(a),q*Math.sin(a),low+(high-low)*lot([i,seed,4]),o.load]]})
// Round a gazebo in Wellington: slim conifers against the white rail, ferns before them, azaleas and yellow chrysanthemums at the edge.
const gazebo=(x:number,z:number,turn:number,seed:number):Heaps=>{const door=Math.PI/2-turn-5.5*Math.PI/4;return {at:[[x,z]],n:1,stays:true,pots:[...around(11,2.66,['tall'],seed,{load:1,size:[1.05,1.75],door}),...around(19,3.00,['filler'],seed+1,{size:[1.0,1.3],door}),...around(9,3.16,['shrub','shrub','low'],seed+2,{load:2,size:[.9,1.12],door}),...around(13,3.42,['low','filler','low'],seed+3,{load:1,size:[1.0,1.25],door}),...around(15,3.86,['filler','filler','filler','low'],seed+4,{load:3,size:[1.25,1.7],door}),...around(9,4.42,['filler','low','filler'],seed+5,{load:1,size:[1.0,1.45],door})]}}
// Where a palm in its cube may stand in Wellington, and how high it is, and the apple in New York.
export const cubes=[[13.4,18,2.5],[11.6,-27,3],[18,-5,2.7],[21,8,2.5],[-14,30,2.8],[15,32,2.6],[4,20,2.5],[-20,-14,2.9],[-30,12,2.6],[30,-47,3],[2,-25,2.8]] as const
export const apples=[[15.6,-18.4],[-15.8,-18.2],[15.8,53.6],[-15.6,-16.4],[15.2,-15.4]] as const
export const pines=[[0,.37,1.16],[.36,-.16,1.02],[-.34,-.20,1.09]] as const
const heaps:Record<number,readonly Heaps[]>={
 // Wellington: the two gazebos, and ferns that hide the cubes of the palms.
 19:[gazebo(.7,-13,.2,3),gazebo(.7,25,.55,17),{at:cubes.map(([x,z])=>[x,z] as const),n:2,pots:[...around(14,1.10,['filler'],31,{load:0,size:[1.0,1.35]}),...around(12,1.36,['low','filler','low','shrub'],32,{load:3,size:[.92,1.14]})]},
  // Three tall pots like pineapples with ferns out of their tops, as they stood at the corner by the hall in 2025 (wellington-gate.ts).
  {at:[[27,40],[-25,41],[25,-37],[-27,-36],[31,14],[-31,-6],[29,-14],[-30,24]],n:2,clear:2.8,what:'pineapples',pots:pines.map(([x,z,h],i)=>['filler',x,z,1.32+.16*(i%2),i%3,h-.10] as const)}],
 // New York: the apple lies in nothing but ferns.
 21:[{at:apples,n:1,clear:2.1,pots:[...around(8,.64,['filler'],44,{size:[.80,.98]}),...around(9,.96,['filler'],41,{size:[.85,1.08]}),...around(12,1.24,['filler'],42,{size:[.95,1.22]}),...around(14,1.60,['filler'],43,{size:[.8,1.1]})]}],
 // Rio: areca, red ti and ferns.
 23:[{at:[[-24,22],[24,30],[-14,-26],[14,-16],[-8,46],[8,8],[-22,-8],[20,8],[0,-32],[-26,40]],n:4,pots:[['tall',.05,-.1,1.2],['tall',.72,.28,.92],['shrub',-.55,.34,1.08],['shrub',.24,-.74,.96],['filler',.98,-.42,1.12],['filler',-.92,-.30,1.18],['filler',-.38,-.94,1.04],['filler',.40,.90,1.14],['filler',-.62,1.02,.98],['low',1.30,.62,1.2],['filler',-1.34,.42,.92]]}],
 // Miami Beach: the clocks of the tour near the rail, on the side of the sea and across from it, each in ferns with a few flowers.
 20:[{at:[[16.2,-18.2],[-16,51.2],[-16.4,-18.4],[16.2,51],[-17,.4]],n:2,clear:3.2,what:'clock',pots:[...around(11,1.24,['filler','filler','shrub'],62,{load:1,size:[1.0,1.25]}),...around(13,1.66,['filler','low','filler'],63,{load:0,size:[1.0,1.3]})]}],
 // Mexico City: chrysanthemums by the lorry load, yellow, red and orange, ferns to hide the clay and a cypress in the middle. The
 // kiosk stands in a wreath of them.
 22:[{at:[[2,-1.5]],n:1,stays:true,pots:[...around(15,2.20,['shrub','shrub','filler','shrub'],5,{load:0}),...around(21,2.58,['low','low','filler','low'],6,{load:0,size:[1.2,1.5]})]},
  // And the things that stand between the fences on every photograph since 2023: two painted animals three metres high in red ti, yellow croton and
  // philodendron, a balloon of cane in orange flowers over blue grass, two clocks in blue. Round each bed runs a hem of fern without a gap.
  {at:[[-9,27],[5,-29],[0,31],[-15,33],[20,-31],[-34,-34],[9,35]],n:1,clear:4.4,what:'bird',pots:[...around(7,.92,['shrub','bush'],51,{load:5,size:[.95,1.2],odd:.10}),...around(13,1.44,['shrub','low','bush','shrub'],52,{load:5,size:[.9,1.25],odd:.12}),...around(11,1.72,['filler','low'],67,{load:4,size:[.9,1.1],odd:.12}),...around(22,2.04,['filler'],53,{load:5,size:[.9,1.3],odd:.12}),...around(15,1.94,['filler'],63,{load:5,size:[.85,1.15],odd:.12})]},
  {at:[[8,-32],[-14,-30],[24,-34],[10,29],[0,-47],[-34,-45],[-14,-9]],n:1,clear:4.6,what:'coyote',pots:[...around(8,1.0,['bush','shrub'],54,{load:5,size:[.95,1.2],odd:-.10}),...around(13,1.55,['shrub','low','mass'],55,{load:0,size:[.9,1.2],odd:-.12}),...around(10,1.84,['filler','low'],68,{load:5,size:[.9,1.15],odd:-.12}),...around(24,2.14,['filler'],56,{load:5,size:[.9,1.3],odd:-.12}),...around(16,2.04,['filler'],66,{load:5,size:[.85,1.15],odd:-.12})]},
  {at:[[-20,-36],[7,25],[31,-47],[-31,-49],[12,-20],[-3,-36]],n:1,clear:4.0,what:'balloon',pots:[...around(6,.66,['shrub'],57,{load:2,size:[1,1.2]}),...around(9,1.22,['mass','low','mass'],58,{load:2,size:[1.0,1.15]})]},
  {at:[[17,-24],[-20,39],[-6,-24],[12,38],[-33,-26],[33,-36],[14,-46]],n:2,clear:3.4,what:'clock',pots:[...around(8,1.10,['shrub','low','filler'],60,{load:3,size:[1.0,1.2]}),...around(22,1.58,['filler'],61,{load:3,size:[1.0,1.25]})]},
  {at:[[-24,30],[23,40],[-27,-6],[26,-14],[-16,-38],[10,-46],[29,14],[-31,48],[4,18],[-33,-28],[31,-42],[12,30]],n:7,clear:4.2,pots:[['tall',0,0,1.28],['shrub',.52,.30,1.1],['shrub',-.44,.42,1.16],['shrub',.10,-.62,1.12],['shrub',-.62,-.24,.98],['low',1.06,-.10,1.55],['low',.66,-.70,1.5],['low',1.0,.56,1.45],['low',-.06,.90,1.6],['low',-.98,.20,1.55],['low',-.44,-.96,1.45],['low',.46,1.22,1.4],['low',-1.30,-.36,1.5],['low',1.42,-.52,1.4],['low',-.72,.92,1.45],['filler',1.50,.24,.86],['filler',.30,-1.30,.84],['filler',-.98,-1.0,.80],['filler',-1.42,.34,.86],['filler',.02,1.44,.82]]}]
}
export function heapsOf(c:Course){
 // One kind after the other, and none within nine metres of what stands there already.
 const site=c.circuit?.site??-1,out:{x:number,z:number,turn:number,stays:boolean,what?:string,pots:readonly Pot[]}[]=[]
 for(const h of realCourse(c)?heaps[c.circuit?.site??-1]??[]:[]){const spots=h.stays?h.at:roomFor(c,h.at.filter(([x,z])=>out.every(o=>!o.what||Math.hypot(o.x-x,o.z-z)>9)),h.n,h.clear);for(const [x,z] of spots)out.push({x,z,turn:h.stays?0:lot([out.length,site,75])*6.28,stays:!!h.stays,what:h.what,pots:h.pots})}
 return out
}
// As one foot more for setOut in fence-plants.ts.
export function pots(c:Course):Foot[]{
 // Shanghai: the bed round the car and the foot of the clock, which stand where the course lets them.
 const site=c.circuit?.site??-1,list=realCourse(c)?site===24?bedding(c):rows[site]:undefined;if(!list)return []
 const e=edge(floorOf(c)),near=(x:number,z:number)=>{let best=0,d=1e9;for(let t=0;t<e.long;t+=.5){const [a,b]=e.at(t,0),q=Math.hypot(a-x,b-z);if(q<d){d=q;best=t}}return best}
 const plants=(list as readonly Row[]).map(([role,x,z,size,by,up,lies,load],i):Plant=>{const [X,Z,yaw]=by===undefined?[x,z,lies??lot([i,site,71])*6.28]:e.at(near(x,z),-by),turn=role==='mass'||lies!==undefined?0:lot([i,site,72])*6.28;return {g:c.g[0],side:1,role,x:X,v:-Z,yaw:yaw+turn,size:size*(.96+.08*lot([i,site,73])),tone:lot([i,site,74]),out:0,z:0,...(up?{up}:{}),...(load===undefined?{}:{load})}})
 // Each heap is one load of the nursery, so its flowers go together.
 heapsOf(c).forEach((h,j)=>{const s=Math.sin(h.turn),q=Math.cos(h.turn);h.pots.forEach(([role,x,z,size,load=j%(site===22?5:2),up],i)=>{if(!h.stays&&i>2&&lot([i,j,76])<.12)return;const a=x+.16*(lot([i,j,77])-.5),b=z+.16*(lot([i,j,78])-.5);plants.push({g:c.g[0],side:1,role,x:h.x+a*q+b*s,v:-(h.z-a*s+b*q),yaw:site===22?Math.atan2(a*q+b*s,b*q-a*s):lot([i,j,79])*6.28,size:size*(.92+.16*lot([i,j,80])),tone:lot([i,j,81]),out:0,z:0,load,...(up?{up}:{})})})})
 return [{g:c.g[0],side:1,x:0,v:0,plants}]
}
