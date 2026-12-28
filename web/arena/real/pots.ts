// Pots that a real show puts elsewhere than at its fences: along the boards, beside the gate, round the clock. They
// are the plants of the florist of the place (fence-plants.ts, by role) and go into the same two meshes, so they cost
// no draw of their own. Per site: role, the place, how large, and how far inside the boards; without the last it
// stands exactly where it says.
import type {Course} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import type {Foot,Plant,Role} from '../fence-feet'
import {lot} from '../lived'
import {edge} from './ringside'
import {realCourse} from './stage'
type Row=readonly [role:Role,x:number,z:number,size:number,by?:number]
const rows:Record<number,readonly Row[]>={
 // Monaco: white pots touching one another in twos and threes along the boards of the harbour side, two large ones of
 // roses where one rides in, a ring of them at the foot of the clock.
 6:[
  ['shrub',-21.6,1.5,1.06,.42],['low',-21.2,2.7,1.5,.40],['shrub',-17.9,11.2,1.1,.42],['shrub',-17.3,12.3,.98,.44],['low',-16.8,13.3,1.45,.40],['shrub',-12.6,24.2,1.12,.42],['low',-12.1,25.3,1.5,.42],['shrub',-7.7,37.4,1.02,.42],['shrub',-7.2,38.5,1.10,.46],['low',-3.6,49.4,1.5,.42],['shrub',-3.2,50.6,1.06,.42],
  ['tall',4.6,57.6,1.0,.5],['mass',6.2,57.4,1.15,.62],['tall',15.7,57.2,1.0,.5],['mass',14.2,57.3,1.1,.62],
  ['shrub',-5.6,-14.6,.92],['low',-4.9,-14.1,1.3],['shrub',-4.1,-14.0,.98],['low',-3.3,-14.2,1.4],['shrub',-2.6,-14.8,.9],['filler',-2.4,-15.7,.9],['filler',-5.9,-15.6,.86],
  ['shrub',24.6,2.6,1.04,.42],['low',24.8,3.8,1.4,.40],['shrub',27.7,29.4,1.08,.42],['low',27.9,30.6,1.5,.42],['shrub',29.0,42.5,1.0,.42]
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
// As one foot more for setOut in fence-plants.ts.
export function pots(c:Course):Foot[]{
 const site=c.circuit?.site??-1,list=realCourse(c)?rows[site]:undefined;if(!list)return []
 const e=edge(floorOf(c)),near=(x:number,z:number)=>{let best=0,d=1e9;for(let t=0;t<e.long;t+=.5){const [a,b]=e.at(t,0),q=Math.hypot(a-x,b-z);if(q<d){d=q;best=t}}return best}
 const plants=list.map(([role,x,z,size,by],i):Plant=>{const [X,Z,yaw]=by===undefined?[x,z,lot([i,site,71])*6.28]:e.at(near(x,z),-by),turn=role==='mass'?0:lot([i,site,72])*6.28;return {g:c.g[0],side:1,role,x:X,v:-Z,yaw:yaw+turn,size:size*(.96+.08*lot([i,site,73])),tone:lot([i,site,74]),out:0,z:0}})
 return [{g:c.g[0],side:1,x:0,v:0,plants}]
}
