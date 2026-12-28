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
import {realCourse} from './stage'
type Row=readonly [role:Role,x:number,z:number,size:number,by?:number,up?:number,yaw?:number]
const rows:Record<number,readonly Row[]>={
 // Aachen: begonias and ferns in threes at the foot of the boards under the main stand, two dark pots with tall leaves where one rides in.
 1:[
  ['tall',45.2,59,1.05,.62],['mass',44.0,59,1.1,.6],['tall',57.4,59,1.0,.62],['mass',58.6,59,1.05,.6],
  ['mass',32.4,60,1.0,.52],['low',31.2,60,1.35,.42],['filler',33.6,60,1.0,.44],['low',11.3,60,1.4,.42],['mass',10.2,60,1.05,.5],['filler',9.0,60,.95,.46],
  ['mass',-9.8,60,1.0,.52],['low',-11.0,60,1.3,.42],['filler',-31.2,60,1.05,.44],['mass',-32.3,60,1.1,.52],['low',-33.6,60,1.4,.42],['mass',-51.4,60,1.0,.5],['filler',-52.5,60,.9,.46]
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
 ]
}
// As one foot more for setOut in fence-plants.ts.
export function pots(c:Course):Foot[]{
 // Shanghai: the bed round the car and the foot of the clock, which stand where the course lets them.
 const site=c.circuit?.site??-1,list=realCourse(c)?site===24?bedding(c):rows[site]:undefined;if(!list)return []
 const e=edge(floorOf(c)),near=(x:number,z:number)=>{let best=0,d=1e9;for(let t=0;t<e.long;t+=.5){const [a,b]=e.at(t,0),q=Math.hypot(a-x,b-z);if(q<d){d=q;best=t}}return best}
 const plants=(list as readonly Row[]).map(([role,x,z,size,by,up,lies],i):Plant=>{const [X,Z,yaw]=by===undefined?[x,z,lies??lot([i,site,71])*6.28]:e.at(near(x,z),-by),turn=role==='mass'||lies!==undefined?0:lot([i,site,72])*6.28;return {g:c.g[0],side:1,role,x:X,v:-Z,yaw:yaw+turn,size:size*(.96+.08*lot([i,site,73])),tone:lot([i,site,74]),out:0,z:0,...(up?{up}:{})}})
 return [{g:c.g[0],side:1,x:0,v:0,plants}]
}
